import { Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import videoLessonService from '../services/videoLesson.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import {
  isSupportedCaptionUrl,
  isSupportedImageUrl,
  parseVideoUrl,
} from '../utils/videoUrl.js';

const LANGUAGES = ['en', 'am', 'om', 'ar', 'fr', 'es'] as const;
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const CONTENT_STATUSES = ['DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'] as const;

const localizedText = z
  .record(z.string(), z.string().min(1).max(500))
  .refine((value) => typeof value.en === 'string' && value.en.trim().length > 0, {
    message: 'English text is required',
  });

const localizedObjectives = z.record(z.string(), z.array(z.string().min(1).max(300)).max(20));

const captionTrack = z.object({
  language: z.enum(LANGUAGES),
  label: z.string().min(1).max(60),
  url: z.string().url(),
});

const listQuerySchema = z.object({
  systemId: z.string().min(1).optional(),
  topicId: z.string().min(1).optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  q: z.string().trim().max(100).optional(),
  language: z.enum(LANGUAGES).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(50).optional(),
});

const progressSchema = z.object({
  positionSeconds: z.coerce.number().finite().min(0).max(60 * 60 * 24),
  durationSeconds: z.coerce.number().finite().min(0).max(60 * 60 * 24).optional(),
});

const lessonFields = {
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers and hyphens'),
  title: localizedText,
  description: localizedText.optional().nullable(),
  learningObjectives: localizedObjectives.optional().nullable(),
  captions: z.array(captionTrack).max(10).optional().nullable(),
  videoUrl: z.string().min(1),
  thumbnailUrl: z.string().url().optional().nullable(),
  durationSeconds: z.coerce.number().int().min(0).max(60 * 60 * 12).optional(),
  sourceChannel: z.string().trim().min(1).max(120).optional().nullable(),
  sourceLicense: z.string().trim().min(1).max(60).optional(),
  allowDownload: z.boolean().optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  systemId: z.string().min(1),
  topicId: z.string().min(1).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(10_000).optional(),
};

const createSchema = z.object(lessonFields);
const updateSchema = z.object({
  ...lessonFields,
  slug: lessonFields.slug.optional(),
  title: lessonFields.title.optional(),
  videoUrl: lessonFields.videoUrl.optional(),
  systemId: lessonFields.systemId.optional(),
});

const adminListSchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
  language: z.enum(LANGUAGES).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
});

const validationErrors = (error: ZodError): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.length ? issue.path.join('.') : 'body';
    (errors[path] ??= []).push(issue.message);
  }
  return errors;
};

const parseBody = <T>(
  res: Response,
  schema: z.ZodType<T>,
  body: unknown
): T | undefined => {
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, validationErrors(parsed.error));
    return undefined;
  }
  return parsed.data;
};

const handlePrismaError = (res: Response, error: unknown, context: string) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      sendError(res, 'A lesson with this slug already exists', 409);
      return;
    }
    if (error.code === 'P2025') {
      sendError(res, 'Video lesson not found', 404);
      return;
    }
    if (error.code === 'P2003') {
      sendError(res, 'Unknown anatomy system or topic', 400);
      return;
    }
  }
  logger.error(context, error);
  sendError(res, 'Failed to process video lesson request', 500);
};

const slugOf = (req: Request) => String(req.params.slug ?? '');

// ---------------------------------------------------------------- public API

export const listVideoLessons = async (req: Request, res: Response) => {
  const query = listQuerySchema.safeParse(req.query);
  if (!query.success) {
    sendError(res, 'Validation failed', 400, validationErrors(query.error));
    return;
  }

  try {
    const result = await videoLessonService.listPublic(query.data);
    sendSuccess(res, result, 'Video lessons retrieved successfully');
  } catch (error) {
    logger.error('Error listing video lessons:', error);
    sendError(res, 'Failed to retrieve video lessons', 500);
  }
};

