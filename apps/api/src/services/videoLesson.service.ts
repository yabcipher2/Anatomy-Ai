import prisma from '../config/database.js';
import { Prisma } from '@prisma/client';
import { localizeSystem, localizeTopic } from '../utils/localization.js';
import type { DifficultyLevel, VideoProvider } from '@prisma/client';

export interface CaptionTrack {
  language: string;
  label: string;
  url: string;
}

export interface VideoLessonView {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  learningObjectives: string[];
  captions: CaptionTrack[];
  provider: VideoProvider;
  videoUrl: string;
  providerVideoId: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number;
  difficulty: DifficultyLevel;
  system: {
    id: string;
    name: string;
    nameEn?: string;
    slug: string;
    description?: string | null;
    localization?: unknown;
  } | null;
  topic: { id: string; title: string; titleEn?: string; slug: string } | null;
  sourceChannel: string | null;
  allowDownload: boolean;
  publishedAt: Date | null;
}

export interface VideoLessonAdminView extends VideoLessonView {
  contentStatus: string;
  archivedAt: Date | null;
  sourceLicense: string;
  systemId: string;
  topicId: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoLessonListFilters {
  language?: string;
  systemId?: string;
  topicId?: string;
  difficulty?: DifficultyLevel;
  q?: string;
  skip?: number;
  take?: number;
}

export interface VideoLessonInput {
  slug: string;
  title: Record<string, string>;
  description?: Record<string, string> | null;
  learningObjectives?: Record<string, string[]> | null;
  captions?: CaptionTrack[] | null;
  provider: VideoProvider;
  videoUrl: string;
  providerVideoId?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number;
  sourceChannel?: string | null;
  sourceLicense?: string;
  allowDownload?: boolean;
  difficulty?: DifficultyLevel;
  systemId: string;
  topicId?: string | null;
  sortOrder?: number;
}

const lessonInclude = {
  system: {
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      localizedNames: true,
      localizedDescriptions: true,
      translationReview: true,
    },
  },
  topic: {
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      localizedTitles: true,
      translationReview: true,
      contentStatus: true,
    },
  },
} satisfies Prisma.VideoLessonInclude;

/** Only published, non-archived lessons may reach students. */
const PUBLIC_WHERE: Prisma.VideoLessonWhereInput = {
  contentStatus: 'PUBLISHED',
  archivedAt: null,
};

const asTextMap = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const localizedText = (value: unknown, language: string): string | null => {
  if (typeof value === 'string') return value;
  const map = asTextMap(value);
  const chosen = map[language] ?? map['en'];
  return typeof chosen === 'string' ? chosen : null;
};

const localizedList = (value: unknown, language: string): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  const map = asTextMap(value);
  const chosen = map[language] ?? map['en'];
  return Array.isArray(chosen)
    ? chosen.filter((item): item is string => typeof item === 'string')
    : [];
};

const normalizeCaptions = (value: unknown): CaptionTrack[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const record = asTextMap(entry);
    const language = typeof record.language === 'string' ? record.language : '';
    const label = typeof record.label === 'string' ? record.label : language;
    const url = typeof record.url === 'string' ? record.url : '';
    return language && url ? [{ language, label, url }] : [];
  });
};

const toView = (lesson: any, language: string): VideoLessonView => ({
  id: lesson.id,
  slug: lesson.slug,
  title: localizedText(lesson.title, language) ?? lesson.slug,
  description: localizedText(lesson.description, language),
  learningObjectives: localizedList(lesson.learningObjectives, language),
  captions: normalizeCaptions(lesson.captions),
  provider: lesson.provider,
  videoUrl: lesson.videoUrl,
  providerVideoId: lesson.providerVideoId,
  thumbnailUrl: lesson.thumbnailUrl,
  durationSeconds: lesson.durationSeconds,
  difficulty: lesson.difficulty,
  system: lesson.system
    ? (() => {
        const localized = localizeSystem(lesson.system, language);
        return {
          id: lesson.system.id,
          slug: lesson.system.slug,
          name: localized.name,
          nameEn: localized.nameEn,
          description: localized.description,
          localization: localized.localization,
        };
      })()
    : null,
  // A lesson never advertises an unpublished topic: the public lesson view
  // hides the reference until the topic itself is published.
  topic:
    lesson.topic && lesson.topic.contentStatus === 'PUBLISHED'
      ? (() => {
          const localized = localizeTopic(lesson.topic, language);
          return {
            id: lesson.topic.id,
            title: localized.title,
            titleEn: localized.titleEn,
            slug: lesson.topic.slug,
          };
        })()
      : null,
  sourceChannel: lesson.sourceChannel ?? null,
  allowDownload: lesson.allowDownload ?? false,
  publishedAt: lesson.publishedAt,
});

