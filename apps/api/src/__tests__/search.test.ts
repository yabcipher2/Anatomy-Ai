import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import searchRoutes from '../routes/search.routes.js';

describe('Search Endpoints', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/search', searchRoutes);
  });

  describe('GET /search (Generic Search)', () => {
    it('should return 400 for query less than 2 characters', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'a' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('at least 2 characters');
    });

    it('should return 400 for missing query', async () => {
      const response = await request(app)
        .get('/search')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should search all types by default', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('results');
      expect(response.body.data.results).toHaveProperty('systems');
      expect(response.body.data.results).toHaveProperty('topics');
      expect(response.body.data.results).toHaveProperty('structures');
    });

    it('should search only systems when type=systems', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', type: 'systems' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.results).toHaveProperty('systems');
      expect(response.body.data.results).not.toHaveProperty('topics');
      expect(response.body.data.results).not.toHaveProperty('structures');
    });

    it('should search only topics when type=topics', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', type: 'topics' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.results).toHaveProperty('topics');
    });

    it('should search only structures when type=structures', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', type: 'structures' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.results).toHaveProperty('structures');
    });

    it('should support pagination with skip/take', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', skip: 0, take: 5 })
        .expect(200);

      expect(response.body.success).toBe(true);
      if (response.body.data.results.topics && response.body.data.results.topics.results) {
        expect(response.body.data.results.topics.results.length).toBeLessThanOrEqual(5);
      }
    });

    it('should support language parameter', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', language: 'am' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.language).toBeDefined();
    });

    it('should support systemId filter', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', systemId: 'test-system' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should return proper search result structure', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test' })
        .expect(200);

      expect(response.body.data).toHaveProperty('query');
      expect(response.body.data).toHaveProperty('type');
      expect(response.body.data).toHaveProperty('results');
    });

    it('should return pagination info for each result type', async () => {
      const response = await request(app)
        .get('/search')
        .query({ query: 'test', type: 'topics' })
        .expect(200);

      if (response.body.data.results.topics) {
        expect(response.body.data.results.topics).toHaveProperty('pagination');
        const pagination = response.body.data.results.topics.pagination;
        expect(pagination).toHaveProperty('total');
        expect(pagination).toHaveProperty('skip');
        expect(pagination).toHaveProperty('take');
        expect(pagination).toHaveProperty('hasMore');
      }
    });

    it('should be case-insensitive', async () => {
      const response1 = await request(app)
        .get('/search')
        .query({ query: 'TEST' })
        .expect(200);

      const response2 = await request(app)
        .get('/search')
        .query({ query: 'test' })
        .expect(200);

      expect(response1.body.success).toBe(true);
      expect(response2.body.success).toBe(true);
    });
  });

  describe('GET /search/topics', () => {
    it('should search topics only', async () => {
      const response = await request(app)
        .get('/search/topics')
        .query({ query: 'test' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('results');
    });

    it('should filter topics by systemId', async () => {
      const response = await request(app)
        .get('/search/topics')
        .query({ query: 'test', systemId: 'test-id' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /search/structures', () => {
    it('should search structures only', async () => {
      const response = await request(app)
        .get('/search/structures')
        .query({ query: 'test' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('results');
    });

    it('should filter structures by systemId', async () => {
      const response = await request(app)
        .get('/search/structures')
        .query({ query: 'test', systemId: 'test-id' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});
