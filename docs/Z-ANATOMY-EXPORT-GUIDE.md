# Z-Anatomy → Anatomy AI: Export & Integration Guide

**Status:** preparation only. No model is integrated, no manifest entry is `licensed`,
and no Blender source has been modified or exported by this repository.

**Applies to:** `apps/web/src/3d/viewer/` (Phase 1 viewer) and
`apps/web/src/3d/anatomy/anatomyAssets.ts` (asset manifest). Companion docs:
`docs/ANATOMY-3D-ASSETS.md` (licence record) and
`apps/web/public/models/README.md` (drop-in folder).

---

## 0. Read this first — licence gate (blocking)

`docs/ANATOMY-3D-ASSETS.md` §3.2 records the Z-Anatomy finding: the model
repository is **CC BY-SA 4.0**, and its owner states that including the model in
an application implies licensing that application under the same terms. The
distribution also bundles **CC BY-NC-SA 4.0** (inner ear) and **CC BY-NC 4.0**
(kidney) components, which forbid commercial use outright.

A `.glb` delivered to a browser is a file the end user can download, so
"embedded in a proprietary viewer" does not avoid the share-alike obligation.

Therefore:

- Keep every manifest entry at `status: 'placeholder'` until one of these is
  written down in `docs/ANATOMY-3D-ASSETS.md`:
  1. written permission from the Z-Anatomy author for proprietary,
     browser-delivered redistribution, or
  2. acceptance of CC BY-SA 4.0 for the delivered asset and its derivatives, or
  3. a substitute licence-cleared source (see that document's §4).
- Never flip an entry to `status: 'licensed'` for a model whose terms are still
  unrecorded. The application will then render it as if it were cleared.

Everything below is the technical contract that a cleared export must satisfy.

---

## 1. How the viewer finds a model

### 1.1 Resolver

`apps/web/src/3d/viewer/modelResolver.ts`

```ts
const baseUrl = import.meta.env.VITE_ANATOMY_MODEL_BASE_URL ?? '/models';

resolveModelUrl(file): string        // absolute http(s)/data URLs pass through,
                                     // otherwise `${base}/${file}` (no double slash)
hasResolvedModel(selection): boolean // status === 'licensed' && modelUrl is a non-empty string
```

- Base URL default: **`/models`** → served from `apps/web/public/models/`.
- Override for CDN/object storage: `VITE_ANATOMY_MODEL_BASE_URL=https://…` in
  `apps/web/.env.local`. The value has trailing slashes stripped.
- The environment variable only changes the origin. It never changes file names.

### 1.2 Manifest

`apps/web/src/3d/anatomy/anatomyAssets.ts`

```ts
interface AnatomyAssetDescriptor {
  slug: string;                        // must equal AnatomicalStructure.slug of the parent organ
  label: string;                       // shown in the viewer header
  stillImage: string;                  // PNG/JPG in public/images/, used when WebGL is unavailable
  status: 'placeholder' | 'licensed';  // only 'licensed' is ever fetched
  modelFile?: string;                  // file name relative to the base URL
  modelUrl?: string;                   // resolved absolute URL (computed)
  nodeMap?: Record<string, string>;    // glTF node name -> AnatomicalStructure.slug
  attribution?: { label: string; url: string };
}
```

`hasResolvedModel()` is the single switch that decides between the labelled
placeholder mesh and a real download, so an unlicensed asset is never fetched.

---

## 2. Expected file locations and naming

| Purpose | Path | Rule |
| --- | --- | --- |
| Model files | `apps/web/public/models/` | one `.glb` per manifest `slug` |
| Default file name | `apps/web/public/models/<slug>.glb` | e.g. `heart.glb`, `cardiovascular-system.glb` |
| LOD variants (unused by code today) | `apps/web/public/models/<slug>.lod1.glb`, `.lod2.glb` | document the level in `Asset3D.qualityLevel` |
| Still images | `apps/web/public/images/` | existing convention: `heart-hero.webp`, `anatomy-heart.jpg` |
| Manifest | `apps/web/src/3d/anatomy/anatomyAssets.ts` | source of truth for the web app |
| Licence record | `docs/ANATOMY-3D-ASSETS.md` | attribution, URL, date checked |
| Backend record (later phase, no schema change) | `assets_3d` table | `Asset3D` already has `licenseType`, `licenseUrl`, `attribution`, `polygonCount`, `textureResolution`, `compressed`, `compressionMethod`, `storagePath` |

Naming rules:

- Lowercase, hyphen-separated, ASCII only. No spaces, dots, parentheses, or
  version numbers before the extension.
- The file name **must** equal `slug`, and `slug` must equal the organ's
  `AnatomicalStructure.slug` (`heart`, later `cardiovascular-system`).
- One `.glb` may contain many anatomical objects (see §6). Do not pack several
  organ systems into one file *and* also list them separately — each manifest
  entry is downloaded and normalised on its own.
- `.gltf` + external `.bin`/textures is accepted by the loader but must be
  avoided: it multiplies requests and breaks single-file caching.

---

## 3. glTF node name → structure slug mapping

The viewer is name-driven; there is no FMA/ontology lookup in Phase 1.

Algorithm in `AnatomyModelLoader.tsx`, for every `Mesh` in the loaded scene:

```
const key = meshNodeMap[mesh.name] ?? meshNodeMap[mesh.parent?.name];
if (key) mesh.userData.structureSlug = key;
```

Consequences that the export must respect:

1. **Exact, case-sensitive match.** `Left_Ventricle` ≠ `left-ventricle`.
   The exporter may also rename duplicates (`LeftVentricle.001`), so the final
   names in the GLB are what matter, not the names in the Blender outliner.
2. **Two levels only** — the mesh's own name, or its direct parent's name. A
   mesh nested two levels under the correctly named empty is *not* matched.
   Recommended: mesh name = slug. Alternative: parent empty named with the slug,
   with meshes directly inside it. Never both a differently named mesh and a
   wrongly named parent.
3. **Many meshes may share one slug** (e.g. `left-ventricle-wall` and
   `left-ventricle-cavity` both mapped to `left-ventricle`). Both are highlighted
   and both report the same `structureSlug` in the selection event, but only the
   clicked mesh is tinted.
4. **A mesh with no mapping is still rendered** but is not selectable: clicking
   it reports `structureSlug: null` and the info panel falls back to the raw mesh
   name. Unmapped anatomy is therefore visible without being clickable — avoid
   it deliberately.
5. **Known heart slugs** (backend seed `apps/api/prisma/seed-phase2c-heart.ts`):

   | Slug | Name |
   | --- | --- |
   | `heart` | Heart (organ root) |
   | `right-atrium` | Right Atrium |
   | `left-atrium` | Left Atrium |
   | `right-ventricle` | Right Ventricle |
   | `left-ventricle` | Left Ventricle |
   | `aorta` | Aorta |
   | `pulmonary-artery` | Pulmonary Artery |
   | `pulmonary-vein` | Pulmonary Vein |
   | `superior-vena-cava` | Superior Vena Cava |
   | `inferior-vena-cava` | Inferior Vena Cava |
   | `atrial-septum` | Atrial Septum |
   | `ventricular-septum` | Ventricular Septum |
   | `cardiac-muscle` | Cardiac Muscle (TISSUE) |

   Use these names verbatim. Do **not** invent new database rows to match a
   model; if a Z-Anatomy object has no slug yet, either map it to its parent
   organ's slug or leave it unmapped until the structure exists.

6. `slug` values are the database's, not the model's. The DB stays the source of
   truth and is not modified by this work.

---

## 4. Scale, orientation, origin, textures, separate objects

### 4.1 Scale

- Export at **1 Blender unit = 1 metre**, real-world size, transforms applied.
- The loader is scale-agnostic: it computes the scene bounding box and scales the
  longest axis to **1.9 units**. A wrongly scaled export still renders, so this
  cannot be caught visually — it silently distorts relative organ size.
- Consistency across assets matters more than the absolute value: because every
  asset is normalised to the same 1.9-unit box, a 2× larger export makes the
  heart's fine structures coarse at the same camera distance.

### 4.2 Orientation

- glTF is **+Y up, +Z toward the viewer**. Use the exporter's default `+Y Up`.
- Anatomical convention: anterior face toward **+Z** (toward the default camera),
  superior toward **+Y**.
- No rotation may be baked into a parent empty (see 4.4) — the loader applies
  normalisation around the world bounding box, not around a rotated parent.

### 4.3 Origin

- Put the exported scene's origin at the anatomical centre of the asset (the
  loader re-centres on the bounding box, so an off-origin object still works, but
  a centred origin keeps the contact shadow and the 1.7–6 camera distance correct).
