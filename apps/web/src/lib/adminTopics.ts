import type {
  AdminTopicLocale,
  AdminTranslationState,
  AdminTopicDetail,
  TopicTranslationOverview,
} from '../types';

/**
 * Admin topic editor helpers.
 *
 * The editor works with one flat form state: the canonical English fields plus
 * one entry per translation locale. These pure functions turn that state into
 * the API payload and summarize translation/publish state for the UI, so the
 * rules ("an edited locale is no longer reviewed", "English is never
 * overwritten by a translation") live in one testable place.
 */

export interface AdminLocaleDefinition {
  code: Exclude<AdminTopicLocale, 'en'>;
  englishName: string;
  nativeName: string;
  rtl: boolean;
}

/** Translation locales only: English is edited through the canonical fields. */
export const ADMIN_TRANSLATION_LOCALES: AdminLocaleDefinition[] = [
  { code: 'am', englishName: 'Amharic', nativeName: 'አማርኛ', rtl: false },
  { code: 'om', englishName: 'Afaan Oromo', nativeName: 'Afaan Oromoo', rtl: false },
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'fr', englishName: 'French', nativeName: 'Français', rtl: false },
  { code: 'es', englishName: 'Spanish', nativeName: 'Español', rtl: false },
];

export const localeLabel = (code: string): string => {
  const match = ADMIN_TRANSLATION_LOCALES.find((locale) => locale.code === code);
  return match ? match.englishName : code;
};

export const localeNativeName = (code: string): string => {
  const match = ADMIN_TRANSLATION_LOCALES.find((locale) => locale.code === code);
  return match ? match.nativeName : code;
};

export const translationStateLabel = (state: AdminTranslationState): string => {
  if (state === 'REVIEWED') return 'Reviewed';
  if (state === 'DRAFT') return 'Draft';
  return 'Missing';
};

export const formatAdminDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** `2026-12-08T09:00:00.000Z` → `2026-12-08` for a `<input type="date">`. */
export const toDateInputValue = (value: string | null | undefined): string => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/**
 * A calendar date becomes an ISO instant at noon UTC, so a reviewer's timezone
 * cannot shift the recorded day.
 */
export const fromDateInputValue = (value: string): string | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

export interface LocaleFormState {
  title: string;
  description: string;
  /** Empty means the translation is not marked reviewed. */
  reviewDate: string;
  method: string;
}

export interface TopicEditorState {
  title: string;
  slug: string;
  descriptionEn: string;
  systemId: string;
  difficulty: string;
  sortOrder: number;
  locales: Record<string, LocaleFormState>;
}

export const emptyLocaleForm = (): LocaleFormState => ({
  title: '',
  description: '',
  reviewDate: '',
  method: '',
});

export const emptyTopicEditorState = (): TopicEditorState => ({
  title: '',
  slug: '',
  descriptionEn: '',
  systemId: '',
  difficulty: 'BEGINNER',
  sortOrder: 0,
  locales: Object.fromEntries(ADMIN_TRANSLATION_LOCALES.map((locale) => [locale.code, emptyLocaleForm()])),
});

/** Hydrate the form from an API detail payload. */
export const topicToEditorState = (topic: AdminTopicDetail): TopicEditorState => ({
  title: topic.title,
  slug: topic.slug,
  descriptionEn: topic.description?.en ?? '',
  systemId: topic.systemId,
  difficulty: topic.difficulty,
  sortOrder: topic.sortOrder,
  locales: Object.fromEntries(
    ADMIN_TRANSLATION_LOCALES.map(({ code }) => {
      const status = topic.translations?.locales?.[code];
      return [
        code,
        {
          title: status?.title ?? '',
          description: status?.description ?? '',
          reviewDate: toDateInputValue(status?.reviewedAt),
          method: status?.method ?? '',
        },
      ];
    })
  ),
});

