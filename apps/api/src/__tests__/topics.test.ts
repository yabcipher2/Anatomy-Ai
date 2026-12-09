import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import topicsRoutes from '../routes/topics.routes.js';
import prisma from '../config/database.js';

describe('Topics Endpoints', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/topics', topicsRoutes);
  });

  describe('GET /topics', () => {
    it('should return list of published topics with pagination', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('topics');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.topics)).toBe(true);
    });

    it('should support language parameter', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ language: 'am', page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.topics).toBeDefined();
    });

    it('should filter topics by systemId', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ systemId: 'test-system-id', page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      if (response.body.data.topics.length > 0) {
        expect(response.body.data.topics[0].systemId).toBe('test-system-id');
      }
    });

    it('should filter topics by difficulty', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ difficulty: 'BEGINNER', page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      if (response.body.data.topics.length > 0) {
        expect(response.body.data.topics[0].difficulty).toBe('BEGINNER');
      }
    });

    it('should respect limit parameter (max 100)', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ page: 1, limit: 150 })
        .expect(200);

      expect(response.body.data.pagination.limit).toBeLessThanOrEqual(100);
    });

    it('should respect page parameter for pagination', async () => {
      const response1 = await request(app)
        .get('/topics')
        .query({ page: 1, limit: 5 })
        .expect(200);

      const response2 = await request(app)
        .get('/topics')
        .query({ page: 2, limit: 5 })
        .expect(200);

      expect(response1.body.data.pagination.page).toBe(1);
      expect(response2.body.data.pagination.page).toBe(2);
    });

    it('should return multilingual content', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ language: 'en', limit: 1 })
        .expect(200);

      if (response.body.data.topics.length > 0) {
        const topic = response.body.data.topics[0];
        expect(topic).toHaveProperty('description');
        expect(topic).toHaveProperty('content');
        expect(topic).toHaveProperty('language', 'en');
      }
    });

    it('should include system information', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ limit: 1 })
        .expect(200);

      if (response.body.data.topics.length > 0) {
        expect(response.body.data.topics[0]).toHaveProperty('system');
      }
    });

    it('should return proper pagination metadata', async () => {
      const response = await request(app)
        .get('/topics')
        .query({ page: 1, limit: 10 })
        .expect(200);

      const pagination = response.body.data.pagination;
      expect(pagination).toHaveProperty('total');
      expect(pagination).toHaveProperty('page');
      expect(pagination).toHaveProperty('limit');
      expect(pagination).toHaveProperty('pages');
      expect(pagination).toHaveProperty('hasMore');
    });
  });

  describe('GET /topics/:topicId/structures', () => {
    // Structure responses live behind the same publication gate as the topic
    // itself, so the fixtures must be published. A temporary topic is used so
    // the seeded DRAFT topics are never published by the test run.
    const publishedSlug = 'structures-gate-test-topic';

    beforeAll(async () => {
      const system = await prisma.anatomySystem.findFirstOrThrow({
        where: { slug: 'skeletal-system' },
        select: { id: true },
      });
      await prisma.anatomyTopic.deleteMany({ where: { slug: publishedSlug } });
      await prisma.anatomyTopic.create({
        data: {
          systemId: system.id,
          title: 'Structures Gate Test Topic',
          slug: publishedSlug,
          description: { en: 'Fixture for the topic structures publication gate.' },
          contentStatus: 'PUBLISHED',
          publishedAt: new Date('2026-12-01T00:00:00Z'),
        },
      });
    });

    afterAll(async () => {
      await prisma.anatomyTopic.deleteMany({ where: { slug: publishedSlug } });
      await prisma.$disconnect();
    });

    it('returns 404 for an unknown topic id', async () => {
      const response = await request(app)
        .get('/topics/definitely-not-a-topic/structures')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Topic not found');
    });

    it('returns 404 for a draft topic', async () => {
      const response = await request(app)
        .get('/topics/axial-skeleton/structures')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('returns an array for a published topic', async () => {
      const response = await request(app).get(`/topics/${publishedSlug}/structures`).expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('accepts language and pagination parameters', async () => {
      const response = await request(app)
        .get(`/topics/${publishedSlug}/structures`)
        .query({ language: 'am', skip: 0, take: 5 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
    });

    it('never returns draft, inactive or soft-deleted structures', async () => {
      const response = await request(app).get(`/topics/${publishedSlug}/structures`).expect(200);

      for (const structure of response.body.data) {
        expect(structure.contentStatus).toBe('PUBLISHED');
        expect(structure.isActive).toBe(true);
        expect(structure.deletedAt).toBeNull();
      }
    });
  });
});
