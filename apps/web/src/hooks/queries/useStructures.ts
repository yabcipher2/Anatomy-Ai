import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import type { AnatomicalStructure, ApiResponse } from '../../types';

export interface GetStructuresParams {
  skip?: number;
  take?: number;
  language?: string;
  systemId?: string;
}

export interface StructuresResponse {
  data: AnatomicalStructure[];
  pagination?: {
    total: number;
    skip: number;
    take: number;
    hasMore: boolean;
  };
}

/**
 * useStructures - Fetch all anatomical structures
 * Used to retrieve heart and its sub-structures
 */
export const useStructures = (params?: GetStructuresParams) => {
  return useQuery({
    queryKey: ['structures', params],
    queryFn: async () => {
      const response = await api.get<ApiResponse<StructuresResponse>>(
        '/structures',
        { params }
      );
      return response.data.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * useStructureDetail - Fetch a single structure by slug
 * Used for detailed views of individual structures
 */
export const useStructureDetail = (
  slug: string | undefined,
  language: string = 'en'
) => {
  return useQuery({
    queryKey: ['structure', slug, language],
    queryFn: async () => {
      if (!slug) throw new Error('Slug is required');
      const response = await api.get<ApiResponse<AnatomicalStructure>>(
        `/structures/${slug}`,
        { params: { language } }
      );
      return response.data.data;
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * useStructureChildren - Fetch direct children of a structure
 * Used to get sub-structures of an organ
 */
export const useStructureChildren = (
  slug: string | undefined,
  language: string = 'en'
) => {
  return useQuery({
    queryKey: ['structure-children', slug, language],
    queryFn: async () => {
      if (!slug) throw new Error('Slug is required');
      // The API wraps children in `{ parent, children }`; accept a bare array too.
      const response = await api.get<
        ApiResponse<AnatomicalStructure[] | { children?: AnatomicalStructure[] }>
      >(`/structures/${slug}/children`, { params: { language } });
      const payload = response.data.data;
      if (Array.isArray(payload)) return payload;
      return payload?.children ?? [];
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * useStructureHierarchy - Fetch full hierarchy tree
 * Used to get all nested structures
 */
export const useStructureHierarchy = (
  slug: string | undefined,
  language: string = 'en'
) => {
  return useQuery({
    queryKey: ['structure-hierarchy', slug, language],
    queryFn: async () => {
      if (!slug) throw new Error('Slug is required');
      const response = await api.get<ApiResponse<AnatomicalStructure>>(
        `/structures/${slug}/hierarchy`,
        { params: { language } }
      );
      return response.data.data;
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * useCameraPresets - Fetch camera presets for a structure
 * Used for preset viewing angles
 */
export const useCameraPresets = (slug: string | undefined) => {
  return useQuery({
    queryKey: ['camera-presets', slug],
    queryFn: async () => {
      if (!slug) throw new Error('Slug is required');
      const response = await api.get<ApiResponse<any>>(
        `/structures/${slug}/cameras`
      );
      return response.data.data || [];
    },
    enabled: !!slug,
    staleTime: 15 * 60 * 1000, // 15 minutes (camera presets rarely change)
  });
};
