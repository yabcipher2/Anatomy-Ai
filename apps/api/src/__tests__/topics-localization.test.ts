import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import topicsRoutes from '../routes/topics.routes.js';
import prisma from '../config/database.js';
import { localizeTopic, SUPPORTED_LANGUAGES } from '../utils/localization.js';

const axial = {
  title: 'Axial Skeleton',
  description: {
    en: 'Study of the skull, vertebral column, and thoracic cage.',
    fr: 'Étude du crâne, de la colonne vertébrale et de la cage thoracique.',
  },
  localizedTitles: { fr: "Squelette axial", ar: 'الهيكل العظمي المحوري' },
  translationReview: {
    fr: { status: 'DRAFT', method: 'ai-assisted', note: 'Unreviewed', reviewedAt: null },
  },
};

describe('localizeTopic', () => {
  it('returns the canonical English record for en', () => {
    const result = localizeTopic(axial, 'en');
    expect(result.title).toBe('Axial Skeleton');
    expect(result.titleEn).toBe('Axial Skeleton');
    expect(result.description).toBe('Study of the skull, vertebral column, and thoracic cage.');
    expect(result.localization.fallbackFields).toEqual([]);
    expect(result.localization.translation).toBeNull();
  });

  it('localizes title and description for a translated locale', () => {
    const result = localizeTopic(axial, 'fr');
    expect(result.title).toBe('Squelette axial');
    expect(result.titleEn).toBe('Axial Skeleton');
    expect(result.description).toBe(
      'Étude du crâne, de la colonne vertébrale et de la cage thoracique.'
    );
    expect(result.localization.fallbackFields).toEqual([]);
    expect(result.localization.contentLanguage).toBe('fr');
  });

  it('reports the title and description that fall back to English', () => {
    const result = localizeTopic({ ...axial, description: { en: 'Only English.' } }, 'ar');
    expect(result.title).toBe('الهيكل العظمي المحوري');
    expect(result.description).toBe('Only English.');
    expect(result.localization.fallbackFields).toEqual(['description']);
  });

  it('reports a missing title as a fallback field', () => {
    const result = localizeTopic({ ...axial, localizedTitles: {} }, 'es');
    expect(result.title).toBe('Axial Skeleton');
    expect(result.localization.fallbackFields).toContain('title');
  });

  it('keeps machine-assisted content as an unreviewed draft', () => {
    expect(localizeTopic(axial, 'fr').localization.translation).toEqual({
      status: 'DRAFT',
      method: 'ai-assisted',
      note: 'Unreviewed',
      reviewedAt: null,
    });
  });

  it('normalizes an unsupported language to English', () => {
    expect(localizeTopic(axial, 'zz').title).toBe('Axial Skeleton');
  });
});

describe('topic localization in the database', () => {
  beforeAll(async () => {
    // Ensure the connection is warm before the first assertion.
    await prisma.anatomyTopic.count();
  });

  it('stores draft titles and descriptions for every locale without touching English', async () => {
    const topics = await prisma.anatomyTopic.findMany({
      select: {
        slug: true,
        title: true,
        contentStatus: true,
        publishedAt: true,
        description: true,
        localizedTitles: true,
        translationReview: true,
      },
    });

    expect(topics.length).toBeGreaterThan(0);

    for (const topic of topics) {
      const titles = topic.localizedTitles as Record<string, string>;
      const descriptions = topic.description as Record<string, string>;
      const review = topic.translationReview as Record<string, { status: string }>;

      for (const language of SUPPORTED_LANGUAGES.filter((code) => code !== 'en')) {
        expect(typeof titles[language]).toBe('string');
        expect(titles[language].length).toBeGreaterThan(0);
        expect(typeof descriptions[language]).toBe('string');
        expect(review[language].status).toBe('DRAFT');
      }

      // Canonical English is intact, and translation never publishes content.
      expect(typeof descriptions.en).toBe('string');
      expect(topic.title.trim().length).toBeGreaterThan(0);
      // Translations never change the publication state of the topic.
      if (topic.contentStatus === 'DRAFT') {
        expect(topic.publishedAt).toBeNull();
      } else {
        expect(topic.publishedAt).not.toBeNull();
      }
    }
  });

  it('matches localized titles and descriptions with the search filter', async () => {
    const match = await prisma.anatomyTopic.findFirst({
      where: {
        localizedTitles: { path: ['ar'], string_contains: 'المحوري', mode: 'insensitive' },
      },
      select: { slug: true },
    });

    expect(match?.slug).toBe('axial-skeleton');

    const descriptionMatch = await prisma.anatomyTopic.findFirst({
      where: {
        description: { path: ['fr'], string_contains: 'cage thoracique', mode: 'insensitive' },
      },
      select: { slug: true },
    });

    expect(descriptionMatch?.slug).toBe('axial-skeleton');
  });
});

describe('topic endpoints', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/topics', topicsRoutes);
  });

  it('never lists draft topics, in any language', async () => {
    for (const language of SUPPORTED_LANGUAGES) {
      const response = await request(app).get('/topics').query({ language, limit: 100 });
      expect(response.status).toBe(200);
      const slugs = (response.body.data.topics as Array<{ slug: string }>).map(
        (topic) => topic.slug
      );

      expect(slugs).not.toContain('axial-skeleton');
      expect(slugs).not.toContain('appendicular-skeleton');
      expect(new Set(slugs).size).toBe(slugs.length);

      // A global published count read before the request races with the other
      // suites that publish and remove their own fixtures. Checking every
      // returned row is stronger and race-free: rows deleted in between are
      // gone, and any row that still exists must be a published, active topic.
      const rows = await prisma.anatomyTopic.findMany({
        where: { slug: { in: slugs } },
        select: { slug: true, contentStatus: true, isActive: true },
      });
      for (const row of rows) {
        expect(row.contentStatus).toBe('PUBLISHED');
        expect(row.isActive).toBe(true);
      }
    }
  });

  it('keeps localized drafts off public routes while preserving their translations', async () => {
    for (const language of ['en', 'ar']) {
      const response = await request(app)
        .get('/topics/axial-skeleton')
        .query({ language });
      expect(response.status).toBe(404);
    }

    const stored = await prisma.anatomyTopic.findUnique({
      where: { slug: 'axial-skeleton' },
      select: {
        contentStatus: true,
        publishedAt: true,
        localizedTitles: true,
        description: true,
      },
    });

    expect(stored?.contentStatus).toBe('DRAFT');
    expect(stored?.publishedAt).toBeNull();
    expect((stored?.localizedTitles as Record<string, string>).ar).toBe(
      'الهيكل العظمي المحوري'
    );
    expect((stored?.description as Record<string, string>).ar).toContain('الجمجمة');
  });
});
