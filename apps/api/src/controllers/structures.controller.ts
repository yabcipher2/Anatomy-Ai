import { Request, Response } from 'express';
import structuresService from '../services/structures.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

const getStringParam = (value: any): string => {
  if (Array.isArray(value)) return String(value[0] || '');
  return String(value || '');
};

const getIntParam = (value: any, defaultVal: number = 0): number => {
  const str = getStringParam(value);
  const num = parseInt(str, 10);
  return isNaN(num) ? defaultVal : num;
};

export const getStructures = async (req: Request, res: Response) => {
  try {
    const skip = getIntParam(req.query.skip, 0);
    const take = getIntParam(req.query.take, 25);
    const scaleLevel = getStringParam(req.query.scaleLevel);
    const systemId = getStringParam(req.query.systemId);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructures({
      skip,
      take,
      scaleLevel: scaleLevel || undefined,
      systemId: systemId || undefined,
      language,
    });

    sendSuccess(res, result, 'Structures retrieved successfully');
  } catch (error) {
    logger.error('Error fetching structures:', error);
    sendError(res, 'Failed to fetch structures', 500);
  }
};

export const getStructureBySlug = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureBySlug(slug, language);
    sendSuccess(res, result, 'Structure retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureChildren = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureChildren(slug, language);
    sendSuccess(res, result, 'Child structures retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching children for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureHierarchy = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureHierarchy(slug, language);
    sendSuccess(res, result, 'Structure hierarchy retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching hierarchy for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureAssets = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const qualityLevel = getStringParam(req.query.qualityLevel);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureAssets(
      slug,
      qualityLevel || undefined,
      language
    );
    sendSuccess(res, result, 'Assets retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching assets for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureLabels = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureLabels(slug, language);
    sendSuccess(res, result, 'Labels retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching labels for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureCameras = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);

    const result = await structuresService.getStructureCameras(slug);
    sendSuccess(res, result, 'Camera presets retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching cameras for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};

export const getStructureAnimations = async (req: Request, res: Response) => {
  try {
    const slug = getStringParam(req.params.slug);
    const language = getStringParam(req.query.language) || 'en';

    const result = await structuresService.getStructureAnimations(slug, language);
    sendSuccess(res, result, 'Animations retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching animations for structure ${req.params.slug}:`, error);
    sendError(res, 'Structure not found', 404);
  }
};
