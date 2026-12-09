import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type {
  ApiResponse,
  ProgressOverview,
  ProgressOverviewStats,
  QuizAttempt,
  TopicLessonProgress,
} from '../../types';

/**
 * Student progress hooks.
 *
 * The progress API derives percentages from real lesson blocks, so these hooks
 * never compute a percentage for the server: they send completed block ids and
 * the resume position, and display what comes back.
 */

const invalidateProgress = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: ['progress'] });

export const useProgressOverview = (language = 'en') =>
  useQuery({
    queryKey: ['progress', 'overview', language],
    queryFn: async () => {
      const response = await api.get<ApiResponse<ProgressOverview>>('/progress/overview', {
        params: { language },
      });
      return response.data.data!;
    },
    staleTime: 30 * 1000,
  });

/** Legacy stats shape; kept for callers that only need the counters. */
export const useProgressStats = () => {
  return useQuery({
    queryKey: ['progress', 'stats'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<ProgressOverviewStats>>('/progress/stats');
      return response.data.data;
    },
    staleTime: 1 * 60 * 1000,
  });
};

export interface TopicProgress extends TopicLessonProgress {}

/** `topicId` accepts a topic id or a public slug. */
export const useTopicProgress = (topicId: string | undefined, language = 'en') => {
  return useQuery({
    queryKey: ['progress', 'topics', topicId, language],
    queryFn: async () => {
      if (!topicId) throw new Error('Topic ID is required');
      const response = await api.get<ApiResponse<TopicProgress>>(
        `/progress/topics/${encodeURIComponent(topicId)}`,
        { params: { language } }
      );
      return response.data.data!;
    },
    enabled: !!topicId,
    staleTime: 30 * 1000,
  });
};

export const useStartTopic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ topicId, language = 'en' }: { topicId: string; language?: string }) => {
      const response = await api.post<ApiResponse<TopicProgress>>(
        `/progress/topics/${encodeURIComponent(topicId)}/start`,
        undefined,
        { params: { language } }
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateProgress(queryClient),
  });
};

export interface UpdateTopicProgressInput {
  topicId: string;
  language?: string;
  lastBlockId?: string;
  completedBlockIds?: string[];
  completedBlockId?: string;
  status?: 'IN_PROGRESS' | 'COMPLETED';
}

export const useUpdateTopicProgress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ topicId, language = 'en', ...body }: UpdateTopicProgressInput) => {
      const response = await api.patch<ApiResponse<TopicProgress>>(
        `/progress/topics/${encodeURIComponent(topicId)}`,
        body,
        { params: { language } }
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateProgress(queryClient),
  });
};

export const useCompleteTopic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ topicId, language = 'en' }: { topicId: string; language?: string }) => {
      const response = await api.post<ApiResponse<TopicProgress>>(
        `/progress/topics/${encodeURIComponent(topicId)}/complete`,
        undefined,
        { params: { language } }
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateProgress(queryClient),
  });
};

export const useTopicQuizAttempts = (topicId: string | undefined, language = 'en') =>
  useQuery({
    queryKey: ['progress', 'quiz-attempts', topicId, language],
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{
          topicId: string;
          topicSlug: string;
          attempts: QuizAttempt[];
          bestPercentage: number;
        }>
      >(`/progress/topics/${encodeURIComponent(topicId ?? '')}/quiz-attempts`, {
        params: { language },
      });
      return response.data.data!;
    },
    enabled: !!topicId,
    staleTime: 30 * 1000,
  });
