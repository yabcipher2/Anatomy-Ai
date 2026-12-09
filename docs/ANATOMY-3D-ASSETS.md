# Anatomy 3D Assets — Phase 0 Decision Record

**Status:** Track B for every organ except the liver, the brain and the kidneys. Last reviewed:
3 December 2026 (liver §3.8, brain §3.9, kidney §3.10); export contract added 2 December
2026 — see [`Z-ANATOMY-EXPORT-GUIDE.md`](./Z-ANATOMY-EXPORT-GUIDE.md).

This document records what was verified, what remains unusable and why, and the
contract any future model must satisfy before it is rendered in the product.

---

## 1. Decision

No anatomical 3D model is integrated in Phases 1–3. **Update (3 December 2026):**
three licence-cleared organ models are registered — the liver (§3.8, slug
`liver`), the brain (§3.9, slug `brain`) and the kidneys (§3.10, slug `kidney`).
Every other slug still renders the labelled placeholder.

- The landing hero keeps its hologram composition, labelled as an illustration.
- The explorer renders an **explicitly labelled placeholder mesh**.
- The viewer is built against an asset manifest so a licensed `.glb` can be
  dropped in without changing the viewer, the page, the API contract or the
  structure hierarchy.

No asset is purchased, downloaded, converted or embedded until its licence has
been read and recorded here and in the `Asset3D` table.

---

## 2. Requirements for any future asset

| Requirement | Target |
| --- | --- |
| Format | glTF 2.0 binary (`.glb`), Draco or meshopt compressed |
| Geometry | ≤ 150k triangles full body; ≤ 40k per organ |
| Structure | Named nodes that map to `AnatomicalStructure.slug` (e.g. `heart.left_ventricle`) |
| Textures | ≤ 2K, PBR metal/roughness, no baked lighting |
| Animation | Either morph targets/armature or a documented plan for procedural deformation |
| Licence | Commercial use **and** modification permitted, with written attribution terms |
| Redistribution | Must permit delivering the model to browsers (this is a client-rendered viewer) |
| Provenance | Named scientific source, recorded in `scientificSource` |

The last requirement is the one that rules out most paid marketplaces: a
client-rendered GLB is, by definition, a file the end user can retrieve.

---

## 3. Verified licence findings

Each row was checked against the rights holder's own page or repository, not a
secondary summary. Re-verify before integration; licences change.

### 3.1 BodyParts3D — **CC BY 4.0** (recommended future source)

- Source: Database Center for Life Science (DBCLS), Japan.
- Verified at <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>
  ("Last updated: 2025/02/27").
- The page states the database is licensed under **Creative Commons Attribution
  4.0 International**. It was previously CC BY-SA 2.1 Japan; the relicensing was
  published in February 2025.
- Commercial use: permitted. Modification: permitted. Share-alike: **none**.
- Required attribution, verbatim:
  > BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
- Contents: 2,235 Wavefront OBJ meshes, FMA-indexed — skeleton, 411 skeletal
  muscles, diaphragm, organs.
- Gaps: no materials, no textures, no rig, no animation; meshes are dense and
  need retopology, GLB conversion and Draco compression before web use.
- Caveat: use the DBCLS distribution directly. Z-Anatomy's retopologised copy
  is separately licensed and adds share-alike obligations (see 3.2).

### 3.2 Z-Anatomy — **CC BY-SA 4.0** (rejected)

- Verified at <https://github.com/Z-Anatomy/Models-of-human-anatomy> and its
  `License.txt`.
- Commercial use is permitted, but derivative works must be distributed under
  the **same licence**.
