import prisma from '../config/database.js';

export interface PaginationParams {
  skip?: number;
  take?: number;
}

export interface SystemResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconName: string | null;
  topicsCount: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}

export interface TopicResponse {
  id: string;
  systemId: string;
  title: string;
  slug: string;
  description: Record<string, string> | null;
  content: Record<string, string> | null;
  difficulty: string;
  imageUrl: string | null;
  videoUrl: string | null;
  has3DContent: boolean;
  hasAnimation: boolean;
  contentStatus: string;
  sortOrder: number;
  isActive: boolean;
  publishedAt: Date | null;
}

export class AnatomySystemService {
  /**
   * Get all anatomy systems with optional pagination
   */
  async getSystems(params: PaginationParams = {}) {
    const { skip = 0, take = 10 } = params;

    const systems = await prisma.anatomySystem.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { topics: true } },
      },
      skip,
      take: Math.min(take, 50), // Max 50
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomySystem.count({
      where: { isActive: true },
    });

    return {
      systems: systems.map((s) => ({
        ...s,
        topicsCount: s._count.topics,
        _count: undefined,
      })),
      pagination: {
        total,
        skip,
        take,
        hasMore: skip + take < total,
      },
    };
  }

  /**
   * Get a specific system by slug with its topics
   */
  async getSystemBySlug(slug: string) {
    const system = await prisma.anatomySystem.findUnique({
      where: { slug },
      include: {
        topics: {
          where: { isActive: true },
          include: {
            _count: { select: { learningProgress: true } },
          },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { topics: true } },
      },
    });

    if (!system) {
      throw new Error(`System not found: ${slug}`);
    }

    return {
      ...system,
      topicsCount: system._count.topics,
      topics: system.topics.map((t) => ({
        ...t,
        _count: undefined,
      })),
      _count: undefined,
    };
  }

  /**
   * Get topics for a system with optional filtering
   */
  async getTopicsBySystem(systemId: string, params: PaginationParams = {}) {
    const { skip = 0, take = 10 } = params;

    const topics = await prisma.anatomyTopic.findMany({
      where: {
        systemId,
        isActive: true,
      },
      skip,
      take: Math.min(take, 50),
      orderBy: { sortOrder: 'asc' },
    });

    const total = await prisma.anatomyTopic.count({
      where: { systemId, isActive: true },
    });

    return {
      topics,
      pagination: {
        total,
        skip,
        take,
        hasMore: skip + take < total,
      },
    };
  }

  /**
   * Get topic detail by slug
   */
  async getTopicBySlug(slug: string, language: string = 'en') {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { slug },
      include: {
        system: true,
      },
    });

    if (!topic) {
      throw new Error(`Topic not found: ${slug}`);
    }

    return {
      ...topic,
      description: this.getLanguageContent(topic.description, language),
      content: this.getLanguageContent(topic.content, language),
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
   * Create a new system (admin only)
   */
  async createSystem(data: {
    name: string;
    slug: string;
    description?: string;
    iconName?: string;
    sortOrder?: number;
  }) {
    // Validate unique slug
    const existing = await prisma.anatomySystem.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new Error('System with this slug already exists');
    }

    return await prisma.anatomySystem.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        iconName: data.iconName,
        sortOrder: data.sortOrder || 0,
        isActive: true,
      },
    });
  }

  /**
   * Update a system (admin only)
   */
  async updateSystem(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      iconName?: string;
      sortOrder?: number;
    }
  ) {
    // Check system exists
    const system = await prisma.anatomySystem.findUnique({
      where: { id },
    });

    if (!system) {
      throw new Error('System not found');
    }

    // Validate unique slug if changing
    if (data.slug && data.slug !== system.slug) {
      const existing = await prisma.anatomySystem.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new Error('System with this slug already exists');
      }
    }

    return await prisma.anatomySystem.update({
      where: { id },
      data,
    });
  }

  /**
   * Create a new topic (admin only)
   */
  async createTopic(data: {
    systemId: string;
    title: string;
    slug: string;
    description?: Record<string, string>;
    content?: Record<string, string>;
    difficulty?: string;
    imageUrl?: string;
    videoUrl?: string;
    sortOrder?: number;
  }) {
    // Validate system exists
    const system = await prisma.anatomySystem.findUnique({
      where: { id: data.systemId },
    });

    if (!system) {
      throw new Error('System not found');
    }

    // Validate unique slug
    const existing = await prisma.anatomyTopic.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new Error('Topic with this slug already exists');
    }

    return await prisma.anatomyTopic.create({
      data: {
        systemId: data.systemId,
        title: data.title,
        slug: data.slug,
        description: data.description || { en: '' },
        content: data.content || { en: '' },
        difficulty: data.difficulty || 'BEGINNER',
        imageUrl: data.imageUrl,
        videoUrl: data.videoUrl,
        sortOrder: data.sortOrder || 0,
        isActive: true,
        contentStatus: 'DRAFT',
      },
    });
  }

  /**
   * Update a topic (admin only)
   */
  async updateTopic(
    id: string,
    data: {
      title?: string;
      slug?: string;
      description?: Record<string, string>;
      content?: Record<string, string>;
      difficulty?: string;
      imageUrl?: string;
      videoUrl?: string;
      has3DContent?: boolean;
      hasAnimation?: boolean;
      contentStatus?: string;
      sortOrder?: number;
    }
  ) {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new Error('Topic not found');
    }

    if (data.slug && data.slug !== topic.slug) {
      const existing = await prisma.anatomyTopic.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new Error('Topic with this slug already exists');
      }
    }

    return await prisma.anatomyTopic.update({
      where: { id },
      data,
    });
  }

  /**
   * Publish a topic (admin only)
   */
  async publishTopic(id: string) {
    const topic = await prisma.anatomyTopic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new Error('Topic not found');
    }

    return await prisma.anatomyTopic.update({
      where: { id },
      data: {
        contentStatus: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
  }

  /**
   * Get structures for a topic
   */
  async getTopicStructures(topicId: string) {
    const structures = await prisma.anatomicalStructure.findMany({
      where: { isPublished: true },
      include: {
        system: { select: { id: true, name: true } },
        assets: { where: { isActive: true }, take: 1 },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return structures;
  }
}

export default new AnatomySystemService();