- Do not leave a 20 m offset from the world origin: it survives export and
  re-centring hides it until export-time numeric precision becomes an issue.

### 4.4 Hierarchy

- Root empties/collections become glTF nodes; keep the tree shallow and named.
- One mesh per anatomical structure (see §6). Merging structures destroys the
  node→slug mapping permanently.
- Do not parent meshes under a transform-only empty whose name you also use as a
  slug *and* whose transforms are non-identity.

### 4.5 Materials and textures

- PBR metallic-roughness only. Base colour, roughness, normal, optional AO.
- Textures **≤ 2048²**, PNG/JPEG, no baked lighting, no emission used for looks:
  the viewer owns lighting (`MedicalLighting`) and overrides only `emissive` on
  the selected mesh (`#22d3ee`, intensity 0.6).
- Materials are **cloned per loaded instance**, so authored material names are
  preserved but edits made in Blender are not re-read at runtime.
- Vertex colours are supported but must not be the only colour source.
- No transmission/volume/subsurface: they are expensive and read as noise against
  the navy background.

### 4.6 Geometry budget

| Asset | Target |
| --- | --- |
| Whole body | ≤ 150k triangles |
| One organ | ≤ 40k triangles |
| One structure (atrium, artery) | ≤ 12k triangles |
| Total per manifest entry | ≤ 25 MB before compression, ≤ 8 MB Draco |

