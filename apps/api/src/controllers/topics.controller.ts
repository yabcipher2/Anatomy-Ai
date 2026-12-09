import { Request, Response } from 'express';
import anatomyService from '../services/anatomy.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import prisma from '../config/database.js';
import { localizeSystem, localizeTopic, normalizeLanguage } from '../utils/localization.js';
import { quizAnswerSchema } from '../services/lessonContent.service.js';
import type { JwtPayload } from '../middleware/auth.js';

const getQueryParam = (param: unknown): string => {
  if (Array.isArray(param)) {
    const [first] = param;
    return typeof first === 'string' ? first : '';
  }
  return typeof param === 'string' ? param : '';
};

/** First string value of a route parameter; arrays never occur on these routes. */
const getRouteParam = (param: unknown): string => {
  const value = Array.isArray(param) ? param[0] : param;
  return typeof value === 'string' ? value : '';
};

export const getTopic = async (req: Request, res: Response) => {
  try {
    const topicId = getRouteParam(req.params.topicId);
    const language = getQueryParam(req.query.language) || 'en';

    const topic = await anatomyService.getTopicBySlug(topicId, language);
    sendSuccess(res, topic, 'Topic retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching topic ${req.params.topicId}:`, error);
    sendError(res, 'Topic not found', 404);
  }
};

/**
 * Admin-only draft preview.
 *
 * The public detail endpoint 404s for unpublished topics; reviewers reach the
 * same record through this route with an ADMIN token, and the payload still
 * carries `contentStatus`/`publishedAt` so the caller knows it is a draft.
 */
export const previewTopic = async (req: Request, res: Response) => {
  try {
    const topicId = getRouteParam(req.params.topicId);
    const language = getQueryParam(req.query.language) || 'en';

    const topic = await anatomyService.getTopicBySlug(topicId, language, {
      includeUnpublished: true,
    });
    sendSuccess(res, topic, 'Topic preview retrieved successfully');
  } catch (error) {
    logger.error(`Error previewing topic ${req.params.topicId}:`, error);
    sendError(res, 'Topic not found', 404);
  }
};

/**
 * Grade a quiz attempt on a published lesson. The answer key stays on the
 * server, so this is the only way a student learns which options were right.
 */
export const checkTopicQuiz = async (req: Request, res: Response) => {
  const parsed = quizAnswerSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, { answers: ['Answers must be a map of question id to option ids'] });
    return;
  }

  const topicId = getRouteParam(req.params.topicId);
  const blockId = getRouteParam(req.params.blockId);
  const language = getQueryParam(req.query.language) || 'en';

  try {
    // The route uses optional authentication: a signed-in student gets the
    // attempt persisted, an anonymous caller is graded without a record.
    const user = req.user as JwtPayload | undefined;
    const result = await anatomyService.checkQuizAnswer(
      topicId,
      blockId,
      language,
      parsed.data.answers,
      user?.userId
    );
    sendSuccess(res, result, 'Quiz graded successfully');
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Quiz not found')) {
      sendError(res, 'Quiz not found', 404);
      return;
    }
    logger.error(`Error grading quiz ${blockId} for topic ${topicId}:`, error);
    sendError(res, 'Topic not found', 404);
  }
};

export const getTopicStructures = async (req: Request, res: Response) => {
  const topicId = getRouteParam(req.params.topicId);
  const language = getQueryParam(req.query.language) || 'en';
  const skip = Math.max(0, parseInt(getQueryParam(req.query.skip)) || 0);
  const take = Math.min(100, Math.max(1, parseInt(getQueryParam(req.query.take)) || 50));

  try {
    const topic = await anatomyService.getTopicBySlug(topicId, language);
    if (!topic) {
      sendError(res, 'Topic not found', 404);
      return;
    }

    const structures = await anatomyService.getTopicStructures(topic.slug, {
      language,
      skip,
      take,
    });
    sendSuccess(res, structures, 'Topic structures retrieved successfully');
  } catch (error) {
    // `getTopicBySlug` throws for an unknown, unpublished or malformed topic id;
    // that is a client-side 404, not a server error.
    if (error instanceof Error && error.message.startsWith('Topic not found')) {
      sendError(res, 'Topic not found', 404);
      return;
    }

    logger.error(`Error fetching structures for topic ${topicId}:`, error);
    sendError(res, 'Failed to fetch structures', 500);
  }
};

