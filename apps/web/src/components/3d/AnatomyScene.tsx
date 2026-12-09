import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HologramBody, AmbientParticles, type HeroSceneControls } from './HologramBody';
import { BeatingHeart } from './BeatingHeart';

export type AnatomyViewMode = 'body' | 'heart';

export interface AnatomySceneProps {
  controls: React.RefObject<HeroSceneControls>;
  mode: AnatomyViewMode;
  zoom: number;
  active: boolean;
  onHeartSelect: () => void;
  onReady: () => void;
  onError: () => void;
}

const FULL_BODY_Z = 3.25;
const HEART_Z = 1.5;

/** Signals readiness only once a frame has actually been drawn. */
const FirstFrame = ({ onReady }: { onReady: () => void }) => {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      onReady();
    }
  });
  return null;
};

const CameraRig = ({ mode, zoom }: { mode: AnatomyViewMode; zoom: number }) => {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const heart = mode === 'heart';
    target.set(0, heart ? 0.255 : 0.015, (heart ? HEART_Z : FULL_BODY_Z) / zoom);
    camera.position.lerp(target, 1 - Math.pow(0.002, Math.min(delta, 0.1)));
    camera.lookAt(0, heart ? 0.255 : 0.015, 0);
  });

  return null;
};

/**
 * AnatomyScene — cinematic hero canvas.
 *
 * Rendering stops entirely when the hero is off-screen or the tab is hidden.
 */
const AnatomyScene = ({
  controls,
  mode,
  zoom,
  active,
  onHeartSelect,
  onReady,
  onError,
}: AnatomySceneProps) => {
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, FULL_BODY_Z], fov: 35, near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ gl }) => {
        // Explicitly transparent clear so the hero backdrop shows behind the hologram.
        gl.setClearColor(0x000000, 0);

        // Losing the GPU context falls back to the static render instead of a blank box.
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onError();
          },
          { once: true }
        );
      }}
    >
      <FirstFrame onReady={onReady} />
      <CameraRig mode={mode} zoom={zoom} />
      <Suspense fallback={null}>
        <HologramBody controls={controls} />
      </Suspense>
      <BeatingHeart onSelect={onHeartSelect} />
      <AmbientParticles />
    </Canvas>
  );
};

export default AnatomyScene;
