import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index.js';
import prisma from '../config/database.js';
import { env } from '../config/env.js';

/**
 * Student progress and assessment tracking.
 *
 * Covers real lesson-block progress, resume position, completion, quiz attempt
 * history, per-student isolation, draft protection and the overview aggregate.
 * Every fixture is temporary and removed afterwards. The three seeded DRAFT
 * topics are only read.
 */

const DRAFT_SLUGS = ['intro-skeletal-system', 'axial-skeleton', 'appendicular-skeleton'];
const PREFIX = 'progress-test';
const studentAEmail = `${PREFIX}-a@example.com`;
const studentBEmail = `${PREFIX}-b@example.com`;

let studentAToken: string;
let studentBToken: string;
let studentAId: string;
/** Seeded topic state before the run; the suite must not change it. */
let seededBefore: Record<string, string> = {};
let systemId: string;
let publishedSlug: string;
let publishedId: string;
let draftSlug: string;
let draftId: string;

const sign = (userId: string, email: string) =>
  jwt.sign({ userId, email, role: 'STUDENT' }, env.JWT_SECRET);
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const quiz = {
  id: 'blk-quiz',
  type: 'quiz',
  title: 'Check',
  questions: [
    {
      id: 'q-one',
      prompt: 'Which option is correct?',
      type: 'SINGLE',
      options: [
        { id: 'opt-a', text: 'First' },
        { id: 'opt-b', text: 'Second' },
      ],
      correctOptionIds: ['opt-a'],
      explanation: 'The first option is correct.',
    },
  ],
};

const lesson = {
  version: 1,
  blocks: [
    { id: 'blk-intro', type: 'paragraph', style: 'INTRO', text: 'Intro text.' },
    { id: 'blk-body', type: 'paragraph', style: 'BODY', text: 'Body text.' },
    quiz,
  ],
};

const createTopic = async (suffix: string, contentStatus: 'DRAFT' | 'PUBLISHED') => {
  const topic = await prisma.anatomyTopic.create({
    data: {
      systemId,
      title: `Progress Topic ${suffix}`,
      slug: `${PREFIX}-${suffix}`,
      description: { en: `Description for ${suffix}.` },
      content: { en: lesson },
      contentStatus,
      isActive: true,
      publishedAt: contentStatus === 'PUBLISHED' ? new Date() : null,
    },
  });
  return topic;
};

const start = (token: string, slug: string) =>
  request(app).post(`/api/v1/progress/topics/${slug}/start`).set(auth(token));

const update = (token: string, slug: string, body: Record<string, unknown>) =>
  request(app).patch(`/api/v1/progress/topics/${slug}`).set(auth(token)).send(body);

const quizCheck = (token: string | null, slug: string, blockId: string, answers: unknown) => {
  const req = request(app)
    .post(`/api/v1/topics/${slug}/quiz/${blockId}/check`)
    .send({ answers });
  return token ? req.set(auth(token)) : req;
};

