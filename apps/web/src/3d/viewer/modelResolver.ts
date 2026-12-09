/**
 * Anatomy model asset resolver.
 *
 * The single place that turns a configured file name into a fetchable URL.
 * Nothing here invents a model: a slug renders real geometry only when the
 * manifest entry declares `modelFile` (or an explicit `modelUrl`) *and* the
 * entry is marked `licensed`. Otherwise the viewer keeps its clearly labelled
 * illustrative placeholder.
 *
 * Configure the location once:
 *   VITE_ANATOMY_MODEL_BASE_URL=/models        (default)
 *   VITE_ANATOMY_MODEL_BASE_URL=https://cdn.example.com/anatomy
 *
 * Files placed in `apps/web/public/models/` are served from `/models/<file>`.
 */

export type AnatomyAssetStatus = 'placeholder' | 'licensed';

/** A mesh the user picked inside a loaded model. */
export interface AnatomyModelSelection {
  /** glTF node/mesh name, preserved exactly as authored. */
  name: string;
  /** Resolved `AnatomicalStructure.slug` when the manifest declares a nodeMap entry. */
  structureSlug?: string;
}

export interface AnatomyAssetDescriptor {
  slug: string;
  /** Human readable organ/system name, used for headings and alt text. */
  label: string;
  /** Rendered still used when WebGL is unavailable, on small screens, or on error. */
  stillImage: string;
  status: AnatomyAssetStatus;
  /** File name relative to the model base URL, e.g. `heart.glb`. */
  modelFile?: string;
  /** Fully resolved URL. Derived from `modelFile` by `getAnatomyAsset`. */
  modelUrl?: string;
  /** glTF node name -> AnatomicalStructure.slug. */
  nodeMap?: Record<string, string>;
  attribution?: { label: string; url: string };
}

const DEFAULT_MODEL_BASE = '/models';

/** Configured model directory, without a trailing slash. */
export const anatomyModelBaseUrl = (() => {
  const configured = (import.meta.env.VITE_ANATOMY_MODEL_BASE_URL as string | undefined)?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_MODEL_BASE;
  return base.replace(/\/+$/, '');
})();

/** Resolves a manifest file name to a URL. Absolute URLs are passed through. */
export const resolveModelUrl = (file?: string): string | undefined => {
  if (!file) return undefined;
  if (/^(https?:)?\/\//i.test(file) || file.startsWith('data:')) return file;
  return `${anatomyModelBaseUrl}/${file.replace(/^\/+/, '')}`;
};

/**
 * True only when a licence-cleared model is actually configured.
 * `status: 'licensed'` alone is not enough — a missing file must not mount a
 * loader that is guaranteed to fail.
 */
export const hasResolvedModel = (asset: AnatomyAssetDescriptor): boolean =>
  asset.status === 'licensed' && Boolean(asset.modelUrl);
