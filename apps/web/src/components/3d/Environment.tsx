import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import * as THREE from 'three';

/**
 * Environment - Reusable lighting and scene setup
 * Provides professional medical visualization lighting
 * Can be reused for all organs and structures
 */
export const Environment = () => {
  const { scene } = useThree();

  useEffect(() => {
    // Set scene background
    scene.background = new THREE.Color(0xf5f5f5);
    scene.fog = new THREE.Fog(0xf5f5f5, 10, 20);
  }, [scene]);

  return (
    <>
      {/* Ambient light for overall illumination */}
      <ambientLight intensity={0.6} color={0xffffff} />

      {/* Key light from front-right */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        color={0xffffff}
        castShadow
      />

      {/* Fill light from left */}
      <directionalLight
        position={[-5, 3, 5]}
        intensity={0.4}
        color={0xe0f0ff}
      />

      {/* Back light for depth */}
      <directionalLight
        position={[0, -3, -5]}
        intensity={0.3}
        color={0xffccaa}
      />

      {/* Point light for accent */}
      <pointLight
        position={[0, 5, 0]}
        intensity={0.2}
        color={0xffffff}
      />
    </>
  );
};
