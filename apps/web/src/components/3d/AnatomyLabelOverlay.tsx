import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { nearestAnchor, type LabelProjectionHandle } from '../../3d/viewer/labelAnchors';

export interface AnatomyLabelItem {
  /** Published structure slug; the label only exists when a mesh maps to it. */
  slug: string;
  /** Localised name already returned by the structures API. */
  name: string;
}

export interface AnatomyLabelOverlayProps {
  labels: readonly AnatomyLabelItem[];
  selectedSlug: string | null;
  /** Written by the 3D scene every time the camera or the model changes. */
  projection: LabelProjectionHandle;
  onSelect: (label: AnatomyLabelItem) => void;
  /** Hard ceiling on simultaneous callouts, to keep the view readable. */
  maxLabels?: number;
}

interface PlacedLabel {
  slug: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  anchorX: number;
  anchorY: number;
  /** Side of the label the leader line leaves from. */
  edge: 'start' | 'end';
  active: boolean;
}

const GAP = 26;
const PAD = 10;
const LINE_HEIGHT = 22;
const FONT_PER_CHAR = 7.1;
const MAX_LABEL_WIDTH = 190;
/** Below this canvas width the callouts move to a fixed column at the edges. */
const NARROW_WIDTH = 480;

const overlaps = (a: PlacedLabel, placed: PlacedLabel[]) =>
  placed.some(
    (b) =>
      a.x < b.x + b.width + 4 &&
      a.x + a.width + 4 > b.x &&
      a.y < b.y + b.height + 4 &&
      a.y + a.height + 4 > b.y
  );

/**
 * AnatomyLabelOverlay — anatomical callouts drawn over the canvas.
 *
 * Positions come from the real mesh anchors published by the scene, projected
 * with the live camera, so a callout follows the model through rotation, zoom
 * and pan. Labels never enter the canvas and never intercept orbit gestures;
 * they are ordinary buttons with real focus states.
 */
