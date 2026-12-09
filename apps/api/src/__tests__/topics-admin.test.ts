import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index.js';
import prisma from '../config/database.js';
import { env } from '../config/env.js';

/**
 * Administrator topic management.
 *
 * Covers the `/topics/admin/*` workflow: listing drafts and published topics,
 * filters, creation, editing (English + per-locale drafts), translation review
 * bookkeeping, draft preview, publication validation, publish/unpublish and the
 * guarantees that public endpoints and student tokens never see drafts.
 *
 * Every fixture is temporary and removed afterwards; the three seeded DRAFT
 * topics are only ever read.
 */

const DRAFT_SLUGS = ['intro-skeletal-system', 'axial-skeleton', 'appendicular-skeleton'];
const PREFIX = 'admin-topic-test';
const adminEmail = 'admin-topics-admin@example.com';
const studentEmail = 'admin-topics-student@example.com';

let adminToken: string;
let studentToken: string;
let systemId: string;
let otherSystemId: string;
/** Seeded topic state before the run; the suite must not change it. */
let seededBefore: Record<string, string> = {};
const createdIds: string[] = [];

const sign = (userId: string, email: string, role: 'ADMIN' | 'STUDENT') =>
  jwt.sign({ userId, email, role }, env.JWT_SECRET);

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const createTopic = async (suffix: string, overrides: Record<string, unknown> = {}) => {
  const response = await request(app)
    .post('/api/v1/topics/admin')
    .set(auth(adminToken))
    .send({
      systemId,
      title: `Admin Topic ${suffix}`,
      slug: `${PREFIX}-${suffix}`,
      description: { en: `English description for ${suffix}.`, fr: `Description ${suffix}.` },
      ...overrides,
    });

  expect(response.status, JSON.stringify(response.body)).toBe(201);
  createdIds.push(response.body.data.id);
  return response.body.data;
};

