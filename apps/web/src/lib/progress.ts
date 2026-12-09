import type {
  LearningProgress,
  ProgressSystemSummary,
  QuizAttempt,
} from '../types';

/**
 * Progress helpers.
 *
 * The API computes the authoritative percentage from real lesson blocks. These
 * functions only format that data and find the next section to open, so the UI
 * can never invent a percentage of its own.
 */

/** Percentage helper, capped at 0–100. Mirrors the server's rounding. */
export const progressPercentage = (completed: number, total: number): number => {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) return 0;
  const value = Math.round((completed / total) * 100);
  return Math.min(100, Math.max(0, value));
};

/** Only ids that still exist in the current lesson count. */
export const validCompletedBlockIds = (
  completedIds: string[] | null | undefined,
  blockIds: string[]
): string[] => (completedIds ?? []).filter((id) => blockIds.includes(id));

export const isSectionCompleted = (
  completedIds: string[] | null | undefined,
  blockId: string
): boolean => Boolean(completedIds?.includes(blockId));

/**
 * The block a student should see next: the stored position when it still
 * exists, otherwise the first block that is not completed.
 */
export const resumeBlockId = (
  blockIds: string[],
  lastBlockId: string | null | undefined,
  completedIds: string[] | null | undefined
): string | null => {
  if (lastBlockId && blockIds.includes(lastBlockId)) return lastBlockId;
  const completed = new Set(completedIds ?? []);
  return blockIds.find((id) => !completed.has(id)) ?? blockIds[0] ?? null;
};

export const completionLabel = (
  status: LearningProgress['completionStatus']
): string => {
  if (status === 'COMPLETED') return 'Completed';
  if (status === 'IN_PROGRESS') return 'In progress';
  return 'Not started';
};

/** `3 of 7 sections complete` */
export const sectionsLabel = (completed: number, total: number): string =>
  total > 0 ? `${completed} of ${total} sections complete` : 'No lesson sections yet';

/** `Attempt 2 · 75%` */
export const attemptLabel = (attempt: QuizAttempt): string =>
  `Attempt ${attempt.attemptNumber} · ${attempt.percentage}%`;

export const bestAttempt = (attempts: QuizAttempt[]): QuizAttempt | null =>
  attempts.reduce<QuizAttempt | null>((best, attempt) => {
    if (!best) return attempt;
    if (attempt.percentage > best.percentage) return attempt;
    if (attempt.percentage === best.percentage && attempt.attemptNumber < best.attemptNumber) {
      return attempt;
    }
    return best;
  }, null);

/** Human date for a last-access line; empty when the value is missing. */
export const formatProgressDate = (value: string | null | undefined): string => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
};

/** True when a topic was touched inside the current Monday-first week. */
export const isThisWeek = (value: string | null | undefined, now = new Date()): boolean => {
  if (!value) return false;
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return false;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - offset);
  return time >= start.getTime();
};

/**
 * Order the systems the way the progress page shows them: started systems
 * first, then by the API's system order.
 */
export const orderSystemsByActivity = (
  systems: ProgressSystemSummary[]
): ProgressSystemSummary[] =>
  [...systems].sort((a, b) => {
    const aStarted = a.topicsStarted > 0 ? 1 : 0;
    const bStarted = b.topicsStarted > 0 ? 1 : 0;
    if (aStarted !== bStarted) return bStarted - aStarted;
    return a.name.localeCompare(b.name);
  });
