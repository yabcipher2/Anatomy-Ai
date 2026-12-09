import { Request, Response } from 'express';
import { z } from 'zod';
import progressService, {
  ProgressValidationError,
  TopicNotFoundError,
} from '../services/progress.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Student progress endpoints. Every handler is behind `authenticate`, and the
 * user id always comes from the token — no endpoint accepts a user id, so one
 * student cannot read or change another student's progress.
 */

const languageOf = (req: Request): string =>
  typeof req.query.language === 'string' && req.query.language.trim()
    ? req.query.language.trim()
    : 'en';

const idOf = (req: Request) => String(req.params.topicId ?? '');

const updateSchema = z.object({
  status: z.enum(['IN_PROGRESS', 'COMPLETED']).optional(),
  lastBlockId: z.string().trim().min(1).max(64).nullish(),
  completedBlockIds: z.array(z.string().trim().min(1).max(64)).max(200).optional(),
  completedBlockId: z.string().trim().min(1).max(64).optional(),
});

const toFieldErrors = (field: string, message: string) => ({ [field]: [message] });

const handleError = (res: Response, error: unknown, context: string) => {
  if (error instanceof TopicNotFoundError) {
    // Drafts and unknown topics are indistinguishable to a student.
    sendError(res, 'Topic not found', 404);
    return;
  }
  if (error instanceof ProgressValidationError) {
    sendError(res, error.message, 422, toFieldErrors(error.field, error.message));
    return;
  }
  logger.error(context, error);
  sendError(res, 'Failed to process progress request', 500);
};

export const getUserStats = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const stats = await progressService.getUserStats(user.userId);
    sendSuccess(res, stats, 'User stats retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching user stats:');
  }
};

/** Dashboard + progress page aggregate, derived from real records only. */
export const getOverview = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const overview = await progressService.getOverview(user.userId, languageOf(req));
    sendSuccess(res, overview, 'Learning overview retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching learning overview:');
  }
};

export const getTopicProgress = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const progress = await progressService.getProgress(user.userId, idOf(req), languageOf(req));
    sendSuccess(res, progress, 'Topic progress retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching topic progress:');
  }
};

export const startTopic = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const progress = await progressService.startLesson(user.userId, idOf(req), languageOf(req));
    sendSuccess(res, progress, 'Lesson started');
  } catch (error) {
    handleError(res, error, 'Error starting lesson:');
  }
};

export const updateTopicProgress = async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path.length ? issue.path.join('.') : 'body';
      (errors[field] ??= []).push(issue.message);
    }
    sendError(res, 'Validation failed', 400, errors);
    return;
  }

  try {
    const user = req.user!;
    const progress = await progressService.updateProgress(
      user.userId,
      idOf(req),
      parsed.data,
      languageOf(req)
    );
    sendSuccess(res, progress, 'Progress updated successfully');
  } catch (error) {
    handleError(res, error, 'Error updating progress:');
  }
};

export const completeTopic = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const progress = await progressService.completeTopic(user.userId, idOf(req), languageOf(req));
    sendSuccess(res, progress, 'Topic marked as completed');
  } catch (error) {
    handleError(res, error, 'Error completing topic:');
  }
};

export const getTopicQuizAttempts = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const attempts = await progressService.getTopicQuizAttempts(
      user.userId,
      idOf(req),
      languageOf(req)
    );
    sendSuccess(res, attempts, 'Quiz attempts retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching quiz attempts:');
  }
};

export const getRecentQuizAttempts = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const take = Math.min(50, Math.max(1, Number(req.query.take) || 10));
    const attempts = await progressService.getRecentQuizAttempts(user.userId, take);
    sendSuccess(res, attempts, 'Recent quiz attempts retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching recent quiz attempts:');
  }
};

export const getSystemProgress = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const progress = await progressService.getSystemProgress(
      user.userId,
      String(req.params.systemId ?? '')
    );
    sendSuccess(res, progress, 'System progress retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching system progress:');
  }
};

export const getSystemTopicsWithProgress = async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const topics = await progressService.getSystemTopicsWithProgress(
      user.userId,
      String(req.params.systemId ?? ''),
      languageOf(req)
    );
    sendSuccess(res, topics, 'System topics with progress retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error fetching system topics:');
  }
};
