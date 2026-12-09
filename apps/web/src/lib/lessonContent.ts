import type {
  LessonBlock,
  LessonBlockType,
  LessonDocument,
  LessonLocale,
  LessonParagraphStyle,
  LessonQuizBlock,
  LessonQuizQuestion,
  QuizResult,
} from '../types';

/**
 * Pure helpers for the structured lesson editor and renderer.
 *
 * The API validates every block again; these checks exist so an administrator
 * gets immediate feedback, and so the editor can add, reorder and remove blocks
 * without any hidden state.
 */

export interface LessonLocaleDefinition {
  code: LessonLocale;
  englishName: string;
  nativeName: string;
  rtl: boolean;
}

export const LESSON_LOCALES: LessonLocaleDefinition[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', rtl: false },
  { code: 'am', englishName: 'Amharic', nativeName: 'አማርኛ', rtl: false },
  { code: 'om', englishName: 'Afaan Oromo', nativeName: 'Afaan Oromoo', rtl: false },
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'fr', englishName: 'French', nativeName: 'Français', rtl: false },
  { code: 'es', englishName: 'Spanish', nativeName: 'Español', rtl: false },
];

export const lessonLocaleLabel = (code: string): string =>
  LESSON_LOCALES.find((locale) => locale.code === code)?.englishName ?? code;

export const lessonLocaleRtl = (code: string): boolean =>
  Boolean(LESSON_LOCALES.find((locale) => locale.code === code)?.rtl);

export const LESSON_BLOCK_TYPES: Array<{ type: LessonBlockType; label: string; hint: string }> = [
  { type: 'paragraph', label: 'Explanation', hint: 'Introduction, body, clinical relevance or summary' },
  { type: 'objectives', label: 'Learning objectives', hint: 'What the student should be able to do' },
  { type: 'terminology', label: 'Key terminology', hint: 'Term and definition pairs' },
  { type: 'image', label: 'Image / diagram', hint: 'Reference an existing image by URL' },
  { type: 'structure3d', label: '3D anatomical structure', hint: 'Attach an existing structure record' },
  { type: 'video', label: 'Related video lesson', hint: 'Attach a published video lesson' },
  { type: 'quiz', label: 'Knowledge check', hint: 'Multiple-choice questions' },
];

export const blockTypeLabel = (type: LessonBlockType): string =>
  LESSON_BLOCK_TYPES.find((entry) => entry.type === type)?.label ?? type;

let blockCounter = 0;

/** Identifier for a new block; stable once created and unique per document. */
export const createBlockId = (prefix = 'blk'): string => {
  blockCounter += 1;
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().split('-')[0]
      : Math.random().toString(36).slice(2, 8);
  return `${prefix}-${random}${blockCounter}`;
};

export const newParagraphBlock = (style: LessonParagraphStyle = 'BODY'): LessonBlock => ({
  id: createBlockId('para'),
  type: 'paragraph',
  style,
  text: '',
});

export const newObjectivesBlock = (): LessonBlock => ({
  id: createBlockId('obj'),
  type: 'objectives',
  items: [''],
});

export const newTerminologyBlock = (): LessonBlock => ({
  id: createBlockId('term'),
  type: 'terminology',
  entries: [{ term: '', definition: '' }],
});

export const newImageBlock = (): LessonBlock => ({
  id: createBlockId('img'),
  type: 'image',
  url: '',
  alt: '',
  caption: '',
  attribution: '',
  license: '',
});

export const newStructureBlock = (): LessonBlock => ({
  id: createBlockId('3d'),
  type: 'structure3d',
  structureId: '',
  label: '',
  note: '',
});

export const newVideoBlock = (): LessonBlock => ({
  id: createBlockId('vid'),
  type: 'video',
  videoLessonId: '',
  note: '',
});

export const newQuizQuestion = (): LessonQuizQuestion => ({
  id: createBlockId('q'),
  prompt: '',
  type: 'SINGLE',
  options: [
    { id: createBlockId('opt'), text: '' },
    { id: createBlockId('opt'), text: '' },
  ],
  correctOptionIds: [],
  explanation: '',
});

