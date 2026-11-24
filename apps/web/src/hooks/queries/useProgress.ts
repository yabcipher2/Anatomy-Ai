import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { ApiResponse } from '../../types';

export interface ProgressStats {
  totalSystemsCompleted: number;
  totalSystemsAvailable: number;
  overallPercentage: number;
  learningStreak: number;
  totalTopicsCompleted: number;
  systemProgress: Array<{
    systemId: string;
    systemName: string;
    percentage: number;
    topicsCompleted: number;
    totalTopics: number;
  }>;
}

export const useProgressStats = () => {
  return useQuery({
    queryKey: ['progress', 'stats'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<ProgressStats>>(
        '/progress/stats'
      );
      return response.data.data;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export interface TopicProgress {
  id: string;
  topicId: string;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  lastAccessedAt: string;
  completedAt?: string;
}

export const useTopicProgress = (topicId: string | undefined) => {
  return useQuery({
    queryKey: ['progress', 'topics', topicId],
    queryFn: async () => {
      if (!topicId) throw new Error('Topic ID is required');
      const response = await api.get<ApiResponse<TopicProgress>>(
        `/progress/topics/${topicId}`
      );
      return response.data.data;
    },
    enabled: !!topicId,
    staleTime: 1 * 60 * 1000,
  });
};
