import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type {
  ApiResponse,
  VideoLesson,
  VideoLessonList,
  VideoLessonProgress,
} from '../../types';

export interface VideoLessonFilters {
  systemId?: string;
  topicId?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  q?: string;
  language?: string;
  skip?: number;
  take?: number;
}

export const useVideoLessons = (filters: VideoLessonFilters) => {
  return useQuery({
    queryKey: ['videoLessons', filters],
    queryFn: async () => {
      const response = await api.get<ApiResponse<VideoLessonList>>('/video-lessons', {
        params: filters,
      });
      return response.data.data!;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useVideoLesson = (slug: string | undefined, language?: string) => {
  return useQuery({
    queryKey: ['videoLesson', slug, language],
    queryFn: async () => {
      const response = await api.get<ApiResponse<VideoLesson>>(
        `/video-lessons/${encodeURIComponent(slug!)}`,
        { params: { language } }
      );
      return response.data.data!;
    },
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
  });
};

export const useRelatedVideoLessons = (slug: string | undefined, language?: string) => {
  return useQuery({
    queryKey: ['videoLesson', slug, 'related', language],
    queryFn: async () => {
      const response = await api.get<ApiResponse<VideoLesson[]>>(
        `/video-lessons/${encodeURIComponent(slug!)}/related`,
        { params: { language } }
      );
      return response.data.data!;
    },
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
  });
};

export const useVideoProgress = (slug: string | undefined, enabled = true) => {
  return useQuery({
    queryKey: ['videoProgress', slug],
    queryFn: async () => {
      const response = await api.get<ApiResponse<VideoLessonProgress>>(
        `/video-lessons/${encodeURIComponent(slug!)}/progress`
      );
      return response.data.data!;
    },
    enabled: Boolean(slug) && enabled,
    staleTime: 0,
  });
};

export const useSaveVideoProgress = (slug: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { positionSeconds: number; durationSeconds?: number }) => {
      const response = await api.put<ApiResponse<VideoLessonProgress>>(
        `/video-lessons/${encodeURIComponent(slug!)}/progress`,
        payload
      );
      return response.data.data!;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['videoProgress', slug], data);
    },
  });
};
