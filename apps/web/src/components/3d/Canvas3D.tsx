import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';

interface Canvas3DProps {
  children: ReactNode;
  style?: React.CSSProperties;
  gl?: any;
  camera?: any;
}

/**
 * Canvas3D - Reusable 3D viewer wrapper
 * Wraps React Three Fiber Canvas with sensible defaults
 * Can be reused for other organs and anatomical structures
 */
export const Canvas3D = ({ children, style, gl, camera, ...props }: Canvas3DProps) => {
  return (
    <Canvas
      camera={camera || { position: [0, 0, 3], fov: 75 }}
      gl={gl || { antialias: true, alpha: true, stencil: false }}
      style={style || { width: '100%', height: '100%' }}
      {...props}
    >
      {children}
    </Canvas>
  );
};
