import { z } from 'zod';
import { SUPPORTED_LANGUAGES } from '../utils/localization.js';

/**
 * Structured anatomy lesson content.
 *
 * A lesson is an ordered array of typed blocks stored in `AnatomyTopic.content`
 * as a locale map: `{ "en": { version: 1, blocks: [...] }, "fr": … }`. The
 * column was already a locale map of prose, so this needs no migration and
 * legacy `{ "en": "text" }` rows keep working (they simply parse as no lesson).
 *
 * Blocks carry stable ids and are ordered by their array position, so the
 * format can grow by adding new block types without rewriting stored lessons.
 * Quizzes keep their answer key on the server: the public payload omits
 * `correctOptionIds`/`explanation` and grading happens in `gradeQuiz`.
 */

export const LESSON_SCHEMA_VERSION = 1 as const;
export const LESSON_LANGUAGES = SUPPORTED_LANGUAGES;
export type LessonLanguage = (typeof LESSON_LANGUAGES)[number];

export const PARAGRAPH_STYLES = ['INTRO', 'BODY', 'CLINICAL', 'SUMMARY'] as const;
export type ParagraphStyle = (typeof PARAGRAPH_STYLES)[number];

export const QUIZ_QUESTION_TYPES = ['SINGLE', 'MULTIPLE'] as const;
export type QuizQuestionType = (typeof QUIZ_QUESTION_TYPES)[number];

const blockId = z
  .string()
  .trim()
  .min(3, 'A block id is required')
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/, 'Block ids may only contain letters, numbers, hyphens and underscores');

