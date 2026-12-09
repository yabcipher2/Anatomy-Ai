import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index.js';
import prisma from '../config/database.js';
import { env } from '../config/env.js';
import {
  emptyLessonDocument,
  gradeQuiz,
  validateLessonDocument,
  type LessonBlock,
  type LessonDocument,
  type QuizBlock,
} from '../services/lessonContent.service.js';

/**
 * Structured lesson content.
 *
 * Covers the stored lesson document (ordering, localization, review reset),
 * reference validation for 3D structures and video lessons, quiz validation and
 * server-side grading, publication checks, and the guarantee that drafts and
 * answer keys never reach public callers.
 *
 * All fixtures are temporary; the three seeded DRAFT topics are only read.
 */

const DRAFT_SLUGS = ['intro-skeletal-system', 'axial-skeleton', 'appendicular-skeleton'];
const PREFIX = 'lesson-test';
const adminEmail = 'lesson-admin@example.com';
const studentEmail = 'lesson-student@example.com';

let adminToken: string;
let studentToken: string;
let systemId: string;
let structureId: string;
let publishedVideoId: string;
let draftVideoId: string;
const createdIds: string[] = [];
const createdVideoIds: string[] = [];
/** Seeded topic state before the run; the suite must not change it. */
let seededBefore: Record<string, string> = {};

const sign = (userId: string, email: string, role: 'ADMIN' | 'STUDENT') =>
  jwt.sign({ userId, email, role }, env.JWT_SECRET);
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const paragraph = (id: string, text: string, style: 'INTRO' | 'BODY' | 'CLINICAL' | 'SUMMARY' = 'BODY') =>
  ({ id, type: 'paragraph', style, text }) as LessonBlock;

const quizBlock = (overrides: Partial<QuizBlock> = {}): QuizBlock =>
  ({
    id: 'blk-quiz-check',
    type: 'quiz',
    title: 'Check your understanding',
    questions: [
      {
        id: 'q-first',
        prompt: 'Which structure is described in this lesson?',
        type: 'SINGLE',
        options: [
          { id: 'opt-alpha', text: 'First option' },
          { id: 'opt-beta', text: 'Second option' },
        ],
        correctOptionIds: ['opt-alpha'],
        explanation: 'The lesson names the first option.',
      },
    ],
    ...overrides,
  }) as QuizBlock;

const doc = (blocks: LessonBlock[]): LessonDocument => ({ version: 1, blocks });

const createTopic = async (suffix: string, overrides: Record<string, unknown> = {}) => {
  const response = await request(app)
    .post('/api/v1/topics/admin')
    .set(auth(adminToken))
    .send({
      systemId,
      title: `Lesson Topic ${suffix}`,
      slug: `${PREFIX}-${suffix}`,
      description: { en: `English description for ${suffix}.` },
      ...overrides,
    });

  expect(response.status, JSON.stringify(response.body)).toBe(201);
  createdIds.push(response.body.data.id);
  return response.body.data;
};

const updateTopic = async (id: string, payload: Record<string, unknown>) => {
  const response = await request(app)
    .put(`/api/v1/topics/admin/${id}`)
    .set(auth(adminToken))
    .send(payload);
  return response;
};

