import { Request, Response } from 'express';
import anatomyService from '../services/anatomy.service.js';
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

export const getSystems = async (req: Request, res: Response) => {
  try {
    const skip = getIntParam(req.query.skip, 0);
    const take = getIntParam(req.query.take, 10);
    const language = getStringParam(req.query.language) || 'en';

    const result = await anatomyService.getSystems({ skip, take, language });
    sendSuccess(res, result, 'Systems retrieved successfully');
  } catch (error) {
    logger.error('Error fetching systems:', error);
    sendError(res, 'Failed to fetch systems', 500);
  }
};

export const getSystemBySlug = async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '');
    const language = getStringParam(req.query.language) || 'en';
    const result = await anatomyService.getSystemBySlug(slug, language);
    sendSuccess(res, result, 'System retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching system ${req.params.slug}:`, error);
    sendError(res, 'System not found', 404);
  }
};

export const getSystemTopics = async (req: Request, res: Response) => {
  try {
    const systemId = String(req.params.systemId || '');
    const skip = getIntParam(req.query.skip, 0);
    const take = getIntParam(req.query.take, 10);
    const language = getStringParam(req.query.language) || 'en';

    const result = await anatomyService.getTopicsBySystem(systemId, { skip, take, language });
    sendSuccess(res, result, 'Topics retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching topics for system ${req.params.systemId}:`, error);
    sendError(res, 'Failed to fetch topics', 500);
  }
};

export const createSystem = async (req: Request, res: Response) => {
  try {
    const { name, slug, description, iconName, sortOrder } = req.body;

    if (!name || !slug) {
      sendError(res, 'Name and slug are required', 400);
      return;
    }

    const system = await anatomyService.createSystem({
      name,
      slug,
      description,
      iconName,
      sortOrder,
    });

    sendSuccess(res, system, 'System created successfully', 201);
  } catch (error: any) {
    logger.error('Error creating system:', error);
    sendError(res, error.message || 'Failed to create system', 400);
  }
};

export const updateSystem = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id || '');
    const update = req.body;

    const system = await anatomyService.updateSystem(id, update);
    sendSuccess(res, system, 'System updated successfully');
  } catch (error: any) {
    logger.error(`Error updating system ${req.params.id}:`, error);
    sendError(res, error.message || 'Failed to update system', 400);
  }
};
