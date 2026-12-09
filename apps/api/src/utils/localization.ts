/**
 * Structure content localization.
 *
 * Two different storage strategies are reconciled here:
 *
 *  - Prose (`description`, `function`, `clinicalRelevance`) has always been a
 *    JSON column keyed by locale, e.g. `{ "en": "…", "fr": "…" }`.
 *  - Display names were plain `String` columns (`name`, `commonName`), so they
 *    could never be translated. The additive `localizedNames` column now holds
 *    `{ "fr": { "name": "…", "commonName": "…" } }` while the original English
 *    columns stay untouched.
 *
 * Nothing is invented: when a translation is absent the English value is
 * returned and the field is reported in `localization.fallbackFields`, so the
 * client can say "showing English" instead of implying a translation exists.
 */

export const SUPPORTED_LANGUAGES = ['en', 'am', 'om', 'ar', 'fr', 'es'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

/** Review state of translated content for one locale. */
export type TranslationStatus = 'REVIEWED' | 'DRAFT' | 'NONE';

export interface TranslationReview {
  status: TranslationStatus;
  method: string | null;
  note: string | null;
  reviewedAt: string | null;
}

/** Fields that can be served in another language. */
export type LocalizableField =
  | 'name'
  | 'title'
  | 'commonName'
  | 'description'
  | 'function'
  | 'clinicalRelevance';

export interface LocalizationMeta {
  requestedLanguage: SupportedLanguage;
  /**
   * Language the prose fields are actually in. `en` whenever at least one of
   * `description` / `function` / `clinicalRelevance` fell back to English.
   */
  contentLanguage: SupportedLanguage;
  /** Fields served in English because no translation exists. */
  fallbackFields: LocalizableField[];
  /** Review state recorded for the requested locale, when any exists. */
  translation: TranslationReview | null;
}

type JsonRecord = Record<string, unknown>;

const asRecord = (value: unknown): JsonRecord => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as JsonRecord;
  }
  // Legacy rows may store a bare string; treat it as English.
  if (typeof value === 'string' && value.trim()) return { en: value };
  return {};
};

const nonEmptyString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

/** Base language of an `en-US` style tag; unknown languages resolve to English. */
export const normalizeLanguage = (input?: string | null): SupportedLanguage => {
  const base = String(input ?? '')
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(base)
    ? (base as SupportedLanguage)
    : DEFAULT_LANGUAGE;
};

export interface LocalizedText {
  value: string | null;
  /** Language the returned value is written in. */
  language: SupportedLanguage;
}

/** One localized value out of a `{ locale: text }` JSON column. */
export const pickLocalizedText = (
  content: unknown,
  language: SupportedLanguage
): LocalizedText => {
  const localized = asRecord(content);
  const requested = nonEmptyString(localized[language]);
  if (requested) return { value: requested, language };
  const english = nonEmptyString(localized[DEFAULT_LANGUAGE]);
  if (english) return { value: english, language: DEFAULT_LANGUAGE };
  return { value: null, language: DEFAULT_LANGUAGE };
};

/** Localized display names from the `localizedNames` column. */
export const pickLocalizedNames = (
  content: unknown,
  language: SupportedLanguage
): { name: string | null; commonName: string | null } => {
  const byLanguage = asRecord(asRecord(content)[language]);
  return {
    name: nonEmptyString(byLanguage.name),
    commonName: nonEmptyString(byLanguage.commonName),
  };
};

/** Stored review state for one locale, normalised for the API contract. */
export const pickTranslationReview = (
  content: unknown,
  language: SupportedLanguage
): TranslationReview | null => {
  if (language === DEFAULT_LANGUAGE) return null;
  const entry = asRecord(asRecord(content)[language]);
  if (Object.keys(entry).length === 0) return null;
  const status = String(entry.status ?? 'DRAFT').toUpperCase();
  return {
    status: (['REVIEWED', 'DRAFT', 'NONE'] as const).includes(status as TranslationStatus)
      ? (status as TranslationStatus)
      : 'DRAFT',
    method: nonEmptyString(entry.method),
    note: nonEmptyString(entry.note),
    reviewedAt: nonEmptyString(entry.reviewedAt),
  };
};