const toAdminView = (lesson: any, language: string): VideoLessonAdminView => ({
  ...toView(lesson, language),
  contentStatus: lesson.contentStatus,
  archivedAt: lesson.archivedAt,
  sourceLicense: lesson.sourceLicense ?? 'UNVERIFIED',
  systemId: lesson.systemId,
  topicId: lesson.topicId,
  sortOrder: lesson.sortOrder,
  createdAt: lesson.createdAt,
  updatedAt: lesson.updatedAt,
});

/**
 * Text search across the English and requested-language title/description.
 * Titles are JSONB, so each locale is matched with a JSON path filter.
 */
const textSearch = (query: string, language: string): Prisma.VideoLessonWhereInput[] => {
  const languages = Array.from(new Set(['en', language]));
  return languages.flatMap((lang) => [
    {
      title: { path: [lang], string_contains: query, mode: 'insensitive' },
    } as Prisma.VideoLessonWhereInput,
    {
      description: { path: [lang], string_contains: query, mode: 'insensitive' },
    } as Prisma.VideoLessonWhereInput,
  ]);
};

class VideoLessonService {
  async listPublic(filters: VideoLessonListFilters = {}) {
    const { language = 'en', systemId, topicId, difficulty, q, take = 12 } = filters;
    const skip = Math.max(0, filters.skip ?? 0);
    const pageSize = Math.min(Math.max(1, take), 50);

    const where: Prisma.VideoLessonWhereInput = {
      ...PUBLIC_WHERE,
      ...(systemId && { systemId }),
      ...(topicId && { topicId }),
      ...(difficulty && { difficulty }),
    };

    const query = q?.trim();
    if (query && query.length >= 2) {
      where.OR = textSearch(query, language);
    }

    const [lessons, total] = await Promise.all([
      prisma.videoLesson.findMany({
        where,
        include: lessonInclude,
        orderBy: [{ sortOrder: 'asc' }, { publishedAt: 'desc' }],
        skip,
        take: pageSize,
      }),
      prisma.videoLesson.count({ where }),
    ]);

    return {
      lessons: lessons.map((lesson) => toView(lesson, language)),
      pagination: {
        total,
        skip,
        take: pageSize,
        hasMore: skip + pageSize < total,
      },
    };
  }

  async getPublicBySlug(slug: string, language = 'en') {
    const lesson = await prisma.videoLesson.findFirst({
      where: { slug, ...PUBLIC_WHERE },
      include: lessonInclude,
    });

    return lesson ? toView(lesson, language) : null;
  }

  async getRelated(slug: string, language = 'en', take = 4) {
    const lesson = await prisma.videoLesson.findFirst({
      where: { slug, ...PUBLIC_WHERE },
      select: { id: true, systemId: true, topicId: true },
    });

    if (!lesson) return [];

    const related = await prisma.videoLesson.findMany({
      where: {
        ...PUBLIC_WHERE,
        id: { not: lesson.id },
        OR: [
          { topicId: lesson.topicId ?? undefined },
          { systemId: lesson.systemId },
        ],
      },
      include: lessonInclude,
      orderBy: [{ sortOrder: 'asc' }, { publishedAt: 'desc' }],
      take: Math.min(Math.max(1, take), 12),
    });

    return related.map((item) => toView(item, language));
  }

  async getProgress(userId: string, lessonId: string) {
    return prisma.videoLessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  }

