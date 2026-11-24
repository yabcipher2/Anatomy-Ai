import prisma from '../config/database.js';

export interface PaginationParams {
  skip?: number;
  take?: number;
}

export interface StructureQueryParams extends PaginationParams {
  scaleLevel?: string;
  systemId?: string;
  language?: string;
}

export class StructuresService {
  /**
   * Get all anatomical structures with optional filtering and pagination
   */
  async getStructures(params: StructureQueryParams = {}) {
    const {
      skip = 0,
      take = 25,
      scaleLevel,
      systemId,
      language = 'en',
    } = params;

    const where: any = {
      isActive: true,
      deletedAt: null,
    };

    if (scaleLevel) {
      where.scaleLevel = scaleLevel;
    }

    if (systemId) {
      where.systemId = systemId;
    }

    const structures = await prisma.anatomicalStructure.findMany({
      where,
      include: {
        system: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            children: true,
            structureAssets: true,
            labels: true,
          },
        },
      },
      skip,
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomicalStructure.count({ where });

    return {
      structures: structures.map((s) => this.formatStructure(s, language)),
      pagination: {
        total,
        skip,
        take,
        hasMore: skip + take < total,
      },
    };
  }

  /**
   * Get a specific structure by slug with all details
   */
  async getStructureBySlug(slug: string, language: string = 'en') {
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { slug },
      include: {
        system: { select: { id: true, name: true, slug: true } },
        parent: {
          select: {
            id: true,
            name: true,
            slug: true,
            scaleLevel: true,
          },
        },
        children: {
          where: { isActive: true, deletedAt: null },
          select: {
            id: true,
            name: true,
            slug: true,
            scaleLevel: true,
            defaultColor: true,
            sortOrder: true,
          },
          orderBy: { sortOrder: 'asc' },
        },
        structureAssets: {
          where: { asset: { isActive: true, contentStatus: 'PUBLISHED' } },
          include: {
            asset: {
              select: {
                id: true,
                name: true,
                slug: true,
                assetType: true,
                fileFormat: true,
                mimeType: true,
                fileSize: true,
                qualityLevel: true,
                polygonCount: true,
                vertexCount: true,
                textureResolution: true,
                anatomicalAccuracy: true,
                isSimplified: true,
                version: true,
                licenseType: true,
                licenseUrl: true,
                attribution: true,
                author: true,
                authorUrl: true,
              },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
        labels: {
          where: { isActive: true },
          select: {
            id: true,
            text: true,
            description: true,
            position: true,
            anchorPoint: true,
            fontSize: true,
            color: true,
            backgroundColor: true,
            showLine: true,
          },
        },
        cameraPresets: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            position: true,
            target: true,
            fov: true,
            zoom: true,
            isDefault: true,
            sortOrder: true,
          },
          orderBy: { sortOrder: 'asc' },
        },
        _count: {
          select: {
            children: true,
            structureAssets: true,
            labels: true,
          },
        },
      },
    });

    if (!structure) {
      throw new Error(`Structure not found: ${slug}`);
    }

