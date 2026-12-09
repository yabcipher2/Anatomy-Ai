import { describe, expect, it } from 'vitest';
import {
  attemptLabel,
  bestAttempt,
  completionLabel,
  formatProgressDate,
  isSectionCompleted,
  isThisWeek,
  orderSystemsByActivity,
  progressPercentage,
  resumeBlockId,
  sectionsLabel,
  validCompletedBlockIds,
} from './progress';
import type { ProgressSystemSummary, QuizAttempt } from '../types';

const attempt = (overrides: Partial<QuizAttempt>): QuizAttempt => ({
  id: 'a1',
  topicId: 't1',
  quizBlockId: 'blk-quiz',
  attemptNumber: 1,
  score: 1,
  maxScore: 2,
  percentage: 50,
  correctCount: 1,
  incorrectCount: 1,
  createdAt: '2026-12-09T10:00:00.000Z',
  ...overrides,
});

describe('progress helpers', () => {
  it('rounds percentages and clamps them', () => {
    expect(progressPercentage(1, 3)).toBe(33);
    expect(progressPercentage(2, 3)).toBe(67);
    expect(progressPercentage(3, 3)).toBe(100);
    expect(progressPercentage(5, 3)).toBe(100);
    expect(progressPercentage(1, 0)).toBe(0);
    expect(progressPercentage(Number.NaN, 3)).toBe(0);
  });

  it('drops completed ids that are no longer part of the lesson', () => {
    expect(validCompletedBlockIds(['blk-a', 'blk-gone'], ['blk-a', 'blk-b'])).toEqual(['blk-a']);
    expect(isSectionCompleted(['blk-a'], 'blk-a')).toBe(true);
    expect(isSectionCompleted(undefined, 'blk-a')).toBe(false);
  });

  it('resumes at the stored block when it still exists', () => {
    expect(resumeBlockId(['blk-a', 'blk-b'], 'blk-b', [])).toBe('blk-b');
  });

  it('falls back to the first unfinished block', () => {
    expect(resumeBlockId(['blk-a', 'blk-b', 'blk-c'], 'blk-gone', ['blk-a'])).toBe('blk-b');
  });

  it('returns the first block when every block is complete', () => {
    expect(resumeBlockId(['blk-a'], null, ['blk-a'])).toBe('blk-a');
    expect(resumeBlockId([], null, [])).toBeNull();
  });

  it('labels completion status and section counts', () => {
    expect(completionLabel('COMPLETED')).toBe('Completed');
    expect(completionLabel('IN_PROGRESS')).toBe('In progress');
    expect(completionLabel('NOT_STARTED')).toBe('Not started');
    expect(sectionsLabel(2, 5)).toBe('2 of 5 sections complete');
    expect(sectionsLabel(0, 0)).toBe('No lesson sections yet');
  });

  it('finds the best attempt and labels one', () => {
    const attempts = [attempt({ attemptNumber: 1, percentage: 50 }), attempt({ id: 'a2', attemptNumber: 2, percentage: 100 })];
    expect(bestAttempt(attempts)?.percentage).toBe(100);
    expect(bestAttempt([])).toBeNull();
    expect(attemptLabel(attempt({ attemptNumber: 2, percentage: 75 }))).toBe('Attempt 2 · 75%');
  });

  it('formats a missing date as an empty string', () => {
    expect(formatProgressDate(null)).toBe('');
    expect(formatProgressDate('not-a-date')).toBe('');
    expect(formatProgressDate('2026-12-09T10:00:00.000Z')).not.toBe('');
  });

  it('detects activity in the current week', () => {
    const wednesday = new Date(2026, 11, 9, 12, 0, 0);
    expect(isThisWeek('2026-12-07T10:00:00.000Z', wednesday)).toBe(true);
    expect(isThisWeek('2026-11-01T10:00:00.000Z', wednesday)).toBe(false);
    expect(isThisWeek(null, wednesday)).toBe(false);
  });

  it('orders started systems first', () => {
    const systems: ProgressSystemSummary[] = [
      { id: '1', name: 'Respiratory', slug: 'resp', topicsTotal: 2, topicsStarted: 0, topicsCompleted: 0, topicsInProgress: 0, percentage: 0 },
      { id: '2', name: 'Skeletal', slug: 'skel', topicsTotal: 3, topicsStarted: 1, topicsCompleted: 1, topicsInProgress: 0, percentage: 33 },
    ];
    expect(orderSystemsByActivity(systems).map((system) => system.slug)).toEqual(['skel', 'resp']);
  });
});
