import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

vi.mock('../config/database.js', () => {
  const model = () => ({
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    upsert: vi.fn(),
  });
  return {
    default: {
      videoLesson: model(),
      videoLessonProgress: model(),
      user: model(),
      anatomySystem: model(),
    },
  };
});

import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import videoLessonsRoutes from '../routes/videoLessons.routes.js';
import prisma from '../config/database.js';

const lessonFindMany = vi.mocked(prisma.videoLesson.findMany);
const lessonFindFirst = vi.mocked(prisma.videoLesson.findFirst);
const lessonFindUnique = vi.mocked(prisma.videoLesson.findUnique);
const lessonCount = vi.mocked(prisma.videoLesson.count);
const lessonCreate = vi.mocked(prisma.videoLesson.create);
const lessonUpdate = vi.mocked(prisma.videoLesson.update);
const progressFindUnique = vi.mocked(prisma.videoLessonProgress.findUnique);
const progressUpsert = vi.mocked(prisma.videoLessonProgress.upsert);
const userFindUnique = vi.mocked(prisma.user.findUnique);

let app: express.Application;
let adminToken: string;
let studentToken: string;

const adminRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'lesson-1',
  slug: 'heart-anatomy-intro',
  title: { en: 'Heart anatomy', am: 'የልብ ትርጉም' },
  description: { en: 'An introduction to the heart.' },
  learningObjectives: { en: ['Name the chambers'] },
  captions: [{ language: 'en', label: 'English', url: 'https://cdn.example.com/heart.en.vtt' }],
  provider: 'YOUTUBE',
  videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  providerVideoId: 'dQw4w9WgXcQ',
  thumbnailUrl: 'https://cdn.example.com/heart.jpg',
  durationSeconds: 600,
  difficulty: 'BEGINNER',
  systemId: 'system-1',
  topicId: null,
  sortOrder: 0,
  contentStatus: 'PUBLISHED',
  publishedAt: new Date('2026-12-01T00:00:00Z'),
  archivedAt: null,
  createdAt: new Date('2026-11-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  system: { id: 'system-1', name: 'Cardiovascular System', slug: 'cardiovascular-system' },
  topic: null,
  ...overrides,
});

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.use('/video-lessons', videoLessonsRoutes);

  adminToken = jwt.sign(
    { userId: 'admin-1', email: 'admin@example.com', role: 'ADMIN' },
    env.JWT_SECRET
  );
  studentToken = jwt.sign(
    { userId: 'student-1', email: 'student@example.com', role: 'STUDENT' },
    env.JWT_SECRET
  );
});

beforeEach(() => {
  vi.clearAllMocks();
  // Authentication now takes the role from the stored user, so the mock must
  // return the full record the middleware reads.
  userFindUnique.mockResolvedValue({
    id: 'admin-1',
    email: 'admin@example.com',
    role: 'ADMIN',
    isActive: true,
  } as never);
  lessonFindMany.mockResolvedValue([] as never);
  lessonCount.mockResolvedValue(0 as never);
  lessonFindFirst.mockResolvedValue(null as never);
  lessonFindUnique.mockResolvedValue({ durationSeconds: 600 } as never);
  progressFindUnique.mockResolvedValue(null as never);
});