Draco is enabled in the loader (`useGLTF(url, true)`); meshopt is **not**
configured, so do not export with only meshopt compression.

### 4.7 Animation and rigs

- The loader calls `scene.clone(true)`. For **skinned** meshes that breaks bone
  bindings (`SkeletonUtils.clone` would be required), and no animation mixer is
  mounted. So: **export static geometry only** until a later phase adds skinning
  support.
- Shape keys/morph targets survive cloning and are rendered at their rest pose;
  they are inert, not animated.

---

## 5. Blender export checklist

Pre-export, in Blender:

1. Open the untouched `Startup.blend`; work in a copy
   (e.g. `exports/cardiovascular.blend`). Never save over the source.
2. Isolate one system/organ at a time (`Local View`), and keep a text file of
   which collections belong to it.
3. Convert anything non-mesh (curves, text, NURBS) to mesh; anatomy must not rely
   on modifiers that the exporter would skip.
4. `Object → Apply → All Transforms` (location, rotation, scale) on every mesh.
5. Rename each mesh **exactly** to its target slug (`left-ventricle`,
   `aorta`, …). Clear duplicates first: suffixes like `.001` break the mapping.
6. Confirm units: `Scene Properties → Units → Metric`, `Unit Scale = 1.0`,
   `Length = Meters`.
7. Check the mesh count against the plan; one object per structure.
8. Remove cameras, lights, empties used as modelling helpers, and reference
   armatures/lattices that are not part of the asset.
9. Decimate to budget with `Decimate` applied (do not export an unapplied
   Decimate modifier if you also check `Apply Modifiers` off).
10. Pack textures (`File → External Data → Pack Resources`) so the export is
    self-contained.

