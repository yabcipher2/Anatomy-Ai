import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import type { UserRole } from '@prisma/client';
import app from '../index.js';
import prisma from '../config/database.js';
import { env } from '../config/env.js';
import {
  assertCanEditContent,
  canDecideReview,
  canEditContent,
  canReviewTopic,
  type Actor,
} from '../services/reviewer.service.js';

/**
 * Reviewer foundation: roles, scoped assignments, audit trail and the rules that
 * link them.
 *
 * Every fixture is temporary. The seeded topics are only read. Tokens are signed
 * with deliberately wrong role claims to prove the database role is authoritative.
 */

const PREFIX = 'reviewer-test';
const emails = {
  superAdmin: `${PREFIX}-super@example.com`,
  admin: `${PREFIX}-admin@example.com`,
  author: `${PREFIX}-author@example.com`,
  sciReviewer: `${PREFIX}-sci@example.com`,
  sciReviewer2: `${PREFIX}-sci2@example.com`,
  transReviewer: `${PREFIX}-trans@example.com`,
  student: `${PREFIX}-student@example.com`,
  staleStudent: `${PREFIX}-stale-student@example.com`,
  staleAdmin: `${PREFIX}-stale-admin@example.com`,
};
const TOPIC_SLUG = `${PREFIX}-topic`;

let ids: Record<keyof typeof emails, string>;
let tokens: Record<keyof typeof emails, string>;
let systemId: string;
let topicId: string;
let otherTopicId: string;

