import { Prisma } from '@prisma/client';
import prisma from '../config/database.js';
import {
  collectLessonReferences,
  hasLessonBlocks,
  lessonContentKey,
  parseLessonDocument,
  validateLessonLocale,
  type LessonDocument,
} from './lessonContent.service.js';

/**
 * Administrator topic management.
 *
 * Students only ever see PUBLISHED topics through the public routes. This
 * service backs the `/topics/admin/*` routes: it reads drafts, edits the
 * canonical English record and its per-locale drafts, and performs the two
 * explicit publication transitions. Editing never changes publication state,
 * and publishing is the only path that can set `contentStatus`/`publishedAt`.
 *
 * Translation review follows the same contract as AnatomySystem and
 * AnatomicalStructure: `translationReview[locale] = { status, method, note,
 * reviewedAt }`. A locale is only reported REVIEWED when the stored entry says
 * so *and* carries a review date, i.e. a human actually reviewed both the title
 * and the description. Nothing here ever marks a translation reviewed on its
 * own — editing a locale resets it to DRAFT when no review is supplied.
 */

export const TOPIC_TRANSLATION_LOCALES = ['am', 'om', 'ar', 'fr', 'es'] as const;
export type TopicTranslationLocale = (typeof TOPIC_TRANSLATION_LOCALES)[number];

export const TOPIC_LOCALES = ['en', ...TOPIC_TRANSLATION_LOCALES] as const;
export type TopicLocale = (typeof TOPIC_LOCALES)[number];

export const TOPIC_CONTENT_STATUSES = [
  'DRAFT',
  'REVIEW',
  'APPROVED',
  'PUBLISHED',
  'ARCHIVED',
] as const;

export type TopicTranslationState = 'MISSING' | 'DRAFT' | 'REVIEWED';

export interface TopicTranslationStatus {
  title: string | null;
  description: string | null;
  state: TopicTranslationState;
  /** Status stored on the review entry, `null` when the locale has no entry. */
  reviewStatus: 'DRAFT' | 'REVIEWED' | 'NONE' | null;
  reviewedAt: string | null;
  method: string | null;
  note: string | null;
}

export interface TopicTranslationOverview {
  locales: Record<TopicTranslationLocale, TopicTranslationStatus>;
  missing: TopicTranslationLocale[];
  draft: TopicTranslationLocale[];
  reviewed: TopicTranslationLocale[];
  translated: number;
  reviewedCount: number;
  total: number;
}

export interface TopicPublishIssue {
  field: string;
  message: string;
}

export class TopicNotFoundError extends Error {
  constructor() {
    super('Topic not found');
    this.name = 'TopicNotFoundError';
  }
}

export class TopicConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TopicConflictError';
  }
}

export class TopicValidationError extends Error {
  issues: TopicPublishIssue[];

  constructor(issues: TopicPublishIssue[], message = 'Validation failed') {
    super(message);
    this.name = 'TopicValidationError';
    this.issues = issues;
  }
}

const topicInclude = {
  system: { select: { id: true, name: true, slug: true, isActive: true } },
  structure: {
    select: { id: true, name: true, slug: true, isActive: true, deletedAt: true },
  },
} satisfies Prisma.AnatomyTopicInclude;

type TopicRow = Prisma.AnatomyTopicGetPayload<{ include: typeof topicInclude }>;

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const nonEmpty = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

export const isTranslationLocale = (value: string): value is TopicTranslationLocale =>
  (TOPIC_TRANSLATION_LOCALES as readonly string[]).includes(value);

export const isTopicLocale = (value: string): value is TopicLocale =>
  (TOPIC_LOCALES as readonly string[]).includes(value);

