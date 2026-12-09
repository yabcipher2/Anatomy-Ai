import { Prisma } from '@prisma/client';
import type { ContentStatus, DifficultyLevel } from '@prisma/client';
import prisma from '../config/database.js';
import {
  localizeStructure,
  localizeSystem,
  localizeTopic,
  normalizeLanguage,
  toLocalizedSystem,
} from '../utils/localization.js';
import {
  collectLessonReferences,
  findQuizBlock,
  gradeQuiz,
  lessonContentKey,
  parseLessonDocument,
  toPublicLessonDocument,
} from './lessonContent.service.js';

export interface PaginationParams {
  skip?: number;
  take?: number;
}

export interface SystemResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconName: string | null;
  topicsCount: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}

export interface TopicResponse {
  id: string;
  systemId: string;
  title: string;
  slug: string;
  description: Record<string, string> | null;
  content: Record<string, string> | null;
  difficulty: string;
  imageUrl: string | null;
  videoUrl: string | null;
  has3DContent: boolean;
  hasAnimation: boolean;
  contentStatus: string;
  sortOrder: number;
  isActive: boolean;
  publishedAt: Date | null;
}

export class AnatomySystemService {
  /**
   * Get all anatomy systems with optional pagination
   */
  async getSystems(params: PaginationParams & { language?: string } = {}) {
    const { skip = 0, take = 10, language = 'en' } = params;

    const systems = await prisma.anatomySystem.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { topics: true } },
      },
      skip,
      take: Math.min(take, 50), // Max 50
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomySystem.count({
      where: { isActive: true },
    });

    return {
      // Names and descriptions come from the additive JSON columns; the English
      // columns stay canonical and are reported through `nameEn`.
      systems: systems.map((s) => ({
        ...toLocalizedSystem(s as any, language),
        topicsCount: s._count.topics,
        _count: undefined,
      })),
      pagination: {
        total,
        skip,
        take,
        hasMore: skip + take < total,
      },
    };
  }

  /**
   * Get a specific system by slug with its topics
   */
  async getSystemBySlug(slug: string, language: string = 'en') {
    const system = await prisma.anatomySystem.findUnique({
      where: { slug },
      include: {
        topics: {
          where: { isActive: true },
          include: {
            _count: { select: { learningProgress: true } },
          },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { topics: true } },
      },
    });

    if (!system) {
      throw new Error(`System not found: ${slug}`);
    }

    const { topics, _count, ...systemFields } = system;

    return {
      ...toLocalizedSystem(systemFields as any, language),
      topicsCount: _count.topics,
      topics: topics.map((t) => ({
        ...t,
        _count: undefined,
      })),
    };
  }

  /**
   * Get topics for a system with optional filtering
   */
  async getTopicsBySystem(
    systemId: string,
    params: PaginationParams & { language?: string } = {}
  ) {
    const { skip = 0, take = 10, language = 'en' } = params;

    // Student-facing list: unpublished (DRAFT/REVIEW/APPROVED/ARCHIVED)
    // topics must never appear.
    const where = {
      systemId,
      isActive: true,
      contentStatus: 'PUBLISHED' as const,
    };

    const topics = await prisma.anatomyTopic.findMany({
      where,
      skip,
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomyTopic.count({ where });

    return {
      topics: topics.map((topic) => this.formatTopic(topic as any, language)),
      pagination: {
        total,
        skip,
        take,
        hasMore: skip + take < total,
      },
    };
  }

  /** A topic row with its title/description served in the requested language. */
  private formatTopic(topic: any, language: string) {
    const { localizedTitles: _titles, translationReview: _review, ...rest } = topic;
    const localized = localizeTopic(topic, language);
    return {
      ...rest,
      title: localized.title,
      titleEn: localized.titleEn,
      description: localized.description,
      localization: localized.localization,
    };
  }

  /**
   * Get topic detail by slug
   */
  async getTopicBySlug(
    slug: string,
    language: string = 'en',
    options: { includeUnpublished?: boolean } = {}
  ) {
    // Public callers only ever see PUBLISHED, active topics. Admin preview is
    // the single caller allowed to pass `includeUnpublished`.
    const topic = await prisma.anatomyTopic.findFirst({
      where: {
        slug,
        isActive: true,
        ...(options.includeUnpublished ? {} : { contentStatus: 'PUBLISHED' as const }),
      },
      include: {
        system: true,
      },
    });

    if (!topic) {
      throw new Error(`Topic not found: ${slug}`);
    }

    const { system, localizedTitles: _titles, translationReview: _review, ...topicFields } =
      topic;
    const localized = localizeTopic(topic as any, language);

    return {
      ...topicFields,
      title: localized.title,
      titleEn: localized.titleEn,
      description: localized.description,
      localization: localized.localization,
      content: this.getLanguageContent(topic.content, language),
      lesson: await this.buildPublicLesson(topic.content, language),
      system: system ? this.localizeSystemSummary(system, language) : null,
    };
  }

  /**
   * Structured lesson for a language, with every referenced structure and video
   * resolved to a display name. Answer keys never leave the server: quizzes are
   * graded by `checkQuizAnswer`. References that no longer resolve are returned
   * with `available: false` so the UI can say so honestly.
   */
  private async buildPublicLesson(content: unknown, language: string) {
    const raw =
      content && typeof content === 'object' && !Array.isArray(content)
        ? (content as Record<string, unknown>)
        : {};
    const requestedLanguage = normalizeLanguage(language);
    const requested = parseLessonDocument(raw[requestedLanguage]);
    const english = parseLessonDocument(raw.en);
    const doc = requested ?? english;
    if (!doc || doc.blocks.length === 0) return null;

    const { structureIds, videoLessonIds } = collectLessonReferences(doc);
    const structureRows = structureIds.length
      ? await prisma.anatomicalStructure.findMany({
          where: { id: { in: structureIds } },
          select: {
            id: true,
            name: true,
            slug: true,
            systemId: true,
            isActive: true,
            deletedAt: true,
          },
        })
      : [];
    const videoRows = videoLessonIds.length
      ? await prisma.videoLesson.findMany({
          where: { id: { in: videoLessonIds } },
          select: {
            id: true,
            slug: true,
            title: true,
            durationSeconds: true,
            thumbnailUrl: true,
            contentStatus: true,
            archivedAt: true,
          },
        })
      : [];

    return {
      document: toPublicLessonDocument(doc),
      language: requested ? requestedLanguage : 'en',
      fallbackToEnglish: !requested && Boolean(english),
      revision: lessonContentKey(doc),
      references: {
        structures: structureRows.map((row) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          systemId: row.systemId,
          available: Boolean(row.isActive && !row.deletedAt),
        })),
        videos: videoRows.map((row) => ({
          id: row.id,
          slug: row.slug,
          title: this.localizeVideoTitle(row.title, requestedLanguage),
          durationSeconds: row.durationSeconds,
          thumbnailUrl: row.thumbnailUrl,
          available: Boolean(row.contentStatus === 'PUBLISHED' && !row.archivedAt),
        })),
      },
    };
  }

  /** VideoLessons store localized titles as `{ en: "…", fr: "…" }`. */
  private localizeVideoTitle(title: unknown, language: string): string {
    if (typeof title === 'string') return title;
    if (!title || typeof title !== 'object' || Array.isArray(title)) return '';
    const map = title as Record<string, unknown>;
    const value = map[language] ?? map.en;
    return typeof value === 'string' ? value : '';
  }

  /**
   * Grade one quiz block of a published lesson. Only published topics expose
   * quizzes, and only option ids that belong to the question are counted.
   */
  async checkQuizAnswer(
    slug: string,
    blockId: string,
    language: string,
    answers: Record<string, string[]>,
    userId?: string
  ) {
    const topic = await prisma.anatomyTopic.findFirst({
      where: { slug, isActive: true, contentStatus: 'PUBLISHED' },
      select: { id: true, content: true },
    });
    if (!topic) throw new Error(`Topic not found: ${slug}`);

    const raw =
      topic.content && typeof topic.content === 'object' && !Array.isArray(topic.content)
        ? (topic.content as Record<string, unknown>)
        : {};
    const requestedLanguage = normalizeLanguage(language);
    const doc = parseLessonDocument(raw[requestedLanguage]) ?? parseLessonDocument(raw.en);
    const block = doc ? findQuizBlock(doc, blockId) : null;
    if (!block) throw new Error(`Quiz not found: ${blockId}`);

    const result = gradeQuiz(block, answers);

    // Anonymous attempts are graded but never stored. A signed-in student gets
    // an append-only attempt row; the score always comes from the server grade.
    if (!userId) return { ...result, attempt: null };

    const attempt = await this.recordQuizAttempt(userId, topic.id, block.id, answers, result);
    return { ...result, attempt };
  }

  /**
   * Store one attempt. Attempt numbers are per student, topic and quiz block;
   * a concurrent insert that loses the unique constraint is retried once with
   * the next number, so no earlier attempt is ever overwritten.
   */
  private async recordQuizAttempt(
    userId: string,
    topicId: string,
    quizBlockId: string,
    answers: Record<string, string[]>,
    result: { total: number; correctCount: number }
  ) {
    const percentage = result.total > 0 ? Math.round((result.correctCount / result.total) * 100) : 0;

    for (let tryIndex = 0; tryIndex < 3; tryIndex += 1) {
      try {
        return await prisma.$transaction(async (tx) => {
          const previous = await tx.quizAttempt.count({
            where: { userId, topicId, quizBlockId },
          });
          return tx.quizAttempt.create({
            data: {
              userId,
              topicId,
              quizBlockId,
              attemptNumber: previous + 1,
              answers,
              score: result.correctCount,
              maxScore: result.total,
              percentage,
              correctCount: result.correctCount,
              incorrectCount: Math.max(0, result.total - result.correctCount),
            },
          });
        });
      } catch (error) {
        const conflict =
          error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
        if (!conflict || tryIndex === 2) throw error;
      }
    }

    throw new Error('Could not record quiz attempt');
  }

  /** A system reference as embedded in topic/structure payloads. */
  private localizeSystemSummary(
    system: { id: string; slug: string; name: string; description?: string | null } & Record<string, unknown>,
    language: string
  ) {
    const localized = localizeSystem(system as any, language);
    return {
      id: system.id,
      slug: system.slug,
      name: localized.name,
      nameEn: localized.nameEn,
      description: localized.description,
      localization: localized.localization,
    };
  }

  /**
   * Helper to extract language-specific content from Json field
   */
  private getLanguageContent(content: unknown, language: string): string | null {
    if (!content) return null;
    if (typeof content === 'string') return content;
    if (typeof content !== 'object') return null;

    const localized = content as Record<string, unknown>;
    const value = localized[language] ?? localized['en'];
    return typeof value === 'string' ? value : null;
  }

  /**
   * Create a new system (admin only)
   */
  async createSystem(data: {
    name: string;
    slug: string;
    description?: string;
    iconName?: string;
    sortOrder?: number;
  }) {
    // Validate unique slug
    const existing = await prisma.anatomySystem.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new Error('System with this slug already exists');
    }

    return await prisma.anatomySystem.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        iconName: data.iconName,
        sortOrder: data.sortOrder || 0,
        isActive: true,
      },
    });
  }

  /**
   * Update a system (admin only)
   */
  async updateSystem(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      iconName?: string;
      sortOrder?: number;
    }
  ) {
    // Check system exists
    const system = await prisma.anatomySystem.findUnique({
      where: { id },
    });

    if (!system) {
      throw new Error('System not found');
    }

    // Validate unique slug if changing
    if (data.slug && data.slug !== system.slug) {
      const existing = await prisma.anatomySystem.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new Error('System with this slug already exists');
      }
    }

    return await prisma.anatomySystem.update({
      where: { id },
      data,
    });
  }

  /**
   * Create a new topic (admin only)
   */
  async createTopic(data: {
    systemId: string;
    title: string;
    slug: string;
    description?: Record<string, string>;
    content?: Record<string, string>;
    difficulty?: DifficultyLevel;
    imageUrl?: string;
    videoUrl?: string;
    sortOrder?: number;
  }) {
    // Validate system exists
    const system = await prisma.anatomySystem.findUnique({
      where: { id: data.systemId },
    });

    if (!system) {
      throw new Error('System not found');
    }

    // Validate unique slug
    const existing = await prisma.anatomyTopic.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new Error('Topic with this slug already exists');
    }

    return await prisma.anatomyTopic.create({
      data: {
        systemId: data.systemId,
        title: data.title,
        slug: data.slug,
        description: data.description || { en: '' },
        content: data.content || { en: '' },
        difficulty: data.difficulty || 'BEGINNER',
        imageUrl: data.imageUrl,
        videoUrl: data.videoUrl,
        sortOrder: data.sortOrder || 0,
        isActive: true,
        contentStatus: 'DRAFT',
      },
    });
  }

  /**
   * Update a topic (admin only)
   */
  async updateTopic(
    id: string,
    data: {
      title?: string;
      slug?: string;
      description?: Record<string, string>;
      content?: Record<string, string>;
      difficulty?: DifficultyLevel;
      imageUrl?: string;
      videoUrl?: string;
      has3DContent?: boolean;
      hasAnimation?: boolean;
      contentStatus?: ContentStatus;
      sortOrder?: number;
    }
  ) {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new Error('Topic not found');
    }

    if (data.slug && data.slug !== topic.slug) {
      const existing = await prisma.anatomyTopic.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new Error('Topic with this slug already exists');
      }
    }

    return await prisma.anatomyTopic.update({
      where: { id },
      data,
    });
  }

  /**
   * Publish a topic (admin only)
   */
  async publishTopic(id: string) {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new Error('Topic not found');
    }

    return await prisma.anatomyTopic.update({
      where: { id },
      data: {
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
  }

  /**
   * Get structures for a topic.
   *
   * A topic points at one anatomical structure through `structureId`, so the
   * endpoint returns that structure rather than the whole catalogue. These are
   * public student responses, so only active, non-deleted, PUBLISHED structures
   * are returned (`isPublished` does not exist on AnatomicalStructure).
   */
  async getTopicStructures(
    topicId: string,
    options: { language?: string; skip?: number; take?: number } = {}
  ) {
    const { language = 'en', skip = 0, take = 50 } = options;

    const topic = await prisma.anatomyTopic.findUnique({
      where: { slug: topicId },
      select: { structureId: true },
    });

    if (!topic?.structureId) {
      return [];
    }

    const structures = await prisma.anatomicalStructure.findMany({
      where: {
        id: topic.structureId,
        isActive: true,
        deletedAt: null,
        contentStatus: 'PUBLISHED',
      },
      include: {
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
        // Structures link assets through `structureAssets`; only published,
        // active, non-deleted assets are exposed.
        structureAssets: {
          where: {
            asset: { isActive: true, contentStatus: 'PUBLISHED', deletedAt: null },
          },
          select: { id: true, assetId: true, assetRole: true, isDefault: true, sortOrder: true },
          orderBy: { sortOrder: 'asc' },
          take: 1,
        },
      },
      orderBy: { sortOrder: 'asc' },
      skip: Math.max(0, skip),
      take: Math.min(Math.max(1, take), 100),
    });

    // `assets` keeps the key the endpoint always intended to return, while the
    // text fields honour the requested language. Structure names were plain
    // columns until the additive `localizedNames` JSON arrived, so they are
    // localized here too instead of being served in English only.
    return structures.map(({ structureAssets, ...structure }) => {
      const { localizedNames: _names, translationReview: _review, system, ...rest } = structure as any;
      const localized = localizeStructure(structure as any, language);
      return {
        ...rest,
        system: system ? this.localizeSystemSummary(system, language) : null,
        name: localized.name,
        nameEn: localized.nameEn,
        commonName: localized.commonName,
        description: localized.description,
        function: localized.function,
        clinicalRelevance: localized.clinicalRelevance,
        localization: localized.localization,
        assets: structureAssets,
      };
    });
  }
}

export default new AnatomySystemService();
