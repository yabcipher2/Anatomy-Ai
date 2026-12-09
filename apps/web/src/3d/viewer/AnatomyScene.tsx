import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Suspense, useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import * as THREE from 'three';
import type { AnatomyAssetDescriptor, AnatomyModelSelection } from './modelResolver';
import { hasResolvedModel } from './modelResolver';
import { AnatomyCanvas } from './AnatomyCanvas';
import { AnatomyModelLoader, AnatomyModelProgress } from './AnatomyModelLoader';
import { PlaceholderAnatomy } from '../anatomy/PlaceholderAnatomy';
import type { LabelProjection } from './labelAnchors';
import {
  DEFAULT_CAMERA_POSITION,
  DEFAULT_DISTANCE,
  DIRECTION_ANGLES,
  DISTANCE_LIMITS,
  POLAR_LIMITS,
  boundsForSlugs,
  currentDirectionAngles,
  fitDistance,
  offsetFromAngles,
  type CameraRequest,
  type ModelBounds,
} from './cameraPresets';

interface AnatomySceneProps {
  asset: AnatomyAssetDescriptor;
  /** Camera zoom scalar, driven by the toolbar. */
  zoom: number;
  autoRotate: boolean;
  panEnabled: boolean;
  /** Increment to restore the initial camera framing. */
  resetKey: number;
  /** Stop the render loop when the panel is off-screen or the tab is hidden. */
  active: boolean;
  reduceMotion: boolean;
  selectedStructureSlug?: string | null;
  /** Descendant slugs to highlight when a group node is selected. */
  highlightSlugs?: readonly string[];
  /** Slugs whose meshes are not drawn in this viewer. */
  hiddenSlugs?: readonly string[];
  /** When set, only these slugs are drawn. */
  isolateSlugs?: readonly string[];
  /** Camera preset / region focus request from the page. */
  cameraRequest?: CameraRequest | null;
  /** Reports the camera and real mesh anchors for the DOM annotation layer. */
  onLabelProjection?: (projection: LabelProjection) => void;
  onSelect?: (selection: AnatomyModelSelection) => void;
  onReady: () => void;
  /** Called once a real model has been added to the scene. */
  onModelLoaded?: () => void;
  onProgress?: (percent: number) => void;
  onContextLost: () => void;
}

/** Smoothly drives the camera zoom scalar (never fights OrbitControls). */
const ZoomRig = ({ zoom }: { zoom: number }) => {
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    if (Math.abs(perspective.zoom - zoom) < 0.0005) return;
    perspective.zoom = THREE.MathUtils.lerp(perspective.zoom, zoom, 0.2);
    perspective.updateProjectionMatrix();
  });

  return null;
};

/**
 * Publishes the live camera and the model's real mesh anchors to the DOM layer.
 * The scene is the only place that owns three.js objects, so the overlay never
 * reaches into the renderer itself.
 */
const LabelProjectionBridge = ({
  onProjection,
  bounds,
}: {
  onProjection?: (projection: LabelProjection) => void;
  bounds: ModelBounds | null;
}) => {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;

  useEffect(() => {
    onProjection?.({ camera, anchors: bounds?.anchors ?? null });
  }, [onProjection, camera, bounds]);

  return null;
};

interface CameraFlight {
  from: THREE.Vector3;
  to: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  startedAt: number;
  duration: number;
}

