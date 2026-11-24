import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Phase 2C Heart Anatomy Seeding Script
 * Creates the complete heart structure hierarchy with multilingual content
 */
async function seedHeartAnatomy() {
  console.log('🫀 Seeding Phase 2C Heart Anatomy...');

  try {
    // Find or create Cardiovascular System
    const cardiovascularSystem = await prisma.anatomySystem.upsert({
      where: { slug: 'cardiovascular-system' },
      update: {},
      create: {
        name: 'Cardiovascular System',
        slug: 'cardiovascular-system',
        description: 'Study of the heart and blood vessels that circulate blood.',
        iconName: 'heart',
        sortOrder: 4,
        isActive: true,
      },
    });
    console.log('✅ Cardiovascular System ready:', cardiovascularSystem.id);

    // Create Heart (ORGAN level)
    const heart = await prisma.anatomicalStructure.upsert({
      where: { slug: 'heart' },
      update: {},
      create: {
        name: 'Heart',
        slug: 'heart',
        scientificName: 'Cor',
        commonName: 'The heart',
        systemId: cardiovascularSystem.id,
        scaleLevel: 'ORGAN',
        description: {
          en: 'The heart is a muscular, cone-shaped organ about the size of a fist that pumps blood throughout the body. It has four chambers: two atria on top and two ventricles below.',
          am: 'ልብ ስትራተጂክ, ሞሊኩላር ሥርዓተ-ጥበብ ሙስቅሌ ያስተናግደዋል',
          ar: 'القلب هو عضو عضلي مخروطي الشكل بحجم قبضة اليد يضخ الدم في جميع أنحاء الجسم',
          fr: 'Le cœur est un organe musculaire de la taille d\'un poing qui pompe le sang dans le corps',
          es: 'El corazón es un órgano muscular del tamaño de un puño que bombea sangre por todo el cuerpo',
          om: 'Gadameessaan jedhu midhaan mudde dhiibbaa kan jiidha libba keessa jira',
        },
        function: {
          en: 'Pumps oxygen-rich and oxygen-poor blood throughout the body via arteries and veins',
          am: 'ኦክስጂን የሚያካትተውን ደም በሙሉ ስሌት ወደ ሰውነት ይልካሉ',
          ar: 'ينقل الدم الغني بالأكسجين والفقير بالأكسجين في جميع أنحاء الجسم',
          fr: 'Transporte le sang riche en oxygène et pauvre en oxygène dans tout le corps',
          es: 'Transporta la sangre rica en oxígeno y pobre en oxígeno por todo el cuerpo',
          om: 'Jidha guutuu keessa sangaa roobii fi roobii gaarii jiru argisiisa',
        },
        clinicalRelevance: {
          en: 'Cardiac disease is the leading cause of death worldwide. Understanding heart anatomy is essential for diagnosing and treating cardiovascular conditions.',
          am: 'የልብ ሕመም ዓለም ላይ ሞት ማቆሪያ ነው',
          ar: 'أمراض القلب هي السبب الرئيسي للوفيات في جميع أنحاء العالم',
          fr: 'Les maladies cardiaques sont la cause principale de décès dans le monde',
          es: 'La enfermedad cardíaca es la causa principal de muerte en el mundo',
          om: 'Fayyaa gadameessaa ta\'u sababa guddaa dhuman addunyaa keessatti',
        },
        defaultColor: '#E91E63',
        opacity: 1.0,
        isInteractive: true,
        isSelectable: true,
        hasLabels: true,
        contentStatus: 'PUBLISHED',
        scientificSource: 'VisibleHeartLabs University of Minnesota, Gray\'s Anatomy',
        sortOrder: 1,
        isActive: true,
      },
    });
    console.log('✅ Heart structure created:', heart.id);

    // Define heart chambers and structures
    const heartStructures = [
      {
        name: 'Right Atrium',
        slug: 'right-atrium',
        scientificName: 'Atrium dexter',
        commonName: 'Right receiving chamber',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF6B9D',
        sortOrder: 1,
      },
      {
        name: 'Left Atrium',
        slug: 'left-atrium',
        scientificName: 'Atrium sinistrum',
        commonName: 'Left receiving chamber',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF8FA3',
        sortOrder: 2,
      },
      {
        name: 'Right Ventricle',
        slug: 'right-ventricle',
        scientificName: 'Ventriculus dexter',
        commonName: 'Right pumping chamber',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF6B9D',
        sortOrder: 3,
      },
      {
        name: 'Left Ventricle',
        slug: 'left-ventricle',
        scientificName: 'Ventriculus sinister',
        commonName: 'Left pumping chamber',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#D32F2F',
        sortOrder: 4,
      },
      {
        name: 'Aorta',
        slug: 'aorta',
        scientificName: 'Aorta',
        commonName: 'Main artery leaving heart',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF5252',
        sortOrder: 5,
      },
      {
        name: 'Pulmonary Artery',
        slug: 'pulmonary-artery',
        scientificName: 'Arteria pulmonalis',
        commonName: 'Artery to lungs',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF8A80',
        sortOrder: 6,
      },
      {
        name: 'Pulmonary Vein',
        slug: 'pulmonary-vein',
        scientificName: 'Vena pulmonalis',
        commonName: 'Vein from lungs',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FF8A80',
        sortOrder: 7,
      },
      {
        name: 'Superior Vena Cava',
        slug: 'superior-vena-cava',
        scientificName: 'Vena cava superior',
        commonName: 'Upper body vein',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#5C6BC0',
        sortOrder: 8,
      },
      {
        name: 'Inferior Vena Cava',
        slug: 'inferior-vena-cava',
        scientificName: 'Vena cava inferior',
        commonName: 'Lower body vein',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#5C6BC0',
        sortOrder: 9,
      },
      {
        name: 'Atrial Septum',
        slug: 'atrial-septum',
        scientificName: 'Septum interatriale',
        commonName: 'Divider between atria',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FFC107',
        sortOrder: 10,
      },
      {
        name: 'Ventricular Septum',
        slug: 'ventricular-septum',
        scientificName: 'Septum interventriculare',
        commonName: 'Divider between ventricles',
        scaleLevel: 'STRUCTURE' as const,
        defaultColor: '#FFC107',
        sortOrder: 11,
      },
      {
        name: 'Cardiac Muscle',
        slug: 'cardiac-muscle',
        scientificName: 'Myocardium',
        commonName: 'Heart muscle tissue',
        scaleLevel: 'TISSUE' as const,
        defaultColor: '#D32F2F',
        sortOrder: 12,
      },
    ];

    // Create heart structures
    for (const structure of heartStructures) {
      const description: Record<string, string> = {
        en: `The ${structure.commonName} is part of the heart.`,
        am: 'ይህ የልብ ክፍል ነው',
        ar: 'هذا جزء من القلب',
        fr: 'Ceci est une partie du cœur',
        es: 'Esta es una parte del corazón',
        om: 'Kun sarara gadameessaa keessatti',
      };

      const function_text: Record<string, string> = {
        en: `Function of the ${structure.commonName}`,
        am: 'ሚናው',
        ar: 'الوظيفة',
        fr: 'La fonction',
        es: 'La función',
        om: 'Hojjetni',
      };

      await prisma.anatomicalStructure.upsert({
        where: { slug: structure.slug },
        update: {},
        create: {
          name: structure.name,
          slug: structure.slug,
          scientificName: structure.scientificName,
          commonName: structure.commonName,
          parentId: heart.id,
          systemId: cardiovascularSystem.id,
          scaleLevel: structure.scaleLevel,
          description,
          function: function_text,
          defaultColor: structure.defaultColor,
          opacity: 1.0,
          isInteractive: true,
          isSelectable: true,
          hasLabels: true,
          contentStatus: 'PUBLISHED',
          scientificSource: 'VisibleHeartLabs University of Minnesota',
          sortOrder: structure.sortOrder,
          isActive: true,
        },
      });
    }

    console.log(`✅ ${heartStructures.length} heart structures created`);

    // Create camera presets for heart and key structures
    const heartCameras = [
      {
        name: 'Heart - Anterior View',
        slug: 'heart-anterior',
        position: JSON.stringify({ x: 0, y: 0, z: 3 }),
        target: JSON.stringify({ x: 0, y: 0, z: 0 }),
        fov: 75,
        zoom: 1.0,
        isDefault: true,
        sortOrder: 1,
      },
      {
        name: 'Heart - Posterior View',
        slug: 'heart-posterior',
        position: JSON.stringify({ x: 0, y: 0, z: -3 }),
        target: JSON.stringify({ x: 0, y: 0, z: 0 }),
        fov: 75,
        zoom: 1.0,
        isDefault: false,
        sortOrder: 2,
      },
      {
        name: 'Heart - Superior View',
        slug: 'heart-superior',
        position: JSON.stringify({ x: 0, y: 3, z: 0 }),
        target: JSON.stringify({ x: 0, y: 0, z: 0 }),
        fov: 75,
        zoom: 1.0,
        isDefault: false,
        sortOrder: 3,
      },
      {
        name: 'Heart - Right Lateral View',
        slug: 'heart-right',
        position: JSON.stringify({ x: 3, y: 0, z: 0 }),
        target: JSON.stringify({ x: 0, y: 0, z: 0 }),
        fov: 75,
        zoom: 1.0,
        isDefault: false,
        sortOrder: 4,
      },
    ];

    for (const camera of heartCameras) {
      await prisma.cameraPreset.upsert({
        where: { slug: camera.slug },
        update: {},
        create: {
          name: camera.name,
          slug: camera.slug,
          position: JSON.parse(camera.position),
          target: JSON.parse(camera.target),
          fov: camera.fov,
          zoom: camera.zoom,
          structureId: heart.id,
          isDefault: camera.isDefault,
          sortOrder: camera.sortOrder,
        },
      });
    }

    console.log(`✅ ${heartCameras.length} camera presets created for heart`);

    console.log('🎉 Phase 2C Heart Anatomy seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding heart anatomy:', error);
    throw error;
  }
}

// Run the seeder
seedHeartAnatomy()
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