/** Per-locale title/description plus the stored review state. */
export const buildTranslationOverview = (row: {
  description: unknown;
  localizedTitles: unknown;
  translationReview: unknown;
}): TopicTranslationOverview => {
  const descriptions = asRecord(row.description);
  const titles = asRecord(row.localizedTitles);
  const reviews = asRecord(row.translationReview);

  const locales = {} as Record<TopicTranslationLocale, TopicTranslationStatus>;
  const missing: TopicTranslationLocale[] = [];
  const draft: TopicTranslationLocale[] = [];
  const reviewed: TopicTranslationLocale[] = [];

  for (const locale of TOPIC_TRANSLATION_LOCALES) {
    const title = nonEmpty(titles[locale]);
    const description = nonEmpty(descriptions[locale]);
    const rawReview = asRecord(reviews[locale]);
    const storedStatus = String(rawReview.status ?? '').toUpperCase();
    const reviewStatus = (['DRAFT', 'REVIEWED', 'NONE'] as const).includes(
      storedStatus as 'DRAFT' | 'REVIEWED' | 'NONE'
    )
      ? (storedStatus as 'DRAFT' | 'REVIEWED' | 'NONE')
      : null;
    const reviewedAt = nonEmpty(rawReview.reviewedAt);

    let state: TopicTranslationState = 'MISSING';
    if (title || description) {
      // Both fields must exist and be human-reviewed for the locale to count as
      // reviewed; a review flag without a date is treated as an unreviewed draft.
      state =
        reviewStatus === 'REVIEWED' && reviewedAt && title && description ? 'REVIEWED' : 'DRAFT';
    }

    locales[locale] = {
      title,
      description,
      state,
      reviewStatus,
      reviewedAt,
      method: nonEmpty(rawReview.method),
      note: nonEmpty(rawReview.note),
    };

    if (state === 'MISSING') missing.push(locale);
    else if (state === 'REVIEWED') reviewed.push(locale);
    else draft.push(locale);
  }

  return {
    locales,
    missing,
    draft,
    reviewed,
    translated: TOPIC_TRANSLATION_LOCALES.length - missing.length,
    reviewedCount: reviewed.length,
    total: TOPIC_TRANSLATION_LOCALES.length,
  };
};

const toSummary = (row: TopicRow) => {
  const translations = buildTranslationOverview(row);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    descriptionEn: nonEmpty(asRecord(row.description).en),
    systemId: row.systemId,
    system: row.system ? { id: row.system.id, name: row.system.name, slug: row.system.slug } : null,
    contentStatus: row.contentStatus,
    difficulty: row.difficulty,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    translations,
    translatedLocales: translations.translated,
    totalLocales: translations.total,
    reviewedTranslations: translations.reviewedCount,
    missingTranslations: translations.missing,
  };
};

/** Parsed lesson documents for every supported locale. */
export const lessonMapFromContent = (content: unknown): Record<string, LessonDocument> => {
  const raw = asRecord(content);
  const output: Record<string, LessonDocument> = {};
  for (const locale of TOPIC_LOCALES) {
    const doc = parseLessonDocument(raw[locale]);
    if (doc) output[locale] = doc;
  }
  return output;
};

const toDetail = (row: TopicRow) => ({
  ...toSummary(row),
  description: asRecord(row.description) as Record<string, string>,
  localizedTitles: asRecord(row.localizedTitles) as Record<string, string>,
  translationReview: asRecord(row.translationReview) as Record<string, unknown>,
  content: row.content ?? null,
  /** Structured lesson per locale; `null`/absent when none is authored yet. */
  lessonContent: lessonMapFromContent(row.content),
  lessonSummary: summarizeLesson(row.content),
  imageUrl: row.imageUrl,
  videoUrl: row.videoUrl,
  has3DContent: row.has3DContent,
  hasAnimation: row.hasAnimation,
  structureId: row.structureId,
  structure: row.structure
    ? {
        id: row.structure.id,
        name: row.structure.name,
        slug: row.structure.slug,
        isActive: row.structure.isActive,
        deletedAt: row.structure.deletedAt,
      }
    : null,
  reviewedBy: row.reviewedBy,
  reviewedAt: row.reviewedAt,
});

