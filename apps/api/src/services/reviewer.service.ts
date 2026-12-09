import { Prisma } from '@prisma/client';
import type { ReviewAssignmentKind, ReviewEventAction, UserRole } from '@prisma/client';
import prisma from '../config/database.js';

/**
 * Reviewer roles, scoped assignments and the append-only audit trail.
 *
 * Rules implemented here:
 *  - a reviewer role alone gives no access; an active assignment must cover the
 *    topic and, for translations, the locale;
 *  - ADMIN and SUPER_ADMIN keep their existing abilities, but a decision on
 *    their own submission needs an explicit, reasoned SUPER_ADMIN override;
 *  - reviewers never gain content-edit permission through these helpers;
 *  - audit rows are only ever created. No update or delete path is exported.
 */

export const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN'] as const satisfies readonly UserRole[];
export const REVIEWER_ROLES = [
  'SCIENTIFIC_REVIEWER',
  'TRANSLATION_REVIEWER',
] as const satisfies readonly UserRole[];

export const TRANSLATION_LOCALES = ['am', 'om', 'ar', 'fr', 'es'] as const;
export type TranslationLocale = (typeof TRANSLATION_LOCALES)[number];

export const OVERRIDE_REASON_MIN_LENGTH = 10;

export interface Actor {
  userId: string;
  email?: string;
  role: UserRole;
}

export class ReviewAccessError extends Error {
  status: number;

  constructor(message: string, status = 403) {
    super(message);
    this.name = 'ReviewAccessError';
    this.status = status;
  }
}

export const isStaffRole = (role: UserRole): boolean =>
  (STAFF_ROLES as readonly UserRole[]).includes(role);

export const isReviewerRole = (role: UserRole): boolean =>
  (REVIEWER_ROLES as readonly UserRole[]).includes(role);

/** A reviewer extreme that is allowed to perform this kind of review. */
export const roleForReviewKind = (
  kind: ReviewAssignmentKind
): 'SCIENTIFIC_REVIEWER' | 'TRANSLATION_REVIEWER' =>
  kind === 'SCIENTIFIC' ? 'SCIENTIFIC_REVIEWER' : 'TRANSLATION_REVIEWER';

/** Strict check: does the role itself match the review kind? Staff excluded. */
export const roleMatchesReviewKind = (role: UserRole, kind: ReviewAssignmentKind): boolean =>
  role === roleForReviewKind(kind);

/** Role-level capability, before any assignment check. */
export const canReviewKindByRole = (role: UserRole, kind: ReviewAssignmentKind): boolean =>
  isStaffRole(role) || roleMatchesReviewKind(role, kind);

export interface ReviewCapabilities {
  authorContent: boolean;
  scientificReview: boolean;
  translationReview: boolean;
  publishTopics: boolean;
  manageReviewers: boolean;
  changeRoles: boolean;
  auditRead: boolean;
}

export const capabilitiesForRole = (role: UserRole): ReviewCapabilities => ({
  authorContent: role === 'CONTENT_AUTHOR' || isStaffRole(role),
  scientificReview: canReviewKindByRole(role, 'SCIENTIFIC'),
  translationReview: canReviewKindByRole(role, 'TRANSLATION'),
  publishTopics: isStaffRole(role),
  manageReviewers: isStaffRole(role),
  changeRoles: role === 'SUPER_ADMIN',
  auditRead: isStaffRole(role),
});

/** Authors and staff may edit content. Reviewers may not. */
export const canEditContent = (role: UserRole): boolean =>
  role === 'CONTENT_AUTHOR' || isStaffRole(role);

export const assertCanEditContent = (actor: Actor): void => {
  if (!canEditContent(actor.role)) {
    throw new ReviewAccessError('Reviewers cannot edit lesson content', 403);
  }
};

const assertStaff = (actor: Actor, action: string): void => {
  if (!isStaffRole(actor.role)) {
    throw new ReviewAccessError(`Only administrators can ${action}`, 403);
  }
};

/** Does an active assignment cover this topic and locale? */
const findCoveringAssignment = (
  userId: string,
  kind: ReviewAssignmentKind,
  topicId: string,
  locale?: string
) => {
  const where: Prisma.ReviewAssignmentWhereInput = {
    userId,
    kind,
    isActive: true,
    OR: [{ topicId: null }, { topicId }],
  };

  if (kind === 'TRANSLATION') {
    if (!locale) return Promise.resolve(null);
    where.AND = [{ OR: [{ locale: null }, { locale }] }];
  }

  return prisma.reviewAssignment.findFirst({ where });
};