export const newQuizBlock = (): LessonBlock => ({
  id: createBlockId('quiz'),
  type: 'quiz',
  title: '',
  questions: [newQuizQuestion()],
});

export const createLessonBlock = (type: LessonBlockType): LessonBlock => {
  switch (type) {
    case 'paragraph':
      return newParagraphBlock();
    case 'objectives':
      return newObjectivesBlock();
    case 'terminology':
      return newTerminologyBlock();
    case 'image':
      return newImageBlock();
    case 'structure3d':
      return newStructureBlock();
    case 'video':
      return newVideoBlock();
    case 'quiz':
      return newQuizBlock();
    default:
      return newParagraphBlock();
  }
};

export const emptyLessonDocument = (): LessonDocument => ({ version: 1, blocks: [] });

export const addLessonBlock = (doc: LessonDocument, block: LessonBlock): LessonDocument => ({
  ...doc,
  blocks: [...doc.blocks, block],
});

export const updateLessonBlock = (
  doc: LessonDocument,
  blockId: string,
  next: LessonBlock
): LessonDocument => ({
  ...doc,
  blocks: doc.blocks.map((block) => (block.id === blockId ? next : block)),
});

export const patchLessonBlock = (
  doc: LessonDocument,
  blockId: string,
  patch: Record<string, unknown>
): LessonDocument => ({
  ...doc,
  blocks: doc.blocks.map((block) => (block.id === blockId ? ({ ...block, ...patch } as LessonBlock) : block)),
});

export const removeLessonBlock = (doc: LessonDocument, blockId: string): LessonDocument => ({
  ...doc,
  blocks: doc.blocks.filter((block) => block.id !== blockId),
});

