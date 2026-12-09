import prisma from '../config/database.js';
import {
  localizeStructure,
  localizeSystem,
  localizeTopic,
  normalizeLanguage,
  pickLocalizedText,
  type LocalizationMeta,
} from '../utils/localization.js';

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

export interface StructureSearchResult {
  id: string;
  name: string;
  /** Canonical English name, kept alongside the localized one. */
  nameEn: string;
  slug: string;
  description: string | null;
  systemId: string | null;
  scaleLevel: string;
  hasAssets: boolean;
  localization: LocalizationMeta;
}

export class SearchService {
  /**
   * Search topics using full-text search and filters.
   *
   * These service methods back the public, unauthenticated search routes, so
   * publication is always enforced here: only active, PUBLISHED content is
   * returned. Callers cannot widen that with a filter parameter.
   */
  async searchTopics(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const { difficulty, has3DContent, hasAnimation, systemId, language = 'en' } = filters;

    const where: any = {
      isActive: true,
      contentStatus: 'PUBLISHED',
      ...(has3DContent !== undefined && { has3DContent }),
      ...(hasAnimation !== undefined && { hasAnimation }),
      ...(systemId && { systemId }),
      ...(difficulty && { difficulty }),
    };

    if (query && query.trim()) {
      // English keeps matching the canonical title only, exactly as before.
      const matches: any[] = [{ title: { contains: query, mode: 'insensitive' } }];
      // A student searching in Arabic or French should find a topic by its
      // localized title and description too.
      const topicLanguage = normalizeLanguage(language);
      if (topicLanguage !== 'en') {
        matches.push(
          {
            localizedTitles: {
              path: [topicLanguage],
              string_contains: query,
              mode: 'insensitive',
            },
          },
          {
            description: {
              path: [topicLanguage],
              string_contains: query,
              mode: 'insensitive',
            },
          }
        );
      }
      where.OR = matches;
    }

    const topics = await prisma.anatomyTopic.findMany({
      where,
      include: { system: true },
      skip: Math.max(0, skip),
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomyTopic.count({ where });

    return {
      results: topics.map((t) => {
        const localized = localizeTopic(t as any, language);
        return {
        id: t.id,
        title: localized.title,
        titleEn: localized.titleEn,
        slug: t.slug,
        description: localized.description,
        localization: localized.localization,
        systemId: t.systemId,
        systemName: localizeSystem(t.system as any, language).name,
        difficulty: t.difficulty,
        has3DContent: t.has3DContent,
        hasAnimation: t.hasAnimation,
        contentStatus: t.contentStatus,
        imageUrl: t.imageUrl,
        };
      }),
      pagination: { total, skip, take, hasMore: skip + take < total },
    };
  }

  /**
   * Search structures with filters.
   *
   * A student searching in Arabic or French should find a bone by its localized
   * name, so the query matches the canonical English name *and* the requested
   * locale's entry in `localizedNames`. Results carry the localized name with
   * `nameEn` kept alongside for unambiguous reference.
   */
  async searchStructures(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const { systemId } = filters;
    const language = normalizeLanguage(filters.language);

    // AnatomicalStructure has no `isPublished` column; publication is tracked by
    // `contentStatus` (plus `isActive` and soft deletion via `deletedAt`).
    const where: any = {
      isActive: true,
      deletedAt: null,
      contentStatus: 'PUBLISHED',
      ...(systemId && { systemId }),
    };

    if (query && query.trim()) {
      const matches: any[] = [{ name: { contains: query, mode: 'insensitive' } }];
      if (language !== 'en') {
        matches.push({
          localizedNames: {
            path: [language, 'name'],
            string_contains: query,
            mode: 'insensitive',
          },
        });
      }
      where.OR = matches;
    }

    const structures = await prisma.anatomicalStructure.findMany({
      where,
      include: {
        system: { select: { id: true, name: true } },
        // AnatomicalStructure links assets through `structureAssets`; only
        // published, active, non-deleted assets count towards `hasAssets`.
        structureAssets: {
          where: {
            asset: { isActive: true, contentStatus: 'PUBLISHED', deletedAt: null },
          },
          select: { id: true },
          take: 1,
        },
      },
      skip: Math.max(0, skip),
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomicalStructure.count({ where });

    return {
      results: structures.map((s): StructureSearchResult => {
        const localized = localizeStructure(s as any, language);
        return {
          id: s.id,
          name: localized.name,
          nameEn: localized.nameEn,
          slug: s.slug,
          description: localized.description,
          systemId: s.systemId ?? null,
          scaleLevel: s.scaleLevel,
          hasAssets: s.structureAssets.length > 0,
          localization: localized.localization,
        };
      }),
      pagination: { total, skip, take, hasMore: skip + take < total },
    };
  }

  /**
   * Search anatomy systems
   */
  async searchSystems(params: SearchParams = {}) {
    const { query = '', filters = {}, skip = 0, take = 10 } = params;
    const language = normalizeLanguage(filters.language);

    const systems = await prisma.anatomySystem.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { topics: true } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    // Systems are a tiny, fixed catalogue (eleven records), so the query is
    // matched in memory against the English record *and* the requested
    // locale's draft name/description. That keeps Arabic or French searches
    // working without relying on JSON-path case folding.
    const needle = query.trim().toLowerCase();
    const matching = needle
      ? systems.filter((system) => {
          const localizedName = pickLocalizedText(system.localizedNames, language).value ?? '';
          const localizedDescription =
            pickLocalizedText(system.localizedDescriptions, language).value ?? '';
          return [system.name, system.description ?? '', localizedName, localizedDescription].some(
            (candidate) => candidate.toLowerCase().includes(needle)
          );
        })
      : systems;

    const pageSize = Math.min(take, 50);
    const pageStart = Math.max(0, skip);
    const page = matching.slice(pageStart, pageStart + pageSize);
    const total = matching.length;

    return {
      results: page.map((s) => {
        const localized = localizeSystem(s as any, language);
        return {
          id: s.id,
          name: localized.name,
          nameEn: localized.nameEn,
          slug: s.slug,
          description: localized.description,
          iconName: s.iconName,
          topicsCount: s._count.topics,
          localization: localized.localization,
        };
      }),
      pagination: { total, skip, take: pageSize, hasMore: pageStart + pageSize < total },
    };
  }

}

export default new SearchService();
