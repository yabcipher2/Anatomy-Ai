import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Kidney anatomy seed.
 *
 * Source of truth for the structure that backs `apps/web/public/models/kidney.glb`
 * (NIH 3D 3DPX-023373 "Human Kidney Model 3D", Public Domain / CC0 1.0 — see
 * `docs/ANATOMY-3D-ASSETS.md` §3.10).
 *
 * Only the root is created. The GLB has two meshes (`Kidney_1`, `Kidney_2`),
 * each containing one kidney plus its ureter and renal artery/vein branches as
 * unnamed loose parts; the aorta/IVC segment belongs to `Kidney_1`. No mesh is
 * named after the cortex, medulla, pyramids, calyces, pelvis, capsule or a
 * specific vessel, so none of those records is created or mapped: doing so
 * would be fabricated data. Add them only if a model with separately named
 * meshes is licensed and integrated.
 *
 * Idempotent: upsert keyed on the unique `slug`, so running twice creates no
 * duplicates. Existing rows are not overwritten.
 *
 * Content is English only. The API falls back to `en` for am / ar / fr / es / om,
 * which still need professional review.
 */

const KIDNEY_SOURCE =
  'NIH 3D 3DPX-023373 "Human Kidney Model 3D" (Public Domain / CC0 1.0), created by Johnson J';

async function seedKidneyAnatomy() {
  console.log('🫘 Seeding kidney anatomy...');

  try {
    // Resolve the existing Urinary System by its unique slug. Upserting keeps
    // this script runnable on a fresh database without creating a second system.
    const urinarySystem = await prisma.anatomySystem.upsert({
      where: { slug: 'urinary-system' },
      update: {},
      create: {
        name: 'Urinary System',
        slug: 'urinary-system',
        description: 'Study of kidneys and structures that remove waste from blood.',
        iconName: 'kidney',
        sortOrder: 7,
        isActive: true,
      },
    });
    console.log('✅ Urinary System:', urinarySystem.id, urinarySystem.slug);

    const kidney = await prisma.anatomicalStructure.upsert({
      where: { slug: 'kidney' },
      update: {},
      create: {
        name: 'Kidney',
        slug: 'kidney',
        scientificName: 'Ren',
        commonName: 'The kidneys',
        systemId: urinarySystem.id,
        parentId: null,
        scaleLevel: 'ORGAN',
        description: {
          en: 'The kidneys are paired, bean-shaped organs of the urinary system that sit behind the peritoneum on either side of the vertebral column. Each kidney has an outer cortex and an inner medulla, which drains into a renal pelvis and then into a ureter.',
        },
        function: {
          en: 'Filter blood and remove waste products and excess water as urine, and help regulate fluid and electrolyte balance, acid-base balance and blood pressure.',
        },
        clinicalRelevance: {
          en: 'Kidney function can be reduced by diabetes, high blood pressure and inflammation, and stones or obstruction can block the flow of urine. Severe loss of function is treated with dialysis or transplantation.',
        },
        defaultColor: '#B05A63',
        opacity: 1.0,
        isInteractive: true,
        isSelectable: true,
        hasLabels: true,
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
        scientificSource: KIDNEY_SOURCE,
        sortOrder: 1,
        isActive: true,
      },
    });
    console.log('✅ Kidney structure:', kidney.id, kidney.slug);

    console.log('🎉 Kidney anatomy seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding kidney anatomy:', error);
    throw error;
  }
}

seedKidneyAnatomy()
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
