import { Request, Response } from 'express';
import type { QualityLevel } from '@prisma/client';
import assetsService from '../services/assets.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import logger from '../utils/logger.js';
import fs from 'fs';

const getStringParam = (value: any): string => {
  if (Array.isArray(value)) return String(value[0] || '');
  return String(value || '');
};

export const getAssetMetadata = async (req: Request, res: Response) => {
  try {
    const assetId = getStringParam(req.params.id);

    const result = await assetsService.getAssetById(assetId);

    // Record view without blocking response
    assetsService.recordView(assetId).catch((err) => {
      logger.warn(`Failed to record view for asset ${assetId}:`, err);
    });

    sendSuccess(res, result, 'Asset metadata retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching asset ${req.params.id}:`, error);
    sendError(res, 'Asset not found', 404);
  }
};

export const downloadAsset = async (req: Request, res: Response) => {
  try {
    const assetId = getStringParam(req.params.id);

    const fileInfo = await assetsService.getAssetFileForDownload(assetId);

    // Record download without blocking response
    assetsService.recordDownload(assetId).catch((err) => {
      logger.warn(`Failed to record download for asset ${assetId}:`, err);
    });

    // Check if file exists before trying to send
    if (!fs.existsSync(fileInfo.filePath)) {
      logger.error(`Asset file not found: ${fileInfo.filePath}`);
      sendError(res, 'Asset file not available', 404);
      return;
    }

    // Set response headers for file download
    res.setHeader('Content-Type', fileInfo.mimeType);
    res.setHeader('Content-Length', fileInfo.fileSize);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileInfo.fileName}"`
    );
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours

    // Stream file to client
    const fileStream = fs.createReadStream(fileInfo.filePath);

    fileStream.on('error', (error) => {
      logger.error(`Stream error for asset ${assetId}:`, error);
      if (!res.headersSent) {
        sendError(res, 'Failed to download asset', 500);
      }
    });

    fileStream.pipe(res);
  } catch (error: any) {
    logger.error(`Error downloading asset ${req.params.id}:`, error);
    sendError(res, error.message || 'Failed to download asset', 400);
  }
};

const QUALITY_LEVELS = ['ULTRA', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL'] as const;
const isQualityLevel = (value: string): value is QualityLevel =>
  (QUALITY_LEVELS as readonly string[]).includes(value);

export const getAssetsByQuality = async (req: Request, res: Response) => {
  try {
    const qualityLevel = getStringParam(req.params.level).toUpperCase();

    // Validate quality level
    if (!isQualityLevel(qualityLevel)) {
      sendError(res, 'Invalid quality level', 400);
      return;
    }

    const result = await assetsService.getAssetsByQuality(qualityLevel);
    sendSuccess(res, result, 'Assets retrieved successfully');
  } catch (error) {
    logger.error(`Error fetching assets by quality ${req.params.level}:`, error);
    sendError(res, 'Failed to fetch assets', 500);
  }
};

export const searchAssets = async (req: Request, res: Response) => {
  try {
    const query = getStringParam(req.query.q || '').trim();
    const qualityLevel = getStringParam(req.query.quality || '');

    if (!query || query.length < 2) {
      sendError(res, 'Search query must be at least 2 characters', 400);
      return;
    }

    const result = await assetsService.searchAssets(
      query,
      qualityLevel || undefined
    );
    sendSuccess(res, result, 'Assets found');
  } catch (error) {
    logger.error('Error searching assets:', error);
    sendError(res, 'Failed to search assets', 500);
  }
};