export interface AdminTopicListParams {
  status?: string;
  systemId?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface TopicTextPayload {
  title?: string;
  description?: Record<string, string>;
  /** Structured lesson documents keyed by locale. */
  content?: Record<string, LessonDocument>;
  localizedTitles?: Record<string, string>;
  translationReview?: Record<
    string,
    {
      status: 'DRAFT' | 'REVIEWED' | 'NONE';
      method?: string | null;
      note?: string | null;
      reviewedAt?: string | null;
    }
  >;
  systemId?: string;
  difficulty?: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  sortOrder?: number;
  has3DContent?: boolean;
  hasAnimation?: boolean;
  structureId?: string | null;
}

const topicSearchWhere = (query: string): Prisma.AnatomyTopicWhereInput[] => [
  { title: { contains: query, mode: 'insensitive' } },
  { slug: { contains: query, mode: 'insensitive' } },
  ...TOPIC_TRANSLATION_LOCALES.map(
    (locale) =>
      ({
        localizedTitles: { path: [locale], string_contains: query, mode: 'insensitive' },
      }) as Prisma.AnatomyTopicWhereInput
  ),
];

/** Keep only supported locales with non-empty text. */
const normalizeTextMap = (
  input: Record<string, string> | undefined,
  allowed: readonly string[]
): Record<string, string> => {
  const output: Record<string, string> = {};
  for (const [locale, value] of Object.entries(input ?? {})) {
    if (!allowed.includes(locale)) continue;
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed) output[locale] = trimmed;
  }
  return output;
};

const hasContent = (
  locale: string,
  titles: Record<string, string>,
  descriptions: Record<string, string>
) => Boolean(titles[locale] || descriptions[locale]);

/**
 * A review entry is accepted only in a form a human could have produced:
 * REVIEWED requires a review date. Entries for locales without content, or
 * explicitly marked NONE, are dropped.
 */
const sanitizeReviewMap = (
  input: TopicTextPayload['translationReview'],
  titles: Record<string, string>,
  descriptions: Record<string, string>
) => {
  const output: Record<string, Record<string, unknown>> = {};
  for (const [locale, entry] of Object.entries(input ?? {})) {
    if (!isTranslationLocale(locale)) continue;
    if (!hasContent(locale, titles, descriptions)) continue;
    if (entry.status === 'NONE') continue;

    if (entry.status === 'REVIEWED' && !entry.reviewedAt) {
      throw new TopicValidationError([
        {
          field: `translationReview.${locale}.reviewedAt`,
          message: 'Marking a translation reviewed requires the review date',
        },
      ]);
    }

    output[locale] = {
      status: entry.status,
      method: entry.method ?? null,
      note: entry.note ?? null,
      reviewedAt: entry.status === 'REVIEWED' ? (entry.reviewedAt ?? null) : null,
    };
  }
  return output;
};

/** Compact lesson overview for list/detail views and the editor header. */
export const summarizeLesson = (content: unknown) => {
  const docs = lessonMapFromContent(content);
  const english = docs.en ?? null;
  return {
    hasEnglishLesson: hasLessonBlocks(english),
    blockCount: english?.blocks.length ?? 0,
    quizBlockCount: english?.blocks.filter((block) => block.type === 'quiz').length ?? 0,
    localesWithLesson: Object.keys(docs),
    missingLessonLocales: TOPIC_TRANSLATION_LOCALES.filter((locale) => !docs[locale]),
  };
};

