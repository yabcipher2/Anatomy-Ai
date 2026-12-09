import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../config/database.js', () => {
  const model = () => ({ findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn() });
  return {
    default: {
      anatomicalStructure: model(),
      anatomyTopic: model(),
      anatomySystem: model(),
    },
  };
});

import prisma from '../config/database.js';
import anatomyService from '../services/anatomy.service.js';

const topicFindUnique = vi.mocked(prisma.anatomyTopic.findUnique);
const structureFindMany = vi.mocked(prisma.anatomicalStructure.findMany);

const publishedStructure = (overrides: Record<string, unknown> = {}) => ({
  id: 'structure-1',
  name: 'Heart',
  slug: 'heart',
  scientificName: 'Cor',
  commonName: 'Heart',
  systemId: 'system-1',
  system: { id: 'system-1', name: 'Cardiovascular System' },
  scaleLevel: 'ORGAN',
  description: { en: 'Muscular pump', am: 'ጡንቻማ ፓምፕ' },
  function: { en: 'Pumps blood', am: 'ደም ያስተላልፋል' },
  clinicalRelevance: null,
  contentStatus: 'PUBLISHED',
  isActive: true,
  deletedAt: null,
  sortOrder: 0,
  structureAssets: [{ id: 'sa-1', assetId: 'asset-1', assetRole: 'primary', isDefault: true, sortOrder: 0 }],
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  topicFindUnique.mockResolvedValue({ structureId: 'structure-1' } as never);
  structureFindMany.mockResolvedValue([] as never);
});

describe('AnatomyService.getTopicStructures', () => {
  it('returns the published structure linked to the topic', async () => {
    structureFindMany.mockResolvedValue([publishedStructure()] as never);

    const result = await anatomyService.getTopicStructures('heart-topic');

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: 'structure-1',
      name: 'Heart',
      description: 'Muscular pump',
      function: 'Pumps blood',
      clinicalRelevance: null,
      contentStatus: 'PUBLISHED',
    });
    expect(result[0].assets).toEqual([
      { id: 'sa-1', assetId: 'asset-1', assetRole: 'primary', isDefault: true, sortOrder: 0 },
    ]);
    expect(result[0]).not.toHaveProperty('structureAssets');
  });

  it('scopes the query to the topic structure and requires PUBLISHED', async () => {
    await anatomyService.getTopicStructures('heart-topic');

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where).toMatchObject({
      id: 'structure-1',
      isActive: true,
      deletedAt: null,
      contentStatus: 'PUBLISHED',
    });
    expect(args.where).not.toHaveProperty('isPublished');
  });

  it('excludes draft structures', async () => {
    structureFindMany.mockResolvedValue([] as never);

    const result = await anatomyService.getTopicStructures('heart-topic');

    const args = structureFindMany.mock.calls[0][0] as any;
    expect(args.where.contentStatus).toBe('PUBLISHED');
    expect(result).toEqual([]);
  });

  it('excludes inactive structures', async () => {
    await anatomyService.getTopicStructures('heart-topic');
    expect((structureFindMany.mock.calls[0][0] as any).where.isActive).toBe(true);
  });

  it('excludes soft-deleted structures', async () => {
    await anatomyService.getTopicStructures('heart-topic');
    expect((structureFindMany.mock.calls[0][0] as any).where.deletedAt).toBeNull();
  });

  it('returns an empty list when the structure has no matches', async () => {
    const result = await anatomyService.getTopicStructures('heart-topic');
    expect(result).toEqual([]);
    expect(structureFindMany).toHaveBeenCalledTimes(1);
  });

  it('returns an empty list without querying when the topic has no structure', async () => {
    topicFindUnique.mockResolvedValue({ structureId: null } as never);

    const result = await anatomyService.getTopicStructures('heart-topic');

    expect(result).toEqual([]);
    expect(structureFindMany).not.toHaveBeenCalled();
  });

  it('returns an empty list for a missing topic', async () => {
    topicFindUnique.mockResolvedValue(null as never);

    const result = await anatomyService.getTopicStructures('does-not-exist');

    expect(result).toEqual([]);
    expect(structureFindMany).not.toHaveBeenCalled();
  });

  it('passes pagination through and clamps invalid windows', async () => {
    await anatomyService.getTopicStructures('heart-topic', { skip: 10, take: 5 });
    expect(structureFindMany.mock.calls[0][0]).toMatchObject({ skip: 10, take: 5 });

    await anatomyService.getTopicStructures('heart-topic', { skip: -3, take: 500 });
    expect(structureFindMany.mock.calls[1][0]).toMatchObject({ skip: 0, take: 100 });
  });

  it('selects the requested language with English fallback', async () => {
    structureFindMany.mockResolvedValue([publishedStructure()] as never);

    const amharic = await anatomyService.getTopicStructures('heart-topic', { language: 'am' });
    expect(amharic[0].description).toBe('ጡንቻማ ፓምፕ');

    const unknown = await anatomyService.getTopicStructures('heart-topic', { language: 'zz' });
    expect(unknown[0].description).toBe('Muscular pump');
  });
});
