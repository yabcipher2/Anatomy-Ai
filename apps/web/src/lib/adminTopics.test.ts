import { describe, expect, it } from 'vitest';
import {
  ADMIN_TRANSLATION_LOCALES,
  buildTopicPayload,
  emptyLocaleForm,
  emptyTopicEditorState,
  fromDateInputValue,
  hasErrors,
  isAdminRole,
  localeLabel,
  missingTranslationsLabel,
  toDateInputValue,
  topicToEditorState,
  translationProgressLabel,
  updateLocaleField,
  validateEditorState,
  type TopicEditorState,
} from './adminTopics';
import type { AdminTopicDetail } from '../types';

const detail = (overrides: Partial<AdminTopicDetail> = {}): AdminTopicDetail => ({
  id: 'topic-1',
  slug: 'axial-skeleton',
  title: 'Axial Skeleton',
  descriptionEn: 'Study of the skull.',
  systemId: 'system-1',
  system: { id: 'system-1', name: 'Skeletal System', slug: 'skeletal-system' },
  contentStatus: 'DRAFT',
  difficulty: 'BEGINNER',
  isActive: true,
  sortOrder: 0,
  publishedAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  translations: {
    locales: {
      am: {
        title: 'የአክሲያል አጥንት',
        description: 'የራስ ቅል ጥናት።',
        state: 'REVIEWED',
        reviewStatus: 'REVIEWED',
        reviewedAt: '2026-12-05T09:00:00.000Z',
        method: 'human',
        note: null,
      },
      om: { title: null, description: null, state: 'MISSING', reviewStatus: null, reviewedAt: null, method: null, note: null },
      ar: { title: null, description: null, state: 'MISSING', reviewStatus: null, reviewedAt: null, method: null, note: null },
      fr: { title: 'Squelette axial', description: null, state: 'DRAFT', reviewStatus: 'DRAFT', reviewedAt: null, method: 'ai-assisted', note: null },
      es: { title: null, description: null, state: 'MISSING', reviewStatus: null, reviewedAt: null, method: null, note: null },
    },
    missing: ['om', 'ar', 'es'],
    draft: ['fr'],
    reviewed: ['am'],
    translated: 2,
    reviewedCount: 1,
    total: 5,
  },
  translatedLocales: 2,
  totalLocales: 5,
  reviewedTranslations: 1,
  lessonContent: {},
  lessonSummary: {
    hasEnglishLesson: false,
    blockCount: 0,
    quizBlockCount: 0,
    localesWithLesson: [],
    missingLessonLocales: ['am', 'om', 'ar', 'fr', 'es'],
  },
  missingTranslations: ['om', 'ar', 'es'],
  description: { en: 'Study of the skull.', am: 'የራስ ቅል ጥናት።' },
  localizedTitles: { am: 'የአክሲያል አጥንት', fr: 'Squelette axial' },
  translationReview: {
    am: { status: 'REVIEWED', method: 'human', note: null, reviewedAt: '2026-12-05T09:00:00.000Z' },
    fr: { status: 'DRAFT', method: 'ai-assisted', note: null, reviewedAt: null },
  },
  content: null,
  imageUrl: null,
  videoUrl: null,
  has3DContent: false,
  hasAnimation: false,
  structureId: null,
  structure: null,
  reviewedBy: null,
  reviewedAt: null,
  ...overrides,
});

describe('admin locale definitions', () => {
  it('covers the five translation locales and marks Arabic RTL', () => {
    expect(ADMIN_TRANSLATION_LOCALES.map((locale) => locale.code)).toEqual([
      'am',
      'om',
      'ar',
      'fr',
      'es',
    ]);
    expect(ADMIN_TRANSLATION_LOCALES.filter((locale) => locale.rtl).map((l) => l.code)).toEqual([
      'ar',
    ]);
  });

  it('labels locales and missing translations', () => {
    expect(localeLabel('om')).toBe('Afaan Oromo');
    expect(missingTranslationsLabel(['am', 'ar'])).toBe('Missing: Amharic, Arabic');
    expect(missingTranslationsLabel([])).toBe('All languages present');
  });
});