const sign = (userId: string, role: string) =>
  jwt.sign({ userId, email: 'test@example.com', role }, env.JWT_SECRET);

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('reviewer permissions and audit', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: Object.values(emails) } } });
    await prisma.anatomyTopic.deleteMany({ where: { slug: TOPIC_SLUG } });

    const created: Record<string, { id: string }> = {};
    const roles: Record<keyof typeof emails, UserRole> = {
      superAdmin: 'SUPER_ADMIN',
      admin: 'ADMIN',
      author: 'CONTENT_AUTHOR',
      sciReviewer: 'SCIENTIFIC_REVIEWER',
      sciReviewer2: 'SCIENTIFIC_REVIEWER',
      transReviewer: 'TRANSLATION_REVIEWER',
      student: 'STUDENT',
      staleStudent: 'STUDENT',
      staleAdmin: 'ADMIN',
    };

    for (const [key, email] of Object.entries(emails) as Array<
      [keyof typeof emails, string]
    >) {
      created[key] = await prisma.user.create({
        data: {
          fullName: `Reviewer Test ${key}`,
          email,
          passwordHash: 'not-used',
          role: roles[key],
          isActive: true,
        },
        select: { id: true },
      });
    }

    ids = Object.fromEntries(
      Object.entries(created).map(([key, value]) => [key, value.id])
    ) as Record<keyof typeof emails, string>;

    // Token claims are wrong on purpose for the stale-role tests.
    tokens = {
      superAdmin: sign(ids.superAdmin, 'SUPER_ADMIN'),
      admin: sign(ids.admin, 'ADMIN'),
      author: sign(ids.author, 'CONTENT_AUTHOR'),
      sciReviewer: sign(ids.sciReviewer, 'SCIENTIFIC_REVIEWER'),
      sciReviewer2: sign(ids.sciReviewer2, 'STUDENT'),
      transReviewer: sign(ids.transReviewer, 'TRANSLATION_REVIEWER'),
      student: sign(ids.student, 'STUDENT'),
      staleStudent: sign(ids.staleStudent, 'ADMIN'),
      staleAdmin: sign(ids.staleAdmin, 'STUDENT'),
    };

    const system = await prisma.anatomySystem.findFirstOrThrow({
      where: { slug: 'skeletal-system' },
      select: { id: true },
    });
    systemId = system.id;

    const topic = await prisma.anatomyTopic.create({
      data: {
        systemId,
        title: 'Reviewer Test Topic',
        slug: TOPIC_SLUG,
        description: { en: 'Temporary topic for reviewer permission tests.' },
        contentStatus: 'DRAFT',
        sortOrder: 999,
      },
      select: { id: true },
    });
    topicId = topic.id;

    const other = await prisma.anatomyTopic.create({
      data: {
        systemId,
        title: 'Reviewer Other Topic',
        slug: `${TOPIC_SLUG}-other`,
        description: { en: 'Second temporary topic.' },
        contentStatus: 'DRAFT',
        sortOrder: 998,
      },
      select: { id: true },
    });
    otherTopicId = other.id;
  });

  afterAll(async () => {
    const userIds = Object.values(ids);
    await prisma.reviewAssignment.deleteMany({
      where: { OR: [{ userId: { in: userIds } }, { assignedById: { in: userIds } }] },
    });
    await prisma.reviewEvent.deleteMany({
      where: {
        OR: [
          { actorId: { in: userIds } },
          { topicId: { in: [topicId, otherTopicId] } },
        ],
      },
    });
    await prisma.anatomyTopic.deleteMany({
      where: { slug: { in: [TOPIC_SLUG, `${TOPIC_SLUG}-other`] } },
    });
    await prisma.user.deleteMany({ where: { email: { in: Object.values(emails) } } });
    await prisma.$disconnect();
  });

  describe('actor identity comes from the database', () => {
    it('ignores an ADMIN claim on a STUDENT token', async () => {
      const response = await request(app)
        .get('/api/v1/reviewers/assignments')
        .set(auth(tokens.staleStudent));
      expect(response.status).toBe(403);
    });

    it('ignores a STUDENT claim on an ADMIN token', async () => {
      const response = await request(app)
        .get('/api/v1/reviewers/assignments')
        .set(auth(tokens.staleAdmin));
      expect(response.status).toBe(200);
    });

    it('rejects a token for a deactivated user', async () => {
      const target = await prisma.user.findUniqueOrThrow({
        where: { id: ids.staleStudent },
        select: { isActive: true },
      });
      expect(target.isActive).toBe(true);

      await prisma.user.update({ where: { id: ids.staleStudent }, data: { isActive: false } });
      const response = await request(app)
        .get('/api/v1/reviewers/me')
        .set(auth(tokens.staleStudent));
      expect(response.status).toBe(401);

      await prisma.user.update({ where: { id: ids.staleStudent }, data: { isActive: true } });
    });
  });

  describe('role management', () => {
    it('lets only a SUPER_ADMIN change a role', async () => {
      for (const token of [tokens.admin, tokens.sciReviewer, tokens.student]) {
        const response = await request(app)
          .put(`/api/v1/reviewers/users/${ids.author}/role`)
          .set(auth(token))
          .send({ role: 'SCIENTIFIC_REVIEWER' });
        expect(response.status).toBe(403);
      }
    });

    it('rejects an unknown role and a self-change', async () => {
      const unknown = await request(app)
        .put(`/api/v1/reviewers/users/${ids.author}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'WIZARD' });
      expect(unknown.status).toBe(400);

      const self = await request(app)
        .put(`/api/v1/reviewers/users/${ids.superAdmin}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'ADMIN' });
      expect(self.status).toBe(400);
    });

    it('changes the role and writes an audit event', async () => {
      const response = await request(app)
        .put(`/api/v1/reviewers/users/${ids.author}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'STUDENT', reason: 'Suspended authoring access' });
      expect(response.status).toBe(200);
      expect(response.body.data.role).toBe('STUDENT');

      const stored = await prisma.user.findUniqueOrThrow({
        where: { id: ids.author },
        select: { role: true },
      });
      expect(stored.role).toBe('STUDENT');

      const event = await prisma.reviewEvent.findFirst({
        where: { actorId: ids.superAdmin, action: 'ROLE_CHANGED' },
        orderBy: { createdAt: 'desc' },
      });
      expect(event).not.toBeNull();
      expect(event?.reason).toBe('Suspended authoring access');
      expect(JSON.stringify(event?.metadata)).toContain(ids.author);
      expect(JSON.stringify(event?.metadata)).toContain('STUDENT');

      // Restore the author role for later tests.
      await request(app)
        .put(`/api/v1/reviewers/users/${ids.author}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'CONTENT_AUTHOR', reason: 'Restore authoring access' });
    });

    it('deactivates assignments the new role cannot serve', async () => {
      const assignment = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer2, kind: 'SCIENTIFIC', topicId });
      expect(assignment.status).toBe(201);

      const changed = await request(app)
        .put(`/api/v1/reviewers/users/${ids.sciReviewer2}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'STUDENT', reason: 'No longer a reviewer' });
      expect(changed.status).toBe(200);

      const stored = await prisma.reviewAssignment.findUniqueOrThrow({
        where: { id: assignment.body.data.id },
        select: { isActive: true, deactivatedAt: true },
      });
      expect(stored.isActive).toBe(false);
      expect(stored.deactivatedAt).not.toBeNull();

      const deactivated = await prisma.reviewEvent.findFirst({
        where: {
          action: 'REVIEWER_DEACTIVATED',
          metadata: { path: ['assignmentId'], equals: assignment.body.data.id },
        },
      });
      expect(deactivated).not.toBeNull();

      // Restore the reviewer role for the cleanup path and any later checks.
      await request(app)
        .put(`/api/v1/reviewers/users/${ids.sciReviewer2}/role`)
        .set(auth(tokens.superAdmin))
        .send({ role: 'SCIENTIFIC_REVIEWER' });
    });
  });

  describe('assignments', () => {
    it('only lets staff list and create assignments', async () => {
      for (const token of [tokens.sciReviewer, tokens.transReviewer, tokens.student]) {
        const list = await request(app)
          .get('/api/v1/reviewers/assignments')
          .set(auth(token));
        expect(list.status).toBe(403);
        const create = await request(app)
          .post('/api/v1/reviewers/assignments')
          .set(auth(token))
          .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC' });
        expect(create.status).toBe(403);
      }
    });

    it('requires the matching reviewer role', async () => {
      const response = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.transReviewer, kind: 'SCIENTIFIC' });
      expect(response.status).toBe(422);
    });

    it('requires one locale for translation and forbids it for scientific', async () => {
      const translation = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.transReviewer, kind: 'TRANSLATION' });
      expect(translation.status).toBe(400);

      const scientific = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC', locale: 'fr' });
      expect(scientific.status).toBe(400);
    });

    it('creates scoped assignments and audits them', async () => {
      const scientific = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC', topicId });
      expect(scientific.status).toBe(201);
      expect(scientific.body.data.isActive).toBe(true);

      const translation = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.transReviewer, kind: 'TRANSLATION', locale: 'fr', topicId });
      expect(translation.status).toBe(201);
      expect(translation.body.data.locale).toBe('fr');

      const audit = await prisma.reviewEvent.findMany({
        where: { action: 'REVIEWER_ASSIGNED', actorId: ids.admin },
      });
      expect(audit.length).toBeGreaterThanOrEqual(2);
    });

    it('rejects unknown topics and duplicate assignments', async () => {
      const unknown = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC', topicId: 'does-not-exist' });
      expect(unknown.status).toBe(404);

      const duplicate = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC', topicId });
      expect(duplicate.status).toBe(409);
    });

    it('deactivates an assignment once and audits it', async () => {
      const created = await request(app)
        .post('/api/v1/reviewers/assignments')
        .set(auth(tokens.admin))
        .send({ userId: ids.sciReviewer, kind: 'SCIENTIFIC', topicId: otherTopicId });
      expect(created.status).toBe(201);

      const removed = await request(app)
        .delete(`/api/v1/reviewers/assignments/${created.body.data.id}`)
        .set(auth(tokens.admin));
      expect(removed.status).toBe(200);
      expect(removed.body.data.isActive).toBe(false);

      const again = await request(app)
        .delete(`/api/v1/reviewers/assignments/${created.body.data.id}`)
        .set(auth(tokens.admin));
      expect(again.status).toBe(409);
    });
  });

  describe('scoped review authorization', () => {
    it('does not grant review from the role alone', async () => {
      const reviewerOnly: Actor = { userId: ids.sciReviewer2, role: 'SCIENTIFIC_REVIEWER' };
      expect(await canReviewTopic(reviewerOnly, 'SCIENTIFIC', topicId)).toBe(false);
    });

    it('allows the assigned topic only', async () => {
      const assigned: Actor = { userId: ids.sciReviewer, role: 'SCIENTIFIC_REVIEWER' };
      expect(await canReviewTopic(assigned, 'SCIENTIFIC', topicId)).toBe(true);
      expect(await canReviewTopic(assigned, 'SCIENTIFIC', otherTopicId)).toBe(false);
    });

    it('requires the exact locale for a translation reviewer', async () => {
      const translator: Actor = { userId: ids.transReviewer, role: 'TRANSLATION_REVIEWER' };
      expect(await canReviewTopic(translator, 'TRANSLATION', topicId, 'fr')).toBe(true);
      expect(await canReviewTopic(translator, 'TRANSLATION', topicId, 'ar')).toBe(false);
      expect(await canReviewTopic(translator, 'TRANSLATION', topicId)).toBe(false);
      expect(await canReviewTopic(translator, 'SCIENTIFIC', topicId)).toBe(false);
    });

    it('keeps staff platform access and denies authors', async () => {
      const admin: Actor = { userId: ids.admin, role: 'ADMIN' };
      const superAdmin: Actor = { userId: ids.superAdmin, role: 'SUPER_ADMIN' };
      const author: Actor = { userId: ids.author, role: 'CONTENT_AUTHOR' };
      expect(await canReviewTopic(admin, 'SCIENTIFIC', otherTopicId)).toBe(true);
      expect(await canReviewTopic(superAdmin, 'TRANSLATION', otherTopicId, 'ar')).toBe(true);
      expect(await canReviewTopic(author, 'SCIENTIFIC', topicId)).toBe(false);
    });

    it('refuses content editing to reviewers', () => {
      expect(canEditContent('SCIENTIFIC_REVIEWER')).toBe(false);
      expect(canEditContent('TRANSLATION_REVIEWER')).toBe(false);
      expect(() =>
        assertCanEditContent({ userId: ids.sciReviewer, role: 'SCIENTIFIC_REVIEWER' })
      ).toThrow(/Reviewers cannot edit lesson content/);
      expect(canEditContent('CONTENT_AUTHOR')).toBe(true);
      expect(canEditContent('ADMIN')).toBe(true);
    });

    it('lists reviewable topics from assignments, not from the role', async () => {
      const assigned = await request(app)
        .get('/api/v1/reviewers/me/topics')
        .set(auth(tokens.sciReviewer));
      expect(assigned.status).toBe(200);
      const slugs = assigned.body.data.map((topic: { slug: string }) => topic.slug);
      expect(slugs).toContain(TOPIC_SLUG);
      expect(slugs).not.toContain(`${TOPIC_SLUG}-other`);

      const unassigned = await request(app)
        .get('/api/v1/reviewers/me/topics')
        .set(auth(tokens.sciReviewer2));
      expect(unassigned.status).toBe(200);
      expect(unassigned.body.data).toEqual([]);

      const student = await request(app)
        .get('/api/v1/reviewers/me/topics')
        .set(auth(tokens.student));
      expect(student.status).toBe(200);
      expect(student.body.data).toEqual([]);
    });

    it('reports capabilities from the stored role', async () => {
      const reviewer = await request(app)
        .get('/api/v1/reviewers/me')
        .set(auth(tokens.sciReviewer));
      expect(reviewer.status).toBe(200);
      expect(reviewer.body.data.capabilities.scientificReview).toBe(true);
      expect(reviewer.body.data.capabilities.publishTopics).toBe(false);
      expect(reviewer.body.data.capabilities.manageReviewers).toBe(false);
      expect(reviewer.body.data.isReviewer).toBe(true);

      const student = await request(app)
        .get('/api/v1/reviewers/me')
        .set(auth(tokens.student));
      expect(student.status).toBe(200);
      expect(student.body.data.capabilities).toMatchObject({
        authorContent: false,
        scientificReview: false,
        translationReview: false,
        publishTopics: false,
        changeRoles: false,
      });
    });
  });

  describe('separation of duties', () => {
    it('blocks self-approval without a reasoned SUPER_ADMIN override', () => {
      const reviewer: Actor = { userId: ids.sciReviewer, role: 'SCIENTIFIC_REVIEWER' };
      const superAdmin: Actor = { userId: ids.superAdmin, role: 'SUPER_ADMIN' };
      expect(canDecideReview(reviewer, ids.student)).toBe(true);
      expect(canDecideReview(reviewer, ids.sciReviewer)).toBe(false);
      expect(canDecideReview(superAdmin, ids.superAdmin)).toBe(false);
      expect(canDecideReview(superAdmin, ids.superAdmin, 'too short')).toBe(false);
      expect(
        canDecideReview(superAdmin, ids.superAdmin, 'Medical lead approved after review')
      ).toBe(true);
    });

    it('records only reasoned overrides and writes an audit event', async () => {
      const withoutReason = await request(app)
        .post('/api/v1/reviewers/overrides')
        .set(auth(tokens.superAdmin))
        .send({ reviewId: 'review-1', submittedBy: ids.superAdmin, reason: 'short' });
      expect(withoutReason.status).toBe(400);

      const asAdmin = await request(app)
        .post('/api/v1/reviewers/overrides')
        .set(auth(tokens.admin))
        .send({
          reviewId: 'review-1',
          submittedBy: ids.admin,
          reason: 'Administrator tried to override this decision',
        });
      expect(asAdmin.status).toBe(403);

      const accepted = await request(app)
        .post('/api/v1/reviewers/overrides')
        .set(auth(tokens.superAdmin))
        .send({
          reviewId: 'review-1',
          submittedBy: ids.superAdmin,
          topicId,
          reason: 'Medical lead approved after review',
        });
      expect(accepted.status).toBe(201);
      expect(accepted.body.data.action).toBe('SEPARATION_OF_DUTIES_OVERRIDE');
      expect(accepted.body.data.actorId).toBe(ids.superAdmin);
      expect(accepted.body.data.reviewId).toBe('review-1');
      expect(accepted.body.data.reason).toBe('Medical lead approved after review');
      expect(accepted.body.data.createdAt).toBeTruthy();
    });
  });

  describe('audit immutability and existing boundaries', () => {
    it('exposes the audit log to staff only', async () => {
      const staff = await request(app)
        .get('/api/v1/reviewers/audit')
        .set(auth(tokens.admin));
      expect(staff.status).toBe(200);
      expect(Array.isArray(staff.body.data)).toBe(true);

      for (const token of [tokens.sciReviewer, tokens.student]) {
        const denied = await request(app)
          .get('/api/v1/reviewers/audit')
          .set(auth(token));
        expect(denied.status).toBe(403);
      }
    });

    it('has no update or delete route for audit events', async () => {
      const row = await prisma.reviewEvent.findFirstOrThrow({
        where: { actorId: ids.superAdmin },
        select: { id: true },
      });

      const updated = await request(app)
        .put(`/api/v1/reviewers/audit/${row.id}`)
        .set(auth(tokens.superAdmin))
        .send({ reason: 'rewrite history' });
      expect(updated.status).toBe(404);

      const removed = await request(app)
        .delete(`/api/v1/reviewers/audit/${row.id}`)
        .set(auth(tokens.superAdmin));
      expect(removed.status).toBe(404);

      const stillThere = await prisma.reviewEvent.count({ where: { id: row.id } });
      expect(stillThere).toBe(1);
    });

    it('keeps reviewers out of content editing and publishing', async () => {
      const list = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(tokens.sciReviewer));
      expect(list.status).toBe(403);

      const update = await request(app)
        .put(`/api/v1/topics/admin/${topicId}`)
        .set(auth(tokens.sciReviewer))
        .send({ title: 'Reviewer edit attempt' });
      expect(update.status).toBe(403);

      const publish = await request(app)
        .post(`/api/v1/topics/admin/${topicId}/publish`)
        .set(auth(tokens.sciReviewer));
      expect(publish.status).toBe(403);

      const stored = await prisma.anatomyTopic.findUniqueOrThrow({
        where: { id: topicId },
        select: { title: true, contentStatus: true },
      });
      expect(stored.title).toBe('Reviewer Test Topic');
      expect(stored.contentStatus).toBe('DRAFT');
    });

    it('records the legacy publication without inventing an approval', async () => {
      const legacy = await prisma.anatomyTopic.findUniqueOrThrow({
        where: { slug: 'intro-skeletal-system' },
        select: { contentStatus: true, publishedAt: true, grandfatheredAt: true, grandfatheredNote: true },
      });
      expect(legacy.contentStatus).toBe('PUBLISHED');
      expect(legacy.publishedAt).not.toBeNull();
      expect(legacy.grandfatheredAt).not.toBeNull();
      expect(legacy.grandfatheredNote).toContain('not a scientific approval');

      const draft = await prisma.anatomyTopic.findUniqueOrThrow({
        where: { slug: 'axial-skeleton' },
        select: { contentStatus: true, grandfatheredAt: true },
      });
      expect(draft.contentStatus).toBe('DRAFT');
      expect(draft.grandfatheredAt).toBeNull();
    });

    it('keeps administrator access and student public access unchanged', async () => {
      const adminList = await request(app)
        .get('/api/v1/topics/admin/all')
        .set(auth(tokens.admin));
      expect(adminList.status).toBe(200);

      const validation = await request(app)
        .get(`/api/v1/topics/admin/${topicId}/validation`)
        .set(auth(tokens.admin));
      expect(validation.status).toBe(200);

      const published = await request(app).get('/api/v1/topics/intro-skeletal-system');
      expect(published.status).toBe(200);

      const draft = await request(app).get(`/api/v1/topics/${TOPIC_SLUG}`);
      expect(draft.status).toBe(404);

      const list = await request(app).get('/api/v1/topics').query({ limit: 100 });
      const slugs = (list.body.data.topics as Array<{ slug: string }>).map((row) => row.slug);
      expect(slugs).not.toContain(TOPIC_SLUG);
      expect(slugs).toContain('intro-skeletal-system');
    });
  });
});