export const getVideoLesson = async (req: Request, res: Response) => {
  const language = typeof req.query.language === 'string' ? req.query.language : 'en';

  try {
    const lesson = await videoLessonService.getPublicBySlug(slugOf(req), language);
    if (!lesson) {
      sendError(res, 'Video lesson not found', 404);
      return;
    }
    sendSuccess(res, lesson, 'Video lesson retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching video lesson ${slugOf(req)}:`, error);
    sendError(res, 'Failed to retrieve video lesson', 500);
  }
};

export const getRelatedVideoLessons = async (req: Request, res: Response) => {
  const language = typeof req.query.language === 'string' ? req.query.language : 'en';
  const take = Math.min(12, Math.max(1, parseInt(String(req.query.take ?? '4'), 10) || 4));

  try {
    const lessons = await videoLessonService.getRelated(slugOf(req), language, take);
    sendSuccess(res, lessons, 'Related video lessons retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching related lessons for ${slugOf(req)}:`, error);
    sendError(res, 'Failed to retrieve related video lessons', 500);
  }
};

// -------------------------------------------------------------- student progress

export const getVideoProgress = async (req: Request, res: Response) => {
  try {
    const lesson = await videoLessonService.getPublicBySlug(slugOf(req));
    if (!lesson) {
      sendError(res, 'Video lesson not found', 404);
      return;
    }

    const progress = await videoLessonService.getProgress(req.user!.userId, lesson.id);
    sendSuccess(
      res,
      progress ?? {
        lessonId: lesson.id,
        positionSeconds: 0,
        watchedSeconds: 0,
        completionStatus: 'NOT_STARTED',
        lastWatchedAt: null,
        completedAt: null,
      },
      'Video progress retrieved successfully'
    );
  } catch (error) {
    logger.error(`Error fetching video progress for ${slugOf(req)}:`, error);
    sendError(res, 'Failed to retrieve video progress', 500);
  }
};

export const saveVideoProgress = async (req: Request, res: Response) => {
  const body = parseBody(res, progressSchema, req.body);
  if (!body) return;

  try {
    const lesson = await videoLessonService.getPublicBySlug(slugOf(req));
    if (!lesson) {
      // Drafts and archived lessons are not playable, so they cannot be tracked.
      sendError(res, 'Video lesson not found', 404);
      return;
    }

    const progress = await videoLessonService.trackProgress(
      req.user!.userId,
      lesson.id,
      body
    );
    sendSuccess(res, progress, 'Video progress saved');
  } catch (error) {
    logger.error(`Error saving video progress for ${slugOf(req)}:`, error);
    sendError(res, 'Failed to save video progress', 500);
  }
};

// ------------------------------------------------------------------- admin API

export const adminListVideoLessons = async (req: Request, res: Response) => {
  const query = adminListSchema.safeParse(req.query);
  if (!query.success) {
    sendError(res, 'Validation failed', 400, validationErrors(query.error));
    return;
  }

  try {
    const result = await videoLessonService.adminList(query.data);
    sendSuccess(res, result, 'Video lessons retrieved successfully');
  } catch (error) {
    logger.error('Error listing video lessons (admin):', error);
    sendError(res, 'Failed to retrieve video lessons', 500);
  }
};

export const createVideoLesson = async (req: Request, res: Response) => {
  const body = parseBody(res, createSchema, req.body);
  if (!body) return;

  const video = parseVideoUrl(body.videoUrl);
  if (!video.ok) {
    sendError(res, 'Validation failed', 400, { videoUrl: [video.error] });
    return;
  }

  if (body.thumbnailUrl && !isSupportedImageUrl(body.thumbnailUrl)) {
    sendError(res, 'Validation failed', 400, {
      thumbnailUrl: ['Thumbnail must be an HTTPS image URL'],
    });
    return;
  }

  const invalidCaption = (body.captions ?? []).find(
    (track) => !isSupportedCaptionUrl(track.url)
  );
  if (invalidCaption) {
    sendError(res, 'Validation failed', 400, {
      captions: ['Caption tracks must be HTTPS .vtt files'],
    });
    return;
  }

  try {
    const lesson = await videoLessonService.create({
      ...body,
      provider: video.video.provider,
      videoUrl: video.video.url,
      providerVideoId: video.video.providerVideoId,
      description: body.description ?? null,
      learningObjectives: body.learningObjectives ?? null,
      captions: body.captions ?? null,
      thumbnailUrl: body.thumbnailUrl ?? null,
      topicId: body.topicId ?? null,
    });
    sendSuccess(res, lesson, 'Video lesson created successfully', 201);
  } catch (error) {
    handlePrismaError(res, error, 'Error creating video lesson:');
  }
};

export const updateVideoLesson = async (req: Request, res: Response) => {
  const body = parseBody(res, updateSchema, req.body);
  if (!body) return;

  const update: Record<string, unknown> = { ...body };

  if (body.videoUrl) {
    const video = parseVideoUrl(body.videoUrl);
    if (!video.ok) {
      sendError(res, 'Validation failed', 400, { videoUrl: [video.error] });
      return;
    }
    update.videoUrl = video.video.url;
    update.provider = video.video.provider;
    update.providerVideoId = video.video.providerVideoId;
  }

  if (body.thumbnailUrl && !isSupportedImageUrl(body.thumbnailUrl)) {
    sendError(res, 'Validation failed', 400, {
      thumbnailUrl: ['Thumbnail must be an HTTPS image URL'],
    });
    return;
  }

  const invalidCaption = (body.captions ?? []).find(
    (track) => !isSupportedCaptionUrl(track.url)
  );
  if (invalidCaption) {
    sendError(res, 'Validation failed', 400, {
      captions: ['Caption tracks must be HTTPS .vtt files'],
    });
    return;
  }

  try {
    const lesson = await videoLessonService.update(String(req.params.id ?? ''), update as any);
    sendSuccess(res, lesson, 'Video lesson updated successfully');
  } catch (error) {
    handlePrismaError(res, error, 'Error updating video lesson:');
  }
};

export const publishVideoLesson = async (req: Request, res: Response) => {
  try {
    const lesson = await videoLessonService.publish(String(req.params.id ?? ''));
    sendSuccess(res, lesson, 'Video lesson published successfully');
  } catch (error) {
    handlePrismaError(res, error, 'Error publishing video lesson:');
  }
};

export const archiveVideoLesson = async (req: Request, res: Response) => {
  try {
    const lesson = await videoLessonService.archive(String(req.params.id ?? ''));
    sendSuccess(res, lesson, 'Video lesson archived successfully');
  } catch (error) {
    handlePrismaError(res, error, 'Error archiving video lesson:');
  }
};