const requiredText = (max: number) => z.string().trim().min(1, 'This field is required').max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .url('Must be an absolute URL')
  .refine((value) => /^https?:\/\//i.test(value), 'Only http(s) URLs are supported');

export const quizOptionSchema = z.object({
  id: blockId,
  text: requiredText(300),
});

export const quizQuestionSchema = z.object({
  id: blockId,
  prompt: requiredText(1000),
  type: z.enum(QUIZ_QUESTION_TYPES),
  options: z.array(quizOptionSchema).min(2, 'A question needs at least two options').max(10),
  correctOptionIds: z.array(blockId).min(1, 'Mark at least one correct option'),
  explanation: optionalText(2000),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
});

/**
 * Provenance for a factual block. The title and URL point at the source the
 * text was written from, and the license records the terms of reuse, so an
 * attributed source is stored next to the content it supports.
 */
export const sourceSchema = z.object({
  title: requiredText(300),
  url: httpUrl,
  license: optionalText(120),
});

export const paragraphBlockSchema = z.object({
  id: blockId,
  type: z.literal('paragraph'),
  style: z.enum(PARAGRAPH_STYLES).default('BODY'),
  text: requiredText(20_000),
  source: sourceSchema.optional(),
});

export const objectivesBlockSchema = z.object({
  id: blockId,
  type: z.literal('objectives'),
  items: z.array(requiredText(400)).min(1, 'Add at least one objective').max(20),
});

export const terminologyBlockSchema = z.object({
  id: blockId,
  type: z.literal('terminology'),
  entries: z
    .array(
      z.object({
        term: requiredText(200),
        definition: requiredText(2000),
      })
    )
    .min(1, 'Add at least one term')
    .max(50),
  source: sourceSchema.optional(),
});

export const imageBlockSchema = z.object({
  id: blockId,
  type: z.literal('image'),
  url: httpUrl,
  alt: requiredText(300),
  caption: optionalText(500),
  attribution: optionalText(300),
  license: optionalText(120),
});

export const structureBlockSchema = z.object({
  id: blockId,
  type: z.literal('structure3d'),
  structureId: z.string().trim().min(1, 'Select an anatomical structure').max(64),
  label: optionalText(200),
  note: optionalText(1000),
});

export const videoBlockSchema = z.object({
  id: blockId,
  type: z.literal('video'),
  videoLessonId: z.string().trim().min(1, 'Select a video lesson').max(64),
  note: optionalText(1000),
});

export const quizBlockSchema = z.object({
  id: blockId,
  type: z.literal('quiz'),
  title: optionalText(200),
  questions: z.array(quizQuestionSchema).min(1, 'Add at least one question').max(30),
});

export const lessonBlockSchema = z.discriminatedUnion('type', [
  paragraphBlockSchema,
  objectivesBlockSchema,
  terminologyBlockSchema,
  imageBlockSchema,
  structureBlockSchema,
  videoBlockSchema,
  quizBlockSchema,
]);

export const lessonDocumentSchema = z.object({
  version: z.literal(LESSON_SCHEMA_VERSION).default(LESSON_SCHEMA_VERSION),
  blocks: z.array(lessonBlockSchema).max(200),
});

export type LessonSource = z.infer<typeof sourceSchema>;
export type QuizOption = z.infer<typeof quizOptionSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type ParagraphBlock = z.infer<typeof paragraphBlockSchema>;
export type ObjectivesBlock = z.infer<typeof objectivesBlockSchema>;
export type TerminologyBlock = z.infer<typeof terminologyBlockSchema>;
export type ImageBlock = z.infer<typeof imageBlockSchema>;
export type StructureBlock = z.infer<typeof structureBlockSchema>;
export type VideoBlock = z.infer<typeof videoBlockSchema>;
export type QuizBlock = z.infer<typeof quizBlockSchema>;
export type LessonBlock = z.infer<typeof lessonBlockSchema>;
export type LessonDocument = z.infer<typeof lessonDocumentSchema>;

export interface LessonIssue {
  field: string;
  message: string;
}

export const emptyLessonDocument = (): LessonDocument => ({
  version: LESSON_SCHEMA_VERSION,
  blocks: [],
});

/**
 * Tolerant reader. Legacy prose content, malformed payloads and unknown block
 * types resolve to `null` instead of throwing, so one bad column can never
 * break the topic endpoints.
 */
export const parseLessonDocument = (value: unknown): LessonDocument | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const parsed = lessonDocumentSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

export const hasLessonBlocks = (doc: LessonDocument | null): boolean =>
  Boolean(doc && doc.blocks.length > 0);

/** Stable comparison key used to detect edited lesson content. */
export const lessonContentKey = (doc: LessonDocument | null): string =>
  doc && doc.blocks.length > 0 ? JSON.stringify(doc) : '';

/** Every structure/video id a lesson points at, for one validation query. */
export const collectLessonReferences = (doc: LessonDocument | null) => {
  const structureIds = new Set<string>();
  const videoLessonIds = new Set<string>();
  for (const block of doc?.blocks ?? []) {
    if (block.type === 'structure3d') structureIds.add(block.structureId);
    if (block.type === 'video') videoLessonIds.add(block.videoLessonId);
  }
  return {
    structureIds: [...structureIds],
    videoLessonIds: [...videoLessonIds],
  };
};

/**
 * Field-level checks the zod shape cannot express: unique ids, answer keys that
 * reference real options, and the single/multiple-answer contract.
 */
export const validateLessonDocument = (doc: LessonDocument): LessonIssue[] => {
  const issues: LessonIssue[] = [];
  const seenBlocks = new Set<string>();

  doc.blocks.forEach((block, blockIndex) => {
    const at = `blocks.${blockIndex}`;
    if (seenBlocks.has(block.id)) {
      issues.push({ field: `${at}.id`, message: 'Duplicate block id' });
    }
    seenBlocks.add(block.id);

    if (block.type !== 'quiz') return;

    const seenQuestions = new Set<string>();
    block.questions.forEach((question, questionIndex) => {
      const questionAt = `${at}.questions.${questionIndex}`;
      if (seenQuestions.has(question.id)) {
        issues.push({ field: `${questionAt}.id`, message: 'Duplicate question id' });
      }
      seenQuestions.add(question.id);

      const optionIds = question.options.map((option) => option.id);
      if (new Set(optionIds).size !== optionIds.length) {
        issues.push({ field: `${questionAt}.options`, message: 'Duplicate option id' });
      }

      const unknown = question.correctOptionIds.filter((id) => !optionIds.includes(id));
      if (unknown.length > 0) {
        issues.push({
          field: `${questionAt}.correctOptionIds`,
          message: `Correct answers must be one of the question's options (unknown: ${unknown.join(', ')})`,
        });
      }
      if (new Set(question.correctOptionIds).size !== question.correctOptionIds.length) {
        issues.push({
          field: `${questionAt}.correctOptionIds`,
          message: 'A correct answer cannot be listed twice',
        });
      }
      if (question.type === 'SINGLE' && question.correctOptionIds.length !== 1) {
        issues.push({
          field: `${questionAt}.correctOptionIds`,
          message: 'A single-answer question needs exactly one correct option',
        });
      }
      if (question.type === 'MULTIPLE' && question.correctOptionIds.length < 1) {
        issues.push({
          field: `${questionAt}.correctOptionIds`,
          message: 'A multiple-answer question needs at least one correct option',
        });
      }
    });
  });

  return issues;
};

/** All lesson issues for one locale, with a locale-prefixed field path. */
export const validateLessonLocale = (locale: string, doc: LessonDocument): LessonIssue[] =>
  validateLessonDocument(doc).map((issue) => ({
    field: `content.${locale}.${issue.field}`,
    message: issue.message,
  }));

export interface LessonReferenceSummary {
  structures: Array<{
    id: string;
    name: string;
    slug: string;
    systemId: string | null;
    isActive: boolean;
    deletedAt: string | null;
  }>;
  videos: Array<{
    id: string;
    slug: string;
    title: string;
    durationSeconds: number;
    thumbnailUrl: string | null;
    contentStatus: string;
  }>;
}

/** A question as served publicly: no answer key, no explanation. */
export type PublicQuizQuestion = Omit<QuizQuestion, 'correctOptionIds' | 'explanation'>;
export type PublicQuizBlock = Omit<QuizBlock, 'questions'> & {
  questions: PublicQuizQuestion[];
};
export type PublicLessonBlock = Exclude<LessonBlock, QuizBlock> | PublicQuizBlock;

export interface PublicLessonDocument {
  version: typeof LESSON_SCHEMA_VERSION;
  blocks: PublicLessonBlock[];
}

/**
 * Remove the answer key before a lesson reaches a student or a public caller.
 * Explanations are withheld too: they give the answer away.
 */
export const toPublicLessonDocument = (doc: LessonDocument): PublicLessonDocument => ({
  version: doc.version,
  blocks: doc.blocks.map((block): PublicLessonBlock => {
    if (block.type !== 'quiz') return block;
    return {
      id: block.id,
      type: 'quiz',
      ...(block.title ? { title: block.title } : {}),
      questions: block.questions.map(
        (question): PublicQuizQuestion => ({
          id: question.id,
          prompt: question.prompt,
          type: question.type,
          options: question.options,
          ...(question.difficulty ? { difficulty: question.difficulty } : {}),
        })
      ),
    };
  }),
});

export interface QuizAnswerInput {
  answers: Record<string, string[]>;
}

export interface QuizQuestionResult {
  questionId: string;
  correct: boolean;
  selectedOptionIds: string[];
  correctOptionIds: string[];
  explanation: string | null;
}

export interface QuizResult {
  blockId: string;
  total: number;
  correctCount: number;
  results: QuizQuestionResult[];
}

export const quizAnswerSchema = z.object({
  answers: z.record(z.string(), z.array(z.string().trim().min(1).max(64)).max(10)),
});

/**
 * Grade a submitted attempt. Unknown question ids and option ids are ignored
 * rather than trusted; an unanswered question counts as incorrect.
 */
export const gradeQuiz = (
  block: QuizBlock,
  answers: Record<string, string[]>
): QuizResult => {
  const results = block.questions.map((question) => {
    const optionIds = new Set(question.options.map((option) => option.id));
    const selected = (answers[question.id] ?? [])
      .filter((id) => optionIds.has(id))
      .filter((id, index, all) => all.indexOf(id) === index);
    const expected = new Set(question.correctOptionIds);
    const correct =
      selected.length === expected.size && selected.every((id) => expected.has(id));

    return {
      questionId: question.id,
      correct,
      selectedOptionIds: selected,
      correctOptionIds: question.correctOptionIds,
      explanation: question.explanation ?? null,
    };
  });

  return {
    blockId: block.id,
    total: results.length,
    correctCount: results.filter((result) => result.correct).length,
    results,
  };
};

export const findQuizBlock = (doc: LessonDocument, blockId: string): QuizBlock | null => {
  const block = doc.blocks.find((candidate) => candidate.id === blockId);
  return block && block.type === 'quiz' ? block : null;
};

/** Human label for a block's lesson section, used by navigation and previews. */
export const lessonSectionLabel = (block: {
  type: LessonBlock['type'];
  style?: ParagraphStyle;
}): string => {
  switch (block.type) {
    case 'objectives':
      return 'Learning objectives';
    case 'terminology':
      return 'Key terminology';
    case 'image':
      return 'Diagrams and images';
    case 'structure3d':
      return '3D anatomy';
    case 'video':
      return 'Related videos';
    case 'quiz':
      return 'Knowledge check';
    case 'paragraph':
      if (block.style === 'INTRO') return 'Introduction';
      if (block.style === 'CLINICAL') return 'Clinical relevance';
      if (block.style === 'SUMMARY') return 'Summary';
      return 'Explanation';
    default:
      return 'Section';
  }
};
