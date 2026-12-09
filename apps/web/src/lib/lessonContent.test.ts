import { describe, expect, it } from 'vitest';
import {
  addLessonBlock,
  buildLessonPayload,
  createLessonBlock,
  emptyLessonDocument,
  lessonSectionNavigation,
  moveLessonBlock,
  newImageBlock,
  newParagraphBlock,
  newQuizBlock,
  newQuizQuestion,
  removeLessonBlock,
  validateLessonDocument,
  quizSummaryLabel,
} from './lessonContent';
import type { LessonBlock, LessonDocument, LessonQuizBlock } from '../types';

const paragraph = (id: string, text: string): LessonBlock => ({
  id,
  type: 'paragraph',
  style: 'BODY',
  text,
});

const quiz = (): LessonQuizBlock => ({
  id: 'blk-quiz',
  type: 'quiz',
  questions: [
    {
      id: 'q-one',
      prompt: 'Which option is correct?',
      type: 'SINGLE',
      options: [
        { id: 'opt-one', text: 'One' },
        { id: 'opt-two', text: 'Two' },
      ],
      correctOptionIds: ['opt-one'],
      explanation: 'Because.',
    },
  ],
});

describe('lesson editor helpers', () => {
  it('starts empty and adds blocks in order', () => {
    const first = newParagraphBlock('INTRO');
    const second = newParagraphBlock('SUMMARY');
    let doc = emptyLessonDocument();
    doc = addLessonBlock(doc, first);
    doc = addLessonBlock(doc, second);

    expect(doc.blocks.map((block) => block.id)).toEqual([first.id, second.id]);
    expect(doc.version).toBe(1);
  });

  it('creates a block for every supported type', () => {
    const types = [
      'paragraph',
      'objectives',
      'terminology',
      'image',
      'structure3d',
      'video',
      'quiz',
    ] as const;
    for (const type of types) {
      expect(createLessonBlock(type).type).toBe(type);
    }
  });

  it('moves blocks up and down and ignores out-of-range moves', () => {
    const a = paragraph('blk-a', 'A');
    const b = paragraph('blk-b', 'B');
    const c = paragraph('blk-c', 'C');
    const doc: LessonDocument = { version: 1, blocks: [a, b, c] };

    const movedUp = moveLessonBlock(doc, 'blk-c', -1);
    expect(movedUp.blocks.map((block) => block.id)).toEqual(['blk-a', 'blk-c', 'blk-b']);

    // The original document is not mutated.
    expect(doc.blocks.map((block) => block.id)).toEqual(['blk-a', 'blk-b', 'blk-c']);

    // A no-op move returns the same document.
    expect(moveLessonBlock(doc, 'blk-a', -1)).toBe(doc);
    expect(moveLessonBlock(doc, 'blk-c', 1)).toBe(doc);
  });

  it('removes a block by id', () => {
    const doc: LessonDocument = {
      version: 1,
      blocks: [paragraph('blk-a', 'A'), paragraph('blk-b', 'B')],
    };
    expect(removeLessonBlock(doc, 'blk-a').blocks.map((block) => block.id)).toEqual(['blk-b']);
  });

  it('accepts a valid document', () => {
    const doc: LessonDocument = { version: 1, blocks: [paragraph('blk-a', 'Text.'), quiz()] };
    expect(validateLessonDocument(doc)).toEqual([]);
  });

  it('rejects duplicate block ids', () => {
    const doc: LessonDocument = {
      version: 1,
      blocks: [paragraph('blk-same', 'A'), paragraph('blk-same', 'B')],
    };
    expect(validateLessonDocument(doc).map((issue) => issue.field)).toContain('blocks.1.id');
  });

  it('requires explanation text and image alt text', () => {
    const image = { ...newImageBlock(), url: 'not-a-url', alt: '' } as LessonBlock;
    const doc: LessonDocument = { version: 1, blocks: [paragraph('blk-empty', '   '), image] };
    const fields = validateLessonDocument(doc).map((issue) => issue.field);
    expect(fields).toContain('blocks.0.text');
    expect(fields).toContain('blocks.1.url');
    expect(fields).toContain('blocks.1.alt');
  });

  it('rejects a quiz without a marked answer', () => {
    const block = newQuizBlock() as LessonQuizBlock;
    const doc: LessonDocument = { version: 1, blocks: [block] };
    const fields = validateLessonDocument(doc).map((issue) => issue.field);
    expect(fields).toContain('blocks.0.questions.0.prompt');
    expect(fields).toContain('blocks.0.questions.0.correctOptionIds');
    // Both options start empty.
    expect(fields).toContain('blocks.0.questions.0.options.0.text');
  });

  it('rejects a single-answer question with two correct options', () => {
    const block = quiz();
    block.questions[0].correctOptionIds = ['opt-one', 'opt-two'];
    const issues = validateLessonDocument({ version: 1, blocks: [block] });
    expect(issues.map((issue) => issue.message)).toContain(
      'A single-answer question needs exactly one correct option'
    );
  });

  it('rejects a correct answer that does not belong to the question', () => {
    const block = quiz();
    block.questions[0].correctOptionIds = ['opt-unknown'];
    const issues = validateLessonDocument({ version: 1, blocks: [block] });
    expect(issues.map((issue) => issue.message)).toContain(
      'Correct answers must be one of the options'
    );
  });

  it('sends every locale in the save payload, including empty ones', () => {
    const payload = buildLessonPayload({ en: { version: 1, blocks: [paragraph('blk-a', 'A')] } });
    expect(Object.keys(payload.content).sort()).toEqual(['am', 'ar', 'en', 'es', 'fr', 'om']);
    expect(payload.content.en.blocks).toHaveLength(1);
    expect(payload.content.fr.blocks).toHaveLength(0);
  });

  it('derives section navigation from block order and style', () => {
    const doc: LessonDocument = {
      version: 1,
      blocks: [
        { id: 'blk-intro', type: 'paragraph', style: 'INTRO', text: 'Intro.' },
        { id: 'blk-obj', type: 'objectives', items: ['Objective'] },
        { id: 'blk-clin', type: 'paragraph', style: 'CLINICAL', text: 'Clinical.' },
      ],
    };
    expect(lessonSectionNavigation(doc).map((section) => section.label)).toEqual([
      'Introduction',
      'Learning objectives',
      'Clinical relevance',
    ]);
  });

  it('summarizes a graded quiz', () => {
    expect(
      quizSummaryLabel({
        blockId: 'blk-quiz',
        total: 3,
        correctCount: 2,
        results: [],
        attempt: null,
      })
    ).toBe('2 of 3 correct');
  });

  it('creates unique ids for each new question', () => {
    expect(newQuizQuestion().id).not.toBe(newQuizQuestion().id);
  });
});
