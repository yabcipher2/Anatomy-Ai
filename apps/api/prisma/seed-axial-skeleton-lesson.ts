import { PrismaClient } from '@prisma/client';
import {
  lessonDocumentSchema,
  validateLessonDocument,
  type LessonDocument,
} from '../src/services/lessonContent.service.js';

/**
 * First structured lesson: `axial-skeleton` (English only, stays DRAFT).
 *
 * Content is written from OpenStax Anatomy and Physiology 2e, Chapter 7. Each
 * factual block stores its source title, URL and license; the text is a
 * paraphrase for beginners, not a copy. OpenStax publishes this book under
 * CC BY-NC-SA 4.0, which is recorded with every citation.
 *
 * Reuse of the existing architecture:
 *  - the lesson is an ordinary locale map in `AnatomyTopic.content`, validated
 *    with the same schema and reference rules as the admin editor;
 *  - 3D blocks point at structure records that already exist in the skeleton
 *    seed (resolved by slug), so no mesh or asset is invented;
 *  - quiz answers and explanations stay in the stored lesson, and the public
 *    API strips them, exactly as before.
 *
 * Idempotent and safe:
 *  - no topic, user, progress or structure record is created or changed except
 *    `content` and, where a translated locale still has no review entry, a DRAFT
 *    `translationReview` entry;
 *  - `contentStatus`, `publishedAt`, `slug`, `title` and the description are
 *    never written, so the topic stays DRAFT;
 *  - an existing English lesson that differs is not overwritten unless the
 *    script is run with `--replace`; an identical lesson is a no-op.
 */

const prisma = new PrismaClient();

const TOPIC_SLUG = 'axial-skeleton';
const REPLACE = process.argv.includes('--replace');

const LICENSE = 'CC BY-NC-SA 4.0';

const SOURCES = {
  divisions: {
    title: 'OpenStax, Anatomy and Physiology 2e, 7.1 Divisions of the Skeletal System',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-1-divisions-of-the-skeletal-system',
  },
  chapter: {
    title: 'OpenStax, Anatomy and Physiology 2e, Chapter 7 The Axial Skeleton',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-introduction',
  },
  skull: {
    title: 'OpenStax, Anatomy and Physiology 2e, 7.2 The Skull',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  },
  vertebrae: {
    title: 'OpenStax, Anatomy and Physiology 2e, 7.3 The Vertebral Column',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column',
  },
  thorax: {
    title: 'OpenStax, Anatomy and Physiology 2e, 7.4 The Thoracic Cage',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-4-the-thoracic-cage',
  },
} as const;

type SourceKey = keyof typeof SOURCES;

const cite = (key: SourceKey) => ({
  title: SOURCES[key].title,
  url: SOURCES[key].url,
  license: LICENSE,
});

/** Structure slugs the lesson points at; every one must already exist. */
const STRUCTURE_SLUGS = [
  'skull',
  'frontal-bone',
  'mandible',
  'vertebral-column',
  'atlas',
  'axis',
  'sacrum',
  'ribs',
  'first-rib',
  'sternum',
  'xiphoid-process',
  'hyoid-bone',
] as const;

type StructureSlug = (typeof STRUCTURE_SLUGS)[number];