  /**
   * Records a playback checkpoint. `watchedSeconds` only grows by forward
   * progress (capped per call), so seeking cannot inflate it.
   */
  async trackProgress(
    userId: string,
    lessonId: string,
    input: { positionSeconds: number; durationSeconds?: number }
  ) {
    const [lesson, existing] = await Promise.all([
      prisma.videoLesson.findUnique({
        where: { id: lessonId },
        select: { durationSeconds: true },
      }),
      prisma.videoLessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      }),
    ]);

    if (!lesson) return null;

    const duration = Math.max(
      0,
      Math.round(input.durationSeconds && input.durationSeconds > 0
        ? input.durationSeconds
        : lesson.durationSeconds)
    );

    const upperBound = duration > 0 ? duration : Math.max(0, Math.round(input.positionSeconds));
    const position = Math.min(Math.max(0, Math.round(input.positionSeconds)), upperBound);

    const previousPosition = existing?.positionSeconds ?? 0;
    const forward = position > previousPosition ? Math.min(position - previousPosition, 300) : 0;
    const watched = duration > 0
      ? Math.min(duration, (existing?.watchedSeconds ?? 0) + forward)
      : (existing?.watchedSeconds ?? 0) + forward;

    const isComplete = duration > 0 && position >= Math.max(duration - 5, duration * 0.95);
    const completionStatus = isComplete
      ? 'COMPLETED'
      : position > 0 || (existing?.completionStatus ?? 'NOT_STARTED') !== 'NOT_STARTED'
        ? 'IN_PROGRESS'
        : 'NOT_STARTED';

    return prisma.videoLessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: {
        userId,
        lessonId,
        positionSeconds: position,
        watchedSeconds: watched,
        completionStatus,
        lastWatchedAt: new Date(),
        completedAt: isComplete ? new Date() : null,
      },
      update: {
        positionSeconds: position,
        watchedSeconds: watched,
        completionStatus,
        lastWatchedAt: new Date(),
        completedAt: isComplete ? (existing?.completedAt ?? new Date()) : existing?.completedAt ?? null,
      },
    });
  }

  async adminList(params: {
    status?: string;
    q?: string;
    language?: string;
    skip?: number;
    take?: number;
  } = {}) {
    const { status, q, language = 'en', take = 20 } = params;
    const skip = Math.max(0, params.skip ?? 0);
    const pageSize = Math.min(Math.max(1, take), 100);

    const where: Prisma.VideoLessonWhereInput = {
      ...(status ? { contentStatus: status as any } : {}),
    };

    const query = q?.trim();
    if (query && query.length >= 2) {
      where.OR = textSearch(query, language);
    }

    const [lessons, total] = await Promise.all([
      prisma.videoLesson.findMany({
        where,
        include: lessonInclude,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.videoLesson.count({ where }),
    ]);

    return {
      lessons: lessons.map((lesson) => toAdminView(lesson, language)),
      pagination: { total, skip, take: pageSize, hasMore: skip + pageSize < total },
    };
  }

  async create(input: VideoLessonInput) {
    const lesson = await prisma.videoLesson.create({
      data: {
        slug: input.slug,
        title: input.title,
        description: input.description ?? undefined,
        learningObjectives: (input.learningObjectives ?? undefined) as Prisma.InputJsonValue,
        captions: (input.captions ?? undefined) as unknown as Prisma.InputJsonValue,
        provider: input.provider,
        videoUrl: input.videoUrl,
        providerVideoId: input.providerVideoId ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        durationSeconds: input.durationSeconds ?? 0,
        sourceChannel: input.sourceChannel ?? null,
        sourceLicense: input.sourceLicense ?? 'UNVERIFIED',
        allowDownload: input.allowDownload ?? false,
        difficulty: input.difficulty ?? 'BEGINNER',
        systemId: input.systemId,
        topicId: input.topicId ?? null,
        sortOrder: input.sortOrder ?? 0,
      },
      include: lessonInclude,
    });

    return toAdminView(lesson, 'en');
  }

  async update(id: string, input: Partial<VideoLessonInput>) {
    const data: Prisma.VideoLessonUncheckedUpdateInput = {};

    if (input.slug !== undefined) data.slug = input.slug;
    if (input.title !== undefined) data.title = input.title;
    if (input.description !== undefined) {
      data.description =
        input.description === null ? Prisma.JsonNull : (input.description as Prisma.InputJsonValue);
    }
    if (input.learningObjectives !== undefined) {
      data.learningObjectives =
        input.learningObjectives === null
          ? Prisma.JsonNull
          : (input.learningObjectives as unknown as Prisma.InputJsonValue);
    }
    if (input.captions !== undefined) {
      data.captions =
        input.captions === null
          ? Prisma.JsonNull
          : (input.captions as unknown as Prisma.InputJsonValue);
    }
    if (input.provider !== undefined) data.provider = input.provider;
    if (input.videoUrl !== undefined) data.videoUrl = input.videoUrl;
    if (input.providerVideoId !== undefined) data.providerVideoId = input.providerVideoId;
    if (input.thumbnailUrl !== undefined) data.thumbnailUrl = input.thumbnailUrl;
    if (input.durationSeconds !== undefined) data.durationSeconds = input.durationSeconds;
    if (input.sourceChannel !== undefined) data.sourceChannel = input.sourceChannel;
    if (input.sourceLicense !== undefined) data.sourceLicense = input.sourceLicense;
    if (input.allowDownload !== undefined) data.allowDownload = input.allowDownload;
    if (input.difficulty !== undefined) data.difficulty = input.difficulty;
    if (input.systemId !== undefined) data.systemId = input.systemId;
    if (input.topicId !== undefined) data.topicId = input.topicId;
    if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

    const lesson = await prisma.videoLesson.update({
      where: { id },
      data,
      include: lessonInclude,
    });

    return toAdminView(lesson, 'en');
  }

  async publish(id: string) {
    const lesson = await prisma.videoLesson.update({
      where: { id },
      data: {
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
        archivedAt: null,
      },
      include: lessonInclude,
    });

    return toAdminView(lesson, 'en');
  }

  async archive(id: string) {
    const lesson = await prisma.videoLesson.update({
      where: { id },
      data: {
        contentStatus: 'ARCHIVED',
        archivedAt: new Date(),
      },
      include: lessonInclude,
    });

    return toAdminView(lesson, 'en');
  }
}

export default new VideoLessonService();
