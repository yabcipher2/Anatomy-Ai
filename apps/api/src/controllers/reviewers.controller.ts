import { Request, Response } from 'express';
import { z } from 'zod';
import * as reviewerService from '../services/reviewer.service.js';
import { ReviewAccessError, TRANSLATION_LOCALES, isUserRole } from '../services/reviewer.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Reviewer foundation endpoints.
 *
 * Route guards only establish that the caller is a staff member or a
 * SUPER_ADMIN. Every topic- or locale-scoped decision is made in the service,
 * where the role and the active assignment are checked together.
 */

const assignmentSchema = z.object({
  userId: z.string().trim().min(1).max(64),
  kind: z.enum(['SCIENTIFIC', 'TRANSLATION']),
  locale: z.enum(TRANSLATION_LOCALES).optional(),
  topicId: z.string().trim().min(1).max(64).optional(),
});

const roleSchema = z.object({
  role: z.string().trim().min(1).max(40),
  reason: z.string().trim().max(1000).optional(),
});

const overrideSchema = z.object({
  reviewId: z.string().trim().min(1).max(64),
  submittedBy: z.string().trim().min(1).max(64),
  topicId: z.string().trim().min(1).max(64).optional(),
  locale: z.string().trim().max(10).optional(),
  blockId: z.string().trim().max(64).optional(),
  reason: z.string().trim().min(10).max(1000),
});

const handleError = (res: Response, error: unknown, context: string) => {
  if (error instanceof ReviewAccessError) {
    sendError(res, error.message, error.status);
    return;
  }
  logger.error(context, error);
  sendError(res, 'Failed to process reviewer request', 500);
};

const firstParam = (value: unknown): string => {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? first : '';
};

const actorOf = (req: Request): reviewerService.Actor => ({
  userId: req.user!.userId,
  email: req.user!.email,
  role: req.user!.role,
});

export const getMyReviewerProfile = async (req: Request, res: Response) => {
  try {
    const profile = await reviewerService.getReviewerProfile(req.user!.userId);
    sendSuccess(
      res,
      {
        ...profile,
        // Derived from the database role, not from the token.
        isReviewer: reviewerService.isReviewerRole(profile.role),
        isStaff: reviewerService.isStaffRole(profile.role),
      },
      'Reviewer profile retrieved'
    );
  } catch (error) {
    handleError(res, error, 'Error loading reviewer profile:');
  }
};

export const getMyReviewableTopics = async (req: Request, res: Response) => {
  const rawKind = firstParam(req.query.kind);
  if (rawKind && rawKind !== 'SCIENTIFIC' && rawKind !== 'TRANSLATION') {
    sendError(res, 'kind must be SCIENTIFIC or TRANSLATION', 400);
    return;
  }

  try {
    const topics = await reviewerService.listReviewableTopics(
      actorOf(req),
      rawKind ? (rawKind as 'SCIENTIFIC' | 'TRANSLATION') : undefined
    );
    sendSuccess(res, topics, 'Reviewable topics retrieved');
  } catch (error) {
    handleError(res, error, 'Error listing reviewable topics:');
  }
};

export const listAssignments = async (req: Request, res: Response) => {
  try {
    const assignments = await reviewerService.listReviewAssignments(actorOf(req));
    sendSuccess(res, assignments, 'Reviewer assignments retrieved');
  } catch (error) {
    handleError(res, error, 'Error listing reviewer assignments:');
  }
};

export const createAssignment = async (req: Request, res: Response) => {
  const parsed = assignmentSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, {
      body: parsed.error.issues.map((issue) => issue.message),
    });
    return;
  }

  try {
    const assignment = await reviewerService.createReviewAssignment({
      actor: actorOf(req),
      ...parsed.data,
    });
    sendSuccess(res, assignment, 'Reviewer assignment created', 201);
  } catch (error) {
    handleError(res, error, 'Error creating reviewer assignment:');
  }
};

export const deactivateAssignment = async (req: Request, res: Response) => {
  try {
    const assignment = await reviewerService.deactivateReviewAssignment({
      actor: actorOf(req),
      assignmentId: firstParam(req.params.assignmentId),
    });
    sendSuccess(res, assignment, 'Reviewer assignment deactivated');
  } catch (error) {
    handleError(res, error, 'Error deactivating reviewer assignment:');
  }
};

export const changeUserRole = async (req: Request, res: Response) => {
  const parsed = roleSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, {
      body: parsed.error.issues.map((issue) => issue.message),
    });
    return;
  }
  if (!isUserRole(parsed.data.role)) {
    sendError(res, 'Unknown role', 400, {
      role: ['Use one of STUDENT, ADMIN, SUPER_ADMIN, CONTENT_AUTHOR, SCIENTIFIC_REVIEWER, TRANSLATION_REVIEWER'],
    });
    return;
  }

  try {
    const user = await reviewerService.changeUserRole({
      actor: actorOf(req),
      userId: firstParam(req.params.userId),
      role: parsed.data.role,
      reason: parsed.data.reason,
    });
    sendSuccess(res, user, 'User role updated');
  } catch (error) {
    handleError(res, error, 'Error changing user role:');
  }
};

export const listAuditEvents = async (req: Request, res: Response) => {
  const raw = Number.parseInt(firstParam(req.query.limit), 10);
  const limit = Number.isFinite(raw) ? raw : 100;

  try {
    const events = await reviewerService.listAuditEvents(actorOf(req), limit);
    sendSuccess(res, events, 'Audit events retrieved');
  } catch (error) {
    handleError(res, error, 'Error reading audit events:');
  }
};

export const recordOverride = async (req: Request, res: Response) => {
  const parsed = overrideSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendError(res, 'Validation failed', 400, {
      body: parsed.error.issues.map((issue) => issue.message),
    });
    return;
  }

  try {
    const event = await reviewerService.recordSeparationOfDutiesOverride({
      actor: actorOf(req),
      ...parsed.data,
    });
    sendSuccess(res, event, 'Override recorded', 201);
  } catch (error) {
    handleError(res, error, 'Error recording override:');
  }
};
