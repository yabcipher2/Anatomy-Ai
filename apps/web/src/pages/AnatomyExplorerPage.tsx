import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Boxes, CloudOff, Heart as HeartIcon } from 'lucide-react';
import type { AnatomicalStructure } from '../types';
import {
  useStructureChildren,
  useStructureDetail,
  useStructureHierarchy,
} from '../hooks/queries/useStructures';
import { getFallbackStructures } from '../data/anatomyFallback';
import { AnatomyViewer } from '../3d/viewer';
import type { AnatomyModelSelection } from '../3d/viewer/modelResolver';
import type { CameraDirection, CameraRequest } from '../3d/viewer/cameraPresets';
import { getAnatomyAsset } from '../3d/anatomy/anatomyAssets';
import { StructurePanel } from '../components/3d/StructurePanel';
import { AnatomyVisibilityBar } from '../components/3d/AnatomyVisibilityBar';
import { AnatomyCameraBar, type RegionFocus } from '../components/3d/AnatomyCameraBar';
import type { AnatomyLabelItem } from '../components/3d/AnatomyLabelOverlay';
import {
  InfoPanel,
  type StructureDetail,
  type StructureRelation,
} from '../components/3d/InfoPanel';

interface HierarchyNode {
  id: string;
  name: string;
  slug: string;
  scaleLevel?: string;
  defaultColor?: string;
  sortOrder?: number;
  children?: HierarchyNode[];
}

type ExplorerStructure = AnatomicalStructure & { depth?: number };

/** Depth-first list of a hierarchy branch, keeping each node's nesting level. */
const flattenHierarchy = (
  nodes: HierarchyNode[],
  depth: number,
  out: ExplorerStructure[] = []
): ExplorerStructure[] => {
  for (const node of nodes) {
    out.push({ ...(node as unknown as AnatomicalStructure), depth });
    if (node.children?.length) flattenHierarchy(node.children, depth + 1, out);
  }
  return out;
};

/** A node's own slug plus every descendant slug. */
const collectBranchSlugs = (node: HierarchyNode, out: string[] = []): string[] => {
  out.push(node.slug);
  node.children?.forEach((child) => collectBranchSlugs(child, out));
  return out;
};

const findHierarchyNode = (nodes: HierarchyNode[], slug: string): HierarchyNode | undefined => {
  for (const node of nodes) {
    if (node.slug === slug) return node;
    const found = node.children ? findHierarchyNode(node.children, slug) : undefined;
    if (found) return found;
  }
  return undefined;
};

/** Root-to-node chain, used for the "Location" breadcrumb and for siblings. */
const findHierarchyPath = (
  nodes: HierarchyNode[],
  slug: string,
  trail: HierarchyNode[] = []
): HierarchyNode[] | null => {
  for (const node of nodes) {
    const next = [...trail, node];
    if (node.slug === slug) return next;
    const found = node.children ? findHierarchyPath(node.children, slug, next) : null;
    if (found) return found;
  }
  return null;
};

/**
 * AnatomyExplorerPage - protected, slug-driven 3D anatomy explorer.
 *
 * Serves every anatomical system through `/anatomy/explorer/:slug`. The heart
 * keeps its existing route, API contract and structure hierarchy. When the API
 * is unreachable the page falls back to a clearly labelled offline reference
 * list instead of failing.
 */