const buildLesson = (ids: Record<StructureSlug, string>): LessonDocument => {
  const structure = (
    id: string,
    slug: StructureSlug,
    label: string,
    note: string
  ): LessonDocument['blocks'][number] => ({
    id,
    type: 'structure3d',
    structureId: ids[slug],
    label,
    note,
  });

  return {
    version: 1,
    blocks: [
      {
        id: 'ax-intro',
        type: 'paragraph',
        style: 'INTRO',
        text:
          'The axial skeleton is the central frame of the body. In an adult it has 80 bones: the skull, the vertebral column and the thoracic cage. The skull has 22 bones. Seven more bones sit in the head: the hyoid bone and six small ear ossicles, three in each middle ear. The vertebral column has 24 vertebrae, plus the sacrum and the coccyx. The thoracic cage has 12 pairs of ribs and the sternum. The appendicular skeleton is separate. It has 126 bones and includes the limbs and the girdles that attach them to the trunk.',
        source: cite('divisions'),
      },
      {
        id: 'ax-objectives',
        type: 'objectives',
        items: [
          'Name the three regions of the axial skeleton and the main bones in each region.',
          'Identify the cranial and facial parts of the skull, and the cranial sutures.',
          'Describe the five regions of the vertebral column and the first two cervical vertebrae.',
          'Explain the difference between true, false and floating ribs.',
          'Locate the sternum and the hyoid bone, and state what each one does.',
        ],
      },
      {
        id: 'ax-terminology',
        type: 'terminology',
        entries: [
          {
            term: 'Axial skeleton',
            definition:
              'The central part of the skeleton: the skull, the vertebral column and the thoracic cage. It has 80 bones in an adult.',
          },
          {
            term: 'Cranium',
            definition:
              'The part of the skull that encloses and protects the brain. It has eight bones in an adult.',
          },
          {
            term: 'Vertebra',
            definition:
              'One bone of the vertebral column. The adult column has 24 movable vertebrae, with the sacrum and the coccyx below them.',
          },
          {
            term: 'Sternum',
            definition:
              'The flat bone in the midline of the front of the chest. It is also called the breastbone.',
          },
          {
            term: 'True rib',
            definition:
              'One of ribs 1 to 7. Its own costal cartilage joins it directly to the sternum.',
          },
          {
            term: 'Hyoid bone',
            definition:
              'A small U-shaped bone in the front of the neck. It does not articulate with any other bone.',
          },
        ],
        source: cite('chapter'),
      },
      {
        id: 'ax-skull-overview',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The skull is the bony frame of the head. It has two parts. The cranium, or brain case, has eight bones and encloses the brain. The facial bones have 14 bones. They form the face, the orbits around the eyes, the nasal cavity and the jaws. The frontal bone forms the forehead and the roof of the orbits. The mandible is the lower jaw. It is the largest and strongest bone of the face, and the only movable bone of the skull. It meets the temporal bone at the temporomandibular joint.',
        source: cite('skull'),
      },
      structure(
        'ax-skull-3d',
        'skull',
        'Skull',
        'The skull holds the cranium and the facial bones. Open it in the 3D explorer to see its parts.'
      ),
      {
        id: 'ax-skull-sutures',
        type: 'paragraph',
        style: 'BODY',
        text:
          'Most cranial bones meet at sutures. These are immovable joints made of fibrous tissue. The coronal suture joins the frontal bone to the two parietal bones. The sagittal suture runs between the two parietal bones. The lambdoid suture joins the parietal bones to the occipital bone. The occipital bone has a large opening, the foramen magnum. The spinal cord passes through it. The skull also contains air-filled spaces called paranasal sinuses. They lie in the frontal, ethmoid, sphenoid and maxillary bones.',
        source: cite('skull'),
      },
      structure(
        'ax-skull-frontal-3d',
        'frontal-bone',
        'Frontal Bone',
        'The frontal bone forms the forehead and the roof of the orbits. The frontal sinus lies inside it.'
      ),
      structure(
        'ax-skull-mandible-3d',
        'mandible',
        'Mandible',
        'The mandible is the lower jaw and the only movable bone of the skull.'
      ),
      {
        id: 'ax-vertebrae-overview',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The vertebral column forms the neck and the back. It has 24 movable vertebrae: 7 cervical vertebrae (C1 to C7), 12 thoracic vertebrae (T1 to T12) and 5 lumbar vertebrae (L1 to L5). Below the lumbar region, the sacrum is made of five fused sacral vertebrae. The coccyx, or tailbone, is made of four fused coccygeal vertebrae. Intervertebral discs sit between neighbouring vertebral bodies. Each disc has a soft centre and a tough outer ring. The discs cushion the bones and allow the column to move.',
        source: cite('vertebrae'),
      },
      structure(
        'ax-vertebrae-3d',
        'vertebral-column',
        'Vertebral Column',
        'The column is grouped into cervical, thoracic, lumbar, sacral and coccygeal regions.'
      ),
      {
        id: 'ax-vertebrae-upper',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The first two cervical vertebrae are special. The atlas (C1) has no body. It supports the skull and allows the head to nod. The axis (C2) has a small peg, the dens, that points up through the atlas. The atlas turns around the dens, so the head can turn from side to side. Thoracic vertebrae have facets that join the ribs. Lumbar vertebrae are the largest and strongest, because they carry most of the weight of the upper body. The sacrum passes that weight to the pelvis.',
        source: cite('vertebrae'),
      },
      structure(
        'ax-atlas-3d',
        'atlas',
        'Atlas (C1)',
        'The first cervical vertebra. It supports the skull and allows the head to nod.'
      ),
      structure(
        'ax-axis-3d',
        'axis',
        'Axis (C2)',
        'The second cervical vertebra. Its dens is the pivot for turning the head.'
      ),
      structure(
        'ax-sacrum-3d',
        'sacrum',
        'Sacrum',
        'Five fused sacral vertebrae. The sacrum joins the vertebral column to the pelvis.'
      ),
      {
        id: 'ax-thorax-overview',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The thoracic cage, or rib cage, protects the heart, the lungs and the large blood vessels. It is made of 12 pairs of ribs, their costal cartilages, the sternum and the 12 thoracic vertebrae. Each rib joins a thoracic vertebra at the back. At the front, each rib continues as a bar of cartilage. The thoracic cage is flexible. The ribs move during breathing, so the volume of the chest can change.',
        source: cite('thorax'),
      },
      structure(
        'ax-ribs-3d',
        'ribs',
        'Ribs',
        'Twelve pairs of curved flat bones. They form most of the thoracic cage.'
      ),
      {
        id: 'ax-ribs-classes',
        type: 'paragraph',
        style: 'BODY',
        text:
          'Ribs are grouped by how they reach the sternum. Ribs 1 to 7 are true ribs. Each one joins the sternum through its own costal cartilage. Ribs 8 to 10 are false ribs. Their cartilages join the cartilage of the rib above, so they do not reach the sternum directly. Ribs 11 and 12 are floating ribs. Their front ends are free in the muscles of the abdominal wall.',
        source: cite('thorax'),
      },
      structure(
        'ax-first-rib-3d',
        'first-rib',
        'First Rib',
        'The first rib is a short, wide true rib. It joins the manubrium of the sternum.'
      ),
      {
        id: 'ax-sternum',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The sternum is a flat bone in the midline of the front of the chest. It has three parts. The manubrium is the broad upper part. The body is the long middle part. The xiphoid process is the small, pointed lower end. The manubrium joins the clavicles and the first two ribs. The body joins the cartilages of ribs 2 to 7. The sternal angle is the joint between the manubrium and the body. The xiphoid process is cartilaginous in young people and usually becomes bone in adults.',
        source: cite('thorax'),
      },
      structure(
        'ax-sternum-3d',
        'sternum',
        'Sternum',
        'The breastbone. It has the manubrium, the body and the xiphoid process.'
      ),
      structure(
        'ax-xiphoid-3d',
        'xiphoid-process',
        'Xiphoid Process',
        'The small, pointed lower end of the sternum. The diaphragm attaches here.'
      ),
      {
        id: 'ax-hyoid',
        type: 'paragraph',
        style: 'BODY',
        text:
          'The hyoid bone is a small U-shaped bone in the front of the neck. It lies between the mandible and the larynx. The hyoid is the only bone in the body that does not articulate with another bone. Muscles and ligaments suspend it. The hyoid supports the tongue and helps keep the upper airway open. It moves when a person swallows, speaks or chews.',
        source: cite('skull'),
      },
      structure(
        'ax-hyoid-3d',
        'hyoid-bone',
        'Hyoid Bone',
        'A small U-shaped bone in the front of the neck. No other bone touches it.'
      ),
      {
        id: 'ax-summary',
        type: 'paragraph',
        style: 'SUMMARY',
        text:
          'The axial skeleton has 80 bones in three regions. The skull has 22 bones, plus the hyoid bone and the six ear ossicles. The vertebral column has 7 cervical, 12 thoracic and 5 lumbar vertebrae, then the sacrum and the coccyx. The thoracic cage has 12 pairs of ribs and the sternum. Ribs 1 to 7 are true ribs, ribs 8 to 10 are false ribs and ribs 11 and 12 are floating ribs. The hyoid bone is the only bone that does not articulate with another bone.\n\nSources and attribution\nAll factual sections above are written from OpenStax, Anatomy and Physiology 2e, Chapter 7 (2022), licensed CC BY-NC-SA 4.0. Access the book for free at https://openstax.org/books/anatomy-and-physiology-2e/pages/1-introduction\n• 7.1 Divisions of the Skeletal System: https://openstax.org/books/anatomy-and-physiology-2e/pages/7-1-divisions-of-the-skeletal-system\n• 7.2 The Skull: https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull\n• 7.3 The Vertebral Column: https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column\n• 7.4 The Thoracic Cage: https://openstax.org/books/anatomy-and-physiology-2e/pages/7-4-the-thoracic-cage\nThese notes are a beginner summary. They are not a substitute for a reviewed anatomy textbook.',
      },
      {
        id: 'ax-quiz',
        type: 'quiz',
        title: 'Check your understanding of the axial skeleton',
        questions: [
          {
            id: 'ax-q-cervical',
            prompt: 'How many cervical vertebrae are in the adult vertebral column?',
            type: 'SINGLE',
            options: [
              { id: 'ax-q1-a', text: '5' },
              { id: 'ax-q1-b', text: '7' },
              { id: 'ax-q1-c', text: '12' },
              { id: 'ax-q1-d', text: '24' },
            ],
            correctOptionIds: ['ax-q1-b'],
            explanation:
              'The cervical region has seven vertebrae, C1 to C7. The lumbar region has five and the thoracic region has twelve.',
            difficulty: 'EASY',
          },
          {
            id: 'ax-q-total',
            prompt: 'How many bones are in the adult axial skeleton?',
            type: 'SINGLE',
            options: [
              { id: 'ax-q2-a', text: '22' },
              { id: 'ax-q2-b', text: '26' },
              { id: 'ax-q2-c', text: '80' },
              { id: 'ax-q2-d', text: '126' },
            ],
            correctOptionIds: ['ax-q2-c'],
            explanation:
              'The axial skeleton has 80 bones. The appendicular skeleton has 126 bones. The skull alone has 22 bones.',
            difficulty: 'EASY',
          },
          {
            id: 'ax-q-hyoid',
            prompt: 'Which bone does not articulate with any other bone?',
            type: 'SINGLE',
            options: [
              { id: 'ax-q3-a', text: 'Hyoid bone' },
              { id: 'ax-q3-b', text: 'Mandible' },
              { id: 'ax-q3-c', text: 'Atlas' },
              { id: 'ax-q3-d', text: 'Sternum' },
            ],
            correctOptionIds: ['ax-q3-a'],
            explanation:
              'The hyoid bone is held in place by muscles and ligaments. The mandible joins the temporal bone, the atlas joins the occipital condyles and the axis, and the sternum joins the ribs and clavicles.',
            difficulty: 'MEDIUM',
          },
          {
            id: 'ax-q-cage',
            prompt: 'Which structures form the thoracic cage? Select all that apply.',
            type: 'MULTIPLE',
            options: [
              { id: 'ax-q4-a', text: '12 pairs of ribs' },
              { id: 'ax-q4-b', text: 'The sternum' },
              { id: 'ax-q4-c', text: 'The 12 thoracic vertebrae' },
              { id: 'ax-q4-d', text: 'The clavicles' },
              { id: 'ax-q4-e', text: 'The 5 lumbar vertebrae' },
            ],
            correctOptionIds: ['ax-q4-a', 'ax-q4-b', 'ax-q4-c'],
            explanation:
              'The thoracic cage is made of the ribs, their costal cartilages, the sternum and the thoracic vertebrae. The clavicles belong to the pectoral girdle, and the lumbar vertebrae are below the thorax.',
            difficulty: 'MEDIUM',
          },
          {
            id: 'ax-q-true-ribs',
            prompt: 'Ribs 1 to 7 are called which type of rib?',
            type: 'SINGLE',
            options: [
              { id: 'ax-q5-a', text: 'True ribs' },
              { id: 'ax-q5-b', text: 'False ribs' },
              { id: 'ax-q5-c', text: 'Floating ribs' },
              { id: 'ax-q5-d', text: 'Cervical ribs' },
            ],
            correctOptionIds: ['ax-q5-a'],
            explanation:
              'True ribs join the sternum through their own costal cartilage. Ribs 8 to 10 are false ribs and ribs 11 and 12 are floating ribs.',
            difficulty: 'EASY',
          },
        ],
      },
    ],
  };
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/**
 * PostgreSQL jsonb does not preserve object key order, so a stored lesson can
 * never be compared with `JSON.stringify` alone. This sorts keys first.
 */
const canonical = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((key) => [key, canonical((value as Record<string, unknown>)[key])])
    );
  }
  return value;
};