describe('structured lesson content', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });
    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.videoLesson.deleteMany({ where: { slug: { startsWith: PREFIX } } });

    const seeded = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true, content: true },
    });
    // Snapshot both state and content so the suite can prove it changed neither.
    seededBefore = Object.fromEntries(
      seeded.map((topic) => [
        topic.slug,
        `${topic.contentStatus}|${JSON.stringify(topic.content)}`,
      ])
    );

    const admin = await prisma.user.create({
      data: {
        fullName: 'Lesson Admin',
        email: adminEmail,
        passwordHash: 'not-used',
        role: 'ADMIN',
      },
    });
    const student = await prisma.user.create({
      data: {
        fullName: 'Lesson Student',
        email: studentEmail,
        passwordHash: 'not-used',
        role: 'STUDENT',
      },
    });
    adminToken = sign(admin.id, admin.email, 'ADMIN');
    studentToken = sign(student.id, student.email, 'STUDENT');

    const system = await prisma.anatomySystem.findFirst({
      where: { slug: 'skeletal-system' },
      select: { id: true },
    });
    systemId = system!.id;

    const structure = await prisma.anatomicalStructure.findFirst({
      where: { isActive: true, deletedAt: null },
      select: { id: true },
    });
    structureId = structure!.id;

    const publishedVideo = await prisma.videoLesson.create({
      data: {
        slug: `${PREFIX}-video-published`,
        title: { en: 'Published lesson video' },
        videoUrl: 'https://example.com/video.mp4',
        systemId,
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
    publishedVideoId = publishedVideo.id;
    createdVideoIds.push(publishedVideo.id);

    const draftVideo = await prisma.videoLesson.create({
      data: {
        slug: `${PREFIX}-video-draft`,
        title: { en: 'Draft lesson video' },
        videoUrl: 'https://example.com/draft.mp4',
        systemId,
        contentStatus: 'DRAFT',
      },
    });
    draftVideoId = draftVideo.id;
    createdVideoIds.push(draftVideo.id);
  });

  afterAll(async () => {
    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.videoLesson.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });

    const drafts = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true, content: true },
    });
    expect(drafts).toHaveLength(DRAFT_SLUGS.length);
    for (const draft of drafts) {
      // This suite must not change a seeded topic's publication state or content.
      expect(`${draft.contentStatus}|${JSON.stringify(draft.content)}`).toBe(
        seededBefore[draft.slug]
      );
    }

    await prisma.$disconnect();
  });

  describe('block validation', () => {
    it('accepts a well-formed lesson and an empty draft', () => {
      expect(validateLessonDocument(emptyLessonDocument())).toEqual([]);
      expect(validateLessonDocument(doc([paragraph('blk-intro', 'Intro text.', 'INTRO')]))).toEqual(
        []
      );
    });

    it('rejects duplicate block ids', () => {
      const issues = validateLessonDocument(
        doc([paragraph('blk-same', 'One.'), paragraph('blk-same', 'Two.')])
      );
      expect(issues.map((issue) => issue.field)).toContain('blocks.1.id');
    });

    it('rejects a correct answer that is not one of the options', () => {
      const block = quizBlock();
      block.questions[0].correctOptionIds = ['opt-missing'];
      const issues = validateLessonDocument(doc([block]));
      expect(issues.map((issue) => issue.field)).toContain('blocks.0.questions.0.correctOptionIds');
    });

    it('rejects a single-answer question with several correct options', () => {
      const block = quizBlock();
      block.questions[0].correctOptionIds = ['opt-alpha', 'opt-beta'];
      const issues = validateLessonDocument(doc([block]));
      expect(issues[0].message).toMatch(/exactly one correct option/i);
    });

    it('scores only the options that belong to the question', () => {
      const result = gradeQuiz(quizBlock(), {
        'q-first': ['opt-alpha', 'opt-not-an-option'],
      });
      expect(result.correctCount).toBe(1);
      expect(result.results[0].selectedOptionIds).toEqual(['opt-alpha']);
    });

    it('marks a partially selected multiple-answer question incorrect', () => {
      const block = quizBlock({
        questions: [
          {
            id: 'q-multi',
            prompt: 'Select both structures.',
            type: 'MULTIPLE',
            options: [
              { id: 'opt-one', text: 'One' },
              { id: 'opt-two', text: 'Two' },
              { id: 'opt-three', text: 'Three' },
            ],
            correctOptionIds: ['opt-one', 'opt-two'],
            explanation: 'Both one and two are described.',
          },
        ],
      });
      expect(gradeQuiz(block, { 'q-multi': ['opt-one'] }).correctCount).toBe(0);
      expect(gradeQuiz(block, { 'q-multi': ['opt-two', 'opt-one'] }).correctCount).toBe(1);
    });
  });

  describe('creation and editing', () => {
    it('stores ordered blocks and returns them by locale', async () => {
      const topic = await createTopic('ordered', {
        content: {
          en: doc([
            paragraph('blk-intro', 'Introduction text.', 'INTRO'),
            { id: 'blk-objectives', type: 'objectives', items: ['First objective'] } as LessonBlock,
            paragraph('blk-summary', 'Summary text.', 'SUMMARY'),
          ]),
        },
      });

      expect(topic.lessonContent.en.blocks.map((block: LessonBlock) => block.id)).toEqual([
        'blk-intro',
        'blk-objectives',
        'blk-summary',
      ]);
      expect(topic.lessonSummary.hasEnglishLesson).toBe(true);
      expect(topic.lessonSummary.blockCount).toBe(3);
      expect(topic.contentStatus).toBe('DRAFT');
    });

    it('reorders and removes blocks without touching publication state', async () => {
      const topic = await createTopic('reorder', {
        content: {
          en: doc([paragraph('blk-first', 'First.'), paragraph('blk-second', 'Second.')]),
        },
      });

      const response = await updateTopic(topic.id, {
        content: {
          en: doc([paragraph('blk-second', 'Second.'), paragraph('blk-first', 'First.')]),
        },
      });

      expect(response.status, JSON.stringify(response.body)).toBe(200);
      expect(response.body.data.lessonContent.en.blocks.map((block: LessonBlock) => block.id)).toEqual(
        ['blk-second', 'blk-first']
      );
      expect(response.body.data.contentStatus).toBe('DRAFT');

      const cleared = await updateTopic(topic.id, { content: { en: doc([]) } });
      expect(cleared.status).toBe(200);
      expect(cleared.body.data.lessonContent).not.toHaveProperty('en');
      expect(cleared.body.data.lessonSummary.hasEnglishLesson).toBe(false);
    });

    it('keeps canonical English blocks while editing a translation', async () => {
      const topic = await createTopic('localized', {
        content: {
          en: doc([paragraph('blk-en', 'English explanation.')]),
          fr: doc([paragraph('blk-fr', 'Explication française.')]),
        },
      });

      const response = await updateTopic(topic.id, {
        content: { fr: doc([paragraph('blk-fr', 'Explication française modifiée.')]) },
      });

      expect(response.status).toBe(200);
      expect(response.body.data.lessonContent.en.blocks[0].text).toBe('English explanation.');
      expect(response.body.data.lessonContent.fr.blocks[0].text).toBe(
        'Explication française modifiée.'
      );
    });

    it('resets a reviewed translation when its lesson blocks change', async () => {
      const topic = await createTopic('review-reset', {
        // A locale only counts as reviewed with both a translated title and
        // description, so the fixture provides both.
        localizedTitles: { fr: 'Titre relu' },
        description: { en: 'English description for review-reset.', fr: 'Description relue.' },
        content: {
          fr: doc([paragraph('blk-fr', 'Explication française.')]),
        },
      });

      const reviewed = await updateTopic(topic.id, {
        translationReview: {
          fr: { status: 'REVIEWED', reviewedAt: '2026-12-08T09:00:00.000Z' },
        },
      });
      expect(reviewed.body.data.translations.locales.fr.state).toBe('REVIEWED');

      const edited = await updateTopic(topic.id, {
        content: { fr: doc([paragraph('blk-fr', 'Nouvelle explication.')]) },
      });

      expect(edited.status).toBe(200);
      expect(edited.body.data.translations.locales.fr.state).toBe('DRAFT');
      expect(edited.body.data.translations.locales.fr.reviewedAt).toBeNull();
      // The English review state is independent.
      expect(edited.body.data.title).toBe('Lesson Topic review-reset');
    });

    it('rejects a malformed block with a field-level message', async () => {
      const response = await updateTopic(createdIds[0], {
        content: {
          en: doc([
            { id: 'blk-bad', type: 'objectives', items: [] } as unknown as LessonBlock,
          ]),
        },
      });
      expect(response.status).toBe(400);
      expect(JSON.stringify(response.body.errors)).toMatch(/blocks\.0\.items/);
    });
  });

  describe('reference validation', () => {
    it('rejects an unknown anatomical structure', async () => {
      const topic = await createTopic('bad-structure');
      const response = await updateTopic(topic.id, {
        content: {
          en: doc([
            {
              id: 'blk-3d',
              type: 'structure3d',
              structureId: 'does-not-exist',
            } as LessonBlock,
          ]),
        },
      });

      expect(response.status).toBe(422);
      expect(JSON.stringify(response.body.errors)).toMatch(/content\.en\.blocks\.0\.structureId/);
    });

    it('rejects a video lesson that is not published', async () => {
      const topic = await createTopic('draft-video');
      const response = await updateTopic(topic.id, {
        content: {
          en: doc([{ id: 'blk-video', type: 'video', videoLessonId: draftVideoId } as LessonBlock]),
        },
      });

      expect(response.status).toBe(422);
      expect(JSON.stringify(response.body.errors)).toMatch(/not published/);
    });

    it('accepts a real structure and a published video lesson', async () => {
      const topic = await createTopic('valid-refs', {
        content: {
          en: doc([
            { id: 'blk-3d', type: 'structure3d', structureId } as LessonBlock,
            { id: 'blk-video', type: 'video', videoLessonId: publishedVideoId } as LessonBlock,
          ]),
        },
      });

      expect(topic.lessonContent.en.blocks).toHaveLength(2);
      expect(topic.lessonSummary.blockCount).toBe(2);
    });
  });

  describe('publication', () => {
    it('blocks publication when a stored lesson references a missing video', async () => {
      const topic = await createTopic('publish-invalid');
      await prisma.anatomyTopic.update({
        where: { id: topic.id },
        data: {
          content: {
            en: doc([{ id: 'blk-video', type: 'video', videoLessonId: 'gone' } as LessonBlock]),
          },
        },
      });

      const validation = await request(app)
        .get(`/api/v1/topics/admin/${topic.id}/validation`)
        .set(auth(adminToken));
      expect(validation.status).toBe(200);
      expect(validation.body.data.canPublish).toBe(false);
      expect(
        validation.body.data.issues.map((issue: { field: string }) => issue.field)
      ).toContain('content.en.blocks.0.videoLessonId');

      const publish = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      expect(publish.status).toBe(422);

      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      expect(after?.contentStatus).toBe('DRAFT');
    });

    it('warns (but does not block) when no lesson is authored', async () => {
      const topic = await createTopic('no-lesson');
      const validation = await request(app)
        .get(`/api/v1/topics/admin/${topic.id}/validation`)
        .set(auth(adminToken));

      expect(validation.body.data.canPublish).toBe(true);
      expect(validation.body.data.warnings.join(' ')).toMatch(/No structured lesson content/);
    });

    it('does not publish drafts through a lesson edit', async () => {
      const topic = await createTopic('edit-publish-guard');
      const response = await updateTopic(topic.id, {
        content: { en: doc([paragraph('blk-x', 'Text.')]) },
      });

      expect(response.status).toBe(200);
      expect(response.body.data.contentStatus).toBe('DRAFT');
      expect(response.body.data.publishedAt).toBeNull();
    });
  });

  describe('public lesson and quizzes', () => {
    const publishTopic = async (id: string) => {
      const response = await request(app)
        .post(`/api/v1/topics/admin/${id}/publish`)
        .set(auth(adminToken));
      expect(response.status, JSON.stringify(response.body)).toBe(200);
    };

    it('hides the lesson of an unpublished topic', async () => {
      const topic = await createTopic('hidden', {
        content: { en: doc([paragraph('blk-hidden', 'Draft only text.')]) },
      });

      const publicDetail = await request(app).get(`/api/v1/topics/${topic.slug}`);
      expect(publicDetail.status).toBe(404);

      const quiz = await request(app)
        .post(`/api/v1/topics/${topic.slug}/quiz/blk-quiz-check/check`)
        .send({ answers: {} });
      expect(quiz.status).toBe(404);
    });

    it('serves published blocks with resolved references and no answer key', async () => {
      const topic = await createTopic('published', {
        content: {
          en: doc([
            paragraph('blk-intro', 'Introduction text.', 'INTRO'),
            {
              id: 'blk-3d',
              type: 'structure3d',
              structureId,
            } as LessonBlock,
            { id: 'blk-video', type: 'video', videoLessonId: publishedVideoId } as LessonBlock,
            quizBlock(),
          ]),
        },
      });
      await publishTopic(topic.id);

      const response = await request(app).get(`/api/v1/topics/${topic.slug}`);
      expect(response.status).toBe(200);

      const lesson = response.body.data.lesson;
      expect(lesson.language).toBe('en');
      expect(lesson.document.blocks.map((block: LessonBlock) => block.id)).toEqual([
        'blk-intro',
        'blk-3d',
        'blk-video',
        'blk-quiz-check',
      ]);

      const quiz = lesson.document.blocks.find((block: LessonBlock) => block.type === 'quiz');
      expect(quiz.questions[0]).not.toHaveProperty('correctOptionIds');
      expect(quiz.questions[0]).not.toHaveProperty('explanation');

      expect(lesson.references.structures[0]).toMatchObject({ id: structureId, available: true });
      expect(lesson.references.videos[0]).toMatchObject({ id: publishedVideoId, available: true });
    });

    it('grades a quiz attempt on the server', async () => {
      const topic = await createTopic('quiz', {
        content: { en: doc([quizBlock()]) },
      });
      await publishTopic(topic.id);

      const correct = await request(app)
        .post(`/api/v1/topics/${topic.slug}/quiz/blk-quiz-check/check`)
        .send({ answers: { 'q-first': ['opt-alpha'] } });
      expect(correct.status).toBe(200);
      expect(correct.body.data.correctCount).toBe(1);
      expect(correct.body.data.results[0]).toMatchObject({
        questionId: 'q-first',
        correct: true,
        correctOptionIds: ['opt-alpha'],
        explanation: 'The lesson names the first option.',
      });

      const wrong = await request(app)
        .post(`/api/v1/topics/${topic.slug}/quiz/blk-quiz-check/check`)
        .send({ answers: { 'q-first': ['opt-beta'] } });
      expect(wrong.body.data.correctCount).toBe(0);
      expect(wrong.body.data.results[0].correct).toBe(false);

      const unknownBlock = await request(app)
        .post(`/api/v1/topics/${topic.slug}/quiz/blk-not-a-quiz/check`)
        .send({ answers: {} });
      expect(unknownBlock.status).toBe(404);

      const malformed = await request(app)
        .post(`/api/v1/topics/${topic.slug}/quiz/blk-quiz-check/check`)
        .send({ answers: 'nope' });
      expect(malformed.status).toBe(400);
    });

    it('falls back to English lesson content and says so', async () => {
      const topic = await createTopic('fallback', {
        content: { en: doc([paragraph('blk-en', 'English only text.')]) },
      });
      await publishTopic(topic.id);

      const french = await request(app).get(`/api/v1/topics/${topic.slug}`).query({ language: 'fr' });
      expect(french.status).toBe(200);
      expect(french.body.data.lesson.language).toBe('en');
      expect(french.body.data.lesson.fallbackToEnglish).toBe(true);

      const english = await request(app).get(`/api/v1/topics/${topic.slug}`);
      expect(english.body.data.lesson.fallbackToEnglish).toBe(false);
    });
  });

  describe('authorization', () => {
    it('keeps lesson editing behind the admin endpoints', async () => {
      const topic = await createTopic('auth');
      const payload = { content: { en: doc([paragraph('blk-auth', 'Text.')]) } };

      const anonymous = await request(app).put(`/api/v1/topics/admin/${topic.id}`).send(payload);
      expect(anonymous.status).toBe(401);

      const student = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(studentToken))
        .send(payload);
      expect(student.status).toBe(403);

      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      expect(after?.content).toBeNull();
    });
  });
});