- In a licence question on that repository (issue #8, answered 31 August 2026),
  the project owner states that including the model inside an application
  "implies to share the code of the app under the same license". That is
  incompatible with this product.
- The Z-Anatomy distribution also bundles components under **CC BY-NC-SA 4.0**
  (inner ear, University of Dundee) and **CC BY-NC 4.0** (kidney, Lissie
  Cowley), which forbid commercial use outright.

### 3.3 AnatomyTOOL / Open3Dmodel — **CC BY-SA** (rejected)

- <https://anatomytool.org/open3dmodel-about> — a BodyParts3D derivative,
  distributed under CC BY-SA. Same share-alike problem as 3.2.

### 3.4 BioDigital Human — proprietary platform (rejected for now)

- <https://www.biodigital.com/terms> and <https://pricing.biodigital.com/business.html>.
- Content may not be copied or stored beyond personal, non-commercial use
  without written permission. Embedding requires a School/Business plan.
- It is an embedded viewer/API product, not redistributable geometry. It also
  supports 8 languages that do not include Amharic or Oromo.
- Viable only as an external integration decision, not as an asset source.

### 3.5 TurboSquid — royalty-free marketplace (rejected)

- <https://www.turbosquid.com/licensing>.
- Royalty-free, but explicitly prohibits "redistributing or otherwise making
  3D Model files available to end-users" and requires the model to be embedded
  in a proprietary, non-extractable format.
- A browser-delivered `.glb` violates that condition.

### 3.6 CGTrader — Royalty Free (rejected unless written permission)

- <https://help.cgtrader.com/hc/en-us/articles/360015124437-Royalty-Free-License>.
- Licensed only as an "Incorporated Product"; the buyer may not redistribute
  the model in the form it was downloaded.
- Individually priced anatomy models exist (e.g. a heart at $12–75, some with
  GLTF included), but the licence does not clearly permit client-side delivery.
  Written clarification from the seller would be required.

### 3.7 Sketchfab CC0 / CC BY — per-asset (possible for individual organs)

- Licence is set per upload; CC0 assets carry no attribution requirement and
  are the cleanest free path.
- Must be checked per model, including whether the uploader actually owns the
  scan. Anatomy scans are frequently derived from restricted datasets.
- Acceptable only with a per-asset record in this document and in `Asset3D`.

### 3.8 NIH 3D / Human Reference Atlas — **CC BY 4.0** (integrated: liver)

- Entry: <https://3d.nih.gov/entries/3DPX-021007> — "Liver, Male", created by
  HRA. The entry's licence field reads **CC-BY**, and the Human Reference Atlas
  3D Reference Object Library states that all objects are released under
  **CC BY 4.0** (<https://humanatlas.io/3d-reference-library>).
- Provenance: built from the NLM Visible Human Male datasets (public domain).
  The delivered file's root node is `vh_m_liver`, matching the entry's published
  file `hra-reference-organ-liver-male-v1.1.glb`.
- Commercial use, modification and browser delivery are permitted with
  attribution; no share-alike or non-commercial restriction.
- Required attribution: cite NIH 3D entry 3DPX-021007 (HRA reference organ) and
  the source data — Spitzer et al. 1996, Ackerman 1998. Shown on the explorer
  page directly beneath the viewer.
- Integrated file: `apps/web/public/models/liver.glb` — 1.09 MB, glTF 2.0, 33
  nodes / 26 named meshes, two solid PBR materials, no textures, no animation;
  Y-up, authored in metres, ~0.20 m across. Registered for slug `liver` in
  `anatomyAssets.ts` with a `nodeMap` onto the PUBLISHED structures created by
  `apps/api/prisma/seed-liver.ts` (liver root plus four lobes and six ligaments).
  The right and left lobes have no single mesh; their segment meshes map to the
  lobe they compose. Surface features, impressions and the capsule stay unmapped
  rather than receiving invented records. Structure content is English only; the
  API falls back to `en` for am / ar / fr / es / om until each is reviewed.

### 3.9 NIH 3D — **CC BY 4.0** (integrated: brain)

- Entry: <https://3d.nih.gov/entries/3DPX-021159> — "Well Explained Brain Model
  (3D)", created by **Johnson J** (model produced by ScrapSpy), created
  11 May 2024, version 2. The entry's licence field reads **CC-BY** and links to
  <https://creativecommons.org/licenses/by/4.0/>.
- Identification: the downloaded archive `43646-outputs.zip` contains
  `brain-nih3d.obj`, `brain-nih3d.mtl`, `brain-nih3d.blend`,
  `brain_textures.zip` and `brain-tmb-nih3d.png`. The entry's download page
  (version 2) lists exactly those file names, which is how the source record was
  matched; the archive's own number is not an entry ID and does not resolve on
  the site.
- Commercial use, modification and browser delivery are permitted with
  attribution; no share-alike or non-commercial term. Attribution shown on the
  explorer page beneath the viewer.
- Source data: the entry describes the model as built with the methodology of
  Hyes, A.G. (2018), *Production of 3D Printed Scale Models from Microscope
  Volume Datasets*, and states "Copyright Hyes, A.G. 2017" plus "Model Produced
  By: ScrapSpy". Those credits travel with the CC BY attribution above.
- Conversion: Blender 5.3.0 (portable, background mode) imported the OBJ with its
  MTL; geometry, UVs, normals and the PBR textures (base colour, roughness,
  normal) were preserved. The single object was renamed `Brain`, its transform
  applied, its bounding-box centre moved to the origin, and it was exported as
  GLB with embedded textures (Y-up). No decimation was performed.
- Material correction: the delivered `METALLIC` map is pure white (metalness 1.0
  everywhere), which renders living tissue as dark metal. The Principled BSDF's
  metallic input was unlinked and set to **0** before export, so the GLB carries
  `metallicFactor: 0`; the base colour, roughness and normal maps are kept as
  authored. This is the only material change.
- Integrated file: `apps/web/public/models/brain.glb` — 3.43 MB, glTF 2.0, one
  node / one mesh (`Brain`), 9,527 triangles, 9,264 vertices, one PBR
  metallic-roughness material with 1024² base-colour, roughness and normal
  textures. Draco is **not** used: the viewer has no Draco decoder configured,
  matching the liver asset.
- Highlight behaviour: `AnatomyModelLoader` skips the emissive selection tint
  when the selected structure covers every mesh in the model (a single-surface
  organ). Tinting the whole brain hid its textures and pointed at nothing;
  multi-mesh models such as the liver are unchanged.
- Structures: `apps/api/prisma/seed-brain.ts` creates only the PUBLISHED root
  `brain` under the Nervous System. The model is a single continuous surface, so
  the cerebrum, cerebellum, brainstem and lobes have no separate meshes and are
  deliberately not created or mapped. Because the brain has no child records,
  the explorer lists the root itself (`AnatomyExplorerPage` falls back to the
  structure detail when a slug has no children). Content is English only; the
  API falls back to `en` for am / ar / fr / es / om until each is reviewed.

---

### 3.10 Kidney — **Public Domain / CC0 1.0** (approved)

- Verified at <https://3d.nih.gov/entries/3DPX-023373>: **3DPX-023373
  "Human Kidney Model 3D"**, creator **Johnson J**, created 12 March 2026,
  published 7 October 2026, version 2, category Anatomy. The download page for
  version 2 (`/entries/download/23373/2`) lists `thehuman_kidney` outputs in
  glb / fbx / obj / blend / zip / png, matching the downloaded archive.
- Licensing field links <https://creativecommons.org/publicdomain/zero/1.0/>: this
  is **CC0 1.0 Public Domain Dedication**, not CC BY. No attribution is required;
  commercial use, modification, browser delivery and redistribution are all
  permitted, with no share-alike term.
- Caveat recorded as-is: the entry's own description says the model is
  "copyrighted by Hyes in 2022" and credits StaticSpy, which is inconsistent
  with the publisher's CC0 declaration. The CC0 field is the licence NIH 3D
  publishes for the entry and imposes no restriction on this product; the team
  should still confirm provenance with the uploader before relying on the asset
  at scale. Attribution is shown in the explorer for transparency even though
  CC0 does not require it.
- Downloaded archive `37363-outputs.zip` (5,186,538 B) contains
  `thehuman_kidney-nih3d.blend` (7,246,183 B),
  `thehuman_kidney_textures.zip` (1,701,181 B) and
  `thehuman_kidney-tmb-nih3d.png` (937×937). No OBJ/FBX/GLB is in the outputs
  zip; the `.blend` is the source, as with the brain.
- Blender project: a Sketchfab/FBX import chain
  (`Sketchfab_model` → `*.fbx` → `RootNode` → two group empties, scales
  0.363 / 0.01 / 98.682) holding two mesh objects — 15,470 vertices / 29,602
  triangles and 10,011 vertices / 19,334 triangles — three UV maps each, one
  material `Kidney_Tex`. Metric units, Z-up, upright, hila facing medially,
  ureters descending. Bounds 1.72 × 0.58 × 1.55 m at the author's scale
  (recentred on export).
- Textures: five 1024² PNGs in `thehuman_kidney_textures/` — BASE COLOR,
  METALLIC, ROUGHNESS, METALLIC ROUGHNESS, NORMAL MAP. The `.blend` references
  them with the relative path `//thehuman_kidney_textures/…`, so extracting the
  zip beside the `.blend` relinks them; no relinking or repainting was needed.
  The metallic map is constant black (0) and the roughness map constant 19/255,
  so the material is dielectric and glossy as authored. The base colour is a
  painted illustration (deep red kidneys, yellow ureters, red artery, blue
  vein). No texture was discarded or replaced.
- Conversion: portable Blender 5.3 in background mode — applied the empty-chain
  transforms, applied transforms, recentred the combined bounds on the origin,
  renamed the two meshes `Kidney_1` / `Kidney_2` (their imported names are
  Sketchfab artefact names and carry no anatomy), set the metallic, roughness
  and normal images to Non-Color. No decimation. The unused combined METALLIC
  ROUGHNESS node had no links; the exporter merged the separate metallic and
  roughness maps into one glTF metallicRoughness texture (16 KB).
- Integrated file: `apps/web/public/models/kidney.glb` — 3,241,308 B (3.24 MB),
  glTF 2.0, **2 nodes / 2 meshes** (`Kidney_1`, `Kidney_2`), 48,936 triangles
  (29,602 + 19,334), 25,481 vertices, one double-sided PBR metallic-roughness
  material with 1024² base-colour (534 KB), metallic-roughness (16 KB) and
  normal (1.17 MB) textures. Draco is **not** used: the viewer has no Draco
  decoder configured, matching the liver and brain assets. Each mesh is under
  the 40k-triangle-per-organ budget in §2.
- Highlight behaviour: both meshes map to the same slug, so the loader's
  full-model rule applies — no emissive tint is painted over the whole model.
  The structure list and the information panel still follow the selection.
- Structures: `apps/api/prisma/seed-kidney.ts` (script `prisma:seed:kidney`)
  creates only the PUBLISHED organ root `kidney` under the Urinary System, which
  previously had no structures. Each mesh contains one kidney plus its ureter
  and renal artery/vein branches as unnamed loose parts, and `Kidney_1` also
  carries the aorta/IVC segment. No mesh is named after the cortex, medulla,
  pyramids, calyces, pelvis, capsule or a specific vessel, so none of those
  records is created or mapped. Because the kidney has no child records, the
  explorer lists the root itself (the root fallback added for the brain).
- Fidelity note: the entry description advertises cortex, medulla, renal
  pyramids, major and minor calyces, the pelvis, nephrons, glomeruli and tubules.
  The delivered `.blend` contains only the outer surface of two kidneys plus the
  ureters and renal vessels — there is no internal, cut-away or microscopic
  geometry, and the painted texture does not expose any. Those structures are
  therefore not claimed by the explorer.
- Content is English only; the API falls back to `en` for am / ar / fr / es / om
  until each is reviewed.

---

### 3.11 Skeleton — **BodyParts3D 4.0, CC BY 4.0** (integrated)

- Selected source: **BodyParts3D 4.0** from the Database Center for Life Science
  (DBCLS), downloaded as `isa_BP3D_4.0_obj_99.zip` (142,717,267 B; 2,234 `.obj`
  parts). Licence verified at
  <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>: the data is
  published under **Creative Commons Attribution 4.0 International** (page last
  updated 2025/02/27, relicensed from CC BY-SA 2.1 JP), which permits commercial
  use and modification with attribution and no share-alike term. The required
  credit is shown in the explorer and stored on every seeded record:
  `BodyParts3D, © The Database Center for Life Science licensed under CC
  Attribution 4.0 International`.
- Component check: the archive contains only BodyParts3D geometry. Every OBJ
  header repeats `# Please refer to the following page for license information:
  https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html`, so no file inside
  it carries a different licence. The three companion lists
  (`isa_parts_list.txt`, `isa_element_parts.txt`,
  `isa_inclusion_relation_list.txt`) are part of the same release.
- Z-Anatomy (also downloaded) was **rejected** and not combined with this model:
  its reworked scene is **CC BY-SA 4.0** (copyleft, incompatible with a
  commercial closed platform) and the bundle ships components under
  **CC BY-NC-SA** / **CC BY-NC 4.0** (inner ear, kidney). `Startup.blend` is
  306 MB and adds retopology, not more permissive rights.
- Part selection: each BodyParts3D part is one FMA concept (`Concept ID`,
  `English name` in the OBJ header), so bones are genuinely separate meshes.
  Selected: 202 parts covering 201 concepts / **118 bone types** — the skull
  (14 bones), hyoid, all 25 vertebral levels C1–L5 + sacrum, 12 rib pairs, the
  three sternal parts, clavicles, scapulae, humeri, radii, ulnae, all 8 carpals,
  5 metacarpals, hand phalanges, hip bones, femora, patellae, tibiae, fibulae,
  7 tarsals, 5 metatarsals and toe phalanges.
  Excluded deliberately: muscles, vessels, nerves, ligaments, articular
  cartilage and discs, sesamoid bones of the foot and the eyelid "tarsal
  plates" (not bones of the skeleton).
- Model gaps (not invented, not seeded): BodyParts3D 4.0 has **no coccyx** and
  **no auditory ossicles** (malleus, incus, stapes). No record and no mesh exist
  for them.
- Conversion: portable Blender 5.3 in background mode. Each part was merged into
  the bone it belongs to, left and right becoming separate objects named
  `<bone>__L` / `<bone>__R` (midline and unpaired bones use `__C`); the 201
  objects are parented to two empties, `Axial Skeleton` and `Appendicular
  Skeleton`. One Principled material `Bone` (base 0.878/0.831/0.741, roughness
  0.55, metallic 0) — the source ships no textures. Vertex normals from the OBJ
  files were kept as custom split normals. Coordinates: BodyParts3D is Z-up
  (superior) with +X to the anatomical left and +Y posterior; the file was
  centred on the combined bounds, scaled mm → m and exported Y-up, so the model
  stands upright with the anterior surface towards +Z. No rotation guesswork and
  no mirroring.
- Decimation (documented trade-off): meshes above 1,500 triangles were reduced to
  **30 %** with Blender's collapse decimator — 513,164 → **198,993 triangles
  (−61 %)**. Bone boundaries stay separate and the silhouette is unchanged at
  viewing distance; the finest surface relief of large bones is softened. Raise
  the ratio in the build script and re-export if macro-detail is needed.
- Integrated file: `apps/web/public/models/skeleton.glb` — 4,200,488 B (4.2 MB),
  glTF 2.0, **203 nodes** (2 empties + 201 bone meshes), 201 meshes, 1 material,
  0 textures, 198,993 triangles. Draco is not used (the viewer has no Draco
  decoder), matching the liver, brain and kidney assets.
- Structures: `apps/api/prisma/seed-skeleton.ts` (script `prisma:seed:skeleton`)
  creates **129 PUBLISHED records** under the existing Skeletal System:
  `skeleton` (root, BODY_SYSTEM) → `axial-skeleton` / `appendicular-skeleton` →
  `skull`, `vertebral-column`, `ribs`, `sternum` and `hyoid-bone` /
  `pectoral-girdle`, `upper-limbs`, `pelvic-girdle`, `lower-limbs` → the 118
  individual bones. That is four levels from the root, which is the deepest the
  hierarchy endpoint returns. Records are idempotent upserts keyed on `slug`;
  left and right meshes map to one record, as the kidney's two meshes do.
- Explorer behaviour: the skeleton is the first system whose structures nest
  more than one level, so the page now lists the flattened hierarchy with depth
  indentation instead of the direct children only. Selecting a region highlights
  every bone in its branch (new optional `highlightSlugs` prop); selecting a bone
  highlights exactly its left/right meshes and shows its description, function
  and clinical note from the detail endpoint. Selecting the root highlights
  nothing, so the whole model is not tinted.
- Not supported by the current viewer (separate work, not implemented): hide /
  isolate a bone, anterior/posterior camera presets, and dedicated axial vs
  appendicular views. The toolbar offers rotate, zoom, pan, auto-rotate, reset
  and fullscreen only.
- Content is English only; the API falls back to `en` for am / ar / fr / es / om
  until each is reviewed.

---

## 4. Recommendation for a future phase

1. Start from **BodyParts3D (CC BY 4.0)** for skeleton, muscles and organs: it is
   the only large, proven, commercially usable source found with no share-alike.
2. Retopologise and convert OBJ → GLB, name nodes by FMA term, map FMA IDs to
   `AnatomicalStructure.slug`, Draco-compress, then record the result in
   `Asset3D` with `licenseType = CC BY 4.0`, the verbatim attribution, the
   DBCLS URL and `anatomicalAccuracy = true`.
3. Fill gaps BodyParts3D does not cover well (heart surface detail, nerve
   pathways) from **CC0** Sketchfab assets, each individually verified.
4. Ask a qualified reviewer to sign off every structure before `contentStatus`
   moves to `PUBLISHED`.
5. Surface attribution in the explorer's info panel and a credits page.

Paid marketplaces only if the seller grants written permission for
browser-delivered, extractable model files.

---

## 5. Integration contract (already honoured by the Phase 1 viewer)

The viewer resolves assets through `src/3d/anatomy/anatomyAssets.ts`:

```ts
export interface AnatomyAssetDescriptor {
  slug: string;
  label: string;
  /** Rendered still used when WebGL is unavailable, on small screens or on error. */
  stillImage: string;
  status: 'placeholder' | 'licensed';
  /** File name relative to the model base URL, e.g. `heart.glb`. */
  modelFile?: string;
  /** Derived by the resolver from `modelFile`; absolute URLs pass through. */
  modelUrl?: string;
  /** glTF node name -> AnatomicalStructure.slug. */
  nodeMap?: Record<string, string>;
  attribution?: { label: string; url: string };
}
```

A model is fetched only when `status === 'licensed'` **and** a URL resolves, so
an unrecorded licence cannot silently put geometry on screen. Adding a model
means adding one entry and dropping one file in `public/models/`. No component,
route, API or schema change is required.

Base URL: `VITE_ANATOMY_MODEL_BASE_URL`, default `/models`.

The exact export contract (file names, node naming, scale, orientation,
textures, Blender settings, multi-object support and the Z-Anatomy licence gate)
is in [`Z-ANATOMY-EXPORT-GUIDE.md`](./Z-ANATOMY-EXPORT-GUIDE.md).

---

## 6. What is still needed

- A licence-cleared full-body and organ model set (see §4).
- Retopology/UV/material work and GLB+Draco conversion.
- Rig or morph targets for breathing and cardiac deformation.
- Scientific review of every published structure, in all six languages.
- A credits surface for CC BY attribution (the liver model's attribution is
  currently shown under the explorer viewer only).