    return this.formatStructureDetail(structure, language);
  }

  /**
   * Get direct child structures (for zoom navigation)
   */
  async getStructureChildren(parentSlug: string, language: string = 'en') {
    const parent = await prisma.anatomicalStructure.findUnique({
      where: { slug: parentSlug },
      select: { id: true, name: true, slug: true },
    });

    if (!parent) {
      throw new Error(`Parent structure not found: ${parentSlug}`);
    }

    const children = await prisma.anatomicalStructure.findMany({
      where: {
        parentId: parent.id,
        isActive: true,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            children: true,
            structureAssets: true,
          },
        },
        structureAssets: {
          where: { asset: { isActive: true, contentStatus: 'PUBLISHED' } },
          take: 1,
          select: { asset: { select: { id: true } } },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return {
      parent: {
        id: parent.id,
        name: parent.name,
        slug: parent.slug,
      },
      children: children.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        scaleLevel: c.scaleLevel,
        defaultColor: c.defaultColor,
        description: this.getLanguageContent(c.description, language),
        hasAssets: c.structureAssets.length > 0,
        assetCount: c._count.structureAssets,
        childCount: c._count.children,
        sortOrder: c.sortOrder,
      })),
      count: children.length,
    };
  }

  /**
   * Get full hierarchy tree of a structure and all descendants
   */
  async getStructureHierarchy(rootSlug: string, language: string = 'en') {
    const root = await prisma.anatomicalStructure.findUnique({
      where: { slug: rootSlug },
    });

    if (!root) {
      throw new Error(`Root structure not found: ${rootSlug}`);
    }

    const buildTree = async (parentId: string, depth: number = 0): Promise<any> => {
      const children = await prisma.anatomicalStructure.findMany({
        where: {
          parentId,
          isActive: true,
          deletedAt: null,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          scaleLevel: true,
          defaultColor: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: 'asc' },
      });

      const childrenWithGrandchildren = await Promise.all(
        children.map(async (child) => ({
          ...child,
          children: depth < 3 ? await buildTree(child.id, depth + 1) : [],
          depth: depth + 1,
        }))
      );

      return childrenWithGrandchildren;
    };

    const tree = await buildTree(root.id);

    return {
      root: {
        id: root.id,
        name: root.name,
        slug: root.slug,
        scaleLevel: root.scaleLevel,
        children: tree,
        depth: 0,
      },
      maxDepth: tree.length > 0 ? 3 : 0,
    };
  }

  /**
   * Get 3D assets for a structure
   */
  async getStructureAssets(
    slug: string,
    qualityLevel?: string,
    language: string = 'en'
  ) {
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true },
    });

    if (!structure) {
      throw new Error(`Structure not found: ${slug}`);
    }

    const where: any = {
      structure: { slug },
      asset: {
        isActive: true,
        contentStatus: 'PUBLISHED',
      },
    };

    if (qualityLevel) {
      where.asset.qualityLevel = qualityLevel;
    }

    const assets = await prisma.structureAsset.findMany({
      where,
      include: {
        asset: {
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
            qualityLevel: true,
            polygonCount: true,
            vertexCount: true,
            textureResolution: true,
            anatomicalAccuracy: true,
            isSimplified: true,
            simplificationNote: true,
            version: true,
            licenseType: true,
            licenseUrl: true,
            attribution: true,
            author: true,
            authorUrl: true,
            scientificSource: true,
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return {
      structure: {
        id: structure.id,
        name: structure.name,
        slug: structure.slug,
      },
      assets: assets.map((sa) => ({
        ...sa.asset,
        assetRole: sa.assetRole,
        isDefault: sa.isDefault,
        downloadUrl: `/api/v1/assets3d/${sa.asset.id}/download`,
      })),
    };
  }

  /**
   * Get text labels for a structure (positioned in 3D space)
   */
  async getStructureLabels(slug: string, language: string = 'en') {
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true },
    });

    if (!structure) {
      throw new Error(`Structure not found: ${slug}`);
    }

    const labels = await prisma.label.findMany({
      where: {
        structureId: structure.id,
        isActive: true,
      },
      select: {
        id: true,
        text: true,
        description: true,
        position: true,
        anchorPoint: true,
        fontSize: true,
        color: true,
        backgroundColor: true,
        showLine: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      structure: {
        id: structure.id,
        name: structure.name,
        slug: structure.slug,
      },
      labels: labels.map((label) => ({
        ...label,
        text: this.getLanguageContent(label.text as any, language),
        description: this.getLanguageContent(label.description as any, language),
      })),
    };
  }

  /**
   * Get camera presets for a structure
   */
  async getStructureCameras(slug: string) {
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true },
    });

    if (!structure) {
      throw new Error(`Structure not found: ${slug}`);
    }

    const cameras = await prisma.cameraPreset.findMany({
      where: {
        structureId: structure.id,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        position: true,
        target: true,
        fov: true,
        zoom: true,
        isDefault: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    return {
      structure: {
        id: structure.id,
        name: structure.name,
        slug: structure.slug,
      },
      cameras,
    };
  }

  /**
   * Get animations for a structure
   */
  async getStructureAnimations(slug: string, language: string = 'en') {
    const structure = await prisma.anatomicalStructure.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true },
    });

    if (!structure) {
      throw new Error(`Structure not found: ${slug}`);
    }

    const animations = await prisma.animation.findMany({
      where: {
        structureId: structure.id,
        isActive: true,
        contentStatus: 'PUBLISHED',
        deletedAt: null,
      },
      include: {
        animationAssets: {
          where: { asset: { isActive: true } },
          include: {
            asset: {
              select: {
                id: true,
                name: true,
                slug: true,
                fileFormat: true,
                fileSize: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      structure: {
        id: structure.id,
        name: structure.name,
        slug: structure.slug,
      },
      animations: animations.map((anim) => ({
        id: anim.id,
        name: anim.name,
        slug: anim.slug,
        description: this.getLanguageContent(anim.description as any, language),
        animationType: anim.animationType,
        duration: anim.duration,
        fps: anim.fps,
        autoPlay: anim.autoPlay,
        loop: anim.loop,
        defaultSpeed: anim.defaultSpeed,
        assets: anim.animationAssets.map((aa) => ({
          id: aa.asset.id,
          name: aa.asset.name,
          slug: aa.asset.slug,
          fileFormat: aa.asset.fileFormat,
          fileSize: aa.asset.fileSize,
          downloadUrl: `/api/v1/assets3d/${aa.asset.id}/download`,
        })),
      })),
    };
  }

  /**
   * Helper to extract language-specific content from Json field
   */
  private getLanguageContent(
    content: Record<string, string> | null,
    language: string
  ): string | null {
    if (!content) return null;
    return content[language] || content['en'] || null;
  }

  /**
   * Format structure for list response
   */
  private formatStructure(structure: any, language: string) {
    return {
      id: structure.id,
      name: structure.name,
      slug: structure.slug,
      scaleLevel: structure.scaleLevel,
      description: this.getLanguageContent(structure.description, language),
      function: this.getLanguageContent(structure.function, language),
      defaultColor: structure.defaultColor,
      opacity: structure.opacity,
      isInteractive: structure.isInteractive,
      isSelectable: structure.isSelectable,
      hasLabels: structure.hasLabels,
      system: structure.system,
      childCount: structure._count.children,
      assetCount: structure._count.structureAssets,
      labelCount: structure._count.labels,
      sortOrder: structure.sortOrder,
      contentStatus: structure.contentStatus,
    };
  }

  /**
   * Format structure detail for single response
   */
  private formatStructureDetail(structure: any, language: string) {
    return {
      id: structure.id,
      name: structure.name,
      slug: structure.slug,
      scientificName: structure.scientificName,
      commonName: structure.commonName,
      scaleLevel: structure.scaleLevel,
      description: this.getLanguageContent(structure.description, language),
      function: this.getLanguageContent(structure.function, language),
      clinicalRelevance: this.getLanguageContent(structure.clinicalRelevance, language),
      defaultColor: structure.defaultColor,
      opacity: structure.opacity,
      isInteractive: structure.isInteractive,
      isSelectable: structure.isSelectable,
      hasLabels: structure.hasLabels,
      contentStatus: structure.contentStatus,
      scientificSource: structure.scientificSource,
      sortOrder: structure.sortOrder,
      system: structure.system,
      parent: structure.parent,
      children: structure.children,
      assets: structure.structureAssets.map((sa: any) => ({
        ...sa.asset,
        assetRole: sa.assetRole,
        isDefault: sa.isDefault,
        downloadUrl: `/api/v1/assets3d/${sa.asset.id}/download`,
      })),
      labels: structure.labels.map((label: any) => ({
        ...label,
        text: this.getLanguageContent(label.text, language),
        description: this.getLanguageContent(label.description, language),
      })),
      cameras: structure.cameraPresets,
    };
  }
}

export default new StructuresService();
