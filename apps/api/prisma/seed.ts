import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@anatomyai.com' },
    update: {},
    create: {
      email: 'admin@anatomyai.com',
      fullName: 'System Administrator',
      passwordHash: adminPassword,
      role: 'ADMIN',
      preferredLanguage: 'en',
      isActive: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create demo student user
  const studentPassword = await bcrypt.hash('student123', 10);
  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      email: 'student@example.com',
      fullName: 'Demo Student',
      passwordHash: studentPassword,
      role: 'STUDENT',
      preferredLanguage: 'en',
      isActive: true,
    },
  });
  console.log('✅ Student user created:', student.email);

  // Create anatomy systems
  const systems = [
    {
      name: 'Skeletal System',
      slug: 'skeletal-system',
      description: 'Study of bones, joints, and cartilage that form the framework of the body.',
      iconName: 'bone',
      sortOrder: 1,
    },
    {
      name: 'Muscular System',
      slug: 'muscular-system',
      description: 'Study of muscles responsible for movement and posture.',
      iconName: 'muscle',
      sortOrder: 2,
    },
    {
      name: 'Nervous System',
      slug: 'nervous-system',
      description: 'Study of the brain, spinal cord, and nerves that control body functions.',
      iconName: 'brain',
      sortOrder: 3,
    },
    {
      name: 'Cardiovascular System',
      slug: 'cardiovascular-system',
      description: 'Study of the heart and blood vessels that circulate blood.',
      iconName: 'heart',
      sortOrder: 4,
    },
    {
      name: 'Respiratory System',
      slug: 'respiratory-system',
      description: 'Study of lungs and airways responsible for breathing.',
      iconName: 'lungs',
      sortOrder: 5,
    },
    {
      name: 'Digestive System',
      slug: 'digestive-system',
      description: 'Study of organs that break down food and absorb nutrients.',
      iconName: 'stomach',
      sortOrder: 6,
    },
    {
      name: 'Urinary System',
      slug: 'urinary-system',
      description: 'Study of kidneys and structures that remove waste from blood.',
      iconName: 'kidney',
      sortOrder: 7,
    },
    {
      name: 'Reproductive System',
      slug: 'reproductive-system',
      description: 'Study of organs responsible for human reproduction.',
      iconName: 'reproduction',
      sortOrder: 8,
    },
    {
      name: 'Integumentary System',
      slug: 'integumentary-system',
      description: 'Study of skin, hair, and nails that protect the body.',
      iconName: 'skin',
      sortOrder: 9,
    },
  ];

  for (const system of systems) {
    await prisma.anatomySystem.upsert({
      where: { slug: system.slug },
      update: {},
      create: system,
    });
  }
  console.log(`✅ ${systems.length} anatomy systems created`);

  // Create sample topics for Skeletal System
  const skeletalSystem = await prisma.anatomySystem.findUnique({
    where: { slug: 'skeletal-system' },
  });

  if (skeletalSystem) {
    const topics = [
      {
        systemId: skeletalSystem.id,
        title: 'Introduction to the Skeletal System',
        slug: 'intro-skeletal-system',
        description: 'Overview of bones, their functions, and classification.',
        difficulty: 'BEGINNER' as const,
        sortOrder: 1,
      },
      {
        systemId: skeletalSystem.id,
        title: 'Axial Skeleton',
        slug: 'axial-skeleton',
        description: 'Study of the skull, vertebral column, and thoracic cage.',
        difficulty: 'INTERMEDIATE' as const,
        sortOrder: 2,
      },
      {
        systemId: skeletalSystem.id,
        title: 'Appendicular Skeleton',
        slug: 'appendicular-skeleton',
        description: 'Study of the limbs and their supporting structures.',
        difficulty: 'INTERMEDIATE' as const,
        sortOrder: 3,
      },
    ];

    for (const topic of topics) {
      await prisma.anatomyTopic.upsert({
        where: { slug: topic.slug },
        update: {},
        create: topic,
      });
    }
    console.log(`✅ ${topics.length} sample topics created for Skeletal System`);
  }

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
