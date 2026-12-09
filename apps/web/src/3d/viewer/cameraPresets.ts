/**
 * Anatomical camera presets.
 *
 * One place for the viewing directions, the OrbitControls limits and the
 * framing maths, so the scene and the toolbar cannot disagree.
 *
 * Orientation is not guessed: the skeleton GLB was exported from BodyParts3D
 * and documented in `docs/ANATOMY-3D-ASSETS.md` §3.11 — Y-up, the anterior
 * surface towards +Z, and the anatomical left on +X (BodyParts3D's +X is the
 * anatomical left, exported without mirroring). A view is therefore a spherical
 * angle around the orbit target:
 *
 *   anterior  → camera on +Z, looking towards −Z at the front of the body
 *   posterior → camera on −Z, looking at the back
 *   left      → camera on +X, looking at the anatomical left side
 *   right     → camera on −X, looking at the anatomical right side
 *   superior  → camera above, looking down
 *   inferior  → camera below, looking up
 *
 * Superior and inferior sit exactly on the OrbitControls polar clamp instead of
 * straight up/down: anything steeper would be pushed back by the controls and
 * visibly snap, while this angle keeps the body readable in a single frame.
 */
import * as THREE from 'three';
import type { AnchorMap } from './labelAnchors';

export type CameraDirection = 'anterior' | 'posterior' | 'left' | 'right' | 'superior' | 'inferior';

export interface CameraRequest {
  /** Monotonic id: the same request object is ignored, a repeat click is not. */
  id: number;
  /** Rotation to apply, or null to keep the current viewing direction. */
  direction: CameraDirection | null;
  /** Concrete slugs to frame. Empty/null frames the whole model. */
  focusSlugs?: readonly string[] | null;
  /** Return to the default full-body camera (position and target). */
  reset?: boolean;
}

/** The camera `AnatomyCanvas` starts with, restored by "Reset view". */
export const DEFAULT_CAMERA_POSITION: readonly [number, number, number] = [0, 0.08, 3.15];
export const DEFAULT_DISTANCE = 3.15;

/** OrbitControls distance clamp. Presets stay inside it, so they never spring. */
export const DISTANCE_LIMITS = { min: 1.7, max: 6 } as const;

/** OrbitControls polar clamp (radians from +Y). Superior/inferior use these. */
export const POLAR_LIMITS = { min: 0.22, max: Math.PI - 0.22 } as const;

const HALF_PI = Math.PI / 2;

export const DIRECTION_ANGLES: Record<CameraDirection, { theta: number; phi: number }> = {
  anterior: { theta: 0, phi: HALF_PI },
  posterior: { theta: Math.PI, phi: HALF_PI },
  /** Anatomical left is +X, i.e. theta = +90° (x = r·sin φ·sin θ). */
  left: { theta: HALF_PI, phi: HALF_PI },
  right: { theta: -HALF_PI, phi: HALF_PI },
  superior: { theta: 0, phi: POLAR_LIMITS.min },
  inferior: { theta: 0, phi: POLAR_LIMITS.max },
};

/** Per-slug geometry bounds in the viewer's normalised model space. */
export interface ModelBounds {
  /** Whole model, already scaled and centred like the rendered group. */
  overall: THREE.Box3;
  /** Union of the meshes mapped to one structure slug (left + right). */
  bySlug: Map<string, THREE.Box3>;
  /** Real mesh centres per structure, for the DOM label layer. */
  anchors: AnchorMap;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Keeps the current viewing direction (used when a region shortcut changes what
 * is framed): only the polar angle is clamped into the controls' range.
 */
export const currentDirectionAngles = (
  position: THREE.Vector3,
  target: THREE.Vector3
): { theta: number; phi: number } => {
  const spherical = new THREE.Spherical().setFromVector3(position.clone().sub(target));
  return {
    theta: spherical.theta,
    phi: clamp(spherical.phi, POLAR_LIMITS.min, POLAR_LIMITS.max),
  };
};

export const offsetFromAngles = (
  angles: { theta: number; phi: number },
  distance: number,
  target: THREE.Vector3
): THREE.Vector3 =>
  new THREE.Vector3(
    target.x + distance * Math.sin(angles.phi) * Math.sin(angles.theta),
    target.y + distance * Math.cos(angles.phi),
    target.z + distance * Math.sin(angles.phi) * Math.cos(angles.theta)
  );

/** Union of the boxes of `slugs`, or null when none of them has geometry. */
export const boundsForSlugs = (
  bounds: ModelBounds,
  slugs: readonly string[]
): THREE.Box3 | null => {
  const box = new THREE.Box3();
  let found = false;
  for (const slug of slugs) {
    const slugBox = bounds.bySlug.get(slug);
    if (!slugBox) continue;
    box.union(slugBox);
    found = true;
  }
  return found ? box : null;
};

/**
 * Distance at which a sphere of `radius` fills the shorter screen axis, with a
 * little breathing room, clamped to the controls' own limits.
 */
export const fitDistance = (radius: number, camera: THREE.PerspectiveCamera): number => {
  if (!Number.isFinite(radius) || radius <= 0) return DEFAULT_DISTANCE;
  const verticalFov = THREE.MathUtils.degToRad(camera.fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * Math.max(camera.aspect, 0.1));
  const narrower = Math.min(verticalFov, horizontalFov);
  const distance = (radius / Math.sin(narrower / 2)) * 1.15;
  return clamp(distance, DISTANCE_LIMITS.min, DISTANCE_LIMITS.max);
};