export const createTopic = async (req: Request, res: Response) => {
  try {
    const { systemId, title, slug, description, difficulty, imageUrl, sortOrder } = req.body;

    if (!systemId || !title || !slug) {
      sendError(res, 'systemId, title, and slug are required', 400);
      return;
    }

    const topic = await anatomyService.createTopic({
      systemId,
      title,
      slug,
      description,
      difficulty: difficulty || 'BEGINNER',
      imageUrl,
      sortOrder: sortOrder || 0,
    });

    sendSuccess(res, topic, 'Topic created successfully', 201);
  } catch (error: any) {
    logger.error('Error creating topic:', error);
    sendError(res, error.message || 'Failed to create topic', 400);
  }
};

export const updateTopic = async (req: Request, res: Response) => {
  try {
    const topicId = getRouteParam(req.params.topicId);
    const update = req.body;

    const topic = await anatomyService.updateTopic(topicId, update);
    sendSuccess(res, topic, 'Topic updated successfully');
  } catch (error: any) {
    logger.error(`Error updating topic ${req.params.topicId}:`, error);
    sendError(res, error.message || 'Failed to update topic', 400);
  }
};

export const publishTopic = async (req: Request, res: Response) => {
  try {
    const topicId = getRouteParam(req.params.topicId);

    const topic = await anatomyService.publishTopic(topicId);
    sendSuccess(res, topic, 'Topic published successfully');
  } catch (error: any) {
    logger.error(`Error publishing topic ${req.params.topicId}:`, error);
    sendError(res, error.message || 'Failed to publish topic', 400);
  }
};

export const getAllTopics = async (req: Request, res: Response) => {
  try {
    const language = getQueryParam(req.query.language) || 'en';
    const systemId = getQueryParam(req.query.systemId);
    const difficulty = getQueryParam(req.query.difficulty);
    const page = Math.max(1, parseInt(getQueryParam(req.query.page)) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(getQueryParam(req.query.limit)) || 10));
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = { isActive: true, contentStatus: 'PUBLISHED' };
    if (systemId) where.systemId = systemId;
    if (difficulty) where.difficulty = difficulty;

    // Get topics with pagination
    const [topics, total] = await Promise.all([
      prisma.anatomyTopic.findMany({
        where,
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
          learningProgress: { select: { completionStatus: true } },
        },
        skip,
        take: limit,
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.anatomyTopic.count({ where }),
    ]);

    // Format response with language support
    const formattedTopics = topics.map((topic: any) => {
      const localizedTopic = localizeTopic(topic, language);
      const localizedSystem = topic.system ? localizeSystem(topic.system, language) : null;

      return {
        id: topic.id,
        title: localizedTopic.title,
        titleEn: localizedTopic.titleEn,
        /** Language the returned title and description are written in. */
        language: normalizeLanguage(language),
        slug: topic.slug,
        description: localizedTopic.description,
        localization: localizedTopic.localization,
        content:
          topic.content && typeof topic.content === 'object'
            ? topic.content[language] || topic.content['en'] || null
            : topic.content,
        difficulty: topic.difficulty,
        systemId: topic.systemId,
        system: localizedSystem
          ? {
              id: topic.system.id,
              slug: topic.system.slug,
              name: localizedSystem.name,
              nameEn: localizedSystem.nameEn,
              description: localizedSystem.description,
              localization: localizedSystem.localization,
            }
          : null,
        imageUrl: topic.imageUrl,
        has3DContent: topic.has3DContent,
        hasAnimation: topic.hasAnimation,
        learningProgressCount: topic.learningProgress.length,
      };
    });

    sendSuccess(
      res,
      {
        topics: formattedTopics,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
          hasMore: skip + limit < total,
        },
      },
      'Topics retrieved successfully'
    );
  } catch (error: any) {
    logger.error('Error fetching all topics:', error);
    sendError(res, error.message || 'Failed to fetch topics', 500);
  }
};
