import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type {
  AdminTopicDetail,
  AdminTopicListResponse,
  AdminTopicValidation,
  AdminTopicSummary,
  AnatomyTopic,
  ApiResponse,
} from '../../types';
import type { TopicEditorPayload } from '../../lib/adminTopics';
import type { LessonEditorPayload } from '../../lib/lessonContent';

export interface AdminTopicListParams {
  status?: string;
  systemId?: string;
  q?: string;
  page?: number;
  limit?: number;
}

/** Keeps the public catalogue and management views in sync after a write. */
const invalidateTopicCaches = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: ['adminTopics'] });
  queryClient.invalidateQueries({ queryKey: ['adminTopic'] });
  queryClient.invalidateQueries({ queryKey: ['adminTopicPreview'] });
  queryClient.invalidateQueries({ queryKey: ['topics'] });
  queryClient.invalidateQueries({ queryKey: ['topic'] });
};

export const useAdminTopics = (params: AdminTopicListParams = {}) =>
  useQuery({
    queryKey: ['adminTopics', params],
    queryFn: async () => {
      const response = await api.get<ApiResponse<AdminTopicListResponse>>('/topics/admin/all', {
        params,
      });
      return response.data.data!;
    },
  });

export const useAdminTopic = (topicId: string | undefined) =>
  useQuery({
    queryKey: ['adminTopic', topicId],
    queryFn: async () => {
      const response = await api.get<ApiResponse<AdminTopicDetail>>(`/topics/admin/${topicId}`);
      return response.data.data!;
    },
    enabled: !!topicId,
  });

export const useAdminTopicValidation = (topicId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: ['adminTopicValidation', topicId],
    queryFn: async () => {
      const response = await api.get<ApiResponse<AdminTopicValidation>>(
        `/topics/admin/${topicId}/validation`
      );
      return response.data.data!;
    },
    enabled: !!topicId && enabled,
  });

/** Admin draft preview — the same authorized endpoint the API exposes. */
export const useAdminTopicPreview = (slug: string | undefined, language: string) =>
  useQuery({
    queryKey: ['adminTopicPreview', slug, language],
    queryFn: async () => {
      const response = await api.get<ApiResponse<AnatomyTopic>>(`/topics/${slug}/preview`, {
        params: { language },
      });
      return response.data.data!;
    },
    enabled: !!slug,
  });

export const useCreateAdminTopic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TopicEditorPayload) => {
      const response = await api.post<ApiResponse<AdminTopicDetail>>('/topics/admin', payload);
      return response.data.data!;
    },
    onSuccess: () => invalidateTopicCaches(queryClient),
  });
};

export const useUpdateAdminTopic = (topicId: string | undefined) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TopicEditorPayload) => {
      const response = await api.put<ApiResponse<AdminTopicDetail>>(
        `/topics/admin/${topicId}`,
        payload
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateTopicCaches(queryClient),
  });
};

/** Save structured lesson content; publication state is untouched. */
export const useSaveAdminTopicContent = (topicId: string | undefined) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LessonEditorPayload) => {
      const response = await api.put<ApiResponse<AdminTopicDetail>>(
        `/topics/admin/${topicId}`,
        payload
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateTopicCaches(queryClient),
  });
};

export const usePublishAdminTopic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (topicId: string) => {
      const response = await api.post<ApiResponse<{ topic: AdminTopicDetail }>>(
        `/topics/admin/${topicId}/publish`
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateTopicCaches(queryClient),
  });
};

export const useUnpublishAdminTopic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (topicId: string) => {
      const response = await api.post<ApiResponse<AdminTopicDetail>>(
        `/topics/admin/${topicId}/unpublish`
      );
      return response.data.data!;
    },
    onSuccess: () => invalidateTopicCaches(queryClient),
  });
};

export type { AdminTopicSummary };