describe('editor state', () => {
  it('hydrates every locale from the API detail', () => {
    const state = topicToEditorState(detail());

    expect(state.title).toBe('Axial Skeleton');
    expect(state.slug).toBe('axial-skeleton');
    expect(state.descriptionEn).toBe('Study of the skull.');
    expect(state.locales.am.title).toBe('የአክሲያል አጥንት');
    expect(state.locales.am.reviewDate).toBe('2026-12-05');
    expect(state.locales.om).toEqual(emptyLocaleForm());
    expect(state.locales.fr.method).toBe('ai-assisted');
  });

  it('keeps English out of the localized titles and sends every locale', () => {
    const form = emptyTopicEditorState();
    form.title = '  Axial Skeleton  ';
    form.descriptionEn = '  English description  ';
    form.systemId = 'system-1';
    form.slug = 'axial-skeleton';
    form.locales.fr.title = ' Squelette axial ';
    form.locales.ar.description = 'دراسة الجمجمة';

    const payload = buildTopicPayload(form, { includeSlug: true });

    expect(payload.title).toBe('Axial Skeleton');
    expect(payload.slug).toBe('axial-skeleton');
    expect(payload.description.en).toBe('English description');
    expect(payload.description.ar).toBe('دراسة الجمجمة');
    expect(payload.description.om).toBe('');
    expect(payload.localizedTitles).not.toHaveProperty('en');
    expect(payload.localizedTitles.fr).toBe('Squelette axial');
    expect(Object.keys(payload.localizedTitles).sort()).toEqual(['am', 'ar', 'es', 'fr', 'om']);
  });

  it('omits the slug when editing an existing topic', () => {
    const payload = buildTopicPayload(emptyTopicEditorState(), { includeSlug: false });
    expect(payload).not.toHaveProperty('slug');
  });

  it('only marks a translation reviewed when a review date is set', () => {
    const form = emptyTopicEditorState();
    form.locales.am.title = 'የአክሲያል አጥንት';
    form.locales.am.description = 'የራስ ቅል ጥናት።';

    const unreviewed = buildTopicPayload(form, { includeSlug: false });
    expect(unreviewed.translationReview.am).toEqual({
      status: 'DRAFT',
      method: null,
      reviewedAt: null,
    });

    form.locales.am.reviewDate = '2026-12-05';
    const reviewed = buildTopicPayload(form, { includeSlug: false });
    expect(reviewed.translationReview.am.status).toBe('REVIEWED');
    expect(reviewed.translationReview.am.reviewedAt).toBe('2026-12-05T12:00:00.000Z');
  });

  it('clears a review when the localized text changes', () => {
    const current = { title: 'Ancien titre', description: '', reviewDate: '2026-12-05', method: '' };
    const next = updateLocaleField(current, 'title', 'Nouveau titre');
    expect(next.reviewDate).toBe('');
    expect(next.title).toBe('Nouveau titre');
  });

  it('converts review dates both ways without timezone drift', () => {
    expect(toDateInputValue('2026-12-05T09:00:00.000Z')).toBe('2026-12-05');
    expect(toDateInputValue(null)).toBe('');
    expect(fromDateInputValue('2026-12-05')).toBe('2026-12-05T12:00:00.000Z');
    expect(fromDateInputValue('')).toBeNull();
    expect(fromDateInputValue('not-a-date')).toBeNull();
  });
});

describe('editor validation', () => {
  const valid = (): TopicEditorState => {
    const form = emptyTopicEditorState();
    form.title = 'Axial Skeleton';
    form.slug = 'axial-skeleton';
    form.descriptionEn = 'Study of the skull.';
    form.systemId = 'system-1';
    return form;
  };

  it('accepts a complete form', () => {
    expect(hasErrors(validateEditorState(valid(), { requireSlug: true }))).toBe(false);
  });

  it('requires title, description, system and a valid slug', () => {
    const form = emptyTopicEditorState();
    const errors = validateEditorState(form, { requireSlug: true });
    expect(errors.title).toBeDefined();
    expect(errors.descriptionEn).toBeDefined();
    expect(errors.systemId).toBeDefined();
    expect(errors.slug).toBeDefined();

    form.slug = 'Bad Slug';
    expect(validateEditorState(form, { requireSlug: true }).slug).toBeDefined();
    // Existing topics keep their slug, so it is not re-validated there.
    expect(validateEditorState(form, { requireSlug: false }).slug).toBeUndefined();
  });
});

describe('summaries and roles', () => {
  it('summarizes translation progress', () => {
    expect(translationProgressLabel(detail().translations)).toBe('2/5 translated · 1 reviewed');
  });

  it('recognizes the admin roles', () => {
    expect(isAdminRole('ADMIN')).toBe(true);
    expect(isAdminRole('SUPER_ADMIN')).toBe(true);
    expect(isAdminRole('STUDENT')).toBe(false);
    expect(isAdminRole(null)).toBe(false);
  });
});
