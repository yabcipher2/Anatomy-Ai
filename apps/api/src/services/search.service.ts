import prisma from '../config/database.js';

export interface SearchFilters {
  difficulty?: string;
  contentStatus?: string;
  has3DContent?: boolean;
  hasAnimation?: boolean;
  systemId?: string;
  language?: string;
}

export interface SearchParams {
  query?: string;
  filters?: SearchFilters;
  skip?: number;
  take?: number;
}

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  systemId: string;
  systemName: string;
  difficulty: string;
  has3DContent: boolean;
  hasAnimation: boolean;
  contentStatus: string;
  imageUrl: string | null;
}

export class SearchService {
  /**
   * Search topics using full-text search and filters
   */
  async searchTopics(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const { difficulty, contentStatus, has3DContent, hasAnimation, systemId, language = 'en' } =
      filters;

    const where: any = {
      isActive: true,
      contentStatus: contentStatus || 'PUBLISHED',
      ...(has3DContent !== undefined && { has3DContent }),
      ...(hasAnimation !== undefined && { hasAnimation }),
      ...(systemId && { systemId }),
      ...(difficulty && { difficulty }),
    };

    if (query && query.trim()) {
      where.OR = [{ title: { contains: query, mode: 'insensitive' } }];
    }

    const topics = await prisma.anatomyTopic.findMany({
      where,
      include: { system: { select: { id: true, name: true } } },
      skip: Math.max(0, skip),
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomyTopic.count({ where });

    return {
      results: topics.map((t) => ({
        id: t.id,
        title: t.title,
        slug: t.slug,
        description: this.getLanguageContent(t.description, language),
        systemId: t.systemId,
        systemName: t.system.name,
        difficulty: t.difficulty,
        has3DContent: t.has3DContent,
        hasAnimation: t.hasAnimation,
        contentStatus: t.contentStatus,
        imageUrl: t.imageUrl,
      })),
      pagination: { total, skip, take, hasMore: skip + take < total },
    };
  }

  /**
   * Search structures with filters
   */
  async searchStructures(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const { systemId, language = 'en' } = filters;

    const where: any = {
      isPublished: true,
      ...(systemId && { systemId }),
    };

    if (query && query.trim()) {
      where.OR = [{ name: { contains: query, mode: 'insensitive' } }];
    }

    const structures = await prisma.anatomicalStructure.findMany({
      where,
      include: {
        system: { select: { id: true, name: true } },
        assets: { where: { isActive: true }, take: 1 },
      },
      skip: Math.max(0, skip),
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomicalStructure.count({ where });

    return {
      results: structures.map((s) => ({
        id: s.id,
        name: s.name,
        description: this.getLanguageContent(s.description, language),
        systemId: s.systemId,
        scaleLevel: s.scaleLevel,
        hasAssets: s.assets.length > 0,
      })),
      pagination: { total, skip, take, hasMore: skip + take < total },
    };
  }

  /**
   * Search anatomy systems
   */
  async searchSystems(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const { language = 'en' } = filters;

    const where: any = { isActive: true };

    if (query && query.trim()) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    const systems = await prisma.anatomySystem.findMany({
      where,
      include: {
        _count: { select: { topics: true } },
      },
      skip: Math.max(0, skip),
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomySystem.count({ where });

    return {
      results: systems.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        description: s.description,
        iconName: s.iconName,
        topicsCount: s._count.topics,
      })),
      pagination: { total, skip, take, hasMore: skip + take < total },
    };
  }

  private getLanguageContent(content: Record<string, string> | null, language: string): string | null {
    if (!content) return null;
    return content[language] || content['en'] || null;
  }
}

export default new SearchService();