describe('admin topic management', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });

    const admin = await prisma.user.create({
      data: {
        fullName: 'Topic Admin',
        email: adminEmail,
        passwordHash: 'not-used',
        role: 'ADMIN',
      },
    });
    const student = await prisma.user.create({
      data: {
        fullName: 'Topic Student',
        email: studentEmail,
        passwordHash: 'not-used',
        role: 'STUDENT',
      },
    });
    adminToken = sign(admin.id, admin.email, 'ADMIN');
    studentToken = sign(student.id, student.email, 'STUDENT');

    const systems = await prisma.anatomySystem.findMany({
      where: { slug: { in: ['skeletal-system', 'muscular-system'] } },
      select: { id: true, slug: true },
    });
    systemId = systems.find((system) => system.slug === 'skeletal-system')!.id;
    otherSystemId = systems.find((system) => system.slug === 'muscular-system')!.id;

    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });

    const seeded = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    seededBefore = Object.fromEntries(seeded.map((topic) => [topic.slug, topic.contentStatus]));
  });

  afterAll(async () => {
    await prisma.anatomyTopic.deleteMany({ where: { slug: { startsWith: PREFIX } } });
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, studentEmail] } } });

    // The seeded drafts stay drafts.
    const drafts = await prisma.anatomyTopic.findMany({
      where: { slug: { in: DRAFT_SLUGS } },
      select: { slug: true, contentStatus: true },
    });
    expect(drafts).toHaveLength(DRAFT_SLUGS.length);
    for (const draft of drafts) {
      // This suite must not change a seeded topic's publication state.
      expect(draft.contentStatus).toBe(seededBefore[draft.slug]);
    }

    await prisma.$disconnect();
  });

  describe('listing', () => {
    it('lists drafts and published topics together', async () => {
      const draft = await createTopic('list-draft');
      const published = await createTopic('list-published');
      const publishResponse = await request(app)
        .post(`/api/v1/topics/admin/${published.id}/publish`)
        .set(auth(adminToken));
      expect(publishResponse.status).toBe(200);

      const response = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ limit: 100 });

      expect(response.status).toBe(200);
      const slugs = response.body.data.topics.map((topic: any) => topic.slug);
      expect(slugs).toContain(draft.slug);
      expect(slugs).toContain(published.slug);
      // Draft management data, so it is visible here.
      expect(slugs).toContain(draft.slug);

      const summary = response.body.data.topics.find((topic: any) => topic.id === draft.id);
      expect(summary.contentStatus).toBe('DRAFT');
      expect(summary.translations.total).toBe(5);
      expect(summary.missingTranslations).toContain('am');
      expect(summary).toHaveProperty('updatedAt');
      expect(summary.system.id).toBe(systemId);
      expect(response.body.data.pagination).toMatchObject({ page: 1, limit: 100 });
    });

    it('filters by publication status', async () => {
      const published = await createTopic('filter-published');
      await request(app)
        .post(`/api/v1/topics/admin/${published.id}/publish`)
        .set(auth(adminToken));

      const drafts = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ status: 'DRAFT', limit: 100 });
      expect(drafts.status).toBe(200);
      expect(drafts.body.data.topics.length).toBeGreaterThan(0);
      for (const topic of drafts.body.data.topics) expect(topic.contentStatus).toBe('DRAFT');

      const publishedOnly = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ status: 'PUBLISHED', limit: 100 });
      const publishedSlugs = publishedOnly.body.data.topics.map((topic: any) => topic.slug);
      expect(publishedSlugs).toContain(published.slug);
      for (const topic of publishedOnly.body.data.topics) {
        expect(topic.contentStatus).toBe('PUBLISHED');
      }
    });

    it('filters by anatomy system', async () => {
      const response = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ systemId: otherSystemId, limit: 100 });

      expect(response.status).toBe(200);
      for (const topic of response.body.data.topics) {
        expect(topic.systemId).toBe(otherSystemId);
      }
    });

    it('searches English titles and localized drafts', async () => {
      await createTopic('searchable', {
        title: 'Sesamoid Bone Overview',
        localizedTitles: { fr: 'Aperçu des os sésamoïdes' },
      });

      const byTitle = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ q: 'Sesamoid' });
      expect(byTitle.body.data.topics.map((topic: any) => topic.slug)).toContain(
        `${PREFIX}-searchable`
      );

      const byTranslation = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ q: 'sésamoïdes' });
      expect(byTranslation.body.data.topics.map((topic: any) => topic.slug)).toContain(
        `${PREFIX}-searchable`
      );
    });

    it('validates the list query', async () => {
      const response = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(adminToken))
        .query({ status: 'NOT_A_STATUS' });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('returns complete detail for a draft topic', async () => {
      const created = await createTopic('detail', {
        localizedTitles: { fr: 'Titre détaillé' },
      });

      const response = await request(app)
        .get(`/api/v1/topics/admin/${created.id}`)
        .set(auth(adminToken));

      expect(response.status).toBe(200);
      expect(response.body.data.id).toBe(created.id);
      expect(response.body.data.contentStatus).toBe('DRAFT');
      expect(response.body.data.title).toBe('Admin Topic detail');
      expect(response.body.data.description.en).toContain('English description');
      expect(response.body.data.localizedTitles.fr).toBe('Titre détaillé');
      expect(response.body.data.translationReview.fr.status).toBe('DRAFT');
      expect(response.body.data.system.name).toBe('Skeletal System');
    });

    it('returns 404 for an unknown topic', async () => {
      const response = await request(app)
        .get('/api/v1/topics/admin/does-not-exist')
        .set(auth(adminToken));
      expect(response.status).toBe(404);
    });
  });

  describe('creation', () => {
    it('creates a draft with English canonical content and locale drafts', async () => {
      const topic = await createTopic('created', {
        localizedTitles: { am: 'የሙከራ ርዕስ' },
      });

      expect(topic.contentStatus).toBe('DRAFT');
      expect(topic.publishedAt).toBeNull();
      expect(topic.slug).toBe(`${PREFIX}-created`);
      expect(topic.translations.locales.am.title).toBe('የሙከራ ርዕስ');
      expect(topic.translations.locales.am.reviewStatus).toBe('DRAFT');
      expect(topic.translations.locales.am.reviewedAt).toBeNull();
    });

    it('rejects a missing English description', async () => {
      const response = await request(app)
        .post('/api/v1/topics/admin')
        .set(auth(adminToken))
        .send({
          systemId,
          title: 'No description topic',
          slug: `${PREFIX}-no-description`,
          description: {},
        });
      expect(response.status).toBe(400);
      expect(response.body.errors).toHaveProperty('description.en');
    });

    it('rejects an invalid slug', async () => {
      const response = await request(app)
        .post('/api/v1/topics/admin')
        .set(auth(adminToken))
        .send({
          systemId,
          title: 'Invalid slug topic',
          slug: 'Not A Slug',
          description: { en: 'Description.' },
        });
      expect(response.status).toBe(400);
      expect(response.body.errors).toHaveProperty('slug');
    });

    it('rejects an unknown anatomy system', async () => {
      const response = await request(app)
        .post('/api/v1/topics/admin')
        .set(auth(adminToken))
        .send({
          systemId: 'unknown-system-id',
          title: 'Unknown system topic',
          slug: `${PREFIX}-unknown-system`,
          description: { en: 'Description.' },
        });
      expect(response.status).toBe(422);
      expect(response.body.errors).toHaveProperty('systemId');
    });

    it('rejects a duplicate slug', async () => {
      await createTopic('duplicate');
      const response = await request(app)
        .post('/api/v1/topics/admin')
        .set(auth(adminToken))
        .send({
          systemId,
          title: 'Duplicate slug topic',
          slug: `${PREFIX}-duplicate`,
          description: { en: 'Description.' },
        });
      expect(response.status).toBe(409);
    });
  });

  describe('editing', () => {
    it('edits English and localized text without changing id, slug or status', async () => {
      const topic = await createTopic('edit', {
        localizedTitles: { fr: 'Ancien titre' },
      });

      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({
          title: 'Admin Topic edited',
          description: { en: 'Updated English description.', es: 'Descripción actualizada.' },
          localizedTitles: { fr: 'Nouveau titre', ar: 'عنوان جديد' },
        });

      expect(response.status).toBe(200);
      const data = response.body.data;
      expect(data.id).toBe(topic.id);
      expect(data.slug).toBe(topic.slug);
      expect(data.contentStatus).toBe('DRAFT');
      expect(data.title).toBe('Admin Topic edited');
      expect(data.description.en).toBe('Updated English description.');
      expect(data.localizedTitles.fr).toBe('Nouveau titre');
      expect(data.localizedTitles.ar).toBe('عنوان جديد');
      // Untouched locales are preserved.
      expect(data.translations.locales.fr.description).toContain('Description edit');
      expect(data.translations.locales.om.state).toBe('MISSING');
    });

    it('never publishes through an edit', async () => {
      const topic = await createTopic('edit-status');

      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ title: 'Sneaky publish', contentStatus: 'PUBLISHED' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toHaveProperty('contentStatus');

      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      expect(after?.contentStatus).toBe('DRAFT');
      expect(after?.publishedAt).toBeNull();
    });

    it('never changes the slug through an edit', async () => {
      const topic = await createTopic('edit-slug');
      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ slug: `${PREFIX}-edit-slug-renamed` });

      expect(response.status).toBe(400);
      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      expect(after?.slug).toBe(`${PREFIX}-edit-slug`);
    });

    it('can move a topic to another system', async () => {
      const topic = await createTopic('edit-system');
      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ systemId: otherSystemId });

      expect(response.status).toBe(200);
      expect(response.body.data.systemId).toBe(otherSystemId);
    });
  });

  describe('translation review metadata', () => {
    it('refuses to mark a translation reviewed without a review date', async () => {
      const topic = await createTopic('review-missing-date');
      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ translationReview: { fr: { status: 'REVIEWED' } } });

      expect(response.status).toBe(422);
      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      const review = after?.translationReview as Record<string, { status: string }>;
      expect(review.fr.status).toBe('DRAFT');
    });

    it('records a human review with its date', async () => {
      const topic = await createTopic('review-ok', {
        localizedTitles: { fr: 'Titre relu' },
      });

      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({
          translationReview: {
            fr: { status: 'REVIEWED', reviewedAt: '2026-12-08T09:00:00.000Z', note: 'Checked by reviewer' },
          },
        });

      expect(response.status).toBe(200);
      expect(response.body.data.translations.locales.fr.state).toBe('REVIEWED');
      expect(response.body.data.translations.locales.fr.reviewedAt).toBe(
        '2026-12-08T09:00:00.000Z'
      );
      expect(response.body.data.translations.reviewedCount).toBe(1);
    });

    it('resets a review when the localized text changes', async () => {
      const topic = await createTopic('review-reset', {
        localizedTitles: { fr: 'Titre relu' },
      });
      await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({
          translationReview: { fr: { status: 'REVIEWED', reviewedAt: '2026-12-08T09:00:00.000Z' } },
        });

      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ localizedTitles: { fr: 'Titre modifié' } });

      expect(response.status).toBe(200);
      expect(response.body.data.translations.locales.fr.state).toBe('DRAFT');
      expect(response.body.data.translations.locales.fr.reviewedAt).toBeNull();
    });

    it('clearing a localized field removes the locale from the review bookkeeping', async () => {
      const topic = await createTopic('review-clear', {
        localizedTitles: { fr: 'Titre temporaire' },
      });

      const response = await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ localizedTitles: { fr: '' }, description: { fr: '' } });

      expect(response.status).toBe(200);
      expect(response.body.data.translations.locales.fr.state).toBe('MISSING');
      expect(response.body.data.translationReview).not.toHaveProperty('fr');
    });
  });

  describe('publication', () => {
    it('reports validation issues for an incomplete topic', async () => {
      const topic = await createTopic('invalid-publish');
      // Remove the English description directly so the stored record is invalid.
      await prisma.anatomyTopic.update({
        where: { id: topic.id },
        data: { description: { fr: 'Description française seulement.' } },
      });

      const check = await request(app)
        .get(`/api/v1/topics/admin/${topic.id}/validation`)
        .set(auth(adminToken));
      expect(check.status).toBe(200);
      expect(check.body.data.canPublish).toBe(false);
      expect(check.body.data.issues.map((issue: any) => issue.field)).toContain('description.en');

      const publish = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      expect(publish.status).toBe(422);
      expect(publish.body.errors).toHaveProperty('description.en');

      const after = await prisma.anatomyTopic.findUnique({ where: { id: topic.id } });
      expect(after?.contentStatus).toBe('DRAFT');
    });

    it('warns about missing translations without blocking publication', async () => {
      const topic = await createTopic('missing-translations');
      const check = await request(app)
        .get(`/api/v1/topics/admin/${topic.id}/validation`)
        .set(auth(adminToken));

      expect(check.status).toBe(200);
      expect(check.body.data.canPublish).toBe(true);
      expect(check.body.data.missingTranslations).toEqual(['am', 'om', 'ar', 'es']);
      expect(check.body.data.warnings.join(' ')).toContain('Missing translations');
    });

    it('publishes a valid topic and exposes it publicly', async () => {
      const topic = await createTopic('publish-ok', {
        localizedTitles: { fr: 'Sujet publié' },
      });

      const response = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));

      expect(response.status).toBe(200);
      expect(response.body.data.topic.contentStatus).toBe('PUBLISHED');
      expect(response.body.data.topic.publishedAt).toBeTruthy();

      const publicDetail = await request(app).get(`/api/v1/topics/${topic.slug}`);
      expect(publicDetail.status).toBe(200);

      const publicList = await request(app).get('/api/v1/topics').query({ limit: 100 });
      expect(publicList.body.data.topics.map((item: any) => item.slug)).toContain(topic.slug);
    });

    it('keeps the publication date stable while the topic stays published', async () => {
      const topic = await createTopic('republish');
      const first = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      const publishedAt = first.body.data.topic.publishedAt;

      // Publishing an already published topic is idempotent.
      const second = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      expect(second.status).toBe(200);
      expect(second.body.data.topic.publishedAt).toBe(publishedAt);

      // Unpublishing clears the timestamp; publishing again records a new one.
      await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/unpublish`)
        .set(auth(adminToken));
      const third = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      expect(third.status).toBe(200);
      expect(third.body.data.topic.publishedAt).toBeTruthy();
    });

    it('unpublishes back to draft and hides the topic again', async () => {
      const topic = await createTopic('unpublish');
      await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));
      expect((await request(app).get(`/api/v1/topics/${topic.slug}`)).status).toBe(200);

      const response = await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/unpublish`)
        .set(auth(adminToken));
      expect(response.status).toBe(200);
      expect(response.body.data.contentStatus).toBe('DRAFT');
      expect(response.body.data.publishedAt).toBeNull();

      expect((await request(app).get(`/api/v1/topics/${topic.slug}`)).status).toBe(404);
      const publicList = await request(app).get('/api/v1/topics').query({ limit: 100 });
      expect(publicList.body.data.topics.map((item: any) => item.slug)).not.toContain(topic.slug);
    });
  });

  describe('draft preview', () => {
    it('previews a draft for an administrator', async () => {
      const topic = await createTopic('preview', {
        localizedTitles: { fr: 'Aperçu du brouillon' },
      });

      const response = await request(app)
        .get(`/api/v1/topics/${topic.slug}/preview`)
        .set(auth(adminToken))
        .query({ language: 'fr' });

      expect(response.status).toBe(200);
      expect(response.body.data.contentStatus).toBe('DRAFT');
      expect(response.body.data.title).toBe('Aperçu du brouillon');
      expect(response.body.data.titleEn).toBe('Admin Topic preview');
    });

    it('keeps the preview away from students and anonymous callers', async () => {
      const topic = await createTopic('preview-guard');

      const anonymous = await request(app).get(`/api/v1/topics/${topic.slug}/preview`);
      expect(anonymous.status).toBe(401);

      const student = await request(app)
        .get(`/api/v1/topics/${topic.slug}/preview`)
        .set(auth(studentToken));
      expect(student.status).toBe(403);

      // The public detail route still 404s for the same draft.
      expect((await request(app).get(`/api/v1/topics/${topic.slug}`)).status).toBe(404);
    });
  });

  describe('authorization', () => {
    it('requires an admin token for every management endpoint', async () => {
      const topic = await createTopic('auth');

      const endpoints: Array<[string, string]> = [
        ['get', '/api/v1/topics/admin/all'],
        ['get', `/api/v1/topics/admin/${topic.id}`],
        ['get', `/api/v1/topics/admin/${topic.id}/validation`],
        ['post', '/api/v1/topics/admin'],
        ['put', `/api/v1/topics/admin/${topic.id}`],
        ['post', `/api/v1/topics/admin/${topic.id}/publish`],
        ['post', `/api/v1/topics/admin/${topic.id}/unpublish`],
      ];

      for (const [method, url] of endpoints) {
        const anonymous = await (request(app) as any)[method](url).send({});
        expect(anonymous.status).toBe(401);

        const student = await (request(app) as any)[method](url)
          .set(auth(studentToken))
          .send({});
        expect(student.status).toBe(403);
      }
    });
  });

  describe('localized content preservation', () => {
    it('serves the localized title publicly once published', async () => {
      const topic = await createTopic('localized-public', {
        localizedTitles: { fr: 'Sujet localisé' },
      });
      await request(app)
        .post(`/api/v1/topics/admin/${topic.id}/publish`)
        .set(auth(adminToken));

      const french = await request(app)
        .get(`/api/v1/topics/${topic.slug}`)
        .query({ language: 'fr' });
      expect(french.status).toBe(200);
      expect(french.body.data.title).toBe('Sujet localisé');
      expect(french.body.data.titleEn).toBe('Admin Topic localized-public');

      const english = await request(app).get(`/api/v1/topics/${topic.slug}`);
      expect(english.body.data.title).toBe('Admin Topic localized-public');
    });

    it('does not overwrite English canonical fields when editing a translation', async () => {
      const topic = await createTopic('canonical', {
        localizedTitles: { fr: 'Version française' },
      });

      await request(app)
        .put(`/api/v1/topics/admin/${topic.id}`)
        .set(auth(adminToken))
        .send({ localizedTitles: { fr: 'Version française modifiée' } });

      const english = await request(app).get(`/api/v1/topics/admin/${topic.id}`).set(auth(adminToken));
      expect(english.body.data.title).toBe('Admin Topic canonical');
      expect(english.body.data.description.en).toContain('English description for canonical');
    });

    it('keeps drafts hidden from every public surface', async () => {
      const topic = await createTopic('hidden-draft');

      expect((await request(app).get(`/api/v1/topics/${topic.slug}`)).status).toBe(404);
      expect((await request(app).get(`/api/v1/topics/${topic.slug}/structures`)).status).toBe(404);

      const list = await request(app).get('/api/v1/topics').query({ limit: 100 });
      const slugs = list.body.data.topics.map((item: any) => item.slug);
      expect(slugs).not.toContain(topic.slug);
    });
  });
});
