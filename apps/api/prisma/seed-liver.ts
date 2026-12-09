import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Liver anatomy seed.
 *
 * Source of truth for the structure records that back the real liver model in
 * `apps/web/public/models/liver.glb` (NIH 3D 3DPX-021007, CC BY 4.0 — see
 * `docs/ANATOMY-3D-ASSETS.md` §3.8).
 *
 * Only structures that the GLB actually represents are created:
 *   - the four named lobes (the right and left lobes have no single mesh; their
 *     segments' meshes compose them, so both are mapped to those segment meshes
 *     in `anatomyAssets.ts`),
 *   - the six named ligaments.
 * Surface features and impressions are left unmapped rather than given invented
 * records.
 *
 * Idempotent: every row is an upsert keyed by the unique `slug`, so running this
 * script twice creates no duplicates. Existing rows are not overwritten.
 *
 * Content is English only. The API (`getLanguageContent`) falls back to `en` for
 * am / ar / fr / es / om, which still need professional review.
 */

interface LiverStructureSeed {
  name: string;
  slug: string;
  scientificName: string;
  description: string;
  function: string;
  defaultColor: string;
  sortOrder: number;
}

const LIVER_SOURCE =
  'NIH 3D 3DPX-021007 "Liver, Male" (HRA reference organ, CC BY 4.0); Terminologia Anatomica';

const liverChildren: LiverStructureSeed[] = [
  {
    name: 'Right Lobe of Liver',
    slug: 'right-lobe-of-liver',
    scientificName: 'Lobus hepatis dexter',
    description:
      'The right lobe is the larger of the two main lobes of the liver. In this model it is represented by its four right-sided segments (anteroinferior, anterosuperior, posteroinferior and posterosuperior).',
    function:
      'Makes up the greater part of the functional mass of the liver.',
    defaultColor: '#A64040',
    sortOrder: 1,
  },
  {
    name: 'Left Lobe of Liver',
    slug: 'left-lobe-of-liver',
    scientificName: 'Lobus hepatis sinister',
    description:
      'The left lobe is the smaller main lobe of the liver. On the anterior surface it is separated from the right lobe by the falciform ligament. In this model it is represented by its lateral and medial segments.',
    function:
      'Contributes to the secretory and metabolic functions of the liver.',
    defaultColor: '#B0574F',
    sortOrder: 2,
  },
  {
    name: 'Caudate Lobe of Liver',
    slug: 'caudate-lobe-of-liver',
    scientificName: 'Lobus caudatus',
    description:
      'The caudate lobe is a small lobe on the posterior surface of the liver, lying between the inferior vena cava and the fissure for the ligamentum venosum.',
    function:
      'Receives blood from both left and right branches of the portal vein and drains directly into the inferior vena cava through its own short hepatic veins.',
    defaultColor: '#8F4747',
    sortOrder: 3,
  },
  {
    name: 'Quadrate Lobe of Liver',
    slug: 'quadrate-lobe-of-liver',
    scientificName: 'Lobus quadratus',
    description:
      'The quadrate lobe is a small lobe on the inferior surface of the liver, bounded by the gallbladder fossa and the fissure for the round ligament.',
    function:
      'Forms part of the visceral surface of the liver between the gallbladder and the round ligament.',
    defaultColor: '#9A5555',
    sortOrder: 4,
  },
  {
    name: 'Falciform Ligament',
    slug: 'falciform-ligament',
    scientificName: 'Ligamentum falciforme hepatis',
    description:
      'The falciform ligament is a peritoneal fold that attaches the liver to the diaphragm and anterior abdominal wall. Its free edge contains the round ligament.',
    function:
      'Holds the liver in position and marks the anterior separation between the right and left lobes.',
    defaultColor: '#CBB79E',
    sortOrder: 5,
  },
  {
    name: 'Round Ligament of Liver',
    slug: 'round-ligament-of-liver',
    scientificName: 'Ligamentum teres hepatis',
    description:
      'The round ligament is the fibrous remnant of the umbilical vein, running in the free edge of the falciform ligament from the liver to the umbilicus.',
    function:
      'No longer carries blood after birth; it persists as a fibrous cord on the visceral surface of the liver.',
    defaultColor: '#D6C4AE',
    sortOrder: 6,
  },
  {
    name: 'Coronary Ligament of Liver',
    slug: 'coronary-ligament-of-liver',
    scientificName: 'Ligamentum coronarium hepatis',
    description:
      'The coronary ligament is the reflection of peritoneum between the liver and the diaphragm that surrounds the bare area of the liver.',
    function:
      'Attaches the posterior surface of the liver to the diaphragm.',
    defaultColor: '#C2AE93',
    sortOrder: 7,
  },
  {
    name: 'Triangular Ligament of Liver',
    slug: 'triangular-ligament-of-liver',
    scientificName: 'Ligamentum triangulare',
    description:
      'The triangular ligaments are the pointed lateral extremities of the coronary ligament at the right and left ends of the liver.',
    function:
      'Anchor the extreme right and left margins of the liver to the diaphragm.',
    defaultColor: '#BFA98C',
    sortOrder: 8,
  },
  {
    name: 'Ligamentum Venosum',
    slug: 'ligamentum-venosum',
    scientificName: 'Ligamentum venosum',
    description:
      'The ligamentum venosum is the fibrous remnant of the ductus venosus, lying in the fissure between the caudate lobe and the left lobe.',
    function:
      'No longer carries blood after birth; it marks the path the ductus venosus took from the umbilical vein to the inferior vena cava.',
    defaultColor: '#D9CCB8',
    sortOrder: 9,
  },
  {
    name: 'Hepatoduodenal Ligament',
    slug: 'hepatoduodenal-ligament',
    scientificName: 'Ligamentum hepatoduodenale',
    description:
      'The hepatoduodenal ligament is the free edge of the lesser omentum, extending from the porta hepatis to the first part of the duodenum. It carries the portal triad: the portal vein, the proper hepatic artery and the common bile duct.',
    function:
      'Conducts the portal triad between the liver and the duodenum.',
    defaultColor: '#CABBA4',
    sortOrder: 10,
  },
];

