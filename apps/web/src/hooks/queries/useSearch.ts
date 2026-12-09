import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { ApiResponse } from '../../types';

export interface SearchParams {
  query: string;
  type?: 'all' | 'systems' | 'topics' | 'structures';
  systemId?: string;
  language?: string;
  skip?: number;
  take?: number;
}

export interface SearchResult {
  query: string;
  type: string;
  results: {
    systems?: {
      results: Array<{ id: string; name: string; slug: string }>;
      pagination: { total: number; skip: number; take: number; hasMore: boolean };
    };
    topics?: {
      results: Array<{
        id: string;
        title: string;
        titleEn?: string | null;
        slug?: string;
        description?: string | null;
        difficulty: string;
        localization?: {
          requestedLanguage: string;
          contentLanguage: string;
          fallbackFields: string[];
          translation: { status: string } | null;
        } | null;
      }>;
      pagination: { total: number; skip: number; take: number; hasMore: boolean };
    };
    structures?: {
      results: Array<{
        id: string;
        name: string;
        nameEn?: string | null;
        slug: string;
        description?: string | null;
        systemId?: string | null;
        scaleLevel: string;
        localization?: {
          requestedLanguage: string;
          contentLanguage: string;
          fallbackFields: string[];
          translation: { status: string } | null;
        } | null;
      }>;
      pagination: { total: number; skip: number; take: number; hasMore: boolean };
    };
  };
}

export const useSearch = (params: SearchParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['search', params],
    queryFn: async () => {
      if (!params.query || params.query.trim().length < 2) {
        throw new Error('Query must be at least 2 characters');
      }

      const response = await api.get<ApiResponse<SearchResult>>('/search', {
        params,
      });
      return response.data.data;
    },
    enabled: enabled && !!params.query && params.query.trim().length >= 2,
    staleTime: 2 * 60 * 1000, // 2 minutes for search results
  });
};
