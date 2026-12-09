import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SOURCE_CHANNEL = 'CrashCourse';
const SOURCE_LICENSE = 'UNVERIFIED';

interface VideoRecord {
  title: string;
  slug: string;
  videoId: string;
  durationSeconds: number;
  systemSlug: string;
}

/**
 * Initial collection supplied by the project owner.
 * Every record is imported as DRAFT: nothing here is published, and the
 * licence stays UNVERIFIED until a human checks it.
 */
const RECORDS: VideoRecord[] = [
  {
    title: 'The Skeletal System',
    slug: 'crash-course-skeletal-system',
    videoId: 'rDGqkMHPDqE',
    durationSeconds: 638,
    systemSlug: 'skeletal-system',
  },
  {
    title: 'Muscles, Part 1 - Muscle Cells',
    slug: 'crash-course-muscle-cells',
    videoId: 'Ktv-CaOt6UQ',
    durationSeconds: 624,
    systemSlug: 'muscular-system',
  },
  {
    title: 'The Nervous System, Part 1',
    slug: 'crash-course-nervous-system-part-1',
    videoId: 'qPix_X-9t7E',
    durationSeconds: 636,
    systemSlug: 'nervous-system',
  },
  {
    title: 'Endocrine System, Part 1 - Glands & Hormones',
    slug: 'crash-course-endocrine-system-part-1',
    videoId: 'eWHH9je2zG4',
    durationSeconds: 625,
    systemSlug: 'endocrine-system',
  },
  {
    title: 'The Heart, Part 1 - Under Pressure',
    slug: 'crash-course-heart-part-1',
    videoId: 'X9ZZ6tcxArI',
    durationSeconds: 608,
    systemSlug: 'cardiovascular-system',
  },
  {
    title: 'Respiratory System, Part 1',
    slug: 'crash-course-respiratory-system-part-1',
    videoId: 'bHZsvBdUC2I',
    durationSeconds: 562,
    systemSlug: 'respiratory-system',
  },
  {
    title: 'Digestive System, Part 1',
    slug: 'crash-course-digestive-system-part-1',
    videoId: 'yIoTRGfcMqM',
    durationSeconds: 665,
    systemSlug: 'digestive-system',
  },
  {
    title: 'Urinary System, Part 1',
    slug: 'crash-course-urinary-system-part-1',
    videoId: 'l128tW1H5a8',
    durationSeconds: 618,
    systemSlug: 'urinary-system',
  },
  {
    title: 'Reproductive System, Part 1 - Female Reproductive System',
    slug: 'crash-course-female-reproductive-system',
    videoId: 'RFDatCchpus',
    durationSeconds: 615,
    systemSlug: 'reproductive-system',
  },
  {
    title: 'Lymphatic System',
    slug: 'crash-course-lymphatic-system',
    videoId: 'I7orwMgTQ5I',
    durationSeconds: 560,
    systemSlug: 'lymphatic-system',
  },
];

/**
 * Two categories named in the collection did not exist yet. They are added as
 * empty catalogue rows so the lessons have a system to belong to; no topics,
 * structures or 3D assets are invented for them.
 */
const MISSING_SYSTEMS = [
  {
    name: 'Endocrine System',
    slug: 'endocrine-system',
    iconName: 'glands',
    sortOrder: 10,
    description: 'Study of glands and the hormones that regulate body functions.',
  },
  {
    name: 'Lymphatic System',
    slug: 'lymphatic-system',
    iconName: 'shield',
    sortOrder: 11,
    description: 'Study of lymph vessels, lymph nodes and immune defence.',
  },
];

async function main() {
  const systemIds = new Map<string, string>();

  for (const system of MISSING_SYSTEMS) {
    const existing = await prisma.anatomySystem.findUnique({ where: { slug: system.slug } });
    if (existing) {
      systemIds.set(system.slug, existing.id);
      continue;
    }
    const created = await prisma.anatomySystem.create({ data: system });
    systemIds.set(system.slug, created.id);
    console.log(`created system: ${created.name}`);
  }

  const allSystems = await prisma.anatomySystem.findMany({ select: { id: true, slug: true } });
  for (const system of allSystems) systemIds.set(system.slug, system.id);

  let created = 0;
  let skipped = 0;

  for (const [index, record] of RECORDS.entries()) {
    const systemId = systemIds.get(record.systemSlug);
    if (!systemId) throw new Error(`Missing anatomy system: ${record.systemSlug}`);

    const existing = await prisma.videoLesson.findUnique({ where: { slug: record.slug } });
    if (existing) {
      skipped += 1;
      console.log(`skipped (already exists): ${record.slug}`);
      continue;
    }

    await prisma.videoLesson.create({
      data: {
        slug: record.slug,
        title: { en: record.title },
        provider: 'YOUTUBE',
        videoUrl: `https://www.youtube.com/watch?v=${record.videoId}`,
        providerVideoId: record.videoId,
        thumbnailUrl: `https://i.ytimg.com/vi/${record.videoId}/hqdefault.jpg`,
        durationSeconds: record.durationSeconds,
        systemId,
        sortOrder: index + 1,
        contentStatus: 'DRAFT',
        publishedAt: null,
        archivedAt: null,
        sourceChannel: SOURCE_CHANNEL,
        sourceLicense: SOURCE_LICENSE,
        allowDownload: false,
      },
    });
    created += 1;
    console.log(`created draft: ${record.slug}`);
  }

  console.log(`\nDone. created=${created} skipped=${skipped}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
