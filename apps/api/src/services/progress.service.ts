import prisma from '../config/database.js';
import { localizeTopic, normalizeLanguage } from '../utils/localization.js';
import { parseLessonDocument, type LessonDocument } from './lessonContent.service.js';

/**
 * Student learning progress.
 *
 * `LearningProgress` stores one row per student and topic. Section progress is
 * stored as the lesson block ids the student completed, and the percentage is
 * always computed on the server from the *current* published lesson: a block
 * that was removed from a lesson stops counting, and no client ever sends a
 * percentage. Rows are upserted by `(userId, topicId)`, so revisiting a lesson
 * never creates a second record or deletes the first one.
 *
 * Every lookup resolves a topic by id OR slug but requires
 * `contentStatus = PUBLISHED` and `isActive`, so drafts stay invisible.
 */

export class TopicNotFoundError extends Error {
  constructor() {
    super('Topic not found');
    this.name = 'TopicNotFoundError';
  }
}

export class ProgressValidationError extends Error {
  field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = 'ProgressValidationError';
    this.field = field;
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/** The lesson document a language resolves to, with English as the fallback. */
export const lessonForLanguage = (content: unknown, language: string): LessonDocument | null => {
  const raw = asRecord(content);
  const requested = normalizeLanguage(language);
  return parseLessonDocument(raw[requested]) ?? parseLessonDocument(raw.en);
};

export const lessonBlockIds = (content: unknown, language: string): string[] =>
  (lessonForLanguage(content, language)?.blocks ?? []).map((block) => block.id);

const percentageOf = (completed: number, total: number, fallback: number): number => {
  if (total <= 0) return fallback;
  return Math.min(100, Math.round((completed / total) * 100));
};

type ProgressRow = {
  id: string;
  topicId: string;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  startedAt: Date | null;
  lastAccessedAt: Date;
  completedAt: Date | null;
  lastBlockId: string | null;
  completedBlockIds: string[];
};

const shapeProgress = (
  row: ProgressRow,
  topic: { id: string; slug: string; title: string },
  blockIds: string[]
) => {
  const validCompleted = row.completedBlockIds.filter((id) => blockIds.includes(id));
  const totalBlocks = blockIds.length;
  const derivedPercentage = percentageOf(
    validCompleted.length,
    totalBlocks,
    row.progressPercentage
  );

  return {
    id: row.id,
    topicId: row.topicId,
    topic: { id: topic.id, slug: topic.slug, title: topic.title },
    topicSlug: topic.slug,
    topicTitle: topic.title,
    completionStatus: row.completionStatus,
    progressPercentage: derivedPercentage,
    startedAt: row.startedAt,
    lastAccessedAt: row.lastAccessedAt,
    completedAt: row.completedAt,
    lastBlockId: row.lastBlockId,
    completedBlockIds: validCompleted,
    lesson: {
      totalBlocks,
      completedBlocks: validCompleted.length,
      hasLesson: totalBlocks > 0,
      canResume: Boolean(row.lastBlockId && blockIds.includes(row.lastBlockId)),
    },
  };
};

export interface ProgressUpdateInput {
  status?: 'IN_PROGRESS' | 'COMPLETED';
  lastBlockId?: string | null;
  completedBlockIds?: string[];
  completedBlockId?: string;
}

export class LearningProgressService {
  /** Published topics only. Accepts a topic id or a public slug. */
  private async resolvePublishedTopic(topicInput: string, language: string) {
    const value = topicInput.trim();
    if (!value) throw new TopicNotFoundError();

    const topic = await prisma.anatomyTopic.findFirst({
      where: {
        OR: [{ id: value }, { slug: value }],
        isActive: true,
        contentStatus: 'PUBLISHED',
      },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        systemId: true,
        system: { select: { id: true, name: true, slug: true, sortOrder: true } },
      },
    });

    if (!topic) throw new TopicNotFoundError();

    return { topic, blockIds: lessonBlockIds(topic.content, language) };
  }

  async getProgress(userId: string, topicInput: string, language = 'en') {
    const { topic, blockIds } = await this.resolvePublishedTopic(topicInput, language);

    let row = await prisma.learningProgress.findUnique({
      where: { userId_topicId: { userId, topicId: topic.id } },
    });

    if (!row) {
      // Reading progress must not invent activity: the row is returned as a
      // zero state and only created when the student starts the lesson.
      return {
        id: null,
        topicId: topic.id,
        topic: { id: topic.id, slug: topic.slug, title: topic.title },
        topicSlug: topic.slug,
        topicTitle: topic.title,
        completionStatus: 'NOT_STARTED' as const,
        progressPercentage: 0,
        startedAt: null,
        lastAccessedAt: null,
        completedAt: null,
        lastBlockId: null,
        completedBlockIds: [] as string[],
        lesson: {
          totalBlocks: blockIds.length,
          completedBlocks: 0,
          hasLesson: blockIds.length > 0,
          canResume: false,
        },
      };
    }

    return shapeProgress(row, topic, blockIds);
  }

