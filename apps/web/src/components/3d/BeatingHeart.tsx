import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { heartbeatPulse } from '../../lib/heartbeat';

/** Chest position of the heart, in the body plane's local space. */
export const HEART_POSITION: [number, number, number] = [0.012, 0.255, 0.02];

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uPulse;
  uniform float uHover;

  void main() {
    float d = length(vUv - 0.5);
    float core = smoothstep(0.5, 0.03, d);
    float halo = pow(core, 2.4);
    vec3 deep = vec3(0.85, 0.09, 0.2);
    vec3 hot = vec3(1.0, 0.55, 0.55);
    vec3 color = mix(deep, hot, core * 0.75);
    float alpha = halo * (0.26 + uPulse * 0.55 + uHover * 0.25);
    gl_FragColor = vec4(color * (1.0 + uPulse * 0.5), alpha);
  }
`;

interface BeatingHeartProps {
  onSelect: () => void;
}

/**
 * BeatingHeart — a soft, anatomically placed glow driven by the shared
 * heartbeat curve, plus a raycast target for selecting the heart.
 */
export const BeatingHeart = ({ onSelect }: BeatingHeartProps) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uPulse: { value: 0 },
          uHover: { value: 0 },
        },
      }),
    []
  );

  const glow = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const pulse = heartbeatPulse(state.clock.elapsedTime);
    material.uniforms.uPulse.value = pulse;
    material.uniforms.uHover.value += ((hovered ? 1 : 0) - material.uniforms.uHover.value) * 0.12;

    if (glow.current) {
      const s = 0.95 + pulse * 0.14;
      glow.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={HEART_POSITION}>
      <mesh ref={glow}>
        <planeGeometry args={[0.42, 0.42]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* Raycast target — invisible, sized to the chest. */}
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = '';
        }}
      >
        <planeGeometry args={[0.3, 0.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
};