/** Validate a topic against the publication requirements. */
export const validateTopicForPublish = (row: TopicRow) => {
  const issues: TopicPublishIssue[] = [];
  const warnings: string[] = [];
  const descriptions = asRecord(row.description);
  const englishDescription = nonEmpty(descriptions.en);

  if (!row.title?.trim()) {
    issues.push({ field: 'title', message: 'An English title is required' });
  }
  if (!englishDescription) {
    issues.push({ field: 'description.en', message: 'An English description is required' });
  }
  if (!row.slug?.trim()) {
    issues.push({ field: 'slug', message: 'A slug is required' });
  }
  if (!row.systemId || !row.system) {
    issues.push({ field: 'systemId', message: 'An anatomy system is required' });
  } else if (!row.system.isActive) {
    issues.push({ field: 'systemId', message: 'The selected anatomy system is inactive' });
  }
  if (!row.isActive) {
    issues.push({ field: 'isActive', message: 'The topic is inactive' });
  }
  if (row.structureId && !row.structure) {
    issues.push({ field: 'structureId', message: 'The linked structure no longer exists' });
  } else if (row.structure && (row.structure.deletedAt || !row.structure.isActive)) {
    issues.push({ field: 'structureId', message: 'The linked structure is inactive or deleted' });
  }

  const lessons = lessonMapFromContent(row.content);
  if (!hasLessonBlocks(lessons.en ?? null)) {
    warnings.push(
      'No structured lesson content is authored yet; the topic will publish with its overview only.'
    );
  }

  const translations = buildTranslationOverview(row);
  if (translations.missing.length > 0) {
    warnings.push(
      `Missing translations: ${translations.missing.join(', ')}. Publishing does not require every language.`
    );
  }

  return { issues, warnings, translations };
};