describe('GET /video-lessons (public library)', () => {
  it('only queries published, non-archived lessons', async () => {
    await request(app).get('/video-lessons').expect(200);

    const args = lessonFindMany.mock.calls[0][0] as any;
    expect(args.where.contentStatus).toBe('PUBLISHED');
    expect(args.where.archivedAt).toBeNull();
  });

  it('applies system, difficulty and text filters', async () => {
    await request(app)
      .get('/video-lessons')
      .query({ systemId: 'system-1', difficulty: 'ADVANCED', q: 'heart' })
      .expect(200);

    const args = lessonFindMany.mock.calls[0][0] as any;
    expect(args.where.systemId).toBe('system-1');
    expect(args.where.difficulty).toBe('ADVANCED');
    expect(Array.isArray(args.where.OR)).toBe(true);
    expect(JSON.stringify(args.where.OR)).toContain('heart');
  });

  it('paginates and reports totals', async () => {
    lessonFindMany.mockResolvedValue([adminRow()] as never);
    lessonCount.mockResolvedValue(7 as never);

    const response = await request(app)
      .get('/video-lessons')
      .query({ skip: 3, take: 2 })
      .expect(200);

    expect(response.body.data.pagination).toMatchObject({
      total: 7,
      skip: 3,
      take: 2,
      hasMore: true,
    });
    expect(response.body.data.lessons).toHaveLength(1);
  });

  it('returns an empty list when no lessons match', async () => {
    const response = await request(app).get('/video-lessons').expect(200);

    expect(response.body.data.lessons).toEqual([]);
    expect(response.body.data.pagination.total).toBe(0);
  });

  it('rejects an invalid difficulty filter', async () => {
    const response = await request(app)
      .get('/video-lessons')
      .query({ difficulty: 'IMPOSSIBLE' })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it('rejects a page size beyond the limit', async () => {
    await request(app).get('/video-lessons').query({ take: 999 }).expect(400);
  });
});

describe('GET /video-lessons/:slug', () => {
  it('returns a published lesson with its learning objectives', async () => {
    lessonFindFirst.mockResolvedValue(adminRow() as never);

    const response = await request(app)
      .get('/video-lessons/heart-anatomy-intro')
      .expect(200);

    expect(response.body.data.title).toBe('Heart anatomy');
    expect(response.body.data.learningObjectives).toEqual(['Name the chambers']);
  });

  it('looks up only published, non-archived lessons', async () => {
    lessonFindFirst.mockResolvedValue(adminRow() as never);

    await request(app).get('/video-lessons/heart-anatomy-intro').expect(200);

    const args = lessonFindFirst.mock.calls[0][0] as any;
    expect(args.where.slug).toBe('heart-anatomy-intro');
    expect(args.where.contentStatus).toBe('PUBLISHED');
    expect(args.where.archivedAt).toBeNull();
  });

  it('hides draft and archived lessons with a 404', async () => {
    lessonFindFirst.mockResolvedValue(null as never);

    const response = await request(app).get('/video-lessons/draft-lesson').expect(404);
    expect(response.body.success).toBe(false);
  });
});

describe('Student progress', () => {
  it('requires authentication', async () => {
    await request(app)
      .put('/video-lessons/heart-anatomy-intro/progress')
      .send({ positionSeconds: 10 })
      .expect(401);
  });

  it('saves progress against the authenticated user and completes near the end', async () => {
    userFindUnique.mockResolvedValue({
      id: 'student-1',
      email: 'student@example.com',
      role: 'STUDENT',
      isActive: true,
    } as never);
    lessonFindFirst.mockResolvedValue(adminRow({ durationSeconds: 100 }) as never);
    lessonFindUnique.mockResolvedValue({ durationSeconds: 100 } as never);
    progressUpsert.mockResolvedValue({
      id: 'progress-1',
      userId: 'student-1',
      lessonId: 'lesson-1',
      positionSeconds: 97,
      watchedSeconds: 97,
      completionStatus: 'COMPLETED',
    } as never);

    const response = await request(app)
      .put('/video-lessons/heart-anatomy-intro/progress')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ positionSeconds: 97, durationSeconds: 100 })
      .expect(200);

    const args = progressUpsert.mock.calls[0][0] as any;
    expect(args.create.userId).toBe('student-1');
    expect(args.create.completionStatus).toBe('COMPLETED');
    expect(args.create.completedAt).toBeInstanceOf(Date);
    expect(response.body.data.completionStatus).toBe('COMPLETED');
  });

  it('cannot track progress for a lesson that is not public', async () => {
    lessonFindFirst.mockResolvedValue(null as never);

    await request(app)
      .put('/video-lessons/draft-lesson/progress')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ positionSeconds: 10 })
      .expect(404);

    expect(progressUpsert).not.toHaveBeenCalled();
  });

  it('returns a zeroed progress record when the student has not watched yet', async () => {
    userFindUnique.mockResolvedValue({
      id: 'student-1',
      email: 'student@example.com',
      role: 'STUDENT',
      isActive: true,
    } as never);
    lessonFindFirst.mockResolvedValue(adminRow() as never);

    const response = await request(app)
      .get('/video-lessons/heart-anatomy-intro/progress')
      .set('Authorization', `Bearer ${studentToken}`)
      .expect(200);

    expect(response.body.data).toMatchObject({
      positionSeconds: 0,
      completionStatus: 'NOT_STARTED',
    });
  });
});