/** The columns `localizeStructure` needs; every other column is passed through. */
export interface LocalizableStructureRow {
  name: string;
  commonName?: string | null;
  description?: unknown;
  function?: unknown;
  clinicalRelevance?: unknown;
  localizedNames?: unknown;
  translationReview?: unknown;
}

export interface LocalizedStructure {
  name: string;
  /** Canonical English name, always present. */
  nameEn: string;
  commonName: string | null;
  description: string | null;
  function: string | null;
  clinicalRelevance: string | null;
  localization: LocalizationMeta;
}

/**
 * Localize one structure row. English (`en`) short-circuits: the canonical
 * columns are returned as-is, with no fallback reported.
 */
export const localizeStructure = (
  row: LocalizableStructureRow,
  language: string | null | undefined
): LocalizedStructure => {
  const requestedLanguage = normalizeLanguage(language);
  const review = pickTranslationReview(row.translationReview, requestedLanguage);
  const fallbackFields: LocalizableField[] = [];

  if (requestedLanguage === DEFAULT_LANGUAGE) {
    return {
      name: row.name,
      nameEn: row.name,
      commonName: nonEmptyString(row.commonName),
      description: pickLocalizedText(row.description, DEFAULT_LANGUAGE).value,
      function: pickLocalizedText(row.function, DEFAULT_LANGUAGE).value,
      clinicalRelevance: pickLocalizedText(row.clinicalRelevance, DEFAULT_LANGUAGE).value,
      localization: {
        requestedLanguage,
        contentLanguage: DEFAULT_LANGUAGE,
        fallbackFields,
        translation: review,
      },
    };
  }

  const names = pickLocalizedNames(row.localizedNames, requestedLanguage);
  const name = names.name ?? row.name;
  const commonName = names.commonName ?? nonEmptyString(row.commonName);

  if (!names.name) fallbackFields.push('name');
  if (row.commonName && !names.commonName) fallbackFields.push('commonName');

  const prose: Record<'description' | 'function' | 'clinicalRelevance', LocalizedText> = {
    description: pickLocalizedText(row.description, requestedLanguage),
    function: pickLocalizedText(row.function, requestedLanguage),
    clinicalRelevance: pickLocalizedText(row.clinicalRelevance, requestedLanguage),
  };

  (Object.keys(prose) as (keyof typeof prose)[]).forEach((field) => {
    const english = pickLocalizedText(row[field], DEFAULT_LANGUAGE).value;
    if (english && prose[field].language === DEFAULT_LANGUAGE) {
      fallbackFields.push(field);
    }
  });

  const proseFellBack = (['description', 'function', 'clinicalRelevance'] as const).some(
    (field) => fallbackFields.includes(field)
  );

  return {
    name,
    nameEn: row.name,
    commonName,
    description: prose.description.value,
    function: prose.function.value,
    clinicalRelevance: prose.clinicalRelevance.value,
    localization: {
      requestedLanguage,
      contentLanguage: proseFellBack ? DEFAULT_LANGUAGE : requestedLanguage,
      fallbackFields,
      translation: review,
    },
  };
};

/**
 * AnatomySystem localization.
 *
 * `AnatomySystem.name` / `description` are plain columns, so they can never be
 * translated in place. The additive `localizedNames` / `localizedDescriptions`
 * JSON columns hold `{ "fr": "…" }` drafts; the English columns stay canonical.
 */
export interface LocalizableSystemRow {
  name: string;
  description?: string | null;
  localizedNames?: unknown;
  localizedDescriptions?: unknown;
  translationReview?: unknown;
}

export interface LocalizedSystem {
  name: string;
  /** Canonical English name, always present. */
  nameEn: string;
  description: string | null;
  localization: LocalizationMeta;
}

