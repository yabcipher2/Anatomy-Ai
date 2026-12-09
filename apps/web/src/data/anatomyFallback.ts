import type { AnatomicalStructure } from '../types';

/**
 * Offline reference data.
 *
 * Used only when the structures API cannot be reached, so the explorer still
 * has a truthful list to browse. It mirrors the published heart seed and is
 * explicitly labelled as offline in the UI. It is not a cached copy of live
 * content and is never merged with API results.
 */

const now = '2026-01-01T00:00:00.000Z';

interface FallbackInput {
  slug: string;
  name: string;
  scientificName: string;
  commonName: string;
  color: string;
  description: string;
  functionText: string;
  sortOrder: number;
}

const build = (input: FallbackInput): AnatomicalStructure => ({
  id: `offline-${input.slug}`,
  name: input.name,
  slug: input.slug,
  scientificName: input.scientificName,
  commonName: input.commonName,
  systemId: null,
  parentId: 'offline-heart',
  scaleLevel: 'STRUCTURE',
  description: { en: input.description },
  function: { en: input.functionText },
  clinicalRelevance: null,
  defaultColor: input.color,
  opacity: 1,
  isInteractive: true,
  isSelectable: true,
  hasLabels: true,
  contentStatus: 'PUBLISHED',
  scientificSource: 'Offline reference — Visible Heart Lab, University of Minnesota',
  sortOrder: input.sortOrder,
  isActive: true,
  createdAt: now,
  updatedAt: now,
});

const heartStructures: FallbackInput[] = [
  {
    slug: 'right-atrium',
    name: 'Right Atrium',
    scientificName: 'Atrium dexter',
    commonName: 'Right receiving chamber',
    color: '#FF6B9D',
    description:
      'The right atrium receives deoxygenated blood returning from the body through the superior and inferior vena cava, and passes it to the right ventricle.',
    functionText: 'Collects systemic venous blood and delivers it to the right ventricle.',
    sortOrder: 1,
  },
  {
    slug: 'left-atrium',
    name: 'Left Atrium',
    scientificName: 'Atrium sinistrum',
    commonName: 'Left receiving chamber',
    color: '#FF8FA3',
    description:
      'The left atrium receives oxygenated blood from the lungs through the pulmonary veins and passes it to the left ventricle.',
    functionText: 'Receives pulmonary venous return and fills the left ventricle.',
    sortOrder: 2,
  },
  {
    slug: 'right-ventricle',
    name: 'Right Ventricle',
    scientificName: 'Ventriculus dexter',
    commonName: 'Right pumping chamber',
    color: '#FF6B9D',
    description:
      'The right ventricle pumps deoxygenated blood into the pulmonary artery toward the lungs. Its wall is thinner than the left ventricle because pulmonary resistance is low.',
    functionText: 'Drives pulmonary circulation.',
    sortOrder: 3,
  },
  {
    slug: 'left-ventricle',
    name: 'Left Ventricle',
    scientificName: 'Ventriculus sinister',
    commonName: 'Left pumping chamber',
    color: '#D32F2F',
    description:
      'The left ventricle has the thickest muscular wall of the four chambers and ejects oxygenated blood into the aorta to perfuse the body.',
    functionText: 'Drives systemic circulation.',
    sortOrder: 4,
  },
  {
    slug: 'aorta',
    name: 'Aorta',
    scientificName: 'Aorta',
    commonName: 'Main artery leaving heart',
    color: '#FF5252',
    description:
      'The aorta is the largest artery in the body. It leaves the left ventricle and distributes oxygenated blood through its branches.',
    functionText: 'Delivers oxygenated blood to the systemic circulation.',
    sortOrder: 5,
  },
  {
    slug: 'pulmonary-artery',
    name: 'Pulmonary Artery',
    scientificName: 'Arteria pulmonalis',
    commonName: 'Artery to lungs',
    color: '#FF8A80',
    description:
      'The pulmonary trunk leaves the right ventricle and divides into left and right pulmonary arteries carrying deoxygenated blood to the lungs.',
    functionText: 'Carries deoxygenated blood to the lungs for gas exchange.',
    sortOrder: 6,
  },
  {
    slug: 'pulmonary-vein',
    name: 'Pulmonary Vein',
    scientificName: 'Vena pulmonalis',
    commonName: 'Vein from lungs',
    color: '#FF8A80',
    description:
      'Four pulmonary veins return oxygenated blood from the lungs to the left atrium — the only veins in the body that carry oxygen-rich blood.',
    functionText: 'Returns oxygenated blood to the left atrium.',
    sortOrder: 7,
  },
  {
    slug: 'superior-vena-cava',
    name: 'Superior Vena Cava',
    scientificName: 'Vena cava superior',
    commonName: 'Upper body vein',
    color: '#5C6BC0',
    description:
      'The superior vena cava drains deoxygenated blood from the head, neck, arms and upper thorax into the right atrium.',
    functionText: 'Drains the upper body into the right atrium.',
    sortOrder: 8,
  },
  {
    slug: 'inferior-vena-cava',
    name: 'Inferior Vena Cava',
    scientificName: 'Vena cava inferior',
    commonName: 'Lower body vein',
    color: '#5C6BC0',
    description:
      'The inferior vena cava is the largest vein in the body, returning deoxygenated blood from the abdomen, pelvis and lower limbs to the right atrium.',
    functionText: 'Drains the lower body into the right atrium.',
    sortOrder: 9,
  },
  {
    slug: 'atrial-septum',
    name: 'Atrial Septum',
    scientificName: 'Septum interatriale',
    commonName: 'Divider between atria',
    color: '#FFC107',
    description:
      'The interatrial septum separates the right and left atria. The fossa ovalis on its surface marks the fetal foramen ovale.',
    functionText: 'Separates the atrial chambers.',
    sortOrder: 10,
  },
  {
    slug: 'ventricular-septum',
    name: 'Ventricular Septum',
    scientificName: 'Septum interventriculare',
    commonName: 'Divider between ventricles',
    color: '#FFC107',
    description:
      'The interventricular septum separates the ventricles and conducts part of the heart\u2019s electrical signal through its bundle branches.',
    functionText: 'Separates the ventricles and participates in conduction.',
    sortOrder: 11,
  },
  {
    slug: 'cardiac-muscle',
    name: 'Cardiac Muscle',
    scientificName: 'Myocardium',
    commonName: 'Heart muscle tissue',
    color: '#D32F2F',
    description:
      'Cardiac muscle is striated, involuntary tissue that contracts rhythmically through electrical coupling between cells.',
    functionText: 'Generates the contractile force of the heart.',
    sortOrder: 12,
  },
];

const fallbacks: Record<string, AnatomicalStructure[]> = {
  heart: heartStructures.map(build),
};

export const getFallbackStructures = (slug: string): AnatomicalStructure[] =>
  fallbacks[slug] ?? [];

export const hasFallbackStructures = (slug: string): boolean =>
  Boolean(fallbacks[slug]?.length);