async function seedLiverAnatomy() {
  console.log('🫀 Seeding liver anatomy...');

  try {
    // Resolve the existing Digestive System by its unique slug. It is created by
    // `prisma/seed.ts`; upserting here keeps the script runnable on a fresh
    // database without creating a second system row.
    const digestiveSystem = await prisma.anatomySystem.upsert({
      where: { slug: 'digestive-system' },
      update: {},
      create: {
        name: 'Digestive System',
        slug: 'digestive-system',
        description: 'Study of organs that break down food and absorb nutrients.',
        iconName: 'stomach',
        sortOrder: 6,
        isActive: true,
      },
    });
    console.log('✅ Digestive System:', digestiveSystem.id, digestiveSystem.slug);

    const liver = await prisma.anatomicalStructure.upsert({
      where: { slug: 'liver' },
      update: {},
      create: {
        name: 'Liver',
        slug: 'liver',
        scientificName: 'Hepar',
        commonName: 'The liver',
        systemId: digestiveSystem.id,
        parentId: null,
        scaleLevel: 'ORGAN',
        description: {
          en: 'The liver is the largest internal organ and the largest gland in the body. It lies in the upper right abdomen beneath the diaphragm and is divided into a larger right lobe and a smaller left lobe, with the caudate and quadrate lobes between them.',
        },
        function: {
          en: 'Processes nutrients absorbed from the gut, produces bile for fat digestion, stores glycogen and vitamins, and detoxifies drugs and other substances carried in the blood.',
        },
        clinicalRelevance: {
          en: 'Liver disease such as cirrhosis and viral hepatitis can impair these functions. Because the liver receives blood from the digestive tract through the portal vein, substances absorbed from the gut reach it first.',
        },
        defaultColor: '#8B2E2E',
        opacity: 1.0,
        isInteractive: true,
        isSelectable: true,
        hasLabels: true,
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
        scientificSource: LIVER_SOURCE,
        sortOrder: 1,
        isActive: true,
      },
    });
    console.log('✅ Liver structure:', liver.id, liver.slug);

    for (const child of liverChildren) {
      const row = await prisma.anatomicalStructure.upsert({
        where: { slug: child.slug },
        update: {},
        create: {
          name: child.name,
          slug: child.slug,
          scientificName: child.scientificName,
          parentId: liver.id,
          systemId: digestiveSystem.id,
          scaleLevel: 'STRUCTURE',
          description: { en: child.description },
          function: { en: child.function },
          defaultColor: child.defaultColor,
          opacity: 1.0,
          isInteractive: true,
          isSelectable: true,
          hasLabels: true,
          contentStatus: 'PUBLISHED',
          publishedAt: new Date(),
          scientificSource: LIVER_SOURCE,
          sortOrder: child.sortOrder,
          isActive: true,
        },
      });
      console.log('   •', row.slug, row.id);
    }

    console.log(`✅ ${liverChildren.length} liver child structures ready`);
    console.log('🎉 Liver anatomy seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding liver anatomy:', error);
    throw error;
  }
}

seedLiverAnatomy()
  .then(() => {
    console.log('Database seeding finished');
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
