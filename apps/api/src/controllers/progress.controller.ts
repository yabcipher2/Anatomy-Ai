import { Request, Response } from 'express';
import progressService from '../services/progress.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import { JwtPayload } from '../types/index.js';

export const getUserStats = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const stats = await progressService.getUserStats(user.userId);
    sendSuccess(res, stats, 'User stats retrieved successfully');
  } catch (error) {
    logger.error('Error fetching user stats:', error);
    sendError(res, 'Failed to fetch stats', 500);
  }
};

export const getTopicProgress = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const { topicId } = req.params;

    const progress = await progressService.getProgress(user.userId, topicId);
    sendSuccess(res, progress, 'Topic progress retrieved successfully');
  } catch (error) {
    logger.error('Error fetching topic progress:', error);
    sendError(res, 'Failed to fetch progress', 500);
  }
};

export const updateTopicProgress = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const { topicId } = req.params;
    const { status, score, timeSpent } = req.body;

    const progress = await progressService.updateProgress(user.userId, topicId, {
      status,
      score,
      timeSpent,
    });

    sendSuccess(res, progress, 'Progress updated successfully');
  } catch (error) {
    logger.error('Error updating progress:', error);
    sendError(res, 'Failed to update progress', 500);
  }
};

export const completeTopic = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const { topicId } = req.params;
    const { score } = req.body;

    const progress = await progressService.completeTopic(user.userId, topicId, score);
    sendSuccess(res, progress, 'Topic marked as completed');
  } catch (error) {
    logger.error('Error completing topic:', error);
    sendError(res, 'Failed to complete topic', 500);
  }
};

export const getSystemProgress = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const { systemId } = req.params;

    const progress = await progressService.getSystemProgress(user.userId, systemId);
    sendSuccess(res, progress, 'System progress retrieved successfully');
  } catch (error) {
    logger.error('Error fetching system progress:', error);
    sendError(res, 'Failed to fetch system progress', 500);
  }
};

export const getSystemTopicsWithProgress = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as JwtPayload;
    const { systemId } = req.params;

    const topics = await progressService.getSystemTopicsWithProgress(user.userId, systemId);
    sendSuccess(res, topics, 'System topics with progress retrieved successfully');
  } catch (error) {
    logger.error('Error fetching system topics:', error);
    sendError(res, 'Failed to fetch topics', 500);
  }
};