/**
 * True only when the role fits the review kind and an active assignment covers
 * the topic. Staff keep their existing platform-wide ability.
 */
export const canReviewTopic = async (
  actor: Actor,
  kind: ReviewAssignmentKind,
  topicId: string,
  locale?: string
): Promise<boolean> => {
  if (isStaffRole(actor.role)) return true;
  if (!roleMatchesReviewKind(actor.role, kind)) return false;
  const assignment = await findCoveringAssignment(actor.userId, kind, topicId, locale);
  return assignment !== null;
};

export const assertCanReviewTopic = async (
  actor: Actor,
  kind: ReviewAssignmentKind,
  topicId: string,
  locale?: string
): Promise<void> => {
  if (!(await canReviewTopic(actor, kind, topicId, locale))) {
    throw new ReviewAccessError('You are not assigned to review this topic', 403);
  }
};

/**
 * Separation of duties. The submitter may not decide their own review; a
 * SUPER_ADMIN may override it only with a written reason.
 */
export const canDecideReview = (
  actor: Actor,
  submittedBy: string,
  overrideReason?: string | null
): boolean => {
  if (actor.userId !== submittedBy) return true;
  if (actor.role !== 'SUPER_ADMIN') return false;
  return (overrideReason ?? '').trim().length >= OVERRIDE_REASON_MIN_LENGTH;
};

export const assertCanDecideReview = (
  actor: Actor,
  submittedBy: string,
  overrideReason?: string | null
): void => {
  if (actor.userId !== submittedBy) return;
  if (actor.role !== 'SUPER_ADMIN') {
    throw new ReviewAccessError('You cannot approve your own submission', 403);
  }
  if ((overrideReason ?? '').trim().length < OVERRIDE_REASON_MIN_LENGTH) {
    throw new ReviewAccessError(
      `A written reason of at least ${OVERRIDE_REASON_MIN_LENGTH} characters is required for a SUPER_ADMIN override`,
      400
    );
  }
};

export interface ReviewEventInput {
  actorId: string | null;
  action: ReviewEventAction;
  topicId?: string | null;
  reviewId?: string | null;
  locale?: string | null;
  blockId?: string | null;
  reason?: string | null;
  metadata?: Prisma.InputJsonValue;
}

/** The only way to write audit rows. Deliberately no update or delete helper. */
export const recordReviewEvent = async (input: ReviewEventInput) =>
  prisma.reviewEvent.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      topicId: input.topicId ?? null,
      reviewId: input.reviewId ?? null,
      locale: input.locale ?? null,
      blockId: input.blockId ?? null,
      reason: input.reason ?? null,
      ...(input.metadata === undefined ? {} : { metadata: input.metadata }),
    },
  });

/**
 * Record a reasoned SUPER_ADMIN override. The review row is created in a later
 * stage; today the event is the durable record of who overrode what and why.
 */
export const recordSeparationOfDutiesOverride = async (input: {
  actor: Actor;
  submittedBy: string;
  reviewId: string;
  topicId?: string | null;
  locale?: string | null;
  blockId?: string | null;
  reason: string;
}) => {
  if (input.actor.role !== 'SUPER_ADMIN') {
    throw new ReviewAccessError('Only a SUPER_ADMIN can override a review decision', 403);
  }
  const reason = input.reason.trim();
  if (reason.length < OVERRIDE_REASON_MIN_LENGTH) {
    throw new ReviewAccessError(
      `A written reason of at least ${OVERRIDE_REASON_MIN_LENGTH} characters is required for a SUPER_ADMIN override`,
      400
    );
  }

  return recordReviewEvent({
    actorId: input.actor.userId,
    action: 'SEPARATION_OF_DUTIES_OVERRIDE',
    topicId: input.topicId ?? null,
    reviewId: input.reviewId,
    locale: input.locale ?? null,
    blockId: input.blockId ?? null,
    reason,
    metadata: { submittedBy: input.submittedBy },
  });
};

const assignmentInclude = {
  user: { select: { id: true, fullName: true, email: true, role: true, isActive: true } },
  topic: { select: { id: true, title: true, slug: true, contentStatus: true } },
  assignedBy: { select: { id: true, fullName: true, email: true } },
} satisfies Prisma.ReviewAssignmentInclude;

