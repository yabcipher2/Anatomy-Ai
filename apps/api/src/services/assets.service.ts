import prisma from '../config/database.js';
import type { QualityLevel } from '@prisma/client';
import fs from 'fs';
import path from 'path';

export class AssetsService {
  /**
   * Get asset metadata by ID
   */
  async getAssetById(assetId: string) {
    const asset = await prisma.asset3D.findUnique({
      where: { id: assetId },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        assetType: true,
        fileFormat: true,
        mimeType: true,
        fileSize: true,
        fileSizeFormatted: true,
        thumbnailUrl: true,
        previewUrl: true,
        polygonCount: true,
        vertexCount: true,
        textureResolution: true,
        hasAnimations: true,
        animationCount: true,
        qualityLevel: true,
        anatomicalAccuracy: true,
        isSimplified: true,
        simplificationNote: true,
        scientificSource: true,
        version: true,
        licenseType: true,
        licenseUrl: true,
        attribution: true,
        author: true,
        authorUrl: true,
        createdDate: true,
        contentStatus: true,
        downloadCount: true,
        viewCount: true,
      },
    });

    if (!asset) {
      throw new Error(`Asset not found: ${assetId}`);
    }

    return asset;
  }

  /**
   * Get asset by slug
   */
  async getAssetBySlug(slug: string) {
    const asset = await prisma.asset3D.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        assetType: true,
        fileFormat: true,
        mimeType: true,
        fileSize: true,
        fileSizeFormatted: true,
        polygonCount: true,
        vertexCount: true,
        textureResolution: true,
        qualityLevel: true,
        anatomicalAccuracy: true,
        isSimplified: true,
        scientificSource: true,
        version: true,
        licenseType: true,
        licenseUrl: true,
        attribution: true,
        author: true,
        authorUrl: true,
        contentStatus: true,
      },
    });

    if (!asset) {
      throw new Error(`Asset not found: ${slug}`);
    }

    return asset;
  }

  /**
   * Get asset file for download
   * Returns file path and metadata for streaming
   */
  async getAssetFileForDownload(assetId: string) {
    const asset = await prisma.asset3D.findUnique({
      where: { id: assetId },
      select: {
        id: true,
        name: true,
        slug: true,
        storagePath: true,
        fileSize: true,
        fileFormat: true,
        mimeType: true,
        contentStatus: true,
        isActive: true,
      },
    });

    if (!asset) {
      throw new Error(`Asset not found: ${assetId}`);
    }

    if (!asset.isActive || asset.contentStatus !== 'PUBLISHED') {
      throw new Error('Asset is not available for download');
    }

    // Check if file exists locally
    const uploadDir = path.join(process.cwd(), 'apps/api/uploads');
    const filePath = path.join(uploadDir, asset.storagePath);

    // Verify file exists and is safe (prevent path traversal)
    const realPath = path.resolve(filePath);
    if (!realPath.startsWith(path.resolve(uploadDir))) {
      throw new Error('Invalid file path');
    }

    if (!fs.existsSync(realPath)) {
      throw new Error('Asset file not found on disk');
    }

    return {
      filePath: realPath,
      fileName: `${asset.slug}.${asset.fileFormat}`,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
    };
  }

  /**
   * Increment download count for an asset
   */
  async recordDownload(assetId: string) {
    try {
      await prisma.asset3D.update({
        where: { id: assetId },
        data: {
          downloadCount: {
            increment: 1,
          },
          lastAccessedAt: new Date(),
        },
      });
    } catch (error) {
      // Don't fail if we can't record the download
      console.warn(`Failed to record download for asset ${assetId}:`, error);
    }
  }

  /**
   * Increment view count for an asset
   */
  async recordView(assetId: string) {
    try {
      await prisma.asset3D.update({
        where: { id: assetId },
        data: {
          viewCount: {
            increment: 1,
          },
          lastAccessedAt: new Date(),
        },
      });
    } catch (error) {
      // Don't fail if we can't record the view
      console.warn(`Failed to record view for asset ${assetId}:`, error);
    }
  }

  /**
   * Get assets by quality level
   */
  async getAssetsByQuality(qualityLevel: QualityLevel) {
    const assets = await prisma.asset3D.findMany({
      where: {
        qualityLevel,
        isActive: true,
        contentStatus: 'PUBLISHED',
      },
      select: {
        id: true,
        name: true,
        slug: true,
        assetType: true,
        fileFormat: true,
        fileSize: true,
        qualityLevel: true,
        polygonCount: true,
        vertexCount: true,
        textureResolution: true,
        version: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return {
      qualityLevel,
      count: assets.length,
      assets,
    };
  }

  /**
   * Search assets by name or description
   */
  async searchAssets(query: string, qualityLevel?: string) {
    const where: any = {
      isActive: true,
      contentStatus: 'PUBLISHED',
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { slug: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ],
    };

    if (qualityLevel) {
      where.qualityLevel = qualityLevel;
    }

    const assets = await prisma.asset3D.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        assetType: true,
        fileFormat: true,
        fileSize: true,
        qualityLevel: true,
        polygonCount: true,
        version: true,
      },
      take: 25,
    });

    return {
      query,
      count: assets.length,
      assets,
    };
  }
}

export default new AssetsService();
