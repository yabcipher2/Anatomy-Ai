import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { AnatomyModelSelection } from './modelResolver';
import type { ModelBounds } from './cameraPresets';
import type { AnchorMap } from './labelAnchors';

/** Longest model dimension after normalization, in scene units. */
const TARGET_SIZE = 1.9;
const SELECTION_EMISSIVE = 0x22d3ee;

interface AnatomyModelLoaderProps {
  url: string;
  /** glTF node name -> structure slug, from the asset manifest. */
  nodeMap?: Record<string, string>;
  /** Highlight the mesh whose resolved slug matches. */
  selectedStructureSlug?: string | null;
  /**
   * Extra slugs to highlight alongside the selected one. Used when a group
   * node (for example "Skull") is selected: its descendant bone meshes light
   * up even though no mesh carries the group's own slug.
   */
  highlightSlugs?: readonly string[];
  /**
   * Slugs hidden in this viewer instance. Meshes whose slug appears here are
   * not drawn; the model itself is untouched, so another viewer that renders
   * the same file keeps its own visibility.
   */
  hiddenSlugs?: readonly string[];
  /**
   * When set, only meshes whose slug appears here are drawn. The page resolves
   * a region into the concrete slugs of its branch, so isolation also works for
   * groups that own no mesh. Every other mesh (including unmapped ones) hides.
   */
  isolateSlugs?: readonly string[];
  /**
   * Reports the model's per-structure bounds (already scaled and centred like
   * the rendered group) so camera presets can frame a region without guessing.
   */
  onBounds?: (bounds: ModelBounds) => void;
  onSelect?: (selection: AnatomyModelSelection) => void;
  /** 0–100 loading progress for the host overlay. */
  onProgress?: (percent: number) => void;
  /** Called after the model is in the scene and rendered once. */
  onLoaded?: () => void;
}

/** Reports drei's loader progress to the DOM overlay outside the canvas. */
export const AnatomyModelProgress = ({ onProgress }: { onProgress?: (percent: number) => void }) => {
  const { progress } = useProgress();

  useEffect(() => {
    onProgress?.(progress);
  }, [progress, onProgress]);

  return null;
};

const readMaterialList = (material: THREE.Material | THREE.Material[]): THREE.Material[] =>
  Array.isArray(material) ? material : [material];

/**
 * AnatomyModelLoader — renders one glTF/GLB model.
 *
 * - Preserves the authored hierarchy and every object name.
 * - Clones the cached scene so two viewers never share transforms, and clones
 *   materials so selection highlight cannot leak into the drei cache.
 * - Normalises the model to a fixed size and centres it, so any correctly
 *   authored model frames identically without per-model camera tweaks.
 * - Disposes only the clones it owns; the downloaded geometry stays cached, so
 *   reopening a viewer does not re-download the file.
 */
