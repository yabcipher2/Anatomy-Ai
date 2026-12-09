# Anatomy model assets

**Four anatomical models ship with this repository:** `liver.glb`, the NIH 3D /
HRA reference organ "Liver, Male" (entry 3DPX-021007), `brain.glb`, the NIH 3D
model "Well Explained Brain Model (3D)" (entry 3DPX-021159) — both CC BY 4.0 —,
`kidney.glb`, the NIH 3D model "Human Kidney Model 3D" (entry 3DPX-023373),
Public Domain / CC0 1.0, and `skeleton.glb`, assembled from BodyParts3D 4.0
(DBCLS, CC BY 4.0) as 201 separately named bone meshes. Provenance and
attribution are recorded in `docs/ANATOMY-3D-ASSETS.md` §3.8–§3.11. Every other slug runs on the
viewer's clearly labelled illustrative placeholder until a licence-cleared
glTF/GLB file is placed here and registered in the manifest.

## Adding a real model

Full contract — naming, node→slug mapping, scale, orientation, textures and the
Blender export settings — is in `docs/Z-ANATOMY-EXPORT-GUIDE.md`. Short version:

1. Export the model as `.glb` (binary glTF, embedded textures). Recommended:
   Draco compression enabled, Y-up, metres, origin at the model's centre.
2. Keep authored object names: the viewer preserves the glTF node hierarchy and
   matches `nodeMap` entries by exact mesh name.
3. Drop the file in this folder, e.g. `models/heart.glb` → served at `/models/heart.glb`.
4. Register it in `src/3d/anatomy/anatomyAssets.ts`:

```ts
heart: {
  slug: 'heart',
  label: 'Heart',
  stillImage: '/images/heart-hero.webp',
  status: 'licensed',
  modelFile: 'heart.glb',
  nodeMap: { 'Heart_L': 'left-ventricle', 'Heart_R': 'right-ventricle' },
  attribution: { label: 'Source', url: 'https://example.org/licence' },
},
```

5. Record the licence and source in `docs/ANATOMY-3D-ASSETS.md`.

## Hosting elsewhere

Set `VITE_ANATOMY_MODEL_BASE_URL` (for example
`https://cdn.example.com/anatomy`) to load models from another origin. The
resolver prefixes `modelFile` with that base; absolute URLs in `modelUrl` are
passed through unchanged.

## Do not

- Do not add a placeholder GLB here and mark it `licensed` — the UI states
  "Licensed anatomical model" as soon as `status: 'licensed'` resolves.
- Do not commit models whose licence does not allow redistribution.