/** Camera flight duration in ms; short enough to feel immediate, long enough to read. */
const FLIGHT_MS = 640;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const CameraRig = ({
  autoRotate,
  panEnabled,
  zoom,
  resetKey,
  cameraRequest,
  bounds,
  reduceMotion,
}: Pick<
  AnatomySceneProps,
  'autoRotate' | 'panEnabled' | 'zoom' | 'resetKey' | 'cameraRequest' | 'reduceMotion'
> & { bounds: ModelBounds | null }) => {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);
  const flight = useRef<CameraFlight | null>(null);
  const applied = useRef<number | null>(null);

  useEffect(() => {
    controlsRef.current?.reset();
    flight.current = null;
  }, [resetKey]);

  // A preset request is applied once per id. If it arrives before the model's
  // bounds exist, the effect runs again when they do (and the id is only
  // marked as applied once the camera actually moved).
  useEffect(() => {
    const controls = controlsRef.current;
    if (!cameraRequest || !controls) return;
    if (applied.current === cameraRequest.id) return;

    const focused = Boolean(cameraRequest.focusSlugs && cameraRequest.focusSlugs.length > 0);
    if (focused && !bounds) return;

    const target = new THREE.Vector3();
    let distance = DEFAULT_DISTANCE;

    if (focused && bounds) {
      const box = boundsForSlugs(bounds, cameraRequest.focusSlugs ?? []);
      if (box && !box.isEmpty()) {
        box.getCenter(target);
        const sphere = box.getBoundingSphere(new THREE.Sphere());
        distance = fitDistance(sphere.radius, camera);
      }
    }

    // Region shortcuts keep the direction the visitor is already using; a
    // direction preset supplies its own; a reset goes back to the default view.
    const angles =
      cameraRequest.reset
        ? null
        : cameraRequest.direction
          ? DIRECTION_ANGLES[cameraRequest.direction]
          : currentDirectionAngles(camera.position, controls.target);

    const to = cameraRequest.reset
      ? new THREE.Vector3(...DEFAULT_CAMERA_POSITION)
      : offsetFromAngles(angles ?? { theta: 0, phi: Math.PI / 2 }, distance, target);
    const toTarget = cameraRequest.reset ? new THREE.Vector3() : target;

    applied.current = cameraRequest.id;

    if (reduceMotion) {
      flight.current = null;
      camera.position.copy(to);
      controls.target.copy(toTarget);
      controls.update();
      invalidate();
      return;
    }

    // Restarting from where the camera is right now keeps rapid preset clicks
    // continuous instead of queued: one flight, always from the live position.
    flight.current = {
      from: camera.position.clone(),
      to,
      fromTarget: controls.target.clone(),
      toTarget,
      startedAt: performance.now(),
      duration: FLIGHT_MS,
    };
    invalidate();
  }, [cameraRequest, bounds, camera, reduceMotion, invalidate]);

  // Drop any pending flight on unmount so no frame writes to a dead camera.
  useEffect(() => () => {
    flight.current = null;
  }, []);

  useFrame(() => {
    const current = flight.current;
    const controls = controlsRef.current;
    if (!current || !controls) return;

    const progress = Math.min(1, (performance.now() - current.startedAt) / current.duration);
    const eased = easeInOutCubic(progress);
    camera.position.lerpVectors(current.from, current.to, eased);
    controls.target.lerpVectors(current.fromTarget, current.toTarget, eased);
    controls.update();
    invalidate();

    if (progress >= 1) flight.current = null;
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={panEnabled}
        screenSpacePanning
        panSpeed={0.6}
        enableDamping
        dampingFactor={0.08}
        autoRotate={autoRotate}
        autoRotateSpeed={0.85}
        rotateSpeed={0.8}
        zoomSpeed={0.7}
        minDistance={DISTANCE_LIMITS.min}
        maxDistance={DISTANCE_LIMITS.max}
        minPolarAngle={POLAR_LIMITS.min}
        maxPolarAngle={POLAR_LIMITS.max}
        target={[0, 0, 0]}
        onStart={() => {
          // A drag interrupts a flight rather than fighting it.
          flight.current = null;
        }}
      />
      <ZoomRig zoom={zoom} />
    </>
  );
};

/** Neutral, medical-style lighting that does not depend on a remote HDRI. */
const MedicalLighting = () => (
  <>
    <ambientLight intensity={0.5} />
    <hemisphereLight args={['#d7ecff', '#04101f', 0.65]} />
    <directionalLight
      position={[3.2, 4.2, 3.4]}
      intensity={2.1}
      color="#eaf5ff"
      castShadow
      shadow-mapSize={[1024, 1024]}
    />
    <directionalLight position={[-3.4, 1.4, 2.2]} intensity={0.55} color="#7dd3fc" />
    <directionalLight position={[0, 0.5, -3.6]} intensity={0.9} color="#22d3ee" />
    <pointLight position={[0, 2.6, 1.2]} intensity={0.5} color="#93c5fd" />
  </>
);

/**
 * AnatomyScene — the cockpit: renderer, lighting, camera rig, controls and the
 * model (or the labelled placeholder). Lazy-loaded so three.js never enters the
 * initial page bundle.
 */
const AnatomyScene = ({
  asset,
  zoom,
  autoRotate,
  panEnabled,
  resetKey,
  active,
  reduceMotion,
  selectedStructureSlug,
  highlightSlugs,
  hiddenSlugs,
  isolateSlugs,
  cameraRequest,
  onLabelProjection,
  onSelect,
  onReady,
  onModelLoaded,
  onProgress,
  onContextLost,
}: AnatomySceneProps) => {
  const licensed = hasResolvedModel(asset);
  // Filled by the loader once the cloned model is measured; region shortcuts
  // frame the union of the selected branch's meshes from these boxes.
  const [bounds, setBounds] = useState<ModelBounds | null>(null);
  const handleBounds = useCallback((next: ModelBounds) => setBounds(next), []);

  const handleLoaded = useCallback(() => onModelLoaded?.(), [onModelLoaded]);

  return (
    <AnatomyCanvas active={active} onContextLost={onContextLost} onReady={onReady}>
      <MedicalLighting />
      <CameraRig
        autoRotate={autoRotate}
        panEnabled={panEnabled}
        zoom={zoom}
        resetKey={resetKey}
        cameraRequest={cameraRequest}
        bounds={bounds}
        reduceMotion={reduceMotion}
      />
      <LabelProjectionBridge onProjection={onLabelProjection} bounds={bounds} />

      {licensed && <AnatomyModelProgress onProgress={onProgress} />}

      <Suspense fallback={null}>
        {licensed && asset.modelUrl ? (
          <AnatomyModelLoader
            url={asset.modelUrl}
            nodeMap={asset.nodeMap}
            selectedStructureSlug={selectedStructureSlug}
            highlightSlugs={highlightSlugs}
            hiddenSlugs={hiddenSlugs}
            isolateSlugs={isolateSlugs}
            onBounds={handleBounds}
            onSelect={onSelect}
            onLoaded={handleLoaded}
          />
        ) : (
          <PlaceholderAnatomy animate={!reduceMotion} />
        )}
      </Suspense>

      <ContactShadows
        position={[0, -0.98, 0]}
        opacity={0.45}
        scale={3.6}
        blur={2.4}
        far={2}
        color="#00121f"
      />
    </AnatomyCanvas>
  );
};

export default AnatomyScene;