describe('student progress and assessment tracking', () => {
  beforeAll(async () => {
    await prisma.quizAttempt.deleteMany({
      where: { user: { email: { in: [studentAEmail, studentBEmail] } } },
    });
    await prisma.learningProgress.deleteMany({
      where: { user: { email: { in: [studentAEmail, studentBEmail] } } },
    });
    await prisma.user.deleteMany({ where: { email: { in: [studentAEmail, studentBEmail] } } });
    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });

    const studentA = await prisma.user.create({
      data: { fullName: 'Progress A', email: studentAEmail, passwordHash: 'x', role: 'STUDENT' },
    });
    const studentB = await prisma.user.create({
      data: { fullName: 'Progress B', email: studentBEmail, passwordHash: 'x', role: 'STUDENT' },
    });
    studentAId = studentA.id;
    studentAToken = sign(studentA.id, studentA.email);
    studentBToken = sign(studentB.id, studentB.email);

    const system = await prisma.anatomySystem.findFirst({
      where: { slug: 'skeletal-system' },
      select: { id: true },
    });
    systemId = system!.id;

    const seeded = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    seededBefore = Object.fromEntries(seeded.map((topic) => [topic.slug, topic.contentStatus]));

    const published = await createTopic('published', 'PUBLISHED');
    publishedId = published.id;
    publishedSlug = published.slug;
    const draft = await createTopic('draft', 'DRAFT');
    draftSlug = draft.slug;
    draftId = draft.id;
  });

  afterAll(async () => {
    await prisma.quizAttempt.deleteMany({
      where: { user: { email: { in: [studentAEmail, studentBEmail] } } },
    });
    await prisma.learningProgress.deleteMany({
      where: { user: { email: { in: [studentAEmail, studentBEmail] } } },
    });
    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.user.deleteMany({ where: { email: { in: [studentAEmail, studentBEmail] } } });

    // Progress tracking must not change any seeded topic's publication state.
    const seeded = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    expect(seeded).toHaveLength(DRAFT_SLUGS.length);
    for (const topic of seeded) {
      expect(topic.contentStatus).toBe(seededBefore[topic.slug]);
    }

    await prisma.$disconnect();
  });

  describe('empty state', () => {
    it('returns a zero state without creating a row', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedSlug}`)
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        completionStatus: 'NOT_STARTED',
        progressPercentage: 0,
        completedBlockIds: [],
        lastBlockId: null,
        startedAt: null,
      });
      expect(response.body.data.lesson.totalBlocks).toBe(3);

      const rows = await prisma.learningProgress.count({ where: { userId: studentAId } });
      expect(rows).toBe(0);
    });

    it('starts the overview at zero for a student with no activity', async () => {
      const response = await request(app)
        .get('/api/v1/progress/overview')
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      expect(response.body.data.stats).toMatchObject({
        startedTopics: 0,
        completedTopics: 0,
        inProgressTopics: 0,
        overallPercentage: 0,
        quizzesTaken: 0,
      });
      expect(response.body.data.continueLearning).toEqual([]);
      expect(response.body.data.recentQuizAttempts).toEqual([]);
    });
  });

  describe('lesson progress', () => {
    it('starts a published lesson and records the start date', async () => {
      const response = await start(studentAToken, publishedSlug);

      expect(response.status).toBe(200);
      expect(response.body.data.completionStatus).toBe('IN_PROGRESS');
      expect(response.body.data.startedAt).toBeTruthy();
      expect(response.body.data.progressPercentage).toBe(0);
    });

    it('does not create a second row when the lesson is started again', async () => {
      await start(studentAToken, publishedSlug);
      const rows = await prisma.learningProgress.findMany({ where: { userId: studentAId } });
      expect(rows).toHaveLength(1);
      expect(rows[0].topicId).toBe(publishedId);
    });

    it('computes the percentage from completed lesson blocks', async () => {
      const response = await update(studentAToken, publishedSlug, {
        completedBlockIds: ['blk-intro'],
        lastBlockId: 'blk-intro',
      });

      expect(response.status, JSON.stringify(response.body)).toBe(200);
      expect(response.body.data.progressPercentage).toBe(33);
      expect(response.body.data.completedBlockIds).toEqual(['blk-intro']);
      expect(response.body.data.lesson).toMatchObject({
        totalBlocks: 3,
        completedBlocks: 1,
        canResume: true,
      });
    });

    it('adds a section without removing the previous ones', async () => {
      const response = await update(studentAToken, publishedSlug, {
        completedBlockId: 'blk-body',
        lastBlockId: 'blk-body',
      });

      expect(response.status).toBe(200);
      expect(response.body.data.completedBlockIds.sort()).toEqual(['blk-body', 'blk-intro']);
      expect(response.body.data.progressPercentage).toBe(67);
    });

    it('rejects a block id that is not in the lesson', async () => {
      const response = await update(studentAToken, publishedSlug, {
        completedBlockIds: ['blk-not-real'],
      });

      expect(response.status).toBe(422);
      expect(response.body.errors).toHaveProperty('completedBlockIds');

      const resume = await update(studentAToken, publishedSlug, { lastBlockId: 'blk-not-real' });
      expect(resume.status).toBe(422);
      expect(resume.body.errors).toHaveProperty('lastBlockId');
    });

    it('resumes from the stored block and keeps it in the response', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedSlug}`)
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      expect(response.body.data.lastBlockId).toBe('blk-body');
      expect(response.body.data.lesson.canResume).toBe(true);
    });

    it('accepts a topic id as well as a slug', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedId}`)
        .set(auth(studentAToken));
      expect(response.status).toBe(200);
      expect(response.body.data.topicSlug).toBe(publishedSlug);
    });

    it('marks the topic completed with a completion date', async () => {
      const response = await request(app)
        .post(`/api/v1/progress/topics/${publishedSlug}/complete`)
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      expect(response.body.data.completionStatus).toBe('COMPLETED');
      expect(response.body.data.progressPercentage).toBe(100);
      expect(response.body.data.completedAt).toBeTruthy();
    });

    it('keeps the completion when the lesson is reopened', async () => {
      const response = await start(studentAToken, publishedSlug);
      expect(response.body.data.completionStatus).toBe('COMPLETED');
      expect(response.body.data.progressPercentage).toBe(100);
    });

    it('completes automatically when every block is done', async () => {
      const topic = await createTopic('auto-complete', 'PUBLISHED');
      await start(studentAToken, topic.slug);
      const response = await update(studentAToken, topic.slug, {
        completedBlockIds: ['blk-intro', 'blk-body', 'blk-quiz'],
      });

      expect(response.status).toBe(200);
      expect(response.body.data.completionStatus).toBe('COMPLETED');
      expect(response.body.data.progressPercentage).toBe(100);
    });
  });

  describe('draft protection', () => {
    it('refuses progress for an unpublished topic', async () => {
      const read = await request(app)
        .get(`/api/v1/progress/topics/${draftSlug}`)
        .set(auth(studentAToken));
      expect(read.status).toBe(404);

      const started = await start(studentAToken, draftSlug);
      expect(started.status).toBe(404);

      const updated = await update(studentAToken, draftSlug, { completedBlockId: 'blk-intro' });
      expect(updated.status).toBe(404);

      const completed = await request(app)
        .post(`/api/v1/progress/topics/${draftSlug}/complete`)
        .set(auth(studentAToken));
      expect(completed.status).toBe(404);

      expect(await prisma.learningProgress.count({ where: { topicId: draftId } })).toBe(0);
    });

    it('refuses quiz attempts on a draft topic', async () => {
      const response = await quizCheck(studentAToken, draftSlug, 'blk-quiz', {});
      expect(response.status).toBe(404);
    });
  });

  describe('quiz attempts', () => {
    it('records a graded attempt for a signed-in student', async () => {
      const response = await quizCheck(studentAToken, publishedSlug, 'blk-quiz', {
        'q-one': ['opt-a'],
      });

      expect(response.status).toBe(200);
      expect(response.body.data.correctCount).toBe(1);
      expect(response.body.data.attempt).toMatchObject({
        attemptNumber: 1,
        score: 1,
        maxScore: 1,
        percentage: 100,
        correctCount: 1,
        incorrectCount: 0,
      });

      const stored = await prisma.quizAttempt.findMany({
        where: { userId: studentAId, topicId: publishedId },
      });
      expect(stored).toHaveLength(1);
      expect(stored[0].answers).toEqual({ 'q-one': ['opt-a'] });
    });

    it('keeps earlier attempts and numbers the next one', async () => {
      const response = await quizCheck(studentAToken, publishedSlug, 'blk-quiz', {
        'q-one': ['opt-b'],
      });

      expect(response.body.data.attempt.attemptNumber).toBe(2);
      expect(response.body.data.attempt.percentage).toBe(0);
      expect(response.body.data.attempt.incorrectCount).toBe(1);

      const stored = await prisma.quizAttempt.findMany({
        where: { userId: studentAId, topicId: publishedId },
        orderBy: { attemptNumber: 'asc' },
      });
      expect(stored.map((row) => row.percentage)).toEqual([100, 0]);
    });

    it('never trusts a score sent by the client', async () => {
      const response = await request(app)
        .post(`/api/v1/topics/${publishedSlug}/quiz/blk-quiz/check`)
        .set(auth(studentAToken))
        .send({
          answers: { 'q-one': ['opt-b'] },
          score: 100,
          percentage: 100,
          correctCount: 1,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.correctCount).toBe(0);
      expect(response.body.data.attempt.percentage).toBe(0);
    });

    it('grades an anonymous attempt without creating a record', async () => {
      const before = await prisma.quizAttempt.count();
      const response = await quizCheck(null, publishedSlug, 'blk-quiz', { 'q-one': ['opt-a'] });

      expect(response.status).toBe(200);
      expect(response.body.data.correctCount).toBe(1);
      expect(response.body.data.attempt).toBeNull();
      expect(await prisma.quizAttempt.count()).toBe(before);
    });

    it('lists only the caller attempts for a topic', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedSlug}/quiz-attempts`)
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      expect(response.body.data.attempts.length).toBe(3);
      expect(response.body.data.bestPercentage).toBe(100);
      for (const attempt of response.body.data.attempts) {
        expect(attempt.topicId).toBe(publishedId);
      }
    });
  });

  describe('student isolation', () => {
    it('does not reveal one student progress to another', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedSlug}`)
        .set(auth(studentBToken));

      expect(response.status).toBe(200);
      expect(response.body.data.completionStatus).toBe('NOT_STARTED');
      expect(response.body.data.completedBlockIds).toEqual([]);
      expect(response.body.data.id).toBeNull();
    });

    it('keeps quiz history private', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedSlug}/quiz-attempts`)
        .set(auth(studentBToken));

      expect(response.status).toBe(200);
      expect(response.body.data.attempts).toEqual([]);
      expect(response.body.data.bestPercentage).toBe(0);
    });

    it('scopes the overview to the caller', async () => {
      const response = await request(app)
        .get('/api/v1/progress/overview')
        .set(auth(studentBToken));

      expect(response.body.data.stats.startedTopics).toBe(0);
      expect(response.body.data.recentQuizAttempts).toEqual([]);
    });

    it('requires authentication for every progress endpoint', async () => {
      const endpoints: Array<[string, string]> = [
        ['get', '/api/v1/progress/overview'],
        ['get', '/api/v1/progress/stats'],
        ['get', '/api/v1/progress/quiz-attempts'],
        ['get', `/api/v1/progress/topics/${publishedSlug}`],
        ['get', `/api/v1/progress/topics/${publishedSlug}/quiz-attempts`],
        ['post', `/api/v1/progress/topics/${publishedSlug}/start`],
        ['patch', `/api/v1/progress/topics/${publishedSlug}`],
        ['post', `/api/v1/progress/topics/${publishedSlug}/complete`],
        ['get', '/api/v1/progress/systems/skeletal-system'],
        ['get', '/api/v1/progress/systems/skeletal-system/topics'],
      ];

      for (const [method, url] of endpoints) {
        const response = await (request(app) as any)[method](url).send({});
        expect(response.status, `${method} ${url}`).toBe(401);
      }
    });
  });

  describe('dashboard aggregate', () => {
    it('reports real counts, quiz results and per-system progress', async () => {
      const response = await request(app)
        .get('/api/v1/progress/overview')
        .set(auth(studentAToken));

      expect(response.status).toBe(200);
      const { stats, systems, recentQuizAttempts, bestQuizScores } = response.body.data;

      expect(stats.startedTopics).toBeGreaterThanOrEqual(2);
      expect(stats.completedTopics).toBeGreaterThanOrEqual(2);
      expect(stats.inProgressTopics).toBeGreaterThanOrEqual(0);
      expect(stats.overallPercentage).toBeGreaterThan(0);

      const skeletal = systems.find((system: { slug: string }) => system.slug === 'skeletal-system');
      expect(skeletal).toBeTruthy();
      expect(skeletal.topicsCompleted).toBeGreaterThanOrEqual(1);
      expect(skeletal.percentage).toBeGreaterThanOrEqual(0);

      expect(recentQuizAttempts.length).toBeGreaterThan(0);
      expect(recentQuizAttempts[0].topicTitle).toContain('Progress Topic');
      expect(recentQuizAttempts[0].percentage).toBeGreaterThanOrEqual(0);

      const best = bestQuizScores.find(
        (entry: { topicId: string }) => entry.topicId === publishedId
      );
      expect(best).toMatchObject({ percentage: 100, score: 1, maxScore: 1 });
    });

    it('keeps the legacy stats endpoint consistent with the overview', async () => {
      const legacy = await request(app)
        .get('/api/v1/progress/stats')
        .set(auth(studentAToken));
      const overview = await request(app)
        .get('/api/v1/progress/overview')
        .set(auth(studentAToken));

      expect(legacy.status).toBe(200);
      const legacyStats = legacy.body.data;
      const overviewStats = overview.body.data.stats;
      expect(legacyStats.completedTopics).toBe(overviewStats.completedTopics);
      expect(legacyStats.completionPercentage).toBe(overviewStats.overallPercentage);
      // The published topic total is global, and another test file can publish or
      // delete a topic between the two requests. Check each payload against its
      // own total instead of comparing two reads taken at different times.
      const percentage = (completed: number, total: number) =>
        total > 0 ? Math.round((completed / total) * 100) : 0;
      expect(legacyStats.completionPercentage).toBe(
        percentage(legacyStats.completedTopics, legacyStats.totalTopics)
      );
      expect(overviewStats.overallPercentage).toBe(
        percentage(overviewStats.completedTopics, overviewStats.totalTopics)
      );
    });

    it('does not expose quiz answer keys before submission', async () => {
      const response = await request(app).get(`/api/v1/topics/${publishedSlug}`);
      const blocks = response.body.data.lesson.document.blocks;
      const quizBlock = blocks.find((block: { type: string }) => block.type === 'quiz');
      expect(quizBlock.questions[0]).not.toHaveProperty('correctOptionIds');
      expect(quizBlock.questions[0]).not.toHaveProperty('explanation');
    });
  });
});