export const listReviewAssignments = async (actor: Actor) => {
  assertStaff(actor, 'list reviewer assignments');
  return prisma.reviewAssignment.findMany({
    include: assignmentInclude,
    orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    take: 200,
  });
};

export const createReviewAssignment = async (input: {
  actor: Actor;
  userId: string;
  kind: ReviewAssignmentKind;
  locale?: string | null;
  topicId?: string | null;
}) => {
  assertStaff(input.actor, 'assign reviewers');

  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) {
    throw new ReviewAccessError('Reviewer user not found or inactive', 404);
  }

  const requiredRole = roleForReviewKind(input.kind);
  if (user.role !== requiredRole) {
    throw new ReviewAccessError(
      `The user must hold the ${requiredRole} role before this assignment is created`,
      422
    );
  }

  const locale = input.locale ?? null;
  if (input.kind === 'SCIENTIFIC' && locale) {
    throw new ReviewAccessError('A scientific assignment covers every language', 400);
  }
  if (input.kind === 'TRANSLATION' && !locale) {
    throw new ReviewAccessError('A translation assignment needs one language', 400);
  }
  if (locale && !(TRANSLATION_LOCALES as readonly string[]).includes(locale)) {
    throw new ReviewAccessError(`Unsupported translation locale: ${locale}`, 400);
  }

  const topicId = input.topicId ?? null;
  if (topicId) {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { id: topicId },
      select: { id: true },
    });
    if (!topic) throw new ReviewAccessError('Topic not found', 404);
  }

  const existing = await prisma.reviewAssignment.findFirst({
    where: { userId: input.userId, kind: input.kind, locale, topicId, isActive: true },
    select: { id: true },
  });
  if (existing) {
    throw new ReviewAccessError('This reviewer already has that assignment', 409);
  }

  const assignment = await prisma.reviewAssignment.create({
    data: {
      userId: input.userId,
      kind: input.kind,
      locale,
      topicId,
      assignedById: input.actor.userId,
    },
    include: assignmentInclude,
  });

  await recordReviewEvent({
    actorId: input.actor.userId,
    action: 'REVIEWER_ASSIGNED',
    topicId,
    locale,
    metadata: { assignmentId: assignment.id, kind: input.kind, userId: input.userId },
  });

  return assignment;
};

export const deactivateReviewAssignment = async (input: {
  actor: Actor;
  assignmentId: string;
}) => {
  assertStaff(input.actor, 'deactivate reviewer assignments');

  const assignment = await prisma.reviewAssignment.findUnique({
    where: { id: input.assignmentId },
  });
  if (!assignment) throw new ReviewAccessError('Assignment not found', 404);
  if (!assignment.isActive) {
    throw new ReviewAccessError('This assignment is already inactive', 409);
  }

  const updated = await prisma.reviewAssignment.update({
    where: { id: assignment.id },
    data: { isActive: false, deactivatedAt: new Date() },
    include: assignmentInclude,
  });

  await recordReviewEvent({
    actorId: input.actor.userId,
    action: 'REVIEWER_DEACTIVATED',
    topicId: assignment.topicId,
    locale: assignment.locale,
    reason: 'Assignment deactivated',
    metadata: { assignmentId: assignment.id, kind: assignment.kind, userId: assignment.userId },
  });

  return updated;
};

const ROLE_VALUES: UserRole[] = [
  'STUDENT',
  'ADMIN',
  'SUPER_ADMIN',
  'CONTENT_AUTHOR',
  'SCIENTIFIC_REVIEWER',
  'TRANSLATION_REVIEWER',
];

export const isUserRole = (value: string): value is UserRole =>
  (ROLE_VALUES as readonly string[]).includes(value);

/**
 * Change a user's role. SUPER_ADMIN only. The last active SUPER_ADMIN cannot be
 * demoted, an actor cannot change their own role, and assignments the new role
 * can no longer serve are deactivated in the same transaction.
 */
