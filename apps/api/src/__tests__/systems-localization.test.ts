import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import systemsRoutes from '../routes/systems.routes.js';
import { localizeSystem, SUPPORTED_LANGUAGES } from '../utils/localization.js';

const skeletal = {
  name: 'Skeletal System',
  description: 'Study of bones, joints, and cartilage.',
  localizedNames: { fr: 'Système squelettique', ar: 'الجهاز الهيكلي' },
  localizedDescriptions: { fr: 'Étude des os, des articulations et des cartilages.' },
  translationReview: {
    fr: { status: 'DRAFT', method: 'ai-assisted', note: 'Unreviewed', reviewedAt: null },
  },
};

describe('localizeSystem', () => {
  it('returns the canonical English record for en', () => {
    const result = localizeSystem(skeletal, 'en');
    expect(result.name).toBe('Skeletal System');
    expect(result.nameEn).toBe('Skeletal System');
    expect(result.localization.fallbackFields).toEqual([]);
    expect(result.localization.translation).toBeNull();
  });

  it('uses the draft name and description for a translated locale', () => {
    const result = localizeSystem(skeletal, 'fr');
    expect(result.name).toBe('Système squelettique');
    expect(result.nameEn).toBe('Skeletal System');
    expect(result.description).toBe('Étude des os, des articulations et des cartilages.');
    expect(result.localization.contentLanguage).toBe('fr');
    expect(result.localization.fallbackFields).toEqual([]);
  });

  it('reports a missing description instead of presenting English as translated', () => {
    const result = localizeSystem(skeletal, 'ar');
    expect(result.name).toBe('الجهاز الهيكلي');
    expect(result.description).toBe('Study of bones, joints, and cartilage.');
    expect(result.localization.fallbackFields).toEqual(['description']);
    expect(result.localization.contentLanguage).toBe('en');
  });

  it('keeps machine-assisted content marked as an unreviewed draft', () => {
    expect(localizeSystem(skeletal, 'fr').localization.translation).toEqual({
      status: 'DRAFT',
      method: 'ai-assisted',
      note: 'Unreviewed',
      reviewedAt: null,
    });
  });

  it('falls back to English for an unsupported language', () => {
    const result = localizeSystem(skeletal, 'zz');
    expect(result.name).toBe('Skeletal System');
    expect(result.localization.requestedLanguage).toBe('en');
  });
});

describe('system endpoints', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/systems', systemsRoutes);
  });

  it('serves every system in all six supported languages', async () => {
    for (const language of SUPPORTED_LANGUAGES) {
      const response = await request(app).get('/systems').query({ take: 50, language });
      expect(response.status).toBe(200);

      const systems = response.body.data.systems as Array<{
        id: string;
        slug: string;
        name: string;
        nameEn: string;
        description: string | null;
        localization: { requestedLanguage: string; translation: { status: string } | null };
      }>;

      expect(systems.length).toBeGreaterThanOrEqual(11);
      systems.forEach((system) => {
        expect(system.name.trim().length).toBeGreaterThan(0);
        expect(system.nameEn.trim().length).toBeGreaterThan(0);
        expect(system.description ?? '').not.toBe('');
        expect(system.localization.requestedLanguage).toBe(language);
        if (language !== 'en') {
          // Drafts are labelled, never presented as reviewed content.
          expect(system.localization.translation?.status).toBe('DRAFT');
        }
      });
    }
  });

  it('keeps ids and slugs stable across languages, so a selection survives a switch', async () => {
    const [english, arabic] = await Promise.all([
      request(app).get('/systems').query({ take: 50, language: 'en' }),
      request(app).get('/systems').query({ take: 50, language: 'ar' }),
    ]);

    const identity = (payload: any) =>
      (payload.body.data.systems as Array<{ id: string; slug: string }>)
        .map((system) => `${system.id}:${system.slug}`)
        .sort();

    expect(identity(arabic)).toEqual(identity(english));

    const skeletonEn = english.body.data.systems.find(
      (system: { slug: string }) => system.slug === 'skeletal-system'
    );
    const skeletonAr = arabic.body.data.systems.find(
      (system: { slug: string }) => system.slug === 'skeletal-system'
    );

    expect(skeletonAr.name).not.toBe(skeletonEn.name);
    expect(skeletonAr.nameEn).toBe(skeletonEn.nameEn);
  });

  it('localizes a single system by slug without changing its slug', async () => {
    const response = await request(app)
      .get('/systems/skeletal-system')
      .query({ language: 'fr' });

    expect(response.status).toBe(200);
    expect(response.body.data.slug).toBe('skeletal-system');
    expect(response.body.data.name).toBe('Système squelettique');
    expect(response.body.data.nameEn).toBe('Skeletal System');
  });
});
