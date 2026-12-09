import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Brain anatomy seed.
 *
 * Source of truth for the structure that backs `apps/web/public/models/brain.glb`
 * (NIH 3D 3DPX-021159 "Well Explained Brain Model (3D)", CC BY 4.0 — see
 * `docs/ANATOMY-3D-ASSETS.md` §3.9).
 *
 * Only the root is created. The GLB is one continuous surface with a single
 * mesh (`Brain`), so no cerebrum / cerebellum / brainstem / lobe records are
 * created or mapped: the downloaded model does not provide separate geometry
 * for them and inventing those structures would be fabricated data. Add them
 * only if a model with separate, identifiable meshes is licensed and integrated.
 *
 * Idempotent: upsert keyed on the unique `slug`, so running twice creates no
 * duplicates. Existing rows are not overwritten.
 *
 * Content is English only. The API falls back to `en` for am / ar / fr / es / om,
 * which still need professional review.
 */

const BRAIN_SOURCE =
  'NIH 3D 3DPX-021159 "Well Explained Brain Model (3D)" (CC BY 4.0), created by Johnson J';

async function seedBrainAnatomy() {
  console.log('🧠 Seeding brain anatomy...');

  try {
    // Resolve the existing Nervous System by its unique slug. Upserting keeps
    // this script runnable on a fresh database without creating a second system.
    const nervousSystem = await prisma.anatomySystem.upsert({
      where: { slug: 'nervous-system' },
      update: {},
      create: {
        name: 'Nervous System',
        slug: 'nervous-system',
        description: 'Study of the brain, spinal cord, and nerves that control body functions.',
        iconName: 'brain',
        sortOrder: 3,
        isActive: true,
      },
    });
    console.log('✅ Nervous System:', nervousSystem.id, nervousSystem.slug);

    const brain = await prisma.anatomicalStructure.upsert({
      where: { slug: 'brain' },
      update: {},
      create: {
        name: 'Brain',
        slug: 'brain',
        scientificName: 'Encephalon',
        commonName: 'The brain',
        systemId: nervousSystem.id,
        parentId: null,
        scaleLevel: 'ORGAN',
        description: {
          en: 'The brain is the organ of the central nervous system enclosed within the skull. It consists of the cerebrum, the cerebellum and the brainstem, and is continuous with the spinal cord below.',
        },
        function: {
          en: 'Receives and integrates sensory information, generates motor commands, and supports cognition, memory and emotion, as well as the regulation of breathing, heart rate and other vital functions.',
        },
        clinicalRelevance: {
          en: 'The brain depends on a constant blood supply. Stroke, haemorrhage and traumatic injury can permanently affect the functions served by the damaged region.',
        },
        defaultColor: '#B87A8C',
        opacity: 1.0,
        isInteractive: true,
        isSelectable: true,
        hasLabels: true,
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
        scientificSource: BRAIN_SOURCE,
        sortOrder: 1,
        isActive: true,
      },
    });
    console.log('✅ Brain structure:', brain.id, brain.slug);

    console.log('🎉 Brain anatomy seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding brain anatomy:', error);
    throw error;
  }
}

seedBrainAnatomy()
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