class TopicAdminService {
  async list(params: AdminTopicListParams = {}) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));

    const where: Prisma.AnatomyTopicWhereInput = {};
    if (params.status) where.contentStatus = params.status as Prisma.EnumContentStatusFilter['equals'];
    if (params.systemId) where.systemId = params.systemId;

    const query = params.q?.trim();
    if (query && query.length >= 2) {
      where.OR = topicSearchWhere(query);
    }

    const [rows, total] = await Promise.all([
      prisma.anatomyTopic.findMany({
        where,
        include: topicInclude,
        orderBy: [{ updatedAt: 'desc' }, { sortOrder: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.anatomyTopic.count({ where }),
    ]);

    return {
      topics: rows.map(toSummary),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  }

  async get(id: string) {
    const row = await prisma.anatomyTopic.findUnique({ where: { id }, include: topicInclude });
    if (!row) throw new TopicNotFoundError();
    return toDetail(row);
  }

  /** The row shape publish/validation need; shared so both stay in sync. */
  private async requireRow(id: string) {
    const row = await prisma.anatomyTopic.findUnique({ where: { id }, include: topicInclude });
    if (!row) throw new TopicNotFoundError();
    return row;
  }

  private async assertSystem(systemId: string) {
    const system = await prisma.anatomySystem.findUnique({
      where: { id: systemId },
      select: { id: true, isActive: true },
    });
    if (!system) {
      throw new TopicValidationError([
        { field: 'systemId', message: 'Unknown anatomy system' },
      ]);
    }
    if (!system.isActive) {
      throw new TopicValidationError([
        { field: 'systemId', message: 'The selected anatomy system is inactive' },
      ]);
    }
  }

  /**
   * Reference checks for lesson blocks. Media is referenced, never copied: a
   * structure must still exist and be servable, and a video lesson must be a
   * published record, otherwise the lesson would promise content students
   * cannot open.
   */
  private async validateLessonReferences(
    locales: Record<string, LessonDocument>
  ): Promise<TopicPublishIssue[]> {
    const structureIds = new Set<string>();
    const videoLessonIds = new Set<string>();
    for (const doc of Object.values(locales)) {
      const refs = collectLessonReferences(doc);
      refs.structureIds.forEach((id) => structureIds.add(id));
      refs.videoLessonIds.forEach((id) => videoLessonIds.add(id));
    }

    const structures = structureIds.size
      ? await prisma.anatomicalStructure.findMany({
          where: { id: { in: [...structureIds] } },
          select: { id: true, isActive: true, deletedAt: true },
        })
      : [];
    const videos = videoLessonIds.size
      ? await prisma.videoLesson.findMany({
          where: { id: { in: [...videoLessonIds] } },
          select: { id: true, contentStatus: true, archivedAt: true },
        })
      : [];

    const structureMap = new Map(structures.map((row) => [row.id, row]));
    const videoMap = new Map(videos.map((row) => [row.id, row]));
    const issues: TopicPublishIssue[] = [];

    for (const [locale, doc] of Object.entries(locales)) {
      doc.blocks.forEach((block, index) => {
        const field = `content.${locale}.blocks.${index}`;
        if (block.type === 'structure3d') {
          const row = structureMap.get(block.structureId);
          if (!row) {
            issues.push({ field: `${field}.structureId`, message: 'Unknown anatomical structure' });
          } else if (row.deletedAt) {
            issues.push({
              field: `${field}.structureId`,
              message: 'The referenced anatomical structure is deleted',
            });
          } else if (!row.isActive) {
            issues.push({
              field: `${field}.structureId`,
              message: 'The referenced anatomical structure is inactive',
            });
          }
        }
        if (block.type === 'video') {
          const row = videoMap.get(block.videoLessonId);
          if (!row) {
            issues.push({ field: `${field}.videoLessonId`, message: 'Unknown video lesson' });
          } else if (row.archivedAt || row.contentStatus !== 'PUBLISHED') {
            issues.push({
              field: `${field}.videoLessonId`,
              message: 'The referenced video lesson is not published',
            });
          }
        }
      });
    }

    return issues;
  }

  /** Structural + reference validation for submitted lesson documents. */
  private async assertLessons(locales: Record<string, LessonDocument>) {
    const issues = Object.entries(locales).flatMap(([locale, doc]) =>
      validateLessonLocale(locale, doc)
    );
    issues.push(...(await this.validateLessonReferences(locales)));
    if (issues.length > 0) {
      throw new TopicValidationError(issues, 'Lesson content is invalid');
    }
  }

  private async assertStructure(structureId: string | null | undefined) {
    if (!structureId) return;
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { id: structureId },
      select: { id: true, deletedAt: true },
    });
    if (!structure) {
      throw new TopicValidationError([
        { field: 'structureId', message: 'Unknown anatomical structure' },
      ]);
    }
    if (structure.deletedAt) {
      throw new TopicValidationError([
        { field: 'structureId', message: 'The linked structure is deleted' },
      ]);
    }
  }

  async create(input: TopicTextPayload & { systemId: string; title: string; slug: string }) {
    await this.assertSystem(input.systemId);

    const slug = input.slug.trim();
    const existing = await prisma.anatomyTopic.findUnique({ where: { slug }, select: { id: true } });
    if (existing) {
      throw new TopicConflictError('A topic with this slug already exists');
    }

    // English is canonical: `description.en` is required and `localizedTitles`
    // never carries an English entry (the `title` column is the source).
    const description = normalizeTextMap(input.description, TOPIC_LOCALES);
    if (!description.en) {
      throw new TopicValidationError([
        { field: 'description.en', message: 'An English description is required' },
      ]);
    }
    const localizedTitles = normalizeTextMap(input.localizedTitles, TOPIC_TRANSLATION_LOCALES);

    const reviewInput =
      input.translationReview ??
      Object.fromEntries(
        Object.keys({ ...localizedTitles, ...description })
          .filter((locale) => locale !== 'en' && isTranslationLocale(locale))
          .filter((locale) => hasContent(locale, localizedTitles, description))
          .map((locale) => [locale, { status: 'DRAFT' as const }])
      );
    const translationReview = sanitizeReviewMap(reviewInput, localizedTitles, description);

    // Only locales that actually carry blocks are stored, so an empty document
    // never looks like an authored (locale-less) lesson.
    const lessons: Record<string, LessonDocument> = {};
    for (const [locale, doc] of Object.entries(input.content ?? {})) {
      if (isTopicLocale(locale) && doc.blocks.length > 0) lessons[locale] = doc;
    }
    if (Object.keys(lessons).length > 0) await this.assertLessons(lessons);

    const row = await prisma.anatomyTopic.create({
      data: {
        systemId: input.systemId,
        title: input.title.trim(),
        slug,
        description,
        content:
          Object.keys(lessons).length > 0
            ? (lessons as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        localizedTitles:
          Object.keys(localizedTitles).length > 0 ? localizedTitles : Prisma.JsonNull,
        translationReview:
          Object.keys(translationReview).length > 0
            ? (translationReview as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        difficulty: (input.difficulty ?? 'BEGINNER') as never,
        imageUrl: input.imageUrl ?? null,
        videoUrl: input.videoUrl ?? null,
        sortOrder: input.sortOrder ?? 0,
        isActive: true,
        contentStatus: 'DRAFT',
      },
      include: topicInclude,
    });

    return toDetail(row);
  }

  /**
   * Edits text and metadata only. `contentStatus`, `publishedAt`, `slug` and
   * the review bookkeeping are deliberately not writable here: publication and
   * identifier changes go through their own authorized operations.
   */
  async update(id: string, input: TopicTextPayload) {
    const row = await this.requireRow(id);

    if (input.systemId !== undefined && input.systemId !== row.systemId) {
      await this.assertSystem(input.systemId);
    }
    if (input.structureId !== undefined) {
      await this.assertStructure(input.structureId);
    }

    const descriptions = { ...normalizeTextMap(asRecord(row.description) as Record<string, string>, TOPIC_LOCALES) };
    const beforeDescriptions = { ...descriptions };
    if (input.description !== undefined) {
      for (const locale of TOPIC_LOCALES) {
        if (!(locale in input.description)) continue;
        const value = (input.description[locale] ?? '').trim();
        if (value) descriptions[locale] = value;
        else delete descriptions[locale];
      }
    }
    if (!descriptions.en) {
      throw new TopicValidationError([
        { field: 'description.en', message: 'An English description is required' },
      ]);
    }

    const titles = {
      ...normalizeTextMap(asRecord(row.localizedTitles) as Record<string, string>, TOPIC_TRANSLATION_LOCALES),
    };
    const beforeTitles = { ...titles };
    if (input.localizedTitles !== undefined) {
      for (const locale of TOPIC_TRANSLATION_LOCALES) {
        if (!(locale in input.localizedTitles)) continue;
        const value = (input.localizedTitles[locale] ?? '').trim();
        if (value) titles[locale] = value;
        else delete titles[locale];
      }
    }

    const reviews = {
      ...(asRecord(row.translationReview) as Record<string, Record<string, unknown>>),
    };

    // Lesson documents are merged per locale; a locale sent with no blocks is
    // cleared. Legacy prose content in untouched locales is preserved.
    const currentContent = asRecord(row.content);
    const beforeLessons = lessonMapFromContent(row.content);
    const nextContent: Record<string, unknown> = { ...currentContent };
    if (input.content !== undefined) {
      for (const [locale, doc] of Object.entries(input.content)) {
        if (!isTopicLocale(locale)) continue;
        if (doc.blocks.length === 0) delete nextContent[locale];
        else nextContent[locale] = doc;
      }
    }
    const lessons = lessonMapFromContent(nextContent);
    if (input.content !== undefined && Object.keys(input.content).length > 0) {
      const submitted: Record<string, LessonDocument> = {};
      for (const [locale, doc] of Object.entries(input.content)) {
        if (isTopicLocale(locale) && doc.blocks.length > 0) submitted[locale] = doc;
      }
      if (Object.keys(submitted).length > 0) await this.assertLessons(submitted);
    }

    // Any locale whose text changed without an explicit review is stale: its
    // previous review date no longer describes the content. Edited lesson
    // blocks invalidate the review exactly like an edited title or description.
    const changedLocales = TOPIC_TRANSLATION_LOCALES.filter(
      (locale) =>
        beforeTitles[locale] !== titles[locale] ||
        beforeDescriptions[locale] !== descriptions[locale] ||
        lessonContentKey(beforeLessons[locale] ?? null) !==
          lessonContentKey(lessons[locale] ?? null)
    );
    for (const locale of changedLocales) {
      if (reviews[locale]) {
        reviews[locale] = { ...reviews[locale], status: 'DRAFT', reviewedAt: null };
      }
    }

    if (input.translationReview !== undefined) {
      for (const [locale, entry] of Object.entries(input.translationReview)) {
        if (!isTranslationLocale(locale)) continue;
        if (!hasContent(locale, titles, descriptions) || entry.status === 'NONE') {
          delete reviews[locale];
          continue;
        }
        if (entry.status === 'REVIEWED' && !entry.reviewedAt) {
          throw new TopicValidationError([
            {
              field: `translationReview.${locale}.reviewedAt`,
              message: 'Marking a translation reviewed requires the review date',
            },
          ]);
        }
        reviews[locale] = {
          status: entry.status,
          method: entry.method ?? reviews[locale]?.method ?? null,
          note: entry.note ?? null,
          reviewedAt: entry.status === 'REVIEWED' ? entry.reviewedAt ?? null : null,
        };
      }
    }

    // Drop review entries for locales that no longer have any content.
    for (const locale of TOPIC_TRANSLATION_LOCALES) {
      if (!hasContent(locale, titles, descriptions)) delete reviews[locale];
    }

    const data: Prisma.AnatomyTopicUpdateInput = {
      description: descriptions,
      content: Object.keys(nextContent).length > 0
        ? (nextContent as Prisma.InputJsonValue)
        : Prisma.JsonNull,
      localizedTitles:
        Object.keys(titles).length > 0
          ? (titles as Prisma.InputJsonValue)
          : Prisma.JsonNull,
      translationReview:
        Object.keys(reviews).length > 0
          ? (reviews as unknown as Prisma.InputJsonValue)
          : Prisma.JsonNull,
    };

    if (input.title !== undefined) data.title = input.title.trim();
    if (input.systemId !== undefined) data.system = { connect: { id: input.systemId } };
    if (input.difficulty !== undefined) data.difficulty = input.difficulty as never;
    if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
    if (input.videoUrl !== undefined) data.videoUrl = input.videoUrl;
    if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;
    if (input.has3DContent !== undefined) data.has3DContent = input.has3DContent;
    if (input.hasAnimation !== undefined) data.hasAnimation = input.hasAnimation;
    if (input.structureId !== undefined) {
      data.structure = input.structureId
        ? { connect: { id: input.structureId } }
        : { disconnect: true };
    }

    const updated = await prisma.anatomyTopic.update({
      where: { id },
      data,
      include: topicInclude,
    });

    return toDetail(updated);
  }

  /** Publish-readiness of one topic, used before (and by) the publish action. */
  async validation(id: string) {
    const row = await this.requireRow(id);
    const base = validateTopicForPublish(row);
    // Stored lessons may have lost a referenced structure or video since they
    // were saved, so referenced ids are re-checked at publish time.
    const lessonIssues = await this.validateLessonReferences(lessonMapFromContent(row.content));
    const issues = [...base.issues, ...lessonIssues];
    const { warnings, translations } = base;
    return {
      topicId: row.id,
      contentStatus: row.contentStatus,
      canPublish: issues.length === 0,
      issues,
      warnings,
      missingTranslations: translations.missing,
      translations,
    };
  }

  async publish(id: string) {
    const row = await this.requireRow(id);
    const base = validateTopicForPublish(row);
    const lessonIssues = await this.validateLessonReferences(lessonMapFromContent(row.content));
    const issues = [...base.issues, ...lessonIssues];
    const { warnings, translations } = base;
    if (issues.length > 0) {
      throw new TopicValidationError(issues, 'Topic cannot be published yet');
    }

    const updated = await prisma.anatomyTopic.update({
      where: { id },
      data: {
        contentStatus: 'PUBLISHED',
        // Re-publishing keeps the original publication date.
        publishedAt: row.publishedAt ?? new Date(),
      },
      include: topicInclude,
    });

    return {
      topic: toDetail(updated),
      warnings,
      missingTranslations: translations.missing,
    };
  }

  async unpublish(id: string) {
    await this.requireRow(id);
    const updated = await prisma.anatomyTopic.update({
      where: { id },
      data: { contentStatus: 'DRAFT', publishedAt: null },
      include: topicInclude,
    });
    return toDetail(updated);
  }
}

export default new TopicAdminService();
