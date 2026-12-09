/**
 * System illustration manifest.
 *
 * Presentation-only metadata for the Explore Anatomy cards. Colours and icons
 * already come from `components/dashboard/systemVisuals.ts`, so this file adds
 * the one thing that cannot be derived: the licensed artwork.
 *
 * Rules for `image`:
 *  - Only artwork whose licence permits redistribution may be added, and the
 *    `credit` + `license` fields must be filled in the same commit.
 *  - The record of every asset (source URL, author, licence, changes) belongs in
 *    `docs/ANATOMY-3D-ASSETS.md`; this file only points at the file.
 *  - No placeholder, generated or miscaptioned illustration is listed here. A
 *    system without cleared artwork simply renders the designed icon plate, so
 *    nothing on screen pretends to be anatomy that has not been verified.
 *
 * Drop a file in `apps/web/public/images/systems/` and add its entry; no
 * component change is needed.
 */

export interface SystemIllustration {
  /** Path under `public/`, e.g. `/images/systems/skeletal.webp`. */
  src: string;
  /** Describes the anatomy shown; required for screen readers. */
  alt: string;
  /** Intrinsic size, used to reserve layout space and avoid shifts. */
  width: number;
  height: number;
  /** Author / institution that must be credited. */
  credit: string;
  /** Licence identifier, e.g. `CC BY 4.0` or `Public domain`. */
  license: string;
}

/** Keyed by the first segment of the system slug (`skeletal-system` → `skeletal`). */
const illustrations: Record<string, SystemIllustration | undefined> = {
  skeletal: undefined,
  muscular: undefined,
  nervous: undefined,
  cardiovascular: undefined,
  respiratory: undefined,
  digestive: undefined,
  urinary: undefined,
  reproductive: undefined,
  integumentary: undefined,
  endocrine: undefined,
  lymphatic: undefined,
};

/**
 * Cleared artwork for a system, or `undefined` when none exists yet.
 * `undefined` is the current state for every system: the repository ships no
 * anatomically verified system illustrations.
 */
export const getSystemIllustration = (slug?: string): SystemIllustration | undefined => {
  if (!slug) return undefined;
  return illustrations[slug.split('-')[0].toLowerCase()];
};

/** True when at least one system has cleared artwork — used for page notes. */
export const hasAnySystemIllustration = (): boolean =>
  Object.values(illustrations).some((entry) => Boolean(entry));
