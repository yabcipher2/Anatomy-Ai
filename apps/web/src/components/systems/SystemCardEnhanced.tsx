import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { getSystemVisual } from '../dashboard/systemVisuals';
import { getSystemIllustration } from '../../data/systemIllustrations';

interface SystemCardEnhancedProps {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  topicsCount: number;
  progress?: number;
  onClick?: () => void;
  hoverable?: boolean;
}

/**
 * SystemCardEnhanced — Explore Anatomy system tile.
 *
 * Shares the dashboard's navy surface, spacing and typography. Each system gets
 * its own icon and accent colour from `getSystemVisual`, so no two cards show the
 * same glyph. Artwork is rendered only when `systemIllustrations` lists a
 * licence-cleared image for that system; otherwise a designed icon plate stands
 * in, and nothing claims to be anatomical artwork that has not been verified.
 */
export const SystemCardEnhanced = ({
  id,
  name,
  slug,
  description,
  topicsCount,
  progress = 0,
  onClick,
  hoverable = true,
}: SystemCardEnhancedProps) => {
  const { t } = useTranslation();
  const visual = getSystemVisual(slug);
  const Icon = visual.icon;
  const illustration = getSystemIllustration(slug);
  // A broken file must not leave an empty box behind the label.
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(illustration) && !imageFailed;
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <button
      type="button"
      id={id ? `system-card-${id}` : undefined}
      onClick={onClick}
      disabled={!onClick}
      className={`dash-card group relative flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
        hoverable && onClick ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Media plate */}
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.06]">
        {showImage && illustration ? (
          <img
            src={illustration.src}
            alt={illustration.alt}
            width={illustration.width}
            height={illustration.height}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative grid h-full w-full place-items-center"
            style={{
              background: `radial-gradient(120% 120% at 50% 0%, ${visual.color}26 0%, rgba(5,12,26,0) 62%), linear-gradient(160deg, ${visual.color}14 0%, rgba(255,255,255,0.02) 100%)`,
            }}
          >
            {/* Faint measurement grid: a diagram plate, not a body. */}
            <div
              className="absolute inset-0 opacity-[0.16]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                backgroundSize: '28px 28px',
                maskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 72%)',
                WebkitMaskImage:
                  'radial-gradient(circle at 50% 45%, black 0%, transparent 72%)',
              }}
            />
            <span
              className="relative grid h-16 w-16 place-items-center rounded-2xl ring-1 ring-inset transition-transform duration-500 group-hover:scale-105"
              style={{
                backgroundColor: `${visual.color}1f`,
                color: visual.color,
                borderColor: `${visual.color}55`,
              }}
            >
              <Icon size={30} strokeWidth={1.6} />
            </span>
          </div>
        )}

        <span className="absolute end-3 top-3 rounded-full border border-white/10 bg-[#050c1a]/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 backdrop-blur">
          {topicsCount} {t('topics.topics', { defaultValue: 'Topics' })}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-base font-semibold text-white transition-colors group-hover:text-cyan-200">
          {name}
        </h3>

        {description ? (
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-400">{description}</p>
        ) : null}

        {/* Learning progress */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.12em] text-slate-500">
              {t('progress.overallProgress', { defaultValue: 'Progress' })}
            </span>
            <span className="font-medium text-slate-400">
              {clampedProgress > 0
                ? `${clampedProgress}%`
                : t('progress.notStarted', { defaultValue: 'Not started' })}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="dash-bar h-full rounded-full"
              style={{ width: `${clampedProgress}%`, backgroundColor: visual.color }}
            />
          </div>
        </div>

        <span
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold"
          style={{ color: visual.color }}
        >
          {t('common.explore', { defaultValue: 'Explore' })}
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </button>
  );
};