  /** First open of a lesson: records the start and moves it to IN_PROGRESS. */
  async startLesson(userId: string, topicInput: string, language = 'en') {
    const { topic, blockIds } = await this.resolvePublishedTopic(topicInput, language);

    const row = await prisma.$transaction(async (tx) => {
      const existing = await tx.learningProgress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } },
      });
      const now = new Date();

      if (!existing) {
        return tx.learningProgress.create({
          data: {
            userId,
            topicId: topic.id,
            completionStatus: 'IN_PROGRESS',
            progressPercentage: 0,
            startedAt: now,
            lastAccessedAt: now,
          },
        });
      }

      return tx.learningProgress.update({
        where: { userId_topicId: { userId, topicId: topic.id } },
        data: {
          startedAt: existing.startedAt ?? now,
          // Revisiting a completed topic keeps it completed.
          completionStatus:
            existing.completionStatus === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
          lastAccessedAt: now,
        },
      });
    });

    return shapeProgress(row, topic, blockIds);
  }

  /**
   * Update section progress and the resume position. Completed block ids are
   * intersected with the real lesson blocks; unknown ids are rejected instead of
   * being stored, so a percentage can never be inflated from the client.
   */
  async updateProgress(userId: string, topicInput: string, input: ProgressUpdateInput, language = 'en') {
    const { topic, blockIds } = await this.resolvePublishedTopic(topicInput, language);

    if (input.lastBlockId && !blockIds.includes(input.lastBlockId)) {
      throw new ProgressValidationError(
        'lastBlockId',
        'The lesson block does not belong to this topic'
      );
    }

    const submitted = input.completedBlockIds ?? [];
    if (input.completedBlockId && !submitted.includes(input.completedBlockId)) {
      submitted.push(input.completedBlockId);
    }
    if (blockIds.length > 0) {
      const unknown = submitted.filter((id) => !blockIds.includes(id));
      if (unknown.length > 0) {
        throw new ProgressValidationError(
          'completedBlockIds',
          `Unknown lesson block(s): ${unknown.join(', ')}`
        );
      }
    }

    const row = await prisma.$transaction(async (tx) => {
      const existing = await tx.learningProgress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } },
      });
      const now = new Date();

      const merged = new Set(existing?.completedBlockIds ?? []);
      for (const id of submitted) merged.add(id);
      const completed = [...merged].filter((id) => blockIds.includes(id));

      const totalBlocks = blockIds.length;
      const percentage = percentageOf(completed.length, totalBlocks, existing?.progressPercentage ?? 0);
      const allBlocksDone = totalBlocks > 0 && completed.length === totalBlocks;
      // A completed topic stays completed: saving another section never
      // downgrades it, so the completion date is not lost by accident.
      const alreadyCompleted = existing?.completionStatus === 'COMPLETED';
      const shouldComplete = input.status === 'COMPLETED' || allBlocksDone || alreadyCompleted;

      const data = {
        completedBlockIds: completed,
        lastBlockId: input.lastBlockId ?? existing?.lastBlockId ?? null,
        progressPercentage: shouldComplete ? 100 : percentage,
        completionStatus: shouldComplete ? ('COMPLETED' as const) : ('IN_PROGRESS' as const),
        completedAt: shouldComplete ? (existing?.completedAt ?? now) : null,
        startedAt: existing?.startedAt ?? now,
        lastAccessedAt: now,
      };

      if (!existing) {
        return tx.learningProgress.create({ data: { userId, topicId: topic.id, ...data } });
      }
      return tx.learningProgress.update({
        where: { userId_topicId: { userId, topicId: topic.id } },
        data,
      });
    });

    return shapeProgress(row, topic, blockIds);
  }

  async completeTopic(userId: string, topicInput: string, language = 'en') {
    const { topic, blockIds } = await this.resolvePublishedTopic(topicInput, language);

    const row = await prisma.$transaction(async (tx) => {
      const existing = await tx.learningProgress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } },
      });
      const now = new Date();

      return tx.learningProgress.upsert({
        where: { userId_topicId: { userId, topicId: topic.id } },
        create: {
          userId,
          topicId: topic.id,
          completionStatus: 'COMPLETED',
          progressPercentage: 100,
          startedAt: now,
          lastAccessedAt: now,
          completedAt: now,
          completedBlockIds: blockIds,
        },
        update: {
          completionStatus: 'COMPLETED',
          progressPercentage: 100,
          startedAt: existing?.startedAt ?? now,
          lastAccessedAt: now,
          completedAt: existing?.completedAt ?? now,
          completedBlockIds: blockIds,
        },
      });
    });

    return shapeProgress(row, topic, blockIds);
  }

  /** Quiz history for one topic, scoped to the caller. */
  async getTopicQuizAttempts(userId: string, topicInput: string, language = 'en') {
    const { topic } = await this.resolvePublishedTopic(topicInput, language);
    const attempts = await prisma.quizAttempt.findMany({
      where: { userId, topicId: topic.id },
      orderBy: [{ createdAt: 'desc' }, { attemptNumber: 'desc' }],
      take: 50,
    });

    return {
      topicId: topic.id,
      topicSlug: topic.slug,
      attempts,
      bestPercentage: attempts.reduce((best, item) => Math.max(best, item.percentage), 0),
    };
  }

  async getRecentQuizAttempts(userId: string, take = 10) {
    return prisma.quizAttempt.findMany({
      where: { userId, topic: { isActive: true, contentStatus: 'PUBLISHED' } },
      orderBy: { createdAt: 'desc' },
      take: Math.min(50, Math.max(1, take)),
      include: { topic: { select: { id: true, slug: true, title: true, systemId: true } } },
    });
  }

  /** Legacy stats endpoint, backed by the same real rows as the overview. */
  async getUserStats(userId: string) {
    const overview = await this.getOverview(userId);
    return overview.stats;
  }

  /**
   * One aggregate for the dashboard and progress pages. Every number is derived
   * from `learning_progress`, `quiz_attempts` and published topics; nothing is
   * seeded or estimated.
   */
  async getOverview(userId: string, language = 'en') {
    const [rows, attempts, systems, recommendedCandidates] = await Promise.all([
      prisma.learningProgress.findMany({
        where: { userId, topic: { isActive: true, contentStatus: 'PUBLISHED' } },
        include: {
          topic: {
            select: {
              id: true,
              slug: true,
              title: true,
              difficulty: true,
              sortOrder: true,
              content: true,
              systemId: true,
              system: { select: { id: true, name: true, slug: true, sortOrder: true } },
            },
          },
        },
        orderBy: { lastAccessedAt: 'desc' },
      }),
      prisma.quizAttempt.findMany({
        where: { userId, topic: { isActive: true, contentStatus: 'PUBLISHED' } },
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: { topic: { select: { id: true, slug: true, title: true, systemId: true } } },
      }),
      prisma.anatomySystem.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          sortOrder: true,
          topics: {
            where: { isActive: true, contentStatus: 'PUBLISHED' },
            select: { id: true },
          },
        },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.anatomyTopic.findMany({
        where: {
          isActive: true,
          contentStatus: 'PUBLISHED',
          NOT: { learningProgress: { some: { userId } } },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          difficulty: true,
          sortOrder: true,
          systemId: true,
          system: { select: { id: true, name: true, slug: true, sortOrder: true } },
        },
        orderBy: [{ system: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
        take: 3,
      }),
    ]);

    const topics = rows.map((row) => {
      const blockIds = lessonBlockIds(row.topic.content, language);
      const shaped = shapeProgress(row, row.topic, blockIds);
      return {
        ...shaped,
        difficulty: row.topic.difficulty,
        systemId: row.topic.systemId,
        systemName: row.topic.system?.name ?? null,
        systemSlug: row.topic.system?.slug ?? null,
        systemSortOrder: row.topic.system?.sortOrder ?? 0,
        topicSortOrder: row.topic.sortOrder,
      };
    });

    const bestByQuiz = new Map<string, { percentage: number; score: number; maxScore: number }>();
    for (const attempt of attempts) {
      const key = `${attempt.topicId}:${attempt.quizBlockId}`;
      const current = bestByQuiz.get(key);
      if (!current || attempt.percentage > current.percentage) {
        bestByQuiz.set(key, {
          percentage: attempt.percentage,
          score: attempt.score,
          maxScore: attempt.maxScore,
        });
      }
    }
    const bestScores = [...bestByQuiz.values()];
    const averageQuizPercentage =
      bestScores.length > 0
        ? Math.round(bestScores.reduce((sum, item) => sum + item.percentage, 0) / bestScores.length)
        : 0;

    const publishedTopicCount = systems.reduce((total, system) => total + system.topics.length, 0);
    const completedTopics = topics.filter((topic) => topic.completionStatus === 'COMPLETED').length;
    const inProgressTopics = topics.filter((topic) => topic.completionStatus === 'IN_PROGRESS').length;

    const systemProgress = systems
      .map((system) => {
        const own = topics.filter((topic) => topic.systemId === system.id);
        const published = system.topics.length;
        const completed = own.filter((topic) => topic.completionStatus === 'COMPLETED').length;

        return {
          id: system.id,
          name: system.name,
          slug: system.slug,
          topicsTotal: published,
          topicsStarted: own.length,
          topicsCompleted: completed,
          topicsInProgress: own.filter((topic) => topic.completionStatus === 'IN_PROGRESS').length,
          percentage: published > 0 ? Math.round((completed / published) * 100) : 0,
        };
      })
      .filter((system) => system.topicsTotal > 0);

    const now = new Date();
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));

    const stats = {
      userId,
      totalTopics: publishedTopicCount,
      startedTopics: topics.length,
      completedTopics,
      inProgressTopics,
      notStartedTopics: Math.max(0, publishedTopicCount - topics.length),
      overallPercentage:
        publishedTopicCount > 0 ? Math.round((completedTopics / publishedTopicCount) * 100) : 0,
      averageQuizPercentage,
      quizzesTaken: bestScores.length,
      attemptsRecorded: attempts.length,
      averageScore: averageQuizPercentage,
      totalTimeSpent: 0,
      completionPercentage:
        publishedTopicCount > 0 ? Math.round((completedTopics / publishedTopicCount) * 100) : 0,
      activeThisWeek: rows.filter((row) => row.lastAccessedAt >= startOfWeek).length,
      completedThisWeek: rows.filter((row) => row.completedAt && row.completedAt >= startOfWeek)
        .length,
    };

    return {
      stats,
      continueLearning: topics
        .filter((topic) => topic.completionStatus === 'IN_PROGRESS')
        .slice(0, 5),
      recentActivity: topics.slice(0, 8),
      systems: systemProgress,
      recentQuizAttempts: attempts.slice(0, 10).map((attempt) => ({
        id: attempt.id,
        topicId: attempt.topicId,
        topicSlug: attempt.topic.slug,
        topicTitle: attempt.topic.title,
        quizBlockId: attempt.quizBlockId,
        attemptNumber: attempt.attemptNumber,
        score: attempt.score,
        maxScore: attempt.maxScore,
        percentage: attempt.percentage,
        createdAt: attempt.createdAt,
      })),
      recommended: recommendedCandidates.map((topic) => ({
        id: topic.id,
        slug: topic.slug,
        title: topic.title,
        difficulty: topic.difficulty,
        systemId: topic.systemId,
        systemName: topic.system?.name ?? null,
        systemSlug: topic.system?.slug ?? null,
        systemSortOrder: topic.system?.sortOrder ?? 0,
        topicSortOrder: topic.sortOrder,
      })),
      bestQuizScores: attempts
        .filter((attempt) => {
          const best = bestByQuiz.get(`${attempt.topicId}:${attempt.quizBlockId}`);
          return best && best.percentage === attempt.percentage;
        })
        .slice(0, 10)
        .map((attempt) => ({
          topicId: attempt.topicId,
          topicSlug: attempt.topic.slug,
          topicTitle: attempt.topic.title,
          quizBlockId: attempt.quizBlockId,
          percentage: attempt.percentage,
          score: attempt.score,
          maxScore: attempt.maxScore,
          achievedAt: attempt.createdAt,
        })),
    };
  }

  async getSystemProgress(userId: string, systemId: string) {
    const progress = await prisma.learningProgress.findMany({
      where: { userId, topic: { systemId, contentStatus: 'PUBLISHED' } },
      include: { topic: { select: { id: true, slug: true, title: true } } },
    });

    const completed = progress.filter((p) => p.completionStatus === 'COMPLETED').length;
    const inProgress = progress.filter((p) => p.completionStatus === 'IN_PROGRESS').length;

    return {
      systemId,
      totalTopics: progress.length,
      completedTopics: completed,
      inProgressTopics: inProgress,
      completionPercentage: progress.length > 0 ? Math.round((completed / progress.length) * 100) : 0,
      progress,
    };
  }

  /** Topics in a system with the caller's progress, for the dashboard lists. */
  async getSystemTopicsWithProgress(userId: string, systemId: string, language = 'en') {
    const topics = await prisma.anatomyTopic.findMany({
      where: { systemId, isActive: true, contentStatus: 'PUBLISHED' },
      include: {
        system: true,
        learningProgress: { where: { userId }, take: 1 },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return topics.map((topic) => {
      const {
        localizedTitles: _titles,
        translationReview: _review,
        learningProgress,
        ...rest
      } = topic;
      const localized = localizeTopic(topic as any, language);
      const row = learningProgress[0];
      const blockIds = lessonBlockIds(topic.content, language);

      return {
        ...rest,
        title: localized.title,
        titleEn: localized.titleEn,
        description: localized.description,
        localization: localized.localization,
        progress: row ? shapeProgress(row, topic, blockIds) : null,
      };
    });
  }
}

export default new LearningProgressService();
