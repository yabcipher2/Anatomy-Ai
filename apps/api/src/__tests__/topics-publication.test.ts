import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index.js';
import prisma from '../config/database.js';
import { env } from '../config/env.js';

/**
 * Publication rules:
 *   - public/student endpoints only ever expose PUBLISHED, active topics
 *   - admins keep draft preview and management through authorized routes
 *
 * The seeded topics must stay untouched, so temporary PUBLISHED and DRAFT
 * topics are created for the positive and negative cases, then deleted.
 */

const SEEDED_SLUGS = ['intro-skeletal-system', 'axial-skeleton', 'appendicular-skeleton'];
const PUBLISHED_SLUG = 'publication-audit-topic';
const DRAFT_SLUGS = ['publication-draft-topic'];
const adminEmail = 'publication-audit-admin@example.com';
const studentEmail = 'publication-audit-student@example.com';

let adminToken: string;
let studentToken: string;
let systemId: string;
let publishedTopicId: string;
let draftStatuses: Record<string, string> = {};

const sign = (userId: string, email: string, role: 'ADMIN' | 'STUDENT') =>
  jwt.sign({ userId, email, role }, env.JWT_SECRET);

describe('topic publication rules', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });

    const admin = await prisma.user.create({
      data: {
        fullName: 'Publication Audit Admin',
        email: adminEmail,
        passwordHash: 'not-used',
        role: 'ADMIN',
      },
    });
    const student = await prisma.user.create({
      data: {
        fullName: 'Publication Audit Student',
        email: studentEmail,
        passwordHash: 'not-used',
        role: 'STUDENT',
      },
    });

    adminToken = sign(admin.id, admin.email, 'ADMIN');
    studentToken = sign(student.id, student.email, 'STUDENT');

    const system = await prisma.anatomySystem.findFirstOrThrow({
      where: { slug: 'skeletal-system' },
      select: { id: true },
    });
    systemId = system.id;

    const existing = await prisma.anatomyTopic.findMany({
      where: { slug: { in: SEEDED_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    draftStatuses = Object.fromEntries(existing.map((t) => [t.slug, t.contentStatus]));

    await prisma.anatomyTopic.deleteMany({ where: { slug: PUBLISHED_SLUG } });
    const published = await prisma.anatomyTopic.create({
      data: {
        systemId,
        title: 'Publication Audit Topic',
        slug: PUBLISHED_SLUG,
        description: { en: 'A published topic used by the publication audit tests.' },
        difficulty: 'BEGINNER',
        contentStatus: 'PUBLISHED',
        publishedAt: new Date('2026-12-01T00:00:00Z'),
        sortOrder: 99,
      },
      select: { id: true },
    });
    publishedTopicId = published.id;

    await prisma.anatomyTopic.deleteMany({ where: { slug: { in: DRAFT_SLUGS } } });
    await prisma.anatomyTopic.create({
      data: {
        systemId,
        title: 'Publication Draft Topic',
        slug: DRAFT_SLUGS[0],
        description: { en: 'A draft topic used by the publication audit tests.' },
        difficulty: 'BEGINNER',
        contentStatus: 'DRAFT',
        sortOrder: 98,
      },
    });
  });

  afterAll(async () => {
    await prisma.learningProgress.deleteMany({ where: { topicId: publishedTopicId } });
    await prisma.anatomyTopic.deleteMany({
      where: { slug: { in: [PUBLISHED_SLUG, ...DRAFT_SLUGS] } },
    });
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });

    // Prove the audit never changed a seeded topic's publication state.
    const after = await prisma.anatomyTopic.findMany({
      where: { slug: { in: SEEDED_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    expect(after).toHaveLength(SEEDED_SLUGS.length);
    for (const topic of after) {
      expect(topic.contentStatus).toBe(draftStatuses[topic.slug]);
    }

    await prisma.$disconnect();
  });

  describe('public access', () => {
    it('returns 404 for every draft topic requested by slug', async () => {
      for (const slug of DRAFT_SLUGS) {
        const response = await request(app).get(`/api/v1/topics/${slug}`);
        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
      }
    });

    it('returns 404 for draft topic structures', async () => {
      const response = await request(app).get(`/api/v1/topics/${DRAFT_SLUGS[0]}/structures`);
      expect(response.status).toBe(404);
    });

    it('keeps published topics readable', async () => {
      const response = await request(app).get(`/api/v1/topics/${PUBLISHED_SLUG}`);
      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe('Publication Audit Topic');
      expect(response.body.data.contentStatus).toBe('PUBLISHED');
    });

    it('lists only published topics', async () => {
      const response = await request(app).get('/api/v1/topics').query({ limit: 100 });
      expect(response.status).toBe(200);
      const slugs = response.body.data.topics.map((topic: any) => topic.slug);
      expect(slugs).toContain(PUBLISHED_SLUG);
      for (const slug of DRAFT_SLUGS) {
        expect(slugs).not.toContain(slug);
      }
    });

    it('excludes drafts from system topic lists', async () => {
      const response = await request(app).get(`/api/v1/systems/${systemId}/topics`);
      expect(response.status).toBe(200);
      const slugs = response.body.data.topics.map((topic: any) => topic.slug);
      for (const slug of DRAFT_SLUGS) {
        expect(slugs).not.toContain(slug);
      }
      expect(slugs).toContain(PUBLISHED_SLUG);
    });

    it('excludes drafts from all search surfaces', async () => {
      const topicSearch = await request(app)
        .get('/api/v1/search/topics')
        .query({ query: 'Publication Draft' });
      expect(topicSearch.status).toBe(200);
      expect(topicSearch.body.data.results).toEqual([]);

      const combined = await request(app)
        .get('/api/v1/search')
        .query({ query: 'Publication Draft', type: 'topics' });
      expect(combined.status).toBe(200);
      expect(combined.body.data.results.topics.results ?? []).toEqual([]);
    });

    it('still finds published topics in search', async () => {
      const response = await request(app)
        .get('/api/v1/search/topics')
        .query({ query: 'Publication Audit' });
      expect(response.status).toBe(200);
      const slugs = response.body.data.results.map((topic: any) => topic.slug);
      expect(slugs).toContain(PUBLISHED_SLUG);
    });
  });

  describe('student access', () => {
    it('cannot retrieve draft topics by slug', async () => {
      for (const slug of DRAFT_SLUGS) {
        const response = await request(app)
          .get(`/api/v1/topics/${slug}`)
          .set('Authorization', `Bearer ${studentToken}`);
        expect(response.status).toBe(404);
      }
    });

    it('cannot reach the admin preview route', async () => {
      const response = await request(app)
        .get('/api/v1/topics/axial-skeleton/preview')
        .set('Authorization', `Bearer ${studentToken}`);
      expect(response.status).toBe(403);
    });

    it('never sees drafts in dashboard progress lists', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/systems/${systemId}/topics`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(response.status).toBe(200);
      const slugs = response.body.data.map((topic: any) => topic.slug);
      for (const slug of DRAFT_SLUGS) {
        expect(slugs).not.toContain(slug);
      }
      expect(slugs).toContain(PUBLISHED_SLUG);
    });

    it('cannot read or write progress for a draft topic', async () => {
      const draft = await prisma.anatomyTopic.findUniqueOrThrow({
        where: { slug: 'axial-skeleton' },
        select: { id: true },
      });

      const read = await request(app)
        .get(`/api/v1/progress/topics/${draft.id}`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(read.status).toBe(404);

      const write = await request(app)
        .post(`/api/v1/progress/topics/${draft.id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'IN_PROGRESS' });
      expect(write.status).toBe(404);

      const complete = await request(app)
        .post(`/api/v1/progress/topics/${draft.id}/complete`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ score: 100 });
      expect(complete.status).toBe(404);
    });

    it('can track progress for a published topic', async () => {
      const response = await request(app)
        .get(`/api/v1/progress/topics/${publishedTopicId}`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(response.status).toBe(200);
      expect(response.body.data.topic.slug).toBe(PUBLISHED_SLUG);
      expect(response.body.data.completionStatus).toBe('NOT_STARTED');

      const update = await request(app)
        .post(`/api/v1/progress/topics/${publishedTopicId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'IN_PROGRESS' });
      expect(update.status).toBe(200);
      expect(update.body.data.completionStatus).toBe('IN_PROGRESS');

      const complete = await request(app)
        .post(`/api/v1/progress/topics/${publishedTopicId}/complete`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(complete.status).toBe(200);
      expect(complete.body.data.completionStatus).toBe('COMPLETED');
    });
  });

  describe('administrator access', () => {
    it('previews a draft topic through the authorized route', async () => {
      const response = await request(app)
        .get('/api/v1/topics/axial-skeleton/preview')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.slug).toBe('axial-skeleton');
      expect(response.body.data.title).toBe('Axial Skeleton');
      expect(response.body.data.contentStatus).toBe('DRAFT');
    });

    it('requires authentication for the preview route', async () => {
      const response = await request(app).get('/api/v1/topics/axial-skeleton/preview');
      expect(response.status).toBe(401);
    });

    it('keeps topic management admin-only', async () => {
      const anonymous = await request(app).post('/api/v1/topics').send({});
      expect(anonymous.status).toBe(401);

      const student = await request(app)
        .post('/api/v1/topics')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      expect(student.status).toBe(403);

      // Authorization passes for an admin; only validation rejects the payload.
      const admin = await request(app)
        .post('/api/v1/topics')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect([400, 422]).toContain(admin.status);
    });
  });
});