export const localizeSystem = (
  row: LocalizableSystemRow,
  language: string | null | undefined
): LocalizedSystem => {
  const requestedLanguage = normalizeLanguage(language);
  const englishDescription = nonEmptyString(row.description);

  if (requestedLanguage === DEFAULT_LANGUAGE) {
    return {
      name: row.name,
      nameEn: row.name,
      description: englishDescription,
      localization: {
        requestedLanguage,
        contentLanguage: DEFAULT_LANGUAGE,
        fallbackFields: [],
        translation: null,
      },
    };
  }

  const fallbackFields: LocalizableField[] = [];
  const localizedName = pickLocalizedText(row.localizedNames, requestedLanguage);
  const localizedDescription = pickLocalizedText(row.localizedDescriptions, requestedLanguage);

  if (!localizedName.value) fallbackFields.push('name');
  if (englishDescription && localizedDescription.language === DEFAULT_LANGUAGE) {
    fallbackFields.push('description');
  }

  const proseFellBack = fallbackFields.includes('description');

  return {
    name: localizedName.value ?? row.name,
    nameEn: row.name,
    description: localizedDescription.value ?? englishDescription,
    localization: {
      requestedLanguage,
      contentLanguage: proseFellBack ? DEFAULT_LANGUAGE : requestedLanguage,
      fallbackFields,
      translation: pickTranslationReview(row.translationReview, requestedLanguage),
    },
  };
};

/** Shape a localized system row for the API, hiding the source columns. */
export const toLocalizedSystem = <T extends LocalizableSystemRow>(
  row: T,
  language: string | null | undefined
) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { localizedNames, localizedDescriptions, translationReview, ...rest } = row as T & {
    localizedNames?: unknown;
    localizedDescriptions?: unknown;
    translationReview?: unknown;
  };
  return {
    ...(rest as Omit<T, 'localizedNames' | 'localizedDescriptions' | 'translationReview'>),
    ...localizeSystem(row, language),
  };
};

/**
 * AnatomyTopic localization.
 *
 * `title` is a plain column, so drafts live in `localizedTitles`; `description`
 * was already a locale map and simply gains draft keys. English stays canonical
 * and the publication fields are never touched by translation.
 */
export interface LocalizableTopicRow {
  title: string;
  description?: unknown;
  localizedTitles?: unknown;
  translationReview?: unknown;
}

export interface LocalizedTopic {
  title: string;
  /** Canonical English title, always present. */
  titleEn: string;
  description: string | null;
  localization: LocalizationMeta;
}

export const localizeTopic = (
  row: LocalizableTopicRow,
  language: string | null | undefined
): LocalizedTopic => {
  const requestedLanguage = normalizeLanguage(language);
  const englishDescription = pickLocalizedText(row.description, DEFAULT_LANGUAGE).value;

  if (requestedLanguage === DEFAULT_LANGUAGE) {
    return {
      title: row.title,
      titleEn: row.title,
      description: englishDescription,
      localization: {
        requestedLanguage,
        contentLanguage: DEFAULT_LANGUAGE,
        fallbackFields: [],
        translation: null,
      },
    };
  }

  const fallbackFields: LocalizableField[] = [];
  const localizedTitle = pickLocalizedText(row.localizedTitles, requestedLanguage);
  const localizedDescription = pickLocalizedText(row.description, requestedLanguage);

  if (!localizedTitle.value) fallbackFields.push('title');
  if (englishDescription && localizedDescription.language === DEFAULT_LANGUAGE) {
    fallbackFields.push('description');
  }

  const proseFellBack = fallbackFields.includes('description');

  return {
    title: localizedTitle.value ?? row.title,
    titleEn: row.title,
    description: localizedDescription.value ?? englishDescription,
    localization: {
      requestedLanguage,
      contentLanguage: proseFellBack ? DEFAULT_LANGUAGE : requestedLanguage,
      fallbackFields,
      translation: pickTranslationReview(row.translationReview, requestedLanguage),
    },
  };
};

/** Shape a localized row for the API: the localized fields win, and the internal
 * translation columns are not exposed.
 */
export const toLocalizedPayload = <T extends LocalizableStructureRow>(
  row: T,
  language: string | null | undefined
): Omit<T, 'localizedNames' | 'translationReview'> &
  Omit<LocalizedStructure, 'name' | 'commonName' | 'description' | 'function' | 'clinicalRelevance'> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { localizedNames, translationReview, ...rest } = row as T & {
    localizedNames?: unknown;
    translationReview?: unknown;
  };
  return {
    ...(rest as Omit<T, 'localizedNames' | 'translationReview'>),
    ...localizeStructure(row, language),
  };
};
