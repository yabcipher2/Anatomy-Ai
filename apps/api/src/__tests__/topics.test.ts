import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import topicsRoutes from '../routes/topics.routes.js';
import { sendSuccess, sendError } from '../utils/response.js';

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
});