export const AnatomyLabelOverlay = ({
  labels,
  selectedSlug,
  projection,
  onSelect,
  maxLabels = 14,
}: AnatomyLabelOverlayProps) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [placed, setPlaced] = useState<PlacedLabel[]>([]);
  const signature = useRef('');
  const signatureMemo = useMemo(() => labels, [labels]);

  // Track the canvas size without reading layout every frame.
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize((current) =>
        Math.abs(current.width - rect.width) < 1 && Math.abs(current.height - rect.height) < 1
          ? current
          : { width: rect.width, height: rect.height }
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (signatureMemo.length === 0 || size.width === 0 || size.height === 0) {
      signature.current = '';
      return;
    }

    let frame = 0;
    let lastRun = 0;

    const compute = (): PlacedLabel[] => {
      const live = projection.current;
      const camera = live?.camera;
      const anchors = live?.anchors;
      if (!camera || !anchors) return [];

      const candidates = signatureMemo
        .flatMap((label) => {
          const anchor = anchors.get(label.slug);
          return anchor ? [{ label, anchor }] : [];
        })
        // Biggest structures first: those are the ones worth naming.
        .sort((a, b) => b.anchor.radius - a.anchor.radius)
        .slice(0, maxLabels);

      const out: PlacedLabel[] = [];

      for (const { label, anchor } of candidates) {
        const point = nearestAnchor(anchor, camera);
        if (!point) continue;

        const ndc = point.clone().project(camera);
        if (ndc.z < -1 || ndc.z > 1) continue;

        const anchorX = (ndc.x * 0.5 + 0.5) * size.width;
        const anchorY = (-ndc.y * 0.5 + 0.5) * size.height;
        if (
          anchorX < -40 ||
          anchorX > size.width + 40 ||
          anchorY < -40 ||
          anchorY > size.height + 40
        ) {
          continue;
        }

        const width = Math.min(MAX_LABEL_WIDTH, Math.max(78, label.name.length * FONT_PER_CHAR + 20));
        const height = LINE_HEIGHT;
        // Put the label on the outer half of the view so it never crosses the model.
        const toStart = anchorX >= size.width / 2;
        // On a narrow (phone) canvas a fixed gap would drop the callout straight
        // onto the bone, so labels take a column against the canvas edge instead
        // and let the leader line reach across.
        const edgeX =
          size.width < NARROW_WIDTH
            ? toStart
              ? size.width - PAD - width
              : PAD
            : toStart
              ? anchorX - GAP - width
              : anchorX + GAP;

        const offsets = [0, -1, 1, -2, 2, -3, 3];
        let chosen: PlacedLabel | null = null;
        for (const step of offsets) {
          const y = anchorY - height / 2 + step * (height + 6);
          const x = edgeX;
          if (x < PAD || x + width > size.width - PAD) continue;
          if (y < PAD || y + height > size.height - PAD) continue;
          const candidate: PlacedLabel = {
            slug: label.slug,
            name: label.name,
            x,
            y,
            width,
            height,
            anchorX,
            anchorY,
            edge: toStart ? 'end' : 'start',
            active: label.slug === selectedSlug,
          };
          if (!overlaps(candidate, out)) {
            chosen = candidate;
            break;
          }
        }
        if (chosen) out.push(chosen);
      }

      // The selected structure always keeps its callout, on top of the rest.
      return out.sort((a, b) => Number(a.active) - Number(b.active));
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (time - lastRun < 32) return;
      lastRun = time;

      const next = compute();
      const nextSignature = next
        .map((entry) => `${entry.slug}:${Math.round(entry.x)}:${Math.round(entry.y)}:${entry.active ? 1 : 0}`)
        .join('|');
      if (nextSignature === signature.current) return;
      signature.current = nextSignature;
      setPlaced(next);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [signatureMemo, size, projection, selectedSlug, maxLabels]);

  // With no labels the layer renders nothing, so stale placements never show.
  const visible = signatureMemo.length > 0 ? placed : [];

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      data-testid="anatomy-label-layer"
    >
      {visible.length > 0 && (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
          focusable="false"
        >
          {visible.map((label) => {
            const startX = label.edge === 'end' ? label.x + label.width : label.x;
            const startY = label.y + label.height / 2;
            const bendX = startX + (label.edge === 'end' ? 10 : -10);
            return (
              <g key={label.slug}>
                <polyline
                  points={`${startX},${startY} ${bendX},${startY} ${label.anchorX},${label.anchorY}`}
                  fill="none"
                  stroke={label.active ? '#22d3ee' : '#7dd3fc'}
                  strokeOpacity={label.active ? 0.95 : 0.55}
                  strokeWidth={1.2}
                />
                <circle
                  cx={label.anchorX}
                  cy={label.anchorY}
                  r={label.active ? 3.4 : 2.6}
                  fill={label.active ? '#22d3ee' : '#bae6fd'}
                />
                <circle
                  cx={label.anchorX}
                  cy={label.anchorY}
                  r={6}
                  fill="none"
                  stroke={label.active ? '#22d3ee' : '#7dd3fc'}
                  strokeOpacity={0.4}
                  strokeWidth={1}
                />
              </g>
            );
          })}
        </svg>
      )}

      {visible.map((label) => (
        <button
          key={label.slug}
          type="button"
          onClick={() => onSelect({ slug: label.slug, name: label.name })}
          aria-pressed={label.active}
          aria-label={t('explorer3d.selectNamed', { name: label.name })}
          title={label.name}
          // Projected coordinates are physical pixels measured from the left of the
          // canvas, so they must stay physical: a logical inset would mirror the
          // callout away from its leader line in right-to-left layouts.
          style={{
            left: label.x,
            top: label.y,
            width: label.width,
            height: label.height,
          }}
          className={`pointer-events-auto absolute flex items-center overflow-hidden rounded-md border px-2 text-[11.5px] font-medium leading-none shadow-[0_2px_8px_rgba(2,8,18,0.55)] backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
            label.active
              ? 'border-cyan-300/80 bg-[#062a3a]/90 text-cyan-50'
              : 'border-white/20 bg-[#04101f]/85 text-slate-100 hover:border-cyan-300/60 hover:text-cyan-100'
          }`}
        >
          <span className="truncate">{label.name}</span>
        </button>
      ))}
    </div>
  );
};