export const changeUserRole = async (input: {
  actor: Actor;
  userId: string;
  role: UserRole;
  reason?: string | null;
}) => {
  if (input.actor.role !== 'SUPER_ADMIN') {
    throw new ReviewAccessError('Only a SUPER_ADMIN can change roles', 403);
  }
  if (input.userId === input.actor.userId) {
    throw new ReviewAccessError('You cannot change your own role', 400);
  }
  if (!isUserRole(input.role)) {
    throw new ReviewAccessError('Unknown role', 400);
  }

  const target = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!target) throw new ReviewAccessError('User not found', 404);
  if (target.role === input.role) {
    throw new ReviewAccessError('The user already has this role', 409);
  }

  if (target.role === 'SUPER_ADMIN' && input.role !== 'SUPER_ADMIN') {
    const remaining = await prisma.user.count({
      where: { role: 'SUPER_ADMIN', isActive: true, NOT: { id: target.id } },
    });
    if (remaining === 0) {
      throw new ReviewAccessError('The last active SUPER_ADMIN cannot be demoted', 409);
    }
  }

  const staleAssignments = await prisma.reviewAssignment.findMany({
    where: { userId: target.id, isActive: true },
    select: { id: true, kind: true, locale: true, topicId: true },
  });
  const toDeactivate = staleAssignments.filter((assignment) => {
    if (isStaffRole(input.role)) return false;
    if (assignment.kind === 'SCIENTIFIC') {
      return input.role !== 'SCIENTIFIC_REVIEWER';
    }
    return input.role !== 'TRANSLATION_REVIEWER';
  });

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: target.id },
      data: { role: input.role },
      select: { id: true, fullName: true, email: true, role: true, isActive: true },
    });

    for (const assignment of toDeactivate) {
      await tx.reviewAssignment.update({
        where: { id: assignment.id },
        data: { isActive: false, deactivatedAt: new Date() },
      });
      await tx.reviewEvent.create({
        data: {
          actorId: input.actor.userId,
          action: 'REVIEWER_DEACTIVATED',
          topicId: assignment.topicId,
          locale: assignment.locale,
          reason: 'Role changed',
          metadata: { assignmentId: assignment.id, kind: assignment.kind },
        },
      });
    }

    await tx.reviewEvent.create({
      data: {
        actorId: input.actor.userId,
        action: 'ROLE_CHANGED',
        reason: (input.reason ?? '').trim() || null,
        metadata: { userId: target.id, fromRole: target.role, toRole: input.role },
      },
    });

    return user;
  });

  return updated;
};

const userInclude = {
  reviewAssignments: {
    where: { isActive: true },
    include: {
      topic: { select: { id: true, title: true, slug: true, contentStatus: true } },
    },
    orderBy: { createdAt: 'asc' },
  },
} satisfies Prisma.UserInclude;

export const getReviewerProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: userInclude,
  });
  if (!user || !user.isActive) throw new ReviewAccessError('User not found', 404);

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    capabilities: capabilitiesForRole(user.role),
    assignments: user.reviewAssignments,
  };
};

/** Topics the caller may review, derived from role plus active assignments. */
export const listReviewableTopics = async (actor: Actor, kind?: ReviewAssignmentKind) => {
  const kinds: ReviewAssignmentKind[] = kind
    ? [kind]
    : (['SCIENTIFIC', 'TRANSLATION'] as ReviewAssignmentKind[]).filter((entry) =>
        canReviewKindByRole(actor.role, entry)
      );
  if (kinds.length === 0) return [];

  const select = {
    id: true,
    title: true,
    slug: true,
    contentStatus: true,
    systemId: true,
  } as const;

  if (isStaffRole(actor.role)) {
    return prisma.anatomyTopic.findMany({
      where: { isActive: true },
      select,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: 200,
    });
  }

  const assignments = await prisma.reviewAssignment.findMany({
    where: { userId: actor.userId, isActive: true, kind: { in: kinds } },
    select: { topicId: true },
  });
  if (assignments.some((assignment) => assignment.topicId === null)) {
    return prisma.anatomyTopic.findMany({
      where: { isActive: true },
      select,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: 200,
    });
  }

  const topicIds = [...new Set(assignments.map((assignment) => assignment.topicId))].filter(
    (value): value is string => Boolean(value)
  );
  if (topicIds.length === 0) return [];

  return prisma.anatomyTopic.findMany({
    where: { id: { in: topicIds }, isActive: true },
    select,
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    take: 200,
  });
};

export const listAuditEvents = async (actor: Actor, take = 100) => {
  assertStaff(actor, 'read the audit log');
  return prisma.reviewEvent.findMany({
    orderBy: { createdAt: 'desc' },
    take: Math.min(200, Math.max(1, take)),
    include: { actor: { select: { id: true, fullName: true, email: true, role: true } } },
  });
};
