import { OrbitControls } from '@react-three/drei';
import { useRef, useEffect } from 'react';

interface Controls3DProps {
  onReset?: () => void;
  enableZoom?: boolean;
  enablePan?: boolean;
}

/**
 * Controls3D - Reusable orbit controls for 3D interaction
 * Provides rotation, zoom, and pan functionality
 * Can be reused for all anatomical models
 */
export const Controls3D = ({
  onReset,
  enableZoom = true,
  enablePan = true,
}: Controls3DProps) => {
  const controlsRef = useRef(null);

  useEffect(() => {
    // Reset camera on mount
    if (controlsRef.current) {
      onReset?.();
    }
  }, [onReset]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={enableZoom}
      enablePan={enablePan}
      enableRotate={true}
      zoomSpeed={0.6}
      rotateSpeed={0.8}
      panSpeed={0.8}
      autoRotate={false}
      minDistance={1}
      maxDistance={10}
    />
  );
};
