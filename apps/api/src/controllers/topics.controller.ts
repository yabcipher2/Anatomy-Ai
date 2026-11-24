import { Request, Response } from 'express';
import anatomyService from '../services/anatomy.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import prisma from '../config/database.js';

const getQueryParam = (param: string | string[] | undefined): string => {
  if (Array.isArray(param)) return param[0] || '';
  return (param as string) || '';
};

export const getTopic = async (req: Request, res: Response) => {
  try {
    const { topicId } = req.params;
    const language = getQueryParam(req.query.language) || 'en';

    const topic = await anatomyService.getTopicBySlug(topicId, language);
    sendSuccess(res, topic, 'Topic retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching topic ${req.params.topicId}:`, error);
    sendError(res, 'Topic not found', 404);
  }
};

export const getTopicStructures = async (req: Request, res: Response) => {
  try {
    const { topicId } = req.params;

    const topic = await anatomyService.getTopicBySlug(topicId, 'en');
    if (!topic) {
      sendError(res, 'Topic not found', 404);
      return;
    }

    const structures = await anatomyService.getTopicStructures(topicId);
    sendSuccess(res, structures, 'Topic structures retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching structures for topic ${req.params.topicId}:`, error);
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
    const { topicId } = req.params;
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
    const { topicId } = req.params;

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
          system: { select: { id: true, name: true, slug: true } },
          learningProgress: { select: { completionStatus: true } },
        },
        skip,
        take: limit,
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.anatomyTopic.count({ where }),
    ]);

    // Format response with language support
    const formattedTopics = topics.map((topic: any) => ({
      id: topic.id,
      title: topic.title,
      slug: topic.slug,
      description:
        topic.description && typeof topic.description === 'object'
          ? topic.description[language] || topic.description['en'] || null
          : topic.description,
      content:
        topic.content && typeof topic.content === 'object'
          ? topic.content[language] || topic.content['en'] || null
          : topic.content,
      difficulty: topic.difficulty,
      systemId: topic.systemId,
      system: topic.system,
      imageUrl: topic.imageUrl,
      has3DContent: topic.has3DContent,
      hasAnimation: topic.hasAnimation,
      learningProgressCount: topic.learningProgress.length,
    }));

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