export const AnatomyModelLoader = ({
  url,
  nodeMap,
  selectedStructureSlug,
  highlightSlugs,
  hiddenSlugs,
  isolateSlugs,
  onBounds,
  onSelect,
  onLoaded,
}: AnatomyModelLoaderProps) => {
  const { scene } = useGLTF(url, true);
  const invalidate = useThree((state) => state.invalidate);
  const [hovered, setHovered] = useState(false);
  const disposed = useRef(false);
  const highlightSet = useMemo(() => new Set(highlightSlugs ?? []), [highlightSlugs]);
  const hiddenSet = useMemo(() => new Set(hiddenSlugs ?? []), [hiddenSlugs]);
  const isolateSet = useMemo(
    () => (isolateSlugs ? new Set(isolateSlugs) : null),
    [isolateSlugs]
  );

  const prepared = useMemo(() => {
    const object = scene.clone(true);
    object.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(object);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const longest = Math.max(size.x, size.y, size.z);
    const scale = longest > 0 && Number.isFinite(longest) ? TARGET_SIZE / longest : 1;
    const offset = center.clone().multiplyScalar(-scale);

    const mappedSlugs: (string | undefined)[] = [];
    // Model space -> the normalised space the group renders in (uniform scale
    // about the model centre), so a box measured here matches the geometry.
    const normalise = (source: THREE.Box3) =>
      new THREE.Box3(
        source.min.clone().multiplyScalar(scale).add(offset),
        source.max.clone().multiplyScalar(scale).add(offset)
      );
    const bySlug = new Map<string, THREE.Box3>();
    // Label anchors are taken from the real meshes, one point per mesh, so a
    // callout can only ever point at geometry that exists in this file.
    const anchors: AnchorMap = new Map();

    object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Own the materials so highlighting never mutates the cached original.
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((entry) => entry.clone())
        : mesh.material.clone();

      const slug = nodeMap?.[mesh.name] ?? nodeMap?.[child.parent?.name ?? ''];
      if (slug) mesh.userData.structureSlug = slug;
      mappedSlugs.push(slug);

      if (slug) {
        // Left and right meshes map to one record, so their boxes are merged.
        const meshBox = normalise(new THREE.Box3().setFromObject(mesh));
        const existing = bySlug.get(slug);
        if (existing) existing.union(meshBox);
        else bySlug.set(slug, meshBox);

        const size = meshBox.getSize(new THREE.Vector3());
        const centre = meshBox.getCenter(new THREE.Vector3());
        const anchor = anchors.get(slug);
        if (anchor) {
          anchor.points.push(centre);
          anchor.radius = Math.max(anchor.radius, size.x, size.y, size.z);
        } else {
          anchors.set(slug, {
            points: [centre],
            radius: Math.max(size.x, size.y, size.z),
          });
        }
      }

      readMaterialList(mesh.material).forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        if (standard.emissive) {
          material.userData.baseEmissive = standard.emissive.getHex();
        }
      });
    });

    // When every mesh belongs to one slug, that structure *is* the whole model
    // (a single-surface organ such as the brain). Tinting all of it points at
    // nothing and hides the material's textures, so the highlight is skipped.
    const fullModelSlug =
      mappedSlugs.length > 0 && mappedSlugs.every((slug) => slug && slug === mappedSlugs[0])
        ? mappedSlugs[0]
        : undefined;

    return {
      object,
      scale,
      offset,
      fullModelSlug,
      bounds: { overall: normalise(box), bySlug, anchors } satisfies ModelBounds,
    };
  }, [scene, nodeMap]);

  // Publish the measured bounds once per prepared model, for the camera rig.
  useEffect(() => {
    onBounds?.(prepared.bounds);
  }, [prepared, onBounds]);

  // Release only what this component allocated (cloned materials/meshes).
  useEffect(() => {
    disposed.current = false;
    const { object } = prepared;

    return () => {
      disposed.current = true;
      object.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        readMaterialList(mesh.material).forEach((material) => material.dispose());
      });
    };
  }, [prepared]);

  // Selection highlight.
  useEffect(() => {
    prepared.object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;

      const slug = mesh.userData.structureSlug as string | undefined;
      const highlightsWholeModel =
        Boolean(selectedStructureSlug) && prepared.fullModelSlug === selectedStructureSlug;
      const selected =
        !highlightsWholeModel &&
        Boolean(slug) &&
        (slug === selectedStructureSlug || highlightSet.has(slug as string));

      readMaterialList(mesh.material).forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        if (!standard.emissive) return;
        const base = (material.userData.baseEmissive as number | undefined) ?? 0x000000;
        standard.emissive.setHex(selected ? SELECTION_EMISSIVE : base);
        standard.emissiveIntensity = selected ? 0.6 : 1;
      });
    });
    invalidate();
  }, [prepared, selectedStructureSlug, highlightSet, invalidate]);

  // Visibility. Always recomputed from the current state for every mesh, so a
  // reset restores even meshes hidden by an earlier state, and no node can stay
  // hidden by accident.
  useEffect(() => {
    prepared.object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;

      const slug = mesh.userData.structureSlug as string | undefined;
      mesh.visible = isolateSet
        ? Boolean(slug && isolateSet.has(slug))
        : !(slug && hiddenSet.has(slug));
    });
    invalidate();
  }, [prepared, hiddenSet, isolateSet, invalidate]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useEffect(() => {
    if (disposed.current) return;
    const id = requestAnimationFrame(() => onLoaded?.());
    return () => cancelAnimationFrame(id);
  }, [onLoaded]);

  const handleSelect = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const mesh = event.object as THREE.Mesh;
    onSelect?.({
      name: mesh.name || mesh.parent?.name || 'mesh',
      structureSlug: mesh.userData.structureSlug as string | undefined,
    });
  };

  return (
    <group scale={prepared.scale} position={prepared.offset}>
      <primitive
        object={prepared.object}
        onClick={handleSelect}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      />
    </group>
  );
};
