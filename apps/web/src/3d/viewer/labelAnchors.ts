/**
 * Label anchors.
 *
 * A label's anchor is never authored or guessed: it is the centre of the real
 * mesh (or of both left/right meshes) that the asset manifest already maps to a
 * published structure. That is why a callout cannot point at a structure the
 * model does not contain.
 */
import * as THREE from 'three';

export interface StructureAnchor {
  /** One point per mapped mesh (a paired bone contributes two), model space. */
  points: THREE.Vector3[];
  /** Longest side of the structure's geometry, used to rank label importance. */
  radius: number;
}

export type AnchorMap = Map<string, StructureAnchor>;

/** What the 3D scene publishes for the DOM label layer. */
export interface LabelProjection {
  camera: THREE.PerspectiveCamera | null;
  anchors: AnchorMap | null;
}

/**
 * The scene writes into this handle; the DOM label layer reads it every frame.
 * A plain `{ current }` shape keeps it compatible with a React ref regardless
 * of the installed React types.
 */
export interface LabelProjectionHandle {
  current: LabelProjection | null;
}

/**
 * The anchor on the camera-facing side: for a left/right pair this is the mesh
 * nearest the viewer, so the callout always points at the visible bone.
 */
export const nearestAnchor = (
  anchor: StructureAnchor | undefined,
  camera: THREE.Camera
): THREE.Vector3 | null => {
  if (!anchor || anchor.points.length === 0) return null;
  let best = anchor.points[0];
  let bestDistance = Infinity;
  for (const point of anchor.points) {
    const distance = point.distanceToSquared(camera.position);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = point;
    }
  }
  return best;
};
