import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { AnatomySystem, ApiResponse } from '../../types';

// The API paginates with `skip`/`take` (default 10, max 50).
export interface GetSystemsParams {
  page?: number;
  take?: number;
  skip?: number;
  /** Content language of the returned names and descriptions. */
  language?: string;
}

// GET /systems returns the list under `systems`, not `data`.
export interface SystemsResponse {
  systems: AnatomySystem[];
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

export const useSystem = (systemId: string | undefined, language: string = 'en') => {
  return useQuery({
    queryKey: ['system', systemId, language],
    queryFn: async () => {
      if (!systemId) throw new Error('System ID is required');
      const response = await api.get<ApiResponse<AnatomySystem>>(
        `/systems/${systemId}`,
        { params: { language } }
      );
      return response.data.data;
    },
    enabled: !!systemId,
    staleTime: 5 * 60 * 1000,
  });
};