const stableKey = (value: unknown) => JSON.stringify(canonical(value));

async function main() {
  const topic = await prisma.anatomyTopic.findUnique({
    where: { slug: TOPIC_SLUG },
    select: {
      id: true,
      slug: true,
      title: true,
      contentStatus: true,
      systemId: true,
      content: true,
      description: true,
      localizedTitles: true,
      translationReview: true,
    },
  });

  if (!topic) {
    throw new Error(`Topic ${TOPIC_SLUG} does not exist. Run the base seed first.`);
  }
  if (topic.contentStatus !== 'DRAFT') {
    throw new Error(
      `Topic ${TOPIC_SLUG} is ${topic.contentStatus}, not DRAFT. This seed only writes draft lessons.`
    );
  }

  const structures = await prisma.anatomicalStructure.findMany({
    where: { slug: { in: [...STRUCTURE_SLUGS] } },
    select: {
      id: true,
      slug: true,
      name: true,
      isActive: true,
      deletedAt: true,
      systemId: true,
    },
  });
  const bySlug = new Map(structures.map((row) => [row.slug, row]));

  const missing = STRUCTURE_SLUGS.filter((slug) => !bySlug.has(slug));
  if (missing.length > 0) {
    throw new Error(
      `Unknown anatomical structures: ${missing.join(', ')}. Run the skeleton seed first.`
    );
  }
  const unusable = structures.filter(
    (row) => !row.isActive || row.deletedAt || (row.systemId && row.systemId !== topic.systemId)
  );
  if (unusable.length > 0) {
    throw new Error(
      `Structures are not usable in this topic: ${unusable
        .map((row) => `${row.slug} (${row.isActive ? 'inactive' : 'ok'}, system ${row.systemId ?? 'none'})`)
        .join(', ')}`
    );
  }

  const ids = Object.fromEntries(
    STRUCTURE_SLUGS.map((slug) => [slug, bySlug.get(slug)!.id])
  ) as Record<StructureSlug, string>;

  const candidate = buildLesson(ids);
  const parsed = lessonDocumentSchema.safeParse(candidate);
  if (!parsed.success) {
    throw new Error(`Lesson schema validation failed:\n${parsed.error.message}`);
  }
  const issues = validateLessonDocument(parsed.data);
  if (issues.length > 0) {
    throw new Error(
      `Lesson validation failed:\n${issues.map((issue) => `${issue.field}: ${issue.message}`).join('\n')}`
    );
  }
  const lesson = parsed.data;

  const currentContent = asRecord(topic.content);
  const existingEn = currentContent.en ? stableKey(currentContent.en) : '';
  const nextEn = stableKey(lesson);

  if (existingEn && existingEn !== nextEn && !REPLACE) {
    throw new Error(
      `Topic ${TOPIC_SLUG} already has different English lesson content. ` +
        'It was not overwritten. Re-run with --replace to write this lesson.'
    );
  }

  const nextContent: Record<string, unknown> = { ...currentContent, en: lesson };
  const contentChanged = stableKey(currentContent) !== stableKey(nextContent);

  // Non-English locales stay drafts. Only fill a DRAFT review entry for a
  // locale that has translated text but no review entry yet.
  const localizedTitles = asRecord(topic.localizedTitles);
  const description = asRecord(topic.description);
  const reviews: Record<string, unknown> = { ...asRecord(topic.translationReview) };
  let reviewsChanged = false;
  for (const locale of ['am', 'om', 'ar', 'fr', 'es']) {
    const hasText = Boolean(localizedTitles[locale] || description[locale]);
    if (hasText && !reviews[locale]) {
      reviews[locale] = {
        status: 'DRAFT',
        method: 'ai-assisted',
        note: 'Draft translation of the English topic record. Not reviewed by a medical reviewer.',
        reviewedAt: null,
      };
      reviewsChanged = true;
    }
  }
  if (reviews.en) {
    delete reviews.en;
    reviewsChanged = true;
  }

  if (!contentChanged && !reviewsChanged) {
    console.log(
      `No change: ${TOPIC_SLUG} already holds this lesson (${lesson.blocks.length} blocks, ${lesson.blocks.filter((block) => block.type === 'quiz').length} quiz).`
    );
    return;
  }

  await prisma.anatomyTopic.update({
    where: { id: topic.id },
    data: {
      ...(contentChanged ? { content: nextContent } : {}),
      ...(reviewsChanged
        ? { translationReview: Object.keys(reviews).length > 0 ? reviews : null }
        : {}),
    },
  });

  const quizBlocks = lesson.blocks.filter((block) => block.type === 'quiz');
  console.log(`Seeded lesson for ${TOPIC_SLUG} (${topic.contentStatus}, unchanged):`);
  console.log(`  English blocks: ${lesson.blocks.length}`);
  console.log(`  Quiz blocks: ${quizBlocks.length}`);
  console.log(
    `  Questions: ${quizBlocks.reduce((sum, block) => sum + (block.type === 'quiz' ? block.questions.length : 0), 0)}`
  );
  console.log(`  3D references: ${STRUCTURE_SLUGS.length} structures, all resolved`);
  console.log(`  Content written: ${contentChanged ? 'yes' : 'no (already current)'}`);
}

main()
  .catch((error) => {
    console.error('Axial skeleton lesson seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
