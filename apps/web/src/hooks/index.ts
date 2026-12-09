// Auth hooks
export { useAuth } from './useAuth';

// Query hooks
export { useSystems, useSystem } from './queries/useSystems';
export { useTopics, useTopic } from './queries/useTopics';
export { useSearch } from './queries/useSearch';
export {
  useProgressStats,
  useProgressOverview,
  useTopicProgress,
  useStartTopic,
  useUpdateTopicProgress,
  useCompleteTopic,
  useTopicQuizAttempts,
} from './queries/useProgress';
export type { TopicProgress, UpdateTopicProgressInput } from './queries/useProgress';
export { useDashboard } from './queries/useDashboard';
export {
  useVideoLessons,
  useVideoLesson,
  useRelatedVideoLessons,
  useVideoProgress,
  useSaveVideoProgress,
} from './queries/useVideoLessons';
export type { VideoLessonFilters } from './queries/useVideoLessons';
export {
  useAdminTopics,
  useAdminTopic,
  useAdminTopicValidation,
  useAdminTopicPreview,
  useSaveAdminTopicContent,
  useCreateAdminTopic,
  useUpdateAdminTopic,
  usePublishAdminTopic,
  useUnpublishAdminTopic,
} from './queries/useAdminTopics';
export type { AdminTopicListParams } from './queries/useAdminTopics';
export { useLessonQuiz } from './queries/useLessonQuiz';
export type { QuizAttempt } from './queries/useLessonQuiz';
export type {
  DashboardAchievement,
  DashboardStats,
  DashboardTopic,
} from './queries/useDashboard';