export const AnatomyExplorerPage = () => {
  const { slug = 'heart' } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();

  const { data, isLoading, error } = useStructureChildren(slug, i18n.language);
  // The children endpoint returns direct children only, which would stop the
  // skeleton at "Axial Skeleton". Systems that nest deeper are navigated from
  // the full hierarchy instead.
  const { data: hierarchy, isLoading: hierarchyLoading } = useStructureHierarchy(
    slug,
    i18n.language
  );
  const [selectedStructure, setSelectedStructure] = useState<AnatomicalStructure | null>(null);

  // Visibility is expressed in structure slugs the hierarchy already uses, so no
  // new records and no schema change: a hidden group simply hides its branch.
  // State lives with this page, so it never leaks into another view or route.
  const [hiddenSlugs, setHiddenSlugs] = useState<string[]>([]);
  const [isolatedSlug, setIsolatedSlug] = useState<string | null>(null);

  // Camera state is page-level too, and deliberately separate from visibility:
  // a preset never hides a bone, a reset of visibility never moves the camera.
  const [cameraRequest, setCameraRequest] = useState<CameraRequest | null>(null);
  const [activeDirection, setActiveDirection] = useState<CameraDirection | null>('anterior');
  const [focusedRegion, setFocusedRegion] = useState<RegionFocus | null>(null);
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const cameraRequestId = useRef(0);

  // Callouts: every label in the selected branch, only the selection, or none.
  const [labelMode, setLabelMode] = useState<'off' | 'all' | 'selected'>('all');

  const asset = useMemo(() => getAnatomyAsset(slug), [slug]);
  // A 404 means "nothing published", not "offline"; only transport/5xx errors
  // justify the offline reference list.
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  const offline = Boolean(error) && (!status || status >= 500);
  const fallback = useMemo(() => getFallbackStructures(slug), [slug]);

  const hasChildren = Boolean(data && data.length > 0);
  // Some organs are modelled as a single continuous surface (the brain is one
  // mesh), so they have no child records. The root is then the structure the
  // model represents, and it must still be listed and selectable.
  const { data: rootStructure, isLoading: rootLoading } = useStructureDetail(
    !offline && !isLoading && !hasChildren ? slug : undefined,
    i18n.language
  );

  const hierarchyRoot = useMemo<HierarchyNode | undefined>(() => {
    const payload = hierarchy as unknown as { root?: HierarchyNode } | undefined;
    return payload?.root;
  }, [hierarchy]);

  const hierarchyStructures = useMemo<ExplorerStructure[]>(() => {
    const children = hierarchyRoot?.children ?? [];
    // Flat organs keep the single-level children list and its fallbacks.
    if (!children.some((child) => (child.children?.length ?? 0) > 0)) return [];
    return [
      { ...(hierarchyRoot as unknown as AnatomicalStructure), depth: 0 },
      ...flattenHierarchy(children, 1),
    ];
  }, [hierarchyRoot]);

  const structures = useMemo<ExplorerStructure[]>(() => {
    if (hierarchyStructures.length > 0) return hierarchyStructures;
    if (hasChildren) return data ?? [];
    if (offline) return fallback;
    if (rootStructure) return [rootStructure];
    return [];
  }, [data, hasChildren, hierarchyStructures, offline, fallback, rootStructure]);

  const listLoading = hasChildren ? isLoading : isLoading || rootLoading;

  // True once the visitor picked a row or a mesh; until then the page may
  // replace its automatic choice (for example when the hierarchy arrives after
  // the shallow children list and the root becomes available).
  const userPicked = useRef(false);

  const selectStructure = useCallback((structure: AnatomicalStructure) => {
    userPicked.current = true;
    setSelectedStructure(structure);
  }, []);

  // Reset selection, visibility and camera framing when the system changes.
  useEffect(() => {
    userPicked.current = false;
    setSelectedStructure(null);
    setHiddenSlugs([]);
    setIsolatedSlug(null);
    setCameraRequest(null);
    setActiveDirection('anterior');
    setFocusedRegion(null);
    setCameraNotice(null);
  }, [slug]);

  useEffect(() => {
    // While the hierarchy is being fetched (initial load, or a refetch after a
    // language change) `structures` can briefly hold only the shallow children
    // list. That partial list does not contain a deep selection such as the
    // femur, so auto-choosing from it would silently replace the user's pick
    // with the first child. Wait for the complete list instead.
    if (hierarchyLoading || structures.length === 0) return;

    const current = selectedStructure;
    const stillValid = Boolean(current && structures.some((structure) => structure.id === current.id));

    // Keep a deliberate choice, and keep the root once it is showing.
    if (stillValid && (userPicked.current || current?.slug === hierarchyRoot?.slug)) return;

    // The list changed under the selection (a refetch after switching language,
    // or the hierarchy arriving after the shallow children). Prefer the page's
    // own root when the full hierarchy is loaded, and forget the stale pick.
    if (!stillValid) userPicked.current = false;
    const preferred =
      structures.find((structure) => structure.slug === slug) ?? structures[0];
    if (preferred && current?.id !== preferred.id) setSelectedStructure(preferred);
  }, [structures, hierarchyLoading, hierarchyRoot, selectedStructure, slug]);

  // A language change refetches the same records in the new language, and the
  // stored selection would otherwise keep the old object (and its old text) for
  // as long as the id matches. Replace it with the refreshed row so the info
  // panel never shows stale English content after switching language.
  useEffect(() => {
    if (!selectedStructure) return;
    const refreshed = structures.find((structure) => structure.id === selectedStructure.id);
    if (refreshed && refreshed !== selectedStructure) setSelectedStructure(refreshed);
  }, [structures, selectedStructure]);

  // A group row ("Skull", "Upper Limbs") owns no mesh, so selecting it lights up
  // every bone in its branch. The root is left unhighlighted: tinting 201 meshes
  // would point at nothing.
  const highlightSlugs = useMemo<readonly string[] | undefined>(() => {
    if (!hierarchyRoot || !selectedStructure) return undefined;
    if (selectedStructure.slug === hierarchyRoot.slug) return undefined;
    const node = findHierarchyNode(hierarchyRoot.children ?? [], selectedStructure.slug);
    return node ? collectBranchSlugs(node) : undefined;
  }, [hierarchyRoot, selectedStructure]);

  // ---- Visibility (hide / show / isolate) --------------------------------
  // Only systems whose model maps many meshes to a nested hierarchy (the
  // skeleton) get these controls; a single-surface organ has nothing to hide.
  const visibilityEnabled = Boolean(
    asset.nodeMap && hierarchyRoot && hierarchyStructures.length > 0
  );
  // Camera presets and callouts work for every model that maps meshes to
  // structures (skeleton, liver, brain, kidney); only the region shortcuts and
  // the hide/isolate bar depend on a multi-level hierarchy.
  const cameraEnabled = Boolean(asset.nodeMap);

  /** A structure's own slug plus every descendant slug in the hierarchy. */
  const branchSlugs = useCallback(
    (target: string): string[] => {
      const node = hierarchyRoot ? findHierarchyNode([hierarchyRoot], target) : undefined;
      return node ? collectBranchSlugs(node) : [target];
    },
    [hierarchyRoot]
  );

  const mappedSlugs = useMemo(() => new Set(Object.values(asset.nodeMap ?? {})), [asset]);

  /** Hidden groups expanded to the concrete slugs the model maps. */
  const hiddenBranches = useMemo(() => {
    const set = new Set<string>();
    hiddenSlugs.forEach((stored) => branchSlugs(stored).forEach((slugValue) => set.add(slugValue)));
    return set;
  }, [hiddenSlugs, branchSlugs]);

  const isolateBranch = useMemo(
    () => (isolatedSlug ? new Set(branchSlugs(isolatedSlug)) : null),
    [isolatedSlug, branchSlugs]
  );

  /**
   * Every slug the viewer must not draw. Isolation is expressed here as well, so
   * a single prop describes the visible set and one reset clears it.
   */
  const hiddenSet = useMemo(() => {
    const set = new Set(hiddenBranches);
    if (isolateBranch) {
      mappedSlugs.forEach((slugValue) => {
        if (!isolateBranch.has(slugValue)) set.add(slugValue);
      });
    }
    return set;
  }, [hiddenBranches, isolateBranch, mappedSlugs]);

  const hiddenSlugList = useMemo(
    () => (visibilityEnabled ? [...hiddenSet] : undefined),
    [visibilityEnabled, hiddenSet]
  );
  const isolateSlugList = useMemo(
    () => (visibilityEnabled && isolateBranch ? [...isolateBranch] : undefined),
    [visibilityEnabled, isolateBranch]
  );

  /** Row indicator: a group reads hidden when all of its bones are hidden. */
  const visibilityBySlug = useMemo(() => {
    const map = new Map<string, boolean>();
    const walk = (nodes: HierarchyNode[]) => {
      nodes.forEach((node) => {
        const branch = collectBranchSlugs(node);
        const mapped = branch.filter((slugValue) => mappedSlugs.has(slugValue));
        map.set(
          node.slug,
          hiddenBranches.has(node.slug) ||
            (mapped.length > 0 && mapped.every((slugValue) => hiddenSet.has(slugValue)))
        );
        if (node.children?.length) walk(node.children);
      });
    };
    if (hierarchyRoot) walk([hierarchyRoot]);
    return map;
  }, [hierarchyRoot, hiddenBranches, hiddenSet, mappedSlugs]);

  const isStructureHidden = useCallback(
    (structure: AnatomicalStructure) =>
      visibilityEnabled && (visibilityBySlug.get(structure.slug) ?? false),
    [visibilityEnabled, visibilityBySlug]
  );

  const hiddenCount = useMemo(() => {
    let count = 0;
    mappedSlugs.forEach((slugValue) => {
      if (hiddenSet.has(slugValue)) count += 1;
    });
    return count;
  }, [mappedSlugs, hiddenSet]);

  const selectionIsRoot = Boolean(
    selectedStructure && hierarchyRoot && selectedStructure.slug === hierarchyRoot.slug
  );
  const selectedHidden = Boolean(
    selectedStructure && visibilityEnabled && visibilityBySlug.get(selectedStructure.slug)
  );
  const isolatedName = isolatedSlug
    ? structures.find((structure) => structure.slug === isolatedSlug)?.name ?? isolatedSlug
    : null;

  /** Row eye button: hides the branch, or shows it again when it is hidden. */
  const toggleStructureVisibility = useCallback(
    (structure: AnatomicalStructure) => {
      if (!visibilityEnabled) return;
      const branch = branchSlugs(structure.slug);
      const branchSet = new Set(branch);
      // A manual hide/show is a deliberate exit from isolation mode.
      setIsolatedSlug(null);
      setHiddenSlugs((previous) => {
        const active = new Set(
          previous.flatMap((stored) => branchSlugs(stored))
        );
        const fullyHidden = branch.every((slugValue) => active.has(slugValue));
        if (fullyHidden) {
          // Showing it must also drop an ancestor that was hiding it.
          return previous.filter(
            (stored) => !branchSlugs(stored).some((slugValue) => branchSet.has(slugValue))
          );
        }
        return previous.includes(structure.slug) ? previous : [...previous, structure.slug];
      });
    },
    [visibilityEnabled, branchSlugs]
  );

  const hideSelected = useCallback(() => {
    if (!selectedStructure || !visibilityEnabled || selectionIsRoot) return;
    setIsolatedSlug(null);
    setHiddenSlugs((previous) =>
      previous.includes(selectedStructure.slug) ? previous : [...previous, selectedStructure.slug]
    );
  }, [selectedStructure, visibilityEnabled, selectionIsRoot]);

  const showSelected = useCallback(() => {
    if (!selectedStructure || !visibilityEnabled) return;
    const slugValue = selectedStructure.slug;
    setIsolatedSlug(null);
    setHiddenSlugs((previous) =>
      previous.filter((stored) => !branchSlugs(stored).includes(slugValue))
    );
  }, [selectedStructure, visibilityEnabled, branchSlugs]);

  const isolateSelected = useCallback(() => {
    if (!selectedStructure || !visibilityEnabled || selectionIsRoot) return;
    setIsolatedSlug(selectedStructure.slug);
  }, [selectedStructure, visibilityEnabled, selectionIsRoot]);

  const showAll = useCallback(() => {
    setHiddenSlugs([]);
    setIsolatedSlug(null);
  }, []);

  // ---- Camera presets and region framing --------------------------------
  /**
   * Bones of a region that the viewer is actually drawing right now. This
   * mirrors the loader's rule exactly: isolation wins over an explicit hide, so
   * a bone that is both hidden and isolated is still on screen and must count.
   */
  const visibleRegionSlugs = useCallback(
    (region: RegionFocus): string[] =>
      branchSlugs(region).filter((slugValue) => {
        if (!mappedSlugs.has(slugValue)) return false;
        if (isolateBranch) return isolateBranch.has(slugValue);
        return !hiddenBranches.has(slugValue);
      }),
    [branchSlugs, mappedSlugs, isolateBranch, hiddenBranches]
  );

  /**
   * Sends one camera request. A request carries the concrete slugs to frame, so
   * the scene never has to know about the hierarchy, and the direction the user
   * is currently using is kept when only the region changes.
   */
  const requestCamera = useCallback(
    (direction: CameraDirection | null, region: RegionFocus | null, reset = false) => {
      if (!cameraEnabled) return;
      cameraRequestId.current += 1;
      const id = cameraRequestId.current;

      if (reset) {
        setFocusedRegion(null);
        setActiveDirection('anterior');
        setCameraNotice(null);
        setCameraRequest({ id, direction: null, focusSlugs: null, reset: true });
        return;
      }

      let focusSlugs: string[] | null = null;
      let notice: string | null = null;
      let nextRegion = region;

      if (region) {
        const visible = visibleRegionSlugs(region);
        if (visible.length > 0) {
          focusSlugs = visible;
        } else {
          // Framing a fully hidden region would point the camera at nothing, so
          // fall back to the whole skeleton and say why.
          nextRegion = null;
          notice = t('explorer3d.regionHiddenNotice');
        }
      }

      setFocusedRegion(nextRegion);
      setCameraNotice(notice);
      if (direction) setActiveDirection(direction);
      setCameraRequest({ id, direction, focusSlugs, reset: false });
    },
    [cameraEnabled, visibleRegionSlugs, t]
  );

  const changeDirection = useCallback(
    (direction: CameraDirection) => requestCamera(direction, focusedRegion),
    [requestCamera, focusedRegion]
  );

  const focusRegion = useCallback(
    (region: RegionFocus) => requestCamera(null, focusedRegion === region ? null : region),
    [requestCamera, focusedRegion]
  );

  const resetCamera = useCallback(() => requestCamera(null, null, true), [requestCamera]);

  /** The one action that resets both camera and visibility. */
  const resetCameraAndVisibility = useCallback(() => {
    showAll();
    requestCamera(null, null, true);
  }, [showAll, requestCamera]);

  // List and hierarchy rows only carry names (and a short description), so the
  // selected structure's own detail is always fetched for the info panel. This
  // is what gives flat organs such as the heart their localized description,
  // function and clinical relevance: their hierarchy is empty, and the children
  // endpoint does not serve prose beyond the description.
  const { data: selectedDetail } = useStructureDetail(
    !offline && selectedStructure ? selectedStructure.slug : undefined,
    i18n.language
  );
  const infoStructure = selectedDetail ?? selectedStructure;

  // ---- Labels, hierarchy path and navigation ------------------------------
  /** Whether the viewer is currently drawing a structure (isolation wins). */
  const isSlugVisible = useCallback(
    (slugValue: string) => {
      if (!visibilityEnabled) return true;
      if (isolateBranch) return isolateBranch.has(slugValue);
      return !hiddenBranches.has(slugValue);
    },
    [visibilityEnabled, isolateBranch, hiddenBranches]
  );

  const selectedPath = useMemo<HierarchyNode[]>(() => {
    if (!hierarchyRoot || !selectedStructure) return [];
    return findHierarchyPath([hierarchyRoot], selectedStructure.slug) ?? [];
  }, [hierarchyRoot, selectedStructure]);

  const ancestors = useMemo(
    () => selectedPath.slice(0, -1).map((node) => ({ name: node.name, slug: node.slug })),
    [selectedPath]
  );

  /** Siblings are real records: the other children of the selected parent. */
  const siblings = useMemo<StructureRelation[]>(() => {
    if (selectedPath.length < 2 || !selectedStructure) return [];
    const parent = selectedPath[selectedPath.length - 2];
    return (parent.children ?? [])
      .filter((child) => child.slug !== selectedStructure.slug)
      .slice(0, 8)
      .map((child) => ({
        id: child.id,
        name: child.name,
        slug: child.slug,
        scaleLevel: child.scaleLevel,
      }));
  }, [selectedPath, selectedStructure]);

  const selectedHasMesh = Boolean(selectedStructure && mappedSlugs.has(selectedStructure.slug));
  // A group ("Skull", the whole skeleton) owns no mesh of its own, but its
  // branch does: focusing and labelling it is still real geometry.
  const selectedHasGeometry = Boolean(
    selectedStructure &&
      branchSlugs(selectedStructure.slug).some((slugValue) => mappedSlugs.has(slugValue))
  );

  /**
   * Structures offered as callouts. `all` labels the level that best explains
   * the selection: its own branch when that branch contains real geometry, and
   * otherwise its parent (choosing the femur labels the lower limb). `selected`
   * shows the selection alone. Anything the viewer is not drawing is excluded,
   * and the overlay ranks by real mesh size and caps how many it shows.
   */
  const labelStructures = useMemo<AnatomyLabelItem[]>(() => {
    if (!cameraEnabled || labelMode === 'off' || !selectedStructure) return [];
    if (labelMode === 'selected') {
      return selectedHasMesh && isSlugVisible(selectedStructure.slug)
        ? [{ slug: selectedStructure.slug, name: selectedStructure.name }]
        : [];
    }

    const branch = branchSlugs(selectedStructure.slug);
    const hasChildGeometry = branch.some(
      (slugValue) => slugValue !== selectedStructure.slug && mappedSlugs.has(slugValue)
    );
    const parent = selectedPath.length > 1 ? selectedPath[selectedPath.length - 2] : undefined;
    const rootSlug = hasChildGeometry
      ? selectedStructure.slug
      : (parent?.slug ?? selectedStructure.slug);
    const rootBranch = new Set(branchSlugs(rootSlug));

    return structures
      .filter(
        (structure) =>
          mappedSlugs.has(structure.slug) &&
          rootBranch.has(structure.slug) &&
          isSlugVisible(structure.slug)
      )
      .map((structure) => ({ slug: structure.slug, name: structure.name }));
  }, [
    cameraEnabled,
    labelMode,
    selectedStructure,
    selectedHasMesh,
    isSlugVisible,
    branchSlugs,
    structures,
    mappedSlugs,
    selectedPath,
  ]);

  const selectedLabel = useMemo(
    () =>
      selectedStructure
        ? { name: selectedStructure.name, scientificName: infoStructure?.scientificName ?? null }
        : null,
    [selectedStructure, infoStructure]
  );

  const selectBySlug = useCallback(
    (slugValue: string) => {
      const match = structures.find((structure) => structure.slug === slugValue);
      if (match) selectStructure(match);
    },
    [structures, selectStructure]
  );

  /** Zoom the camera to a structure's real geometry (camera only). */
  const focusStructure = useCallback(
    (structure: AnatomicalStructure) => {
      if (!cameraEnabled) return;
      const targetSlugs = branchSlugs(structure.slug).filter(
        (slugValue) => mappedSlugs.has(slugValue) && isSlugVisible(slugValue)
      );
      if (targetSlugs.length === 0) {
        setCameraNotice(t('explorer3d.focusUnavailable'));
        return;
      }
      cameraRequestId.current += 1;
      setFocusedRegion(null);
      setCameraNotice(null);
      setCameraRequest({
        id: cameraRequestId.current,
        direction: null,
        focusSlugs: targetSlugs,
        reset: false,
      });
    },
    [cameraEnabled, branchSlugs, mappedSlugs, isSlugVisible, t]
  );

  // A click on a mapped mesh selects the matching structure in the list, so the
  // viewer highlight and the info panel stay in sync. Unmapped meshes only show
  // their own glTF name inside the viewer.
  const handleViewerSelect = useCallback(
    (selection: AnatomyModelSelection) => {
      if (!selection.structureSlug) return;
      const match = structures.find((structure) => structure.slug === selection.structureSlug);
      if (match) selectStructure(match);
    },
    [structures, selectStructure]
  );

  const isHeart = slug === 'heart';
  const licensed = asset.status === 'licensed';
  const title = isHeart ? t('anatomy.heartExplorer') : t('explorer3d.title');
  // The explorer-wide subtitle talks about placeholder geometry, which is false
  // once a real model is registered for this slug.
  const subtitle = isHeart
    ? t('anatomy.exploreHeartStructures')
    : licensed
      ? t('explorer3d.dragHint')
      : t('explorer3d.subtitle');

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/anatomy/systems"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-200"
        >
          <ArrowLeft size={15} className="rtl:rotate-180" aria-hidden />
          {t('explorer3d.allSystems')}
        </Link>

        <div className="mt-3 flex items-start gap-3">
          {isHeart ? (
            <HeartIcon className="mt-0.5 shrink-0 text-rose-400" size={30} aria-hidden />
          ) : (
            <Boxes className="mt-0.5 shrink-0 text-cyan-300" size={30} aria-hidden />
          )}
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl lg:text-3xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>
      </div>

      {offline && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-100"
        >
          <CloudOff size={16} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            <span className="font-semibold">{t('explorer3d.offlineBadge')}: </span>
            {t('explorer3d.offlineNotice')}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {cameraEnabled && (
            <AnatomyCameraBar
              activeDirection={activeDirection}
              activeRegion={focusedRegion}
              onDirection={changeDirection}
              onResetView={resetCamera}
              onFocusRegion={focusRegion}
              onResetAll={resetCameraAndVisibility}
              labelMode={labelMode}
              onLabelMode={setLabelMode}
              showRegions={visibilityEnabled}
              notice={cameraNotice}
            />
          )}

          {visibilityEnabled && (
            <AnatomyVisibilityBar
              hasSelection={Boolean(selectedStructure) && !selectionIsRoot}
              selectionHidden={selectedHidden}
              canIsolate={Boolean(selectedStructure) && !selectionIsRoot && !(isolatedSlug === selectedStructure?.slug)}
              isolatedName={isolatedName}
              hiddenCount={hiddenCount}
              onHide={hideSelected}
              onShow={showSelected}
              onIsolate={isolateSelected}
              onShowAll={showAll}
            />
          )}

          <AnatomyViewer
            slug={slug}
            label={title}
            selectedStructureSlug={selectedStructure?.slug ?? null}
            highlightSlugs={highlightSlugs}
            hiddenSlugs={hiddenSlugList}
            isolateSlugs={isolateSlugList}
            cameraRequest={cameraRequest}
            labels={labelStructures}
            labelMode={labelMode}
            selectedLabel={selectedLabel}
            onSelectStructure={handleViewerSelect}
          />
        </div>

        <div className="flex flex-col gap-5 lg:max-h-[640px]">
          <div className="min-h-0 flex-1">
            <StructurePanel
              structures={structures}
              selectedStructure={selectedStructure}
              onSelectStructure={selectStructure}
              isLoading={listLoading && !offline}
              isStructureHidden={visibilityEnabled ? isStructureHidden : undefined}
              onToggleVisibility={visibilityEnabled ? toggleStructureVisibility : undefined}
            />
          </div>
          <div className="min-h-0 flex-1">
            <InfoPanel
              structure={(infoStructure as StructureDetail | null | undefined) ?? null}
              ancestors={ancestors}
              siblings={siblings}
              hasMesh={selectedHasGeometry}
              onSelectSlug={selectBySlug}
              onFocus={focusStructure}
              language={i18n.language}
            />
          </div>
        </div>
      </div>

      {!listLoading && structures.length === 0 && (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-6 py-10 text-center">
          <Boxes className="mx-auto mb-3 text-slate-600" size={40} aria-hidden />
          <h2 className="text-base font-semibold text-white">{t('explorer3d.emptyTitle')}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
            {t('explorer3d.emptyBody')}
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.06] p-4">
        <h2 className="mb-2 text-sm font-semibold text-cyan-100">{t('anatomy.tip')}</h2>
        <ul className="space-y-1 text-sm text-slate-300">
          <li>• {t('anatomy.rotateWithMouse')}</li>
          <li>• {t('anatomy.zoomWithScroll')}</li>
          <li>• {t('anatomy.selectToLearn')}</li>
        </ul>
      </div>

      {!licensed && (
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          {t('explorer3d.placeholderBody')} {t('explorer3d.stageNote')}
        </p>
      )}

      {licensed && asset.attribution && (
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          <a
            href={asset.attribution.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-slate-600 underline-offset-2 transition-colors hover:text-cyan-200"
          >
            {asset.attribution.label}
          </a>
        </p>
      )}
    </div>
  );
};
