import { Request, Response } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import topicAdminService, {
  TOPIC_CONTENT_STATUSES,
  TOPIC_LOCALES,
  TOPIC_TRANSLATION_LOCALES,
  TopicConflictError,
  TopicNotFoundError,
  TopicValidationError,
  type TopicPublishIssue,
} from '../services/topicAdmin.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import { lessonDocumentSchema } from '../services/lessonContent.service.js';

/**
 * Admin topic management endpoints (`/topics/admin/*`).
 *
 * Every handler assumes `authenticate` + `authorize('ADMIN', 'SUPER_ADMIN')`
 * already ran. Validation is strict and whitelisted: an update payload can
 * never smuggle `contentStatus` or `publishedAt` past the publish endpoints.
 */

const statusSchema = z.enum(TOPIC_CONTENT_STATUSES);

/** A locale-keyed map that only accepts the languages the app supports. */
const localeMap = <T extends z.ZodTypeAny>(value: T, allowed: readonly string[]) =>
  z.record(z.string(), value).superRefine((map, ctx) => {
    for (const key of Object.keys(map)) {
      if (!allowed.includes(key)) {
        ctx.addIssue({ code: 'custom', path: [key], message: `Unsupported locale: ${key}` });
      }
    }
  });

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug may only contain lowercase letters, numbers and hyphens'
  );

const titleSchema = z.string().trim().min(3, 'Title must be at least 3 characters').max(200);
const descriptionMap = localeMap(z.string().max(5000), TOPIC_LOCALES);
const titleMap = localeMap(z.string().max(200), TOPIC_TRANSLATION_LOCALES);

const isoDate = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Must be an ISO date');

const reviewEntrySchema = z.object({
  status: z.enum(['DRAFT', 'REVIEWED', 'NONE']),
  method: z.string().trim().max(60).nullish(),
  note: z.string().trim().max(500).nullish(),
  reviewedAt: isoDate.nullish(),
});

const reviewMap = localeMap(reviewEntrySchema, TOPIC_TRANSLATION_LOCALES);

const baseFields = {
  title: titleSchema.optional(),
  description: descriptionMap.optional(),
  localizedTitles: titleMap.optional(),
  translationReview: reviewMap.optional(),
  systemId: z.string().min(1).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  imageUrl: z.string().trim().url().max(2000).nullish(),
  videoUrl: z.string().trim().url().max(2000).nullish(),
  sortOrder: z.coerce.number().int().min(0).max(10_000).optional(),
  has3DContent: z.boolean().optional(),
  hasAnimation: z.boolean().optional(),
  structureId: z.string().min(1).nullish(),
  /** Structured lesson documents, one per locale. */
  content: localeMap(lessonDocumentSchema, TOPIC_LOCALES).optional(),
};

const createSchema = z.object({
  ...baseFields,
  title: titleSchema,
  slug: slugSchema,
  systemId: z.string().min(1),
  description: descriptionMap.refine(
    (map) => typeof map.en === 'string' && map.en.trim().length > 0,
    { message: 'An English description is required', path: ['en'] }
  ),
});

const updateSchema = z.object(baseFields);

const listQuerySchema = z.object({
  status: statusSchema.optional(),
  systemId: z.string().trim().min(1).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const validationErrors = (error: z.ZodError): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.length ? issue.path.join('.') : 'body';
    (errors[path] ??= []).push(issue.message);
  }
  return errors;
};

const parseBody = <T>(res: Response, schema: z.ZodType<T>, body: unknown): T | undefined => {
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, validationErrors(parsed.error));
    return undefined;
  }
  return parsed.data;
};

const toFieldErrors = (issues: TopicPublishIssue[]): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  for (const issue of issues) {
    (errors[issue.field] ??= []).push(issue.message);
  }
  return errors;
};

const handleError = (res: Response, error: unknown, context: string) => {
  if (error instanceof TopicNotFoundError) {
    sendError(res, 'Topic not found', 404);
    return;
  }
  if (error instanceof TopicConflictError) {
    sendError(res, error.message, 409);
    return;
  }
  if (error instanceof TopicValidationError) {
    // Service-level validation: unknown system/structure, publish preconditions.
    // Malformed input is caught by the zod parse before reaching the service.
    sendError(res, error.message, 422, toFieldErrors(error.issues));
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      sendError(res, 'A topic with this slug already exists', 409);
      return;
    }
    if (error.code === 'P2025') {
      sendError(res, 'Topic not found', 404);
      return;
    }
  }
  logger.error(context, error);
  sendError(res, 'Failed to process topic request', 500);
};

const idOf = (req: Request) => String(req.params.topicId ?? '');

export const adminListTopics = async (req: Request, res: Response) => {
  const query = listQuerySchema.safeParse(req.query);
  if (!query.success) {
    sendError(res, 'Validation failed', 400, validationErrors(query.error));
    return;
  }

  try {
    const result = await topicAdminService.list(query.data);
    sendSuccess(res, result, 'Topics retrieved successfully');
  } catch (error) {
    handleError(res, error, 'Error listing topics (admin):');
  }
};

export const adminGetTopic = async (req: Request, res: Response) => {
  try {
    const topic = await topicAdminService.get(idOf(req));
    sendSuccess(res, topic, 'Topic retrieved successfully');
  } catch (error) {
    handleError(res, error, `Error fetching topic ${idOf(req)} (admin):`);
  }
};

export const adminValidateTopic = async (req: Request, res: Response) => {
  try {
    const validation = await topicAdminService.validation(idOf(req));
    sendSuccess(res, validation, 'Publish validation retrieved successfully');
  } catch (error) {
    handleError(res, error, `Error validating topic ${idOf(req)}:`);
  }
};

export const adminCreateTopic = async (req: Request, res: Response) => {
  const body = parseBody(res, createSchema, req.body);
  if (!body) return;

  try {
    const topic = await topicAdminService.create(body);
    sendSuccess(res, topic, 'Topic created successfully', 201);
  } catch (error) {
    handleError(res, error, 'Error creating topic (admin):');
  }
};

export const adminUpdateTopic = async (req: Request, res: Response) => {
  const body = parseBody(res, updateSchema, req.body);
  if (!body) return;

  // An edit must never publish or unpublish: those are explicit operations.
  if ('contentStatus' in (req.body ?? {}) || 'publishedAt' in (req.body ?? {})) {
    sendError(
      res,
      'Publication status cannot be changed through an edit; use the publish or unpublish endpoint',
      400,
      { contentStatus: ['Use the publish or unpublish endpoint'] }
    );
    return;
  }
  if ('slug' in (req.body ?? {})) {
    sendError(res, 'The topic slug cannot be changed through an edit', 400, {
      slug: ['The slug is preserved by the editor'],
    });
    return;
  }

  try {
    const topic = await topicAdminService.update(idOf(req), body);
    sendSuccess(res, topic, 'Topic updated successfully');
  } catch (error) {
    handleError(res, error, `Error updating topic ${idOf(req)} (admin):`);
  }
};

export const adminPublishTopic = async (req: Request, res: Response) => {
  try {
    const result = await topicAdminService.publish(idOf(req));
    sendSuccess(res, result, 'Topic published successfully');
  } catch (error) {
    handleError(res, error, `Error publishing topic ${idOf(req)}:`);
  }
};

export const adminUnpublishTopic = async (req: Request, res: Response) => {
  try {
    const topic = await topicAdminService.unpublish(idOf(req));
    sendSuccess(res, topic, 'Topic unpublished successfully');
  } catch (error) {
    handleError(res, error, `Error unpublishing topic ${idOf(req)}:`);
  }
};