Export (`File → Export → glTF 2.0 (.glb)`):

| Setting | Value |
| --- | --- |
| Format | `glTF Binary (.glb)` |
| Include | **Selected Objects** only |
| Transform | `+Y Up` ✅, `Apply Modifiers` ✅ (or applied beforehand) |
| Data | Normals ✅, Tangents ⬜, Vertex Colors as needed, UVs ✅ |
| Materials | Export ✅, `Images: Automatic` (embedded), no `Unused` |
| Compression | `Draco` ✅, position 14, normal 10, UV 12 |
| Animation | ⬜ off |
| Cameras / Lights | ⬜ off |
| Extras | ✅ `Custom Properties` (keeps provenance) |
| Y-up re-centre | leave defaults |

Post-export:

1. File lands at `apps/web/public/models/<slug>.glb`.
2. Re-import the `.glb` into an empty Blender scene; verify object names are
   unchanged and the hierarchy is one level deep under the organ root.
3. Verify triangle count, file size, and that textures are embedded (no external
   `textures/` folder was written beside the `.glb`).
4. Add one manifest entry (`status: 'licensed'` only after §0 is satisfied):

```ts
heart: {
  slug: 'heart',
  label: 'Heart',
  stillImage: '/images/heart-hero.webp',
  status: 'licensed',
  modelFile: 'heart.glb',
  nodeMap: {
    'left-ventricle': 'left-ventricle',
    'right-ventricle': 'right-ventricle',
    'left-atrium': 'left-atrium',
    'right-atrium': 'right-atrium',
    'aorta': 'aorta',
    'pulmonary-artery': 'pulmonary-artery',
    'pulmonary-vein': 'pulmonary-vein',
    'superior-vena-cava': 'superior-vena-cava',
    'inferior-vena-cava': 'inferior-vena-cava',
    'atrial-septum': 'atrial-septum',
    'ventricular-septum': 'ventricular-septum',
    'cardiac-muscle': 'cardiac-muscle',
  },
  attribution: { label: 'Z-Anatomy (CC BY-SA 4.0)', url: 'https://www.z-anatomy.com/' },
}
```

5. Browser check: the loading overlay must reach 100 % and disappear, clicking a
   structure must highlight it and show its name, and the console must stay clean
   (a 404 or a Draco decode error is visible there and nowhere else).

---

## 6. Can the viewer load multiple independently named objects?

**Yes.** The loader traverses the whole `gltf.scene`, so any number of named
meshes in one `.glb` render, and each mesh is individually raycast/clickable.
Verified by code inspection of `AnatomyModelLoader.tsx`
(`scene.traverse` → `obj.isMesh` → per-mesh `userData.structureSlug`).

What already works:

- Many meshes, many slugs, one file, one download (`useGLTF` caches by URL, so
  repeated mounting does not re-fetch).
- Grouping: several meshes can share a slug through `nodeMap`.
- Selection is reported as `{ name, structureSlug }`; the parent organ is the
  asset `slug` itself.
- Deep hierarchy is preserved for future use; only the two-level `nodeMap` lookup
  is shallow.

What does **not** exist yet (Phase 2 work, do not design around it):

- Per-structure visibility toggles / isolate / hide-others.
- LOD switching, frustum-aware instancing, or mesh merging.
- Selection of an entire sub-tree by clicking one part (only the clicked mesh is
  tinted).
- Skinned-mesh-safe cloning and animation playback.
- Automatic slug creation from node names: every mapping is explicit in
  `nodeMap`.
- Loading more than one manifest entry at a time on a single page.

---

## 7. Ground rules honoured by this preparation

- No anatomical asset was created, downloaded, converted or committed.
- No cube/sphere/primitive was substituted for anatomy; the explorer still shows
  the labelled placeholder mesh and its still image.
- No Blender source file was opened, modified or saved by this repository.
- No Prisma schema, migration, API route or controller changed.
- Nothing committed or pushed; all 3D work remains untracked.
