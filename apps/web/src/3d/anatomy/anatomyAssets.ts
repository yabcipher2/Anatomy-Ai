/**
 * Anatomy asset manifest.
 *
 * Single place where a slug is mapped to the geometry the viewer renders.
 * Every entry is a labelled placeholder unless it declares a licence-cleared
 * file; no model is invented. Installing a real model means adding
 * `status: 'licensed'` + `modelFile` (and optionally `nodeMap`) to an entry
 * and dropping the file into `public/models/` — no viewer code changes.
 *
 * Licence rules for any future model are documented in
 * `docs/ANATOMY-3D-ASSETS.md`. Do not point this at an unverified asset.
 */
import {
  hasResolvedModel,
  resolveModelUrl,
  type AnatomyAssetDescriptor,
  type AnatomyAssetStatus,
} from '../viewer/modelResolver';

export type { AnatomyAssetDescriptor, AnatomyAssetStatus };

const BODY_STILL = '/images/anatomy-body.jpg';

type ManifestEntry = Omit<AnatomyAssetDescriptor, 'modelUrl'>;

const assets: Record<string, ManifestEntry> = {
  heart: {
    slug: 'heart',
    label: 'Heart',
    stillImage: '/images/heart-hero.webp',
    status: 'placeholder',
  },
  /**
   * Real organ model, verified before registration:
   * NIH 3D entry 3DPX-021007 "Liver, Male" (HRA reference organ, built from the
   * NLM Visible Human Male), CC BY 4.0 — see docs/ANATOMY-3D-ASSETS.md §3.8.
   * 26 named meshes, two solid PBR materials, no textures; Y-up, metres.
   * `nodeMap` maps only meshes that correspond to seeded PUBLISHED structures
   * (`apps/api/prisma/seed-liver.ts`). The right and left lobes have no single
   * mesh in this file; their segment meshes compose them, so each segment mesh
   * maps to its lobe. Surface features, impressions and the capsule are left
   * unmapped rather than given invented records.
   */
  liver: {
    slug: 'liver',
    label: 'Liver',
    // Body illustration with the liver visible; shown only when WebGL is
    // unavailable or the model fails to load.
    stillImage: BODY_STILL,
    status: 'licensed',
    modelFile: 'liver.glb',
    nodeMap: {
      // Right lobe (four right-sided segments compose it).
      VH_M_right_anteroinferior_segment: 'right-lobe-of-liver',
      VH_M_right_anterosuperior_segment: 'right-lobe-of-liver',
      VH_M_right_posteroinferior_segment: 'right-lobe-of-liver',
      VH_M_right_posterosuperior_segment: 'right-lobe-of-liver',
      // Left lobe (lateral and medial segments compose it).
      VH_M_left_anterolateral_segment: 'left-lobe-of-liver',
      VH_M_left_posterolateral_segment: 'left-lobe-of-liver',
      VH_M_left_superiomedial_segment: 'left-lobe-of-liver',
      VH_M_left_inferomedial_segment: 'left-lobe-of-liver',
      VH_M_caudate_lobe_of_liver: 'caudate-lobe-of-liver',
      VH_M_quadrate_lobe_of_liver: 'quadrate-lobe-of-liver',
      VH_M_falciform_ligament: 'falciform-ligament',
      VH_M_round_ligament_of_liver: 'round-ligament-of-liver',
      VH_M_coronary_ligament_of_liver: 'coronary-ligament-of-liver',
      VH_M_triangular_ligament_of_liver: 'triangular-ligament-of-liver',
      VH_M_ligamentum_venosum: 'ligamentum-venosum',
      VH_M_hepataduodenal_ligament: 'hepatoduodenal-ligament',
    },
    attribution: {
      label: 'Liver, Male (HRA reference organ) — NIH 3D 3DPX-021007, CC BY 4.0',
      url: 'https://3d.nih.gov/entries/3DPX-021007',
    },
  },
  /**
   * Real organ model, verified before registration:
   * NIH 3D entry 3DPX-021159 "Well Explained Brain Model (3D)" by Johnson J,
   * CC BY 4.0 — see docs/ANATOMY-3D-ASSETS.md §3.9.
   * Converted from the entry's OBJ/MTL/textures with Blender 5.3 (see the docs
   * for the exact export). One continuous mesh named `Brain`, one PBR material,
   * base-colour + metallic/roughness + normal textures; Y-up, centred.
   * Only the whole organ can be mapped: the file has no separate meshes for the
   * cerebrum, cerebellum, brainstem or lobes, so `nodeMap` contains one entry.
   */
  brain: {
    slug: 'brain',
    label: 'Brain',
    // Body illustration with the brain visible; shown only when WebGL is
    // unavailable or the model fails to load.
    stillImage: BODY_STILL,
    status: 'licensed',
    modelFile: 'brain.glb',
    nodeMap: {
      Brain: 'brain',
    },
    attribution: {
      label: 'Well Explained Brain Model (3D) — NIH 3D 3DPX-021159, CC BY 4.0',
      url: 'https://3d.nih.gov/entries/3DPX-021159',
    },
  },
  /**
   * Real organ model, verified before registration:
   * NIH 3D entry 3DPX-023373 "Human Kidney Model 3D" by Johnson J, Public
   * Domain / CC0 1.0 (no attribution required; credited for transparency) —
   * see docs/ANATOMY-3D-ASSETS.md §3.10.
   * Converted from the entry's .blend + textures with Blender 5.3 (see the docs
   * for the exact export). Two meshes (`Kidney_1`, `Kidney_2`), one PBR
   * material, base-colour + metallic/roughness + normal textures; Y-up,
   * centred. Each mesh holds one kidney together with its ureter and renal
   * artery/vein branches as unnamed loose parts, so both meshes map to the
   * single `kidney` structure: the file has no named meshes for cortex, medulla,
   * pyramids, calyces, pelvis, capsule or individual vessels.
   */
  kidney: {
    slug: 'kidney',
    label: 'Kidney',
    // Body illustration with the kidneys visible; shown only when WebGL is
    // unavailable or the model fails to load.
    stillImage: BODY_STILL,
    status: 'licensed',
    modelFile: 'kidney.glb',
    nodeMap: {
      Kidney_1: 'kidney',
      Kidney_2: 'kidney',
    },
    attribution: {
      label: 'Human Kidney Model 3D — NIH 3D 3DPX-023373, Public Domain (CC0 1.0)',
      url: 'https://3d.nih.gov/entries/3DPX-023373',
    },
  },
  /**
   * Real skeleton model, assembled from a verified source:
   * BodyParts3D 4.0 (DBCLS), CC BY 4.0 — see docs/ANATOMY-3D-ASSETS.md §3.11.
   * 201 bone meshes, one PBR "Bone" material, no textures; Y-up, metres,
   * centred. Each mesh is one bone of one side (`__L` / `__R`, `__C` for a
   * midline or unpaired bone); the nodeMap maps left and right meshes to the
   * same structure record. Only bones that exist as separate meshes are mapped
   * (`apps/api/prisma/seed-skeleton.ts`). BodyParts3D 4.0 does not model the
   * coccyx or the auditory ossicles, so those have no record and no mesh.
   * Meshes were collapsed to 30 percent of their triangles to keep the download
   * small for mobile; the silhouette and all bone boundaries are preserved.
   */
  skeleton: {
    slug: 'skeleton',
    label: 'Human Skeleton',
    // Body illustration used only when WebGL is unavailable or the model fails.
    stillImage: BODY_STILL,
    status: 'licensed',
    modelFile: 'skeleton.glb',
    nodeMap: {
      atlas__C: 'atlas',
      axis__C: 'axis',
      body_of_sternum__C: 'body-of-sternum',
      calcaneus__L: 'calcaneus',
      calcaneus__R: 'calcaneus',
      capitate__L: 'capitate',
      capitate__R: 'capitate',
      clavicle__L: 'clavicle',
      clavicle__R: 'clavicle',
      cuboid_bone__L: 'cuboid-bone',
      cuboid_bone__R: 'cuboid-bone',
      distal_phalanx_of_big_toe__L: 'distal-phalanx-of-big-toe',
      distal_phalanx_of_big_toe__R: 'distal-phalanx-of-big-toe',
      distal_phalanx_of_fourth_toe__L: 'distal-phalanx-of-fourth-toe',
      distal_phalanx_of_fourth_toe__R: 'distal-phalanx-of-fourth-toe',
      distal_phalanx_of_index_finger__L: 'distal-phalanx-of-index-finger',
      distal_phalanx_of_index_finger__R: 'distal-phalanx-of-index-finger',
      distal_phalanx_of_little_finger__L: 'distal-phalanx-of-little-finger',
      distal_phalanx_of_little_finger__R: 'distal-phalanx-of-little-finger',
      distal_phalanx_of_little_toe__L: 'distal-phalanx-of-little-toe',
      distal_phalanx_of_little_toe__R: 'distal-phalanx-of-little-toe',
      distal_phalanx_of_middle_finger__L: 'distal-phalanx-of-middle-finger',
      distal_phalanx_of_middle_finger__R: 'distal-phalanx-of-middle-finger',
      distal_phalanx_of_ring_finger__L: 'distal-phalanx-of-ring-finger',
      distal_phalanx_of_ring_finger__R: 'distal-phalanx-of-ring-finger',
      distal_phalanx_of_second_toe__L: 'distal-phalanx-of-second-toe',
      distal_phalanx_of_second_toe__R: 'distal-phalanx-of-second-toe',
      distal_phalanx_of_third_toe__L: 'distal-phalanx-of-third-toe',
      distal_phalanx_of_third_toe__R: 'distal-phalanx-of-third-toe',
      distal_phalanx_of_thumb__L: 'distal-phalanx-of-thumb',
      distal_phalanx_of_thumb__R: 'distal-phalanx-of-thumb',
      eighth_rib__L: 'eighth-rib',
      eighth_rib__R: 'eighth-rib',
      eighth_thoracic_vertebra__C: 'eighth-thoracic-vertebra',
      eleventh_rib__L: 'eleventh-rib',
      eleventh_rib__R: 'eleventh-rib',
      eleventh_thoracic_vertebra__C: 'eleventh-thoracic-vertebra',
      ethmoid__C: 'ethmoid-bone',
      femur__L: 'femur',
      femur__R: 'femur',
      fibula__L: 'fibula',
      fibula__R: 'fibula',
      fifth_cervical_vertebra__C: 'fifth-cervical-vertebra',
      fifth_lumbar_vertebra__C: 'fifth-lumbar-vertebra',
      fifth_metacarpal_bone__L: 'fifth-metacarpal-bone',
      fifth_metacarpal_bone__R: 'fifth-metacarpal-bone',
      fifth_metatarsal_bone__L: 'fifth-metatarsal-bone',
      fifth_metatarsal_bone__R: 'fifth-metatarsal-bone',
      fifth_rib__L: 'fifth-rib',
      fifth_rib__R: 'fifth-rib',
      fifth_thoracic_vertebra__C: 'fifth-thoracic-vertebra',
      first_lumbar_vertebra__C: 'first-lumbar-vertebra',
      first_metacarpal_bone__L: 'first-metacarpal-bone',
      first_metacarpal_bone__R: 'first-metacarpal-bone',
      first_metatarsal_bone__L: 'first-metatarsal-bone',
      first_metatarsal_bone__R: 'first-metatarsal-bone',
      first_rib__L: 'first-rib',
      first_rib__R: 'first-rib',
      first_thoracic_vertebra__C: 'first-thoracic-vertebra',
      fourth_cervical_vertebra__C: 'fourth-cervical-vertebra',
      fourth_lumbar_vertebra__C: 'fourth-lumbar-vertebra',
      fourth_metacarpal_bone__L: 'fourth-metacarpal-bone',
      fourth_metacarpal_bone__R: 'fourth-metacarpal-bone',
      fourth_metatarsal_bone__L: 'fourth-metatarsal-bone',
      fourth_metatarsal_bone__R: 'fourth-metatarsal-bone',
      fourth_rib__L: 'fourth-rib',
      fourth_rib__R: 'fourth-rib',
      fourth_thoracic_vertebra__C: 'fourth-thoracic-vertebra',
      frontal_bone__C: 'frontal-bone',
      hamate__L: 'hamate',
      hamate__R: 'hamate',
      hip_bone__L: 'hip-bone',
      hip_bone__R: 'hip-bone',
      humerus__L: 'humerus',
      humerus__R: 'humerus',
      hyoid_bone__C: 'hyoid-bone',
      inferior_nasal_concha__L: 'inferior-nasal-concha',
      inferior_nasal_concha__R: 'inferior-nasal-concha',
      intermediate_cuneiform_bone__L: 'intermediate-cuneiform-bone',
      intermediate_cuneiform_bone__R: 'intermediate-cuneiform-bone',
      lacrimal_bone__L: 'lacrimal-bone',
      lacrimal_bone__R: 'lacrimal-bone',
      lateral_cuneiform_bone__L: 'lateral-cuneiform-bone',
      lateral_cuneiform_bone__R: 'lateral-cuneiform-bone',
      lunate__L: 'lunate',
      lunate__R: 'lunate',
      mandible__C: 'mandible',
      manubrium__C: 'manubrium-of-sternum',
      maxilla__L: 'maxilla',
      maxilla__R: 'maxilla',
      medial_cuneiform_bone__L: 'medial-cuneiform-bone',
      medial_cuneiform_bone__R: 'medial-cuneiform-bone',
      middle_phalanx_of_fourth_toe__L: 'middle-phalanx-of-fourth-toe',
      middle_phalanx_of_fourth_toe__R: 'middle-phalanx-of-fourth-toe',
      middle_phalanx_of_index_finger__L: 'middle-phalanx-of-index-finger',
      middle_phalanx_of_index_finger__R: 'middle-phalanx-of-index-finger',
      middle_phalanx_of_little_finger__L: 'middle-phalanx-of-little-finger',
      middle_phalanx_of_little_finger__R: 'middle-phalanx-of-little-finger',
      middle_phalanx_of_little_toe__L: 'middle-phalanx-of-little-toe',
      middle_phalanx_of_little_toe__R: 'middle-phalanx-of-little-toe',
      middle_phalanx_of_middle_finger__L: 'middle-phalanx-of-middle-finger',
      middle_phalanx_of_middle_finger__R: 'middle-phalanx-of-middle-finger',
      middle_phalanx_of_ring_finger__L: 'middle-phalanx-of-ring-finger',
      middle_phalanx_of_ring_finger__R: 'middle-phalanx-of-ring-finger',
      middle_phalanx_of_second_toe__L: 'middle-phalanx-of-second-toe',
      middle_phalanx_of_second_toe__R: 'middle-phalanx-of-second-toe',
      middle_phalanx_of_third_toe__L: 'middle-phalanx-of-third-toe',
      middle_phalanx_of_third_toe__R: 'middle-phalanx-of-third-toe',
      nasal_bone__L: 'nasal-bone',
      nasal_bone__R: 'nasal-bone',
      navicular_bone_of_foot__L: 'navicular-bone',
      navicular_bone_of_foot__R: 'navicular-bone',
      ninth_rib__L: 'ninth-rib',
      ninth_rib__R: 'ninth-rib',
      ninth_thoracic_vertebra__C: 'ninth-thoracic-vertebra',
      occipital_bone__C: 'occipital-bone',
      palatine_bone__L: 'palatine-bone',
      palatine_bone__R: 'palatine-bone',
      parietal_bone__L: 'parietal-bone',
      parietal_bone__R: 'parietal-bone',
      patella__L: 'patella',
      patella__R: 'patella',
      pisiform__L: 'pisiform',
      pisiform__R: 'pisiform',
      proximal_phalanx_of_big_toe__L: 'proximal-phalanx-of-big-toe',
      proximal_phalanx_of_big_toe__R: 'proximal-phalanx-of-big-toe',
      proximal_phalanx_of_fourth_toe__L: 'proximal-phalanx-of-fourth-toe',
      proximal_phalanx_of_fourth_toe__R: 'proximal-phalanx-of-fourth-toe',
      proximal_phalanx_of_index_finger__L: 'proximal-phalanx-of-index-finger',
      proximal_phalanx_of_index_finger__R: 'proximal-phalanx-of-index-finger',
      proximal_phalanx_of_little_finger__L: 'proximal-phalanx-of-little-finger',
      proximal_phalanx_of_little_finger__R: 'proximal-phalanx-of-little-finger',
      proximal_phalanx_of_little_toe__L: 'proximal-phalanx-of-little-toe',
      proximal_phalanx_of_little_toe__R: 'proximal-phalanx-of-little-toe',
      proximal_phalanx_of_middle_finger__L: 'proximal-phalanx-of-middle-finger',
      proximal_phalanx_of_middle_finger__R: 'proximal-phalanx-of-middle-finger',
      proximal_phalanx_of_ring_finger__L: 'proximal-phalanx-of-ring-finger',
      proximal_phalanx_of_ring_finger__R: 'proximal-phalanx-of-ring-finger',
      proximal_phalanx_of_second_toe__L: 'proximal-phalanx-of-second-toe',
      proximal_phalanx_of_second_toe__R: 'proximal-phalanx-of-second-toe',
      proximal_phalanx_of_third_toe__L: 'proximal-phalanx-of-third-toe',
      proximal_phalanx_of_third_toe__R: 'proximal-phalanx-of-third-toe',
      proximal_phalanx_of_thumb__L: 'proximal-phalanx-of-thumb',
      proximal_phalanx_of_thumb__R: 'proximal-phalanx-of-thumb',
      radius__L: 'radius',
      radius__R: 'radius',
      sacrum__C: 'sacrum',
      scaphoid__L: 'scaphoid',
      scaphoid__R: 'scaphoid',
      scapula__L: 'scapula',
      scapula__R: 'scapula',
      second_lumbar_vertebra__C: 'second-lumbar-vertebra',
      second_metacarpal_bone__L: 'second-metacarpal-bone',
      second_metacarpal_bone__R: 'second-metacarpal-bone',
      second_metatarsal_bone__L: 'second-metatarsal-bone',
      second_metatarsal_bone__R: 'second-metatarsal-bone',
      second_rib__L: 'second-rib',
      second_rib__R: 'second-rib',
      second_thoracic_vertebra__C: 'second-thoracic-vertebra',
      seventh_cervical_vertebra__C: 'seventh-cervical-vertebra',
      seventh_rib__L: 'seventh-rib',
      seventh_rib__R: 'seventh-rib',
      seventh_thoracic_vertebra__C: 'seventh-thoracic-vertebra',
      sixth_cervical_vertebra__C: 'sixth-cervical-vertebra',
      sixth_rib__L: 'sixth-rib',
      sixth_rib__R: 'sixth-rib',
      sixth_thoracic_vertebra__C: 'sixth-thoracic-vertebra',
      sphenoid_bone__C: 'sphenoid-bone',
      talus__L: 'talus',
      talus__R: 'talus',
      temporal_bone__L: 'temporal-bone',
      temporal_bone__R: 'temporal-bone',
      tenth_rib__L: 'tenth-rib',
      tenth_rib__R: 'tenth-rib',
      tenth_thoracic_vertebra__C: 'tenth-thoracic-vertebra',
      third_cervical_vertebra__C: 'third-cervical-vertebra',
      third_lumbar_vertebra__C: 'third-lumbar-vertebra',
      third_metacarpal_bone__L: 'third-metacarpal-bone',
      third_metacarpal_bone__R: 'third-metacarpal-bone',
      third_metatarsal_bone__L: 'third-metatarsal-bone',
      third_metatarsal_bone__R: 'third-metatarsal-bone',
      third_rib__L: 'third-rib',
      third_rib__R: 'third-rib',
      third_thoracic_vertebra__C: 'third-thoracic-vertebra',
      tibia__L: 'tibia',
      tibia__R: 'tibia',
      trapezium__L: 'trapezium',
      trapezium__R: 'trapezium',
      trapezoid__L: 'trapezoid',
      trapezoid__R: 'trapezoid',
      triquetral__L: 'triquetral-bone',
      triquetral__R: 'triquetral-bone',
      twelfth_rib__L: 'twelfth-rib',
      twelfth_rib__R: 'twelfth-rib',
      twelfth_thoracic_vertebra__C: 'twelfth-thoracic-vertebra',
      ulna__L: 'ulna',
      ulna__R: 'ulna',
      vomer__C: 'vomer',
      xiphoid_process__C: 'xiphoid-process',
      zygomatic_bone__L: 'zygomatic-bone',
      zygomatic_bone__R: 'zygomatic-bone',
    },
    attribution: {
      label: 'BodyParts3D, © The Database Center for Life Science — CC BY 4.0',
      url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',
    },
  },
};

const humanize = (slug: string) =>
  slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const withModelUrl = (entry: ManifestEntry): AnatomyAssetDescriptor => ({
  ...entry,
  modelUrl: resolveModelUrl(entry.modelFile),
});

/**
 * Resolves the descriptor for a structure slug. Unknown slugs still receive a
 * descriptor so the viewer never has to branch on "no asset entry".
 */
export const getAnatomyAsset = (slug: string): AnatomyAssetDescriptor => {
  const known = assets[slug];
  if (known) return withModelUrl(known);

  return {
    slug,
    label: humanize(slug) || 'Anatomy',
    stillImage: BODY_STILL,
    status: 'placeholder',
  };
};

/** True only when a licence-cleared model is wired up for this slug. */
export const hasLicensedModel = (asset: AnatomyAssetDescriptor): boolean =>
  hasResolvedModel(asset);
