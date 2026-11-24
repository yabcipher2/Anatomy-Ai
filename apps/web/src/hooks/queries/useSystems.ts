import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { AnatomySystem, ApiResponse } from '../../types';

export interface GetSystemsParams {
  page?: number;
  limit?: number;
  skip?: number;
}

export interface SystemsResponse {
  data: AnatomySystem[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  };
}

export const useSystems = (params?: GetSystemsParams) => {
  return useQuery({
    queryKey: ['systems', params],
    queryFn: async () => {
      const response = await api.get<ApiResponse<SystemsResponse>>('/systems', {
        params,
      });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useSystem = (systemId: string | undefined) => {
  return useQuery({
    queryKey: ['systems', systemId],
    queryFn: async () => {
      if (!systemId) throw new Error('System ID is required');
      const response = await api.get<ApiResponse<AnatomySystem>>(
        `/systems/${systemId}`
      );
      return response.data.data;
    },
    enabled: !!systemId,
    staleTime: 5 * 60 * 1000,
  });
};
