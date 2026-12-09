import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../config/database.js', () => {
  const model = () => ({ findMany: vi.fn(), count: vi.fn() });
  return {
    default: {
      anatomicalStructure: model(),
      anatomyTopic: model(),
      anatomySystem: model(),
    },
  };
});

import prisma from '../config/database.js';
import searchService from '../services/search.service.js';

const structureFindMany = vi.mocked(prisma.anatomicalStructure.findMany);
const structureCount = vi.mocked(prisma.anatomicalStructure.count);
const topicFindMany = vi.mocked(prisma.anatomyTopic.findMany);
const topicCount = vi.mocked(prisma.anatomyTopic.count);

const structureRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'structure-1',
  name: 'Heart',
  slug: 'heart',
  description: { en: 'Muscular pump', am: 'ጡንቻማ ፓምፕ' },
  systemId: 'system-1',
  system: { id: 'system-1', name: 'Cardiovascular System' },
  scaleLevel: 'ORGAN',
  contentStatus: 'PUBLISHED',
  structureAssets: [],
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  structureFindMany.mockResolvedValue([] as never);
  structureCount.mockResolvedValue(0 as never);
  topicFindMany.mockResolvedValue([] as never);
  topicCount.mockResolvedValue(0 as never);
});

describe('SearchService.searchStructures', () => {
  it('restricts the query to active, non-deleted, PUBLISHED structures', async () => {
    await searchService.searchStructures({ query: 'heart' });

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where.contentStatus).toBe('PUBLISHED');
    expect(args.where.isActive).toBe(true);
    expect(args.where.deletedAt).toBeNull();
    // The removed, non-existent field must never come back.
    expect(args.where).not.toHaveProperty('isPublished');
  });

  it('searches structure names case-insensitively for "heart"', async () => {
    structureFindMany.mockResolvedValue([structureRow()] as never);
    structureCount.mockResolvedValue(1 as never);

    const result = await searchService.searchStructures({ query: 'heart' });

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where.OR).toEqual([{ name: { contains: 'heart', mode: 'insensitive' } }]);
    expect(result.results).toHaveLength(1);
    expect(result.results[0]).toMatchObject({
      id: 'structure-1',
      name: 'Heart',
      description: 'Muscular pump',
      hasAssets: false,
    });
  });

  it('searches structure names for "skeleton"', async () => {
    structureFindMany.mockResolvedValue([
      structureRow({ id: 'structure-2', name: 'Skeleton', slug: 'skeleton' }),
    ] as never);
    structureCount.mockResolvedValue(1 as never);

    const result = await searchService.searchStructures({ query: 'skeleton' });

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where.OR).toEqual([{ name: { contains: 'skeleton', mode: 'insensitive' } }]);
    expect(result.results.map((r) => r.name)).toEqual(['Skeleton']);
    // `hasAssets` is derived only from published, active structure assets.
    expect(result.results.every((r) => r.hasAssets === false)).toBe(true);
  });

  it('keeps the systemId filter while still enforcing publication', async () => {
    await searchService.searchStructures({
      query: 'heart',
      filters: { systemId: 'system-1' },
    });

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where.systemId).toBe('system-1');
    expect(args.where.contentStatus).toBe('PUBLISHED');
  });

  it('returns an empty, well-formed payload when nothing matches', async () => {
    const result = await searchService.searchStructures({ query: 'xyzzy' });

    expect(result.results).toEqual([]);
    expect(result.pagination).toEqual({ total: 0, skip: 0, take: 10, hasMore: false });
  });

  it('preserves pagination and clamps invalid window values', async () => {
    await searchService.searchStructures({ query: 'heart', skip: 20, take: 5 });
    expect(structureFindMany.mock.calls[0][0]).toMatchObject({ skip: 20, take: 5 });

    await searchService.searchStructures({ query: 'heart', skip: -10, take: 500 });
    expect(structureFindMany.mock.calls[1][0]).toMatchObject({ skip: 0, take: 50 });
  });
});

describe('SearchService.searchTopics publication rules', () => {
  it('is PUBLISHED-only even when a contentStatus filter asks for drafts', async () => {
    await searchService.searchTopics({
      query: 'skeleton',
      filters: { contentStatus: 'DRAFT' } as any,
    });

    const args = topicFindMany.mock.calls[0][0] as any;
    expect(args.where.contentStatus).toBe('PUBLISHED');
    expect(args.where.isActive).toBe(true);
  });

  it('queries topics for "skeleton" within the published scope', async () => {
    await searchService.searchTopics({ query: 'skeleton' });

    const args = topicFindMany.mock.calls[0][0] as any;
    expect(args.where.OR).toEqual([{ title: { contains: 'skeleton', mode: 'insensitive' } }]);
    expect(args.where.contentStatus).toBe('PUBLISHED');
  });

  it('returns an empty payload for a query with no published topics', async () => {
    const result = await searchService.searchTopics({ query: 'nothing-here' });

    expect(result.results).toEqual([]);
    expect(result.pagination.total).toBe(0);
    expect(result.pagination.hasMore).toBe(false);
  });
});