describe('Admin lesson management', () => {
  it('rejects unauthenticated admin requests', async () => {
    await request(app).get('/video-lessons/admin/all').expect(401);
  });

  it('rejects student tokens on admin endpoints', async () => {
    userFindUnique.mockResolvedValue({
      id: 'student-1',
      email: 'student@example.com',
      role: 'STUDENT',
      isActive: true,
    } as never);

    await request(app)
      .post('/video-lessons/admin')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({})
      .expect(403);
  });

  it('creates a lesson from an approved YouTube URL and derives the provider', async () => {
    lessonCreate.mockResolvedValue(adminRow() as never);

    const response = await request(app)
      .post('/video-lessons/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'heart-anatomy-intro',
        title: { en: 'Heart anatomy' },
        videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
        systemId: 'system-1',
        durationSeconds: 600,
      })
      .expect(201);

    const args = lessonCreate.mock.calls[0][0] as any;
    expect(args.data.provider).toBe('YOUTUBE');
    expect(args.data.providerVideoId).toBe('dQw4w9WgXcQ');
    expect(args.data.videoUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(response.body.success).toBe(true);
  });

  it('rejects script URLs and unsupported hosts', async () => {
    await request(app)
      .post('/video-lessons/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'bad-lesson',
        title: { en: 'Bad' },
        videoUrl: 'javascript:alert(1)',
        systemId: 'system-1',
      })
      .expect(400);

    // A page that is not media at all is rejected outright.
    await request(app)
      .post('/video-lessons/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'bad-lesson',
        title: { en: 'Bad' },
        videoUrl: 'https://evil.example.com/page',
        systemId: 'system-1',
      })
      .expect(400);

    expect(lessonCreate).not.toHaveBeenCalled();
  });

  it('enforces the configured direct-media host allowlist', async () => {
    process.env.VIDEO_ALLOWED_HOSTS = 'cdn.example.com';
    try {
      await request(app)
        .post('/video-lessons/admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          slug: 'offsite-lesson',
          title: { en: 'Offsite' },
          videoUrl: 'https://evil.example.com/video.mp4',
          systemId: 'system-1',
        })
        .expect(400);

      lessonCreate.mockResolvedValue(adminRow() as never);
      await request(app)
        .post('/video-lessons/admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          slug: 'onsite-lesson',
          title: { en: 'Onsite' },
          videoUrl: 'https://cdn.example.com/video.mp4',
          systemId: 'system-1',
        })
        .expect(201);
    } finally {
      delete process.env.VIDEO_ALLOWED_HOSTS;
    }
  });

  it('rejects a caption track that is not an HTTPS .vtt file', async () => {
    await request(app)
      .post('/video-lessons/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'caption-lesson',
        title: { en: 'Captions' },
        videoUrl: 'https://cdn.example.com/lesson.mp4',
        systemId: 'system-1',
        captions: [{ language: 'en', label: 'English', url: 'https://cdn.example.com/track.srt' }],
      })
      .expect(400);
  });

  it('publishes a draft lesson', async () => {
    lessonUpdate.mockResolvedValue(adminRow() as never);

    const response = await request(app)
      .post('/video-lessons/admin/lesson-1/publish')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const args = lessonUpdate.mock.calls[0][0] as any;
    expect(args.data.contentStatus).toBe('PUBLISHED');
    expect(args.data.publishedAt).toBeInstanceOf(Date);
    expect(args.data.archivedAt).toBeNull();
    expect(response.body.success).toBe(true);
  });

  it('archives a lesson', async () => {
    lessonUpdate.mockResolvedValue(
      adminRow({ contentStatus: 'ARCHIVED', archivedAt: new Date() }) as never
    );

    await request(app)
      .post('/video-lessons/admin/lesson-1/archive')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const args = lessonUpdate.mock.calls[0][0] as any;
    expect(args.data.contentStatus).toBe('ARCHIVED');
    expect(args.data.archivedAt).toBeInstanceOf(Date);
  });

  it('returns both drafts and published lessons to admins', async () => {
    lessonFindMany.mockResolvedValue([
      adminRow({ contentStatus: 'DRAFT' }),
      adminRow({ id: 'lesson-2', slug: 'second-lesson' }),
    ] as never);
    lessonCount.mockResolvedValue(2 as never);

    const response = await request(app)
      .get('/video-lessons/admin/all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // No publication predicate: admins see the whole catalogue.
    const args = lessonFindMany.mock.calls[0][0] as any;
    expect(args.where).not.toHaveProperty('contentStatus');
    expect(response.body.data.lessons).toHaveLength(2);
  });
});
