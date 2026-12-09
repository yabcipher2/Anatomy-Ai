import { Canvas, type RootState } from '@react-three/fiber';
import { useCallback, type ReactNode } from 'react';

interface AnatomyCanvasProps {
  children: ReactNode;
  /** When false the render loop stops (panel off-screen or tab hidden). */
  active: boolean;
  /** Called once on WebGL context loss so the host can recover. */
  onContextLost: () => void;
  /** Called when the renderer is created (the canvas is ready to present). */
  onReady?: () => void;
  dpr?: [number, number];
  shadows?: boolean;
}

const handleCreated = (
  state: RootState,
  onContextLost: () => void,
  onReady?: () => void
): void => {
  const canvas = state.gl.domElement;
  onReady?.();

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      // Prevent the default so the browser keeps the canvas restorable; the
      // host remounts the scene, which is the recovery path.
      event.preventDefault();

      // React Three Fiber forces a context loss of its own when the canvas
      // unmounts (viewport change, tab teardown). Only a loss on a canvas that
      // is still attached to the document is a real failure.
      window.setTimeout(() => {
        if (!canvas.isConnected) return;
        onContextLost();
      }, 300);
    },
    { once: true }
  );
};

/**
 * AnatomyCanvas — the only place a React Three Fiber `<Canvas>` is created for
 * anatomy content. Keeps renderer settings, context-loss handling and the
 * on-demand render loop in one reusable component.
 */
export const AnatomyCanvas = ({
  children,
  active,
  onContextLost,
  onReady,
  dpr = [1, 1.75],
  shadows = true,
}: AnatomyCanvasProps) => {
  const created = useCallback(
    (state: RootState) => handleCreated(state, onContextLost, onReady),
    [onContextLost, onReady]
  );

  return (
    <Canvas
      dpr={dpr}
      // "demand" still presents the first frame (so the viewer can report
      // readiness) but stops the loop while the panel is off-screen.
      frameloop={active ? 'always' : 'demand'}
      shadows={shadows}
      camera={{ position: [0, 0.08, 3.15], fov: 38, near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
      onCreated={created}
    >
      {children}
    </Canvas>
  );
};
