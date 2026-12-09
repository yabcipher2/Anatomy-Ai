import { useTranslation } from 'react-i18next';
import type { AnatomySystem, DifficultyLevel, ProgressQuizEntry, ProgressSystemSummary } from '../../types';
import { useSystems } from './useSystems';
import { useProgressOverview } from './useProgress';

/**
 * Student dashboard data.
 *
 * A single `GET /progress/overview` call now supplies every number, the
 * continue-learning list, recent activity, quiz results and per-system totals.
 * The values are read straight from `learning_progress`, `quiz_attempts` and
 * published topics — the dashboard computes no percentage of its own and shows
 * no demo activity.
 */

export type CompletionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface DashboardTopic {
  id: string;
  title: string;
  slug: string;
  difficulty: DifficultyLevel;
  systemId: string;
  systemName: string;
  systemSlug: string;
  systemOrder: number;
  topicOrder: number;
  status: CompletionStatus;
  progress: number;
  lastAccessedAt: string | null;
  completedAt: string | null;
  lastBlockId: string | null;
  completedBlocks: number;
  totalBlocks: number;
}

export interface DashboardAchievement {
  id: 'speedLearner' | 'consistent' | 'masterLearner' | 'explorer' | 'scholar' | 'perfectionist';
  value: number;
  target: number;
}

export interface DashboardStats {
  totalTopics: number;
  startedTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  overallPercentage: number;
  systemsStarted: number;
  systemsCompleted: number;
  systemsAvailable: number;
  sessionsThisWeek: number;
  completedThisWeek: number;
  quizzesTaken: number;
  averageQuizPercentage: number;
  achievements: DashboardAchievement[];
  achievementsUnlocked: number;
}

export const useDashboard = () => {
  const { i18n } = useTranslation();
  const overviewQuery = useProgressOverview(i18n.language);
  const systemsQuery = useSystems({ take: 50, language: i18n.language });

  const systems: AnatomySystem[] = systemsQuery.data?.systems ?? [];
  const overview = overviewQuery.data;

  const topics: DashboardTopic[] = (overview?.recentActivity ?? []).map((entry) => ({
    id: entry.topicId,
    title: entry.topicTitle,
    slug: entry.topicSlug,
    difficulty: entry.difficulty,
    systemId: entry.systemId,
    systemName: entry.systemName ?? '—',
    systemSlug: entry.systemSlug ?? '',
    systemOrder: entry.systemSortOrder,
    topicOrder: entry.topicSortOrder,
    status: entry.completionStatus,
    progress: entry.progressPercentage,
    lastAccessedAt: entry.lastAccessedAt,
    completedAt: entry.completedAt,
    lastBlockId: entry.lastBlockId,
    completedBlocks: entry.lesson.completedBlocks,
    totalBlocks: entry.lesson.totalBlocks,
  }));

  const continueLearning: DashboardTopic[] = (overview?.continueLearning ?? []).map((entry) => ({
    id: entry.topicId,
    title: entry.topicTitle,
    slug: entry.topicSlug,
    difficulty: entry.difficulty,
    systemId: entry.systemId,
    systemName: entry.systemName ?? '—',
    systemSlug: entry.systemSlug ?? '',
    systemOrder: entry.systemSortOrder,
    topicOrder: entry.topicSortOrder,
    status: entry.completionStatus,
    progress: entry.progressPercentage,
    lastAccessedAt: entry.lastAccessedAt,
    completedAt: entry.completedAt,
    lastBlockId: entry.lastBlockId,
    completedBlocks: entry.lesson.completedBlocks,
    totalBlocks: entry.lesson.totalBlocks,
  }));

  const recommended: DashboardTopic[] = (overview?.recommended ?? []).map((entry) => ({
    id: entry.id,
    title: entry.title,
    slug: entry.slug,
    difficulty: entry.difficulty,
    systemId: entry.systemId,
    systemName: entry.systemName ?? '—',
    systemSlug: entry.systemSlug ?? '',
    systemOrder: entry.systemSortOrder,
    topicOrder: entry.topicSortOrder,
    status: 'NOT_STARTED',
    progress: 0,
    lastAccessedAt: null,
    completedAt: null,
    lastBlockId: null,
    completedBlocks: 0,
    totalBlocks: 0,
  }));

  const systemProgress: ProgressSystemSummary[] = overview?.systems ?? [];
  const systemsWithTopics = systemProgress.filter((system) => system.topicsTotal > 0);
  const systemsStarted = systemsWithTopics.filter((system) => system.topicsStarted > 0).length;
  const systemsCompleted = systemsWithTopics.filter(
    (system) => system.topicsTotal > 0 && system.topicsCompleted === system.topicsTotal
  ).length;

  const base = overview?.stats;

  const achievements: DashboardAchievement[] = [
    { id: 'speedLearner', value: base?.completedThisWeek ?? 0, target: 10 },
    // No daily streak is stored, so this one stays at zero rather than guessing.
    { id: 'consistent', value: 0, target: 7 },
    {
      id: 'masterLearner',
      value: systemsCompleted,
      target: Math.max(systemsWithTopics.length, 1),
    },
    { id: 'explorer', value: systemsStarted, target: 5 },
    { id: 'scholar', value: base?.overallPercentage ?? 0, target: 50 },
    { id: 'perfectionist', value: base?.overallPercentage ?? 0, target: 100 },
  ];

  const stats: DashboardStats = {
    totalTopics: base?.totalTopics ?? 0,
    startedTopics: base?.startedTopics ?? 0,
    completedTopics: base?.completedTopics ?? 0,
    inProgressTopics: base?.inProgressTopics ?? 0,
    overallPercentage: base?.overallPercentage ?? 0,
    systemsStarted,
    systemsCompleted,
    systemsAvailable: systems.length,
    sessionsThisWeek: base?.activeThisWeek ?? 0,
    completedThisWeek: base?.completedThisWeek ?? 0,
    quizzesTaken: base?.quizzesTaken ?? 0,
    averageQuizPercentage: base?.averageQuizPercentage ?? 0,
    achievements,
    achievementsUnlocked: achievements.filter((item) => item.value >= item.target).length,
  };

  const recentQuizAttempts: ProgressQuizEntry[] = overview?.recentQuizAttempts ?? [];
  const bestQuizScores: ProgressQuizEntry[] = overview?.bestQuizScores ?? [];

  const isLoading = overviewQuery.isLoading || systemsQuery.isLoading;
  const isError = overviewQuery.isError || systemsQuery.isError;

  const refetch = () => {
    void overviewQuery.refetch();
    void systemsQuery.refetch();
  };

  return {
    systems,
    systemsQuery,
    overview,
    systemProgress,
    topics,
    continueLearning,
    recentActivity: topics,
    recommended,
    recentQuizAttempts,
    bestQuizScores,
    stats,
    isLoading,
    isError,
    refetch,
  };
};
