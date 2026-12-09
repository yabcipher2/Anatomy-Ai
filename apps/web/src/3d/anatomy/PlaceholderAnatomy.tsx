import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * PlaceholderAnatomy — a neutral, deliberately non-anatomical mannequin.
 *
 * It exists so rotation, zoom, framing and layout can be built and verified
 * without pretending to be an anatomical model. It must never be described as
 * anatomy in the UI. When a licensed GLB is added, `LicensedModel` replaces it
 * and this component is no longer rendered.
 */

const BODY = '#2f6f9f';
const SUIT = '#24507a';

const Limb = ({
  position,
  radius,
  length,
  rotation = [0, 0, 0],
  color = BODY,
}: {
  position: [number, number, number];
  radius: number;
  length: number;
  rotation?: [number, number, number];
  color?: string;
}) => (
  <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <capsuleGeometry args={[radius, length, 6, 14]} />
    <meshStandardMaterial
      color={color}
      roughness={0.42}
      metalness={0.28}
      transparent
      opacity={0.95}
    />
  </mesh>
);

interface PlaceholderAnatomyProps {
  /** Disabled when the user prefers reduced motion. */
  animate?: boolean;
}

export const PlaceholderAnatomy = ({ animate = true }: PlaceholderAnatomyProps) => {
  const group = useRef<THREE.Group>(null);

  // Very small idle sway: proves the loop is live without implying anatomy.
  useFrame((state) => {
    if (!group.current || !animate) return;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.008;
  });

  return (
    <group ref={group} position={[0, 0.02, 0]} name="placeholder.anatomy">
      {/* Head and neck */}
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow name="placeholder.head">
        <sphereGeometry args={[0.115, 24, 20]} />
        <meshStandardMaterial color={BODY} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.755, 0]} castShadow name="placeholder.neck">
        <cylinderGeometry args={[0.048, 0.055, 0.1, 16]} />
        <meshStandardMaterial color={SUIT} roughness={0.45} metalness={0.25} />
      </mesh>

      {/* Torso and pelvis */}
      <mesh
        position={[0, 0.43, 0]}
        scale={[1, 1, 0.62]}
        castShadow
        receiveShadow
        name="placeholder.torso"
      >
        <capsuleGeometry args={[0.185, 0.3, 8, 20]} />
        <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh
        position={[0, 0.13, 0]}
        scale={[1, 1, 0.68]}
        castShadow
        receiveShadow
        name="placeholder.pelvis"
      >
        <capsuleGeometry args={[0.155, 0.1, 6, 18]} />
        <meshStandardMaterial color={SUIT} roughness={0.45} metalness={0.3} />
      </mesh>

      {/* Chest marker: a small, obviously synthetic ring, not an organ. */}
      <mesh position={[0, 0.53, 0.115]} name="placeholder.chest-marker">
        <torusGeometry args={[0.035, 0.004, 8, 32]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#22d3ee"
          emissiveIntensity={0.9}
          roughness={0.3}
          metalness={0}
        />
      </mesh>

      {/* Arms */}
      <Limb position={[-0.235, 0.55, 0]} radius={0.048} length={0.3} rotation={[0, 0, 0.14]} />
      <Limb position={[0.235, 0.55, 0]} radius={0.048} length={0.3} rotation={[0, 0, -0.14]} />
      <Limb position={[-0.275, 0.19, 0]} radius={0.04} length={0.3} rotation={[0, 0, 0.05]} />
      <Limb position={[0.275, 0.19, 0]} radius={0.04} length={0.3} rotation={[0, 0, -0.05]} />
      <mesh position={[-0.29, -0.02, 0.01]} castShadow name="placeholder.hand-left">
        <sphereGeometry args={[0.05, 14, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0.29, -0.02, 0.01]} castShadow name="placeholder.hand-right">
        <sphereGeometry args={[0.05, 14, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.45} metalness={0.25} />
      </mesh>

      {/* Legs */}
      <Limb position={[-0.085, -0.15, 0]} radius={0.072} length={0.26} />
      <Limb position={[0.085, -0.15, 0]} radius={0.072} length={0.26} />
      <Limb position={[-0.09, -0.55, 0]} radius={0.055} length={0.28} />
      <Limb position={[0.09, -0.55, 0]} radius={0.055} length={0.28} />
      <mesh position={[-0.09, -0.79, 0.045]} castShadow name="placeholder.foot-left">
        <boxGeometry args={[0.095, 0.05, 0.22]} />
        <meshStandardMaterial color={SUIT} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0.09, -0.79, 0.045]} castShadow name="placeholder.foot-right">
        <boxGeometry args={[0.095, 0.05, 0.22]} />
        <meshStandardMaterial color={SUIT} roughness={0.5} metalness={0.2} />
      </mesh>
    </group>
  );
};
