import { describe, it, expect } from 'vitest';
import {
  localizeStructure,
  normalizeLanguage,
  pickLocalizedText,
  toLocalizedPayload,
} from '../utils/localization.js';

const femur = {
  name: 'Femur',
  commonName: 'Thigh bone',
  scientificName: 'Os femoris',
  description: {
    en: 'The femur is the longest bone in the body.',
    fr: "Le fémur est l'os le plus long du corps.",
  },
  function: { en: 'Carries body weight.' },
  clinicalRelevance: { en: 'Fractures are common.' },
  localizedNames: {
    fr: { name: 'Fémur', commonName: 'Os de la cuisse' },
    ar: { name: 'عظم الفخذ' },
  },
  translationReview: {
    fr: { status: 'DRAFT', method: 'ai-assisted', note: 'Unreviewed', reviewedAt: null },
  },
};

describe('normalizeLanguage', () => {
  it('accepts the six supported languages', () => {
    expect(['en', 'am', 'om', 'ar', 'fr', 'es'].map((code) => normalizeLanguage(code))).toEqual([
      'en',
      'am',
      'om',
      'ar',
      'fr',
      'es',
    ]);
  });

  it('reduces a regional tag to its base language', () => {
    expect(normalizeLanguage('fr-CA')).toBe('fr');
    expect(normalizeLanguage('AR_eg')).toBe('ar');
  });

  it('falls back to English for empty or unsupported input', () => {
    expect(normalizeLanguage(undefined)).toBe('en');
    expect(normalizeLanguage('')).toBe('en');
    expect(normalizeLanguage('zz')).toBe('en');
  });
});

describe('pickLocalizedText', () => {
  it('returns the requested locale when present', () => {
    expect(pickLocalizedText(femur.description, 'fr')).toEqual({
      value: "Le fémur est l'os le plus long du corps.",
      language: 'fr',
    });
  });

  it('reports English as the language when the locale is missing', () => {
    expect(pickLocalizedText(femur.description, 'am')).toEqual({
      value: 'The femur is the longest bone in the body.',
      language: 'en',
    });
  });

  it('handles legacy rows that stored a bare string', () => {
    expect(pickLocalizedText('Plain string', 'es')).toEqual({
      value: 'Plain string',
      language: 'en',
    });
  });

  it('returns null when nothing is stored', () => {
    expect(pickLocalizedText(null, 'fr').value).toBeNull();
    expect(pickLocalizedText({}, 'fr').value).toBeNull();
  });
});

describe('localizeStructure', () => {
  it('serves the canonical English fields for en without reporting fallbacks', () => {
    const result = localizeStructure(femur, 'en');

    expect(result.name).toBe('Femur');
    expect(result.nameEn).toBe('Femur');
    expect(result.commonName).toBe('Thigh bone');
    expect(result.description).toBe('The femur is the longest bone in the body.');
    expect(result.localization).toMatchObject({
      requestedLanguage: 'en',
      contentLanguage: 'en',
      fallbackFields: [],
      translation: null,
    });
  });

  it('returns the localized name while keeping the English name', () => {
    const result = localizeStructure(femur, 'fr');

    expect(result.name).toBe('Fémur');
    expect(result.nameEn).toBe('Femur');
    expect(result.commonName).toBe('Os de la cuisse');
    // Latin names are language-neutral and must survive localization untouched.
    expect(toLocalizedPayload(femur, 'fr').scientificName).toBe('Os femoris');
  });

  it('reports the fields that fell back to English instead of hiding it', () => {
    const result = localizeStructure(femur, 'fr');

    expect(result.description).toContain('os le plus long');
    expect(result.function).toBe('Carries body weight.');
    expect(result.localization.contentLanguage).toBe('en');
    expect(result.localization.fallbackFields).toEqual(['function', 'clinicalRelevance']);
  });

  it('reports name and commonName fallbacks for a locale with only a name', () => {
    const result = localizeStructure(femur, 'ar');

    expect(result.name).toBe('عظم الفخذ');
    expect(result.commonName).toBe('Thigh bone');
    expect(result.localization.fallbackFields).toContain('commonName');
    expect(result.localization.fallbackFields).toContain('description');
  });

  it('reports every field for a locale with no translation at all', () => {
    const result = localizeStructure(femur, 'am');

    expect(result.name).toBe('Femur');
    expect(result.localization.contentLanguage).toBe('en');
    expect(result.localization.fallbackFields).toEqual([
      'name',
      'commonName',
      'description',
      'function',
      'clinicalRelevance',
    ]);
  });

  it('exposes the stored review state so drafts are never shown as verified', () => {
    expect(localizeStructure(femur, 'fr').localization.translation).toEqual({
      status: 'DRAFT',
      method: 'ai-assisted',
      note: 'Unreviewed',
      reviewedAt: null,
    });
    expect(localizeStructure(femur, 'ar').localization.translation).toBeNull();
  });

  it('normalizes an unsupported language request to English', () => {
    const result = localizeStructure(femur, 'zz');
    expect(result.localization.requestedLanguage).toBe('en');
    expect(result.name).toBe('Femur');
  });

  it('keeps nullable fields null rather than inventing content', () => {
    const result = localizeStructure(
      { name: 'Skull', commonName: null, description: { en: 'Bony framework.' }, localizedNames: {} },
      'es'
    );
    expect(result.clinicalRelevance).toBeNull();
    expect(result.commonName).toBeNull();
  });
});

describe('toLocalizedPayload', () => {
  it('drops the internal translation columns and adds localized fields', () => {
    const payload = toLocalizedPayload(femur, 'fr');

    expect(payload).not.toHaveProperty('localizedNames');
    expect(payload).not.toHaveProperty('translationReview');
    expect(payload.name).toBe('Fémur');
    expect(payload.nameEn).toBe('Femur');
    expect(payload.scientificName).toBe('Os femoris');
  });
});