export interface TopicEditorPayload {
  title: string;
  slug?: string;
  description: Record<string, string>;
  localizedTitles: Record<string, string>;
  translationReview: Record<
    string,
    { status: 'DRAFT' | 'REVIEWED'; method: string | null; reviewedAt: string | null }
  >;
  systemId: string;
  difficulty: string;
  sortOrder: number;
}

/**
 * Build the API payload.
 *
 * - English never appears in `localizedTitles`; it stays in `title`.
 * - Every translation locale is sent, including when it was cleared, so the
 *   backend can remove the draft text.
 * - A locale is only submitted as REVIEWED when the reviewer entered a date.
 *   Changing the text clears the date in the form (see `updateLocaleField`), so
 *   an edited translation can never stay "reviewed" by accident.
 */
export const buildTopicPayload = (
  form: TopicEditorState,
  options: { includeSlug: boolean }
): TopicEditorPayload => {
  const description: Record<string, string> = { en: form.descriptionEn.trim() };
  const localizedTitles: Record<string, string> = {};
  const translationReview: TopicEditorPayload['translationReview'] = {};

  for (const { code } of ADMIN_TRANSLATION_LOCALES) {
    const locale = form.locales[code] ?? emptyLocaleForm();
    const title = locale.title.trim();
    const text = locale.description.trim();

    description[code] = text;
    localizedTitles[code] = title;

    const reviewedAt = locale.reviewDate ? fromDateInputValue(locale.reviewDate) : null;
    translationReview[code] =
      reviewedAt && (title || text)
        ? { status: 'REVIEWED', method: locale.method || null, reviewedAt }
        : { status: 'DRAFT', method: locale.method || null, reviewedAt: null };
  }

  return {
    title: form.title.trim(),
    ...(options.includeSlug ? { slug: form.slug.trim() } : {}),
    description,
    localizedTitles,
    translationReview,
    systemId: form.systemId,
    difficulty: form.difficulty,
    sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
  };
};

export interface EditorFieldErrors {
  title?: string;
  slug?: string;
  descriptionEn?: string;
  systemId?: string;
}

/** Client-side pre-checks so the admin gets instant feedback before saving. */
export const validateEditorState = (
  form: TopicEditorState,
  options: { requireSlug: boolean }
): EditorFieldErrors => {
  const errors: EditorFieldErrors = {};
  if (form.title.trim().length < 3) errors.title = 'An English title of at least 3 characters is required';
  if (options.requireSlug) {
    if (!form.slug.trim()) errors.slug = 'A slug is required';
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      errors.slug = 'Use lowercase letters, numbers and hyphens only';
    }
  }
  if (!form.descriptionEn.trim()) errors.descriptionEn = 'An English description is required';
  if (!form.systemId) errors.systemId = 'Select an anatomy system';
  return errors;
};

export const hasErrors = (errors: EditorFieldErrors): boolean => Object.keys(errors).length > 0;

/**
 * Editing a localized field invalidates its review date: the reviewer has to
 * confirm the new text. Returns the next locale state.
 */
export const updateLocaleField = (
  locale: LocaleFormState,
  field: 'title' | 'description',
  value: string
): LocaleFormState => ({
  ...locale,
  [field]: value,
  reviewDate: '',
});

export const translationProgressLabel = (translations: TopicTranslationOverview): string =>
  `${translations.translated}/${translations.total} translated · ${translations.reviewedCount} reviewed`;

export const missingTranslationsLabel = (missing: string[]): string =>
  missing.length === 0 ? 'All languages present' : `Missing: ${missing.map(localeLabel).join(', ')}`;

export const isAdminRole = (role: string | null | undefined): boolean =>
  role === 'ADMIN' || role === 'SUPER_ADMIN';

/** The API's `error` message for a rejected request, with a readable fallback. */
export const apiErrorMessage = (error: unknown, fallback: string): string => {
  const message = (error as { response?: { data?: { error?: string } } })?.response?.data?.error;
  return message && message.trim() ? message : fallback;
};
