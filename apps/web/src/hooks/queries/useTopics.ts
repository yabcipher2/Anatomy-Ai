import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { AnatomyTopic, ApiResponse } from '../../types';

export interface GetTopicsParams {
  language?: string;
  systemId?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  page?: number;
  limit?: number;
}

export interface TopicsResponse {
  topics: AnatomyTopic[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  };
}

export const useTopics = (params?: GetTopicsParams) => {
  return useQuery({
    queryKey: ['topics', params],
    queryFn: async () => {
      const response = await api.get<ApiResponse<TopicsResponse>>('/topics', {
        params,
      });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useTopic = (topicId: string | undefined, language: string = 'en') => {
  return useQuery({
    queryKey: ['topic', topicId, language],
    queryFn: async () => {
      if (!topicId) throw new Error('Topic ID is required');
      const response = await api.get<ApiResponse<AnatomyTopic>>(
        `/topics/${topicId}`,
        { params: { language } }
      );
      return response.data.data;
    },
    enabled: !!topicId,
    staleTime: 5 * 60 * 1000,
  });
};
