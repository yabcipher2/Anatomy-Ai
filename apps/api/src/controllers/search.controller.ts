import { Request, Response } from 'express';
import searchService from '../services/search.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

const getQueryParam = (param: unknown): string | undefined => {
  const value = Array.isArray(param) ? param[0] : param;
  return typeof value === 'string' ? value : undefined;
};

const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const SEARCH_TYPES = ['all', 'topics', 'systems', 'structures'] as const;

export const searchTopics = async (req: Request, res: Response) => {
  try {
    const query = getQueryParam(req.query.query);
    const difficulty = getQueryParam(req.query.difficulty);
    const has3DContent = getQueryParam(req.query.has3DContent) === 'true';
    const hasAnimation = getQueryParam(req.query.hasAnimation) === 'true';
    const systemId = getQueryParam(req.query.systemId);
    const skip = parseInt(getQueryParam(req.query.skip) ?? '') || 0;
    const take = parseInt(getQueryParam(req.query.take) ?? '') || 10;
    const language = getQueryParam(req.query.language) || 'en';

    if (difficulty && !DIFFICULTIES.includes(difficulty as (typeof DIFFICULTIES)[number])) {
      sendError(res, `Invalid difficulty filter. Allowed values: ${DIFFICULTIES.join(', ')}`, 400);
      return;
    }

    const result = await searchService.searchTopics({
      query: query || '',
      filters: {
        difficulty: difficulty || undefined,
        has3DContent,
        hasAnimation,
        systemId: systemId || undefined,
        language,
      },
      skip,
      take,
    });

    sendSuccess(res, result, 'Topics found');
  } catch (error) {
    logger.error('Error searching topics:', error);
    sendError(res, 'Failed to search topics', 500);
  }
};

export const searchStructures = async (req: Request, res: Response) => {
  try {
    const query = getQueryParam(req.query.query);
    const systemId = getQueryParam(req.query.systemId);
    const skip = parseInt(getQueryParam(req.query.skip) ?? '') || 0;
    const take = parseInt(getQueryParam(req.query.take) ?? '') || 10;
    const language = getQueryParam(req.query.language) || 'en';

    const result = await searchService.searchStructures({
      query: query || '',
      filters: { systemId: systemId || undefined, language },
      skip,
      take,
    });

    sendSuccess(res, result, 'Structures found');
  } catch (error) {
    logger.error('Error searching structures:', error);
    sendError(res, 'Failed to search structures', 500);
  }
};

export const search = async (req: Request, res: Response) => {
  try {
    const query = getQueryParam(req.query.query);
    const type = getQueryParam(req.query.type) || 'all'; // 'all', 'topics', 'systems', 'structures'
    const systemId = getQueryParam(req.query.systemId);
    const skip = parseInt(getQueryParam(req.query.skip) ?? '') || 0;
    const take = parseInt(getQueryParam(req.query.take) ?? '') || 10;
    const language = getQueryParam(req.query.language) || 'en';

    if (!query || query.trim().length < 2) {
      sendError(res, 'Query must be at least 2 characters', 400);
      return;
    }

    if (!SEARCH_TYPES.includes(type as (typeof SEARCH_TYPES)[number])) {
      sendError(res, `Invalid search type. Allowed values: ${SEARCH_TYPES.join(', ')}`, 400);
      return;
    }

    const results: any = {};

    // Search systems
    if (type === 'all' || type === 'systems') {
      const systemResults = await searchService.searchSystems({
        query,
        // `language` is read from `filters`, like every other search method.
        filters: { language },
        skip,
        take,
      });
      results.systems = systemResults;
    }

    // Search topics
    if (type === 'all' || type === 'topics') {
      const topicResults = await searchService.searchTopics({
        query,
        filters: { systemId: systemId || undefined, language },
        skip,
        take,
      });
      results.topics = topicResults;
    }

    // Search structures
    if (type === 'all' || type === 'structures') {
      const structureResults = await searchService.searchStructures({
        query,
        filters: { systemId: systemId || undefined, language },
        skip,
        take,
      });
      results.structures = structureResults;
    }

    sendSuccess(
      res,
      {
        query,
        type,
        language,
        results,
      },
      'Search completed successfully'
    );
  } catch (error) {
    logger.error('Error performing generic search:', error);
    sendError(res, 'Failed to perform search', 500);
  }
};