/** Move one block up (-1) or down (+1); out-of-range moves are no-ops. */
export const moveLessonBlock = (
  doc: LessonDocument,
  blockId: string,
  direction: -1 | 1
): LessonDocument => {
  const index = doc.blocks.findIndex((block) => block.id === blockId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= doc.blocks.length) return doc;
  const blocks = [...doc.blocks];
  [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
  return { ...doc, blocks };
};

export const quizBlockOf = (block: LessonBlock): LessonQuizBlock | null =>
  block.type === 'quiz' ? block : null;

export interface LessonIssue {
  field: string;
  message: string;
}

const required = (value: string, message: string, field: string, issues: LessonIssue[]) => {
  if (!value.trim()) issues.push({ field, message });
};

/** Client-side mirror of the API's block validation, with field paths. */
export const validateLessonDocument = (doc: LessonDocument): LessonIssue[] => {
  const issues: LessonIssue[] = [];
  const seenIds = new Set<string>();

  doc.blocks.forEach((block, index) => {
    const at = `blocks.${index}`;
    if (seenIds.has(block.id)) issues.push({ field: `${at}.id`, message: 'Duplicate block id' });
    seenIds.add(block.id);

    switch (block.type) {
      case 'paragraph':
        required(block.text, 'Write the explanation text', `${at}.text`, issues);
        break;
      case 'objectives': {
        const items = block.items.map((item) => item.trim()).filter(Boolean);
        if (items.length === 0) {
          issues.push({ field: `${at}.items`, message: 'Add at least one objective' });
        }
        block.items.forEach((item, itemIndex) => {
          if (!item.trim() && items.length > 0) {
            issues.push({
              field: `${at}.items.${itemIndex}`,
              message: 'Remove the empty objective or write one',
            });
          }
        });
        break;
      }
      case 'terminology': {
        if (block.entries.length === 0) {
          issues.push({ field: `${at}.entries`, message: 'Add at least one term' });
        }
        block.entries.forEach((entry, entryIndex) => {
          required(entry.term, 'Enter the term', `${at}.entries.${entryIndex}.term`, issues);
          required(
            entry.definition,
            'Enter the definition',
            `${at}.entries.${entryIndex}.definition`,
            issues
          );
        });
        break;
      }
      case 'image':
        if (!/^https?:\/\//i.test(block.url.trim())) {
          issues.push({ field: `${at}.url`, message: 'Enter an http(s) image URL' });
        }
        required(block.alt, 'Describe the image for screen readers', `${at}.alt`, issues);
        break;
      case 'structure3d':
        required(block.structureId, 'Select an anatomical structure', `${at}.structureId`, issues);
        break;
      case 'video':
        required(block.videoLessonId, 'Select a video lesson', `${at}.videoLessonId`, issues);
        break;
      case 'quiz': {
        if (block.questions.length === 0) {
          issues.push({ field: `${at}.questions`, message: 'Add at least one question' });
        }
        const questionIds = new Set<string>();
        block.questions.forEach((question, questionIndex) => {
          const questionAt = `${at}.questions.${questionIndex}`;
          if (questionIds.has(question.id)) {
            issues.push({ field: `${questionAt}.id`, message: 'Duplicate question id' });
          }
          questionIds.add(question.id);
          required(question.prompt, 'Write the question', `${questionAt}.prompt`, issues);

          const optionIds = question.options.map((option) => option.id);
          const filledOptions = question.options.filter((option) => option.text.trim());
          if (filledOptions.length < 2) {
            issues.push({ field: `${questionAt}.options`, message: 'Add at least two options' });
          }
          question.options.forEach((option, optionIndex) => {
            if (!option.text.trim()) {
              issues.push({
                field: `${questionAt}.options.${optionIndex}.text`,
                message: 'Write the option text',
              });
            }
          });

          const answers = question.correctOptionIds ?? [];
          if (answers.length === 0) {
            issues.push({
              field: `${questionAt}.correctOptionIds`,
              message: 'Mark the correct answer',
            });
          }
          if (answers.some((id) => !optionIds.includes(id))) {
            issues.push({
              field: `${questionAt}.correctOptionIds`,
              message: 'Correct answers must be one of the options',
            });
          }
          if (question.type === 'SINGLE' && answers.length !== 1) {
            issues.push({
              field: `${questionAt}.correctOptionIds`,
              message: 'A single-answer question needs exactly one correct option',
            });
          }
        });
        break;
      }
      default:
        break;
    }
  });

  return issues;
};

export const hasLessonIssues = (issues: LessonIssue[]): boolean => issues.length > 0;

export interface LessonEditorPayload {
  content: Record<string, LessonDocument>;
}

/**
 * Build the save payload. Every language is sent, so clearing the last block of
 * a locale removes its lesson while leaving the others intact.
 */
export const buildLessonPayload = (
  lessons: Record<string, LessonDocument>
): LessonEditorPayload => ({
  content: Object.fromEntries(
    LESSON_LOCALES.map(({ code }) => [
      code,
      lessons[code] ?? emptyLessonDocument(),
    ])
  ),
});

export interface LessonSectionLink {
  blockId: string;
  label: string;
}

/** Section navigation derived from the block order. */
export const lessonSectionNavigation = (doc: LessonDocument | null | undefined): LessonSectionLink[] => {
  if (!doc) return [];
  return doc.blocks.map((block) => ({
    blockId: block.id,
    label: lessonSectionLabel(block),
  }));
};

export const lessonSectionLabel = (block: LessonBlock): string => {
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
      if (block.style === 'SUMMARY') return 'Summary and key takeaways';
      return 'Explanation';
    default:
      return 'Section';
  }
};

export const lessonBlockCount = (doc: LessonDocument | null | undefined): number =>
  doc?.blocks.length ?? 0;

export const quizSummaryLabel = (result: QuizResult): string =>
  `${result.correctCount} of ${result.total} correct`;

export const formatVideoDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, '0')}`;
};

/** True when the locale has any block at all (used for status badges). */
export const localeHasLesson = (doc: LessonDocument | null | undefined): boolean =>
  lessonBlockCount(doc) > 0;
