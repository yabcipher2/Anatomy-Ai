import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';

export interface HeroSceneControls {
  /** Manual offset added by dragging, in radians. */
  spin: number;
  paused: boolean;
}

const BODY_WIDTH = 1.02;
const BODY_HEIGHT = 1.53;

/** Total turntable arc. Kept bounded because the hero uses a rendered front view. */
export const MAX_SPIN = 0.95;

const layers = [
  { z: 0, opacity: 1, scale: 1 },
  { z: -0.05, opacity: 0.32, scale: 1.012 },
  { z: -0.11, opacity: 0.16, scale: 1.024 },
  { z: -0.18, opacity: 0.08, scale: 1.038 },
];

interface HologramBodyProps {
  controls: React.RefObject<HeroSceneControls>;
}

/**
 * HologramBody — the anatomical render is composited as a depth stack so the
 * model gains real parallax and volume when the camera arcs around it.
 */
export const HologramBody = ({ controls }: HologramBodyProps) => {
  const texture = useLoader(THREE.TextureLoader, '/images/anatomy-body.jpg');
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    const t = state.clock.elapsedTime;
    const idle = controls.current?.paused ? 0 : Math.sin(t * 0.22) * 0.42;
    const target = THREE.MathUtils.clamp(idle + (controls.current?.spin ?? 0), -MAX_SPIN, MAX_SPIN);

    // Critically damped follow: ~1s settle, no jitter.
    const k = 1 - Math.pow(0.0005, Math.min(delta, 0.1));
    node.rotation.y += (target - node.rotation.y) * k;

    // Restrained breathing.
    const breathe = 1 + Math.sin(t * 1.15) * 0.006;
    node.scale.set(breathe, breathe, 1);
  });

  return (
    <group ref={group}>
      {layers.map((layer) => (
        <mesh key={layer.z} position={[0, 0, layer.z]} scale={[layer.scale, layer.scale, 1]}>
          <planeGeometry args={[BODY_WIDTH, BODY_HEIGHT]} />
          <meshBasicMaterial
            map={texture}
            transparent
            opacity={layer.opacity}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

const PARTICLE_COUNT = 72;

/** Soft cyan motes drifting behind the model. */
export const AmbientParticles = () => {
  const positions = useMemo(() => {
    const array = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      array[i * 3] = (Math.random() - 0.5) * 1.9;
      array[i * 3 + 1] = (Math.random() - 0.5) * 1.9;
      array[i * 3 + 2] = -0.35 - Math.random() * 0.6;
    }
    return array;
  }, []);

  const ref = useRef<THREE.Points>(null);
  const speeds = useMemo(
    () => Array.from({ length: PARTICLE_COUNT }, () => 0.02 + Math.random() * 0.035),
    []
  );

  useFrame((_, delta) => {
    const node = ref.current;
    if (!node) return;
    const attr = node.geometry.getAttribute('position') as THREE.BufferAttribute;
    const array = attr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const y = i * 3 + 1;
      array[y] += speeds[i] * delta;
      if (array[y] > 0.98) array[y] = -0.98;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.012}
        color="#7dd3fc"
        transparent
        opacity={0.6}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
