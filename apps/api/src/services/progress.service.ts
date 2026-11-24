import prisma from '../config/database.js';

export interface ProgressUpdate {
  topicId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  score?: number;
  timeSpent?: number;
}

export interface ProgressStats {
  userId: string;
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  averageScore: number;
  totalTimeSpent: number;
  completionPercentage: number;
}

export class LearningProgressService {
  /**
   * Get or create progress record for a topic
   */
  async getProgress(userId: string, topicId: string) {
    let progress = await prisma.learningProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
      include: { topic: { include: { system: true } } },
    });

    if (!progress) {
      progress = await prisma.learningProgress.create({
        data: { userId, topicId, status: 'NOT_STARTED' },
        include: { topic: { include: { system: true } } },
      });
    }

    return progress;
  }

  /**
   * Update progress for a topic
   */
  async updateProgress(userId: string, topicId: string, update: Partial<ProgressUpdate>) {
    const progress = await prisma.learningProgress.update({
      where: { userId_topicId: { userId, topicId } },
      data: {
        status: update.status,
        score: update.score,
        timeSpent: (await this.getProgress(userId, topicId)).timeSpent + (update.timeSpent || 0),
        lastAccessedAt: new Date(),
      },
      include: { topic: { include: { system: true } } },
    });

    return progress;
  }

  /**
   * Get user's progress for a system
   */
  async getSystemProgress(userId: string, systemId: string) {
    const progress = await prisma.learningProgress.findMany({
      where: {
        userId,
        topic: { systemId },
      },
      include: { topic: true },
    });

    const completed = progress.filter((p) => p.status === 'COMPLETED').length;
    const inProgress = progress.filter((p) => p.status === 'IN_PROGRESS').length;

    return {
      systemId,
      totalTopics: progress.length,
      completedTopics: completed,
      inProgressTopics: inProgress,
      completionPercentage: progress.length > 0 ? Math.round((completed / progress.length) * 100) : 0,
      progress,
    };
  }

  /**
   * Get user's overall stats
   */
  async getUserStats(userId: string): Promise<ProgressStats> {
    const progress = await prisma.learningProgress.findMany({
      where: { userId },
      include: { topic: true },
    });

    const completed = progress.filter((p) => p.status === 'COMPLETED').length;
    const inProgress = progress.filter((p) => p.status === 'IN_PROGRESS').length;
    const scores = progress.filter((p) => p.score !== null).map((p) => p.score || 0);
    const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const totalTime = progress.reduce((sum, p) => sum + (p.timeSpent || 0), 0);

    return {
      userId,
      totalTopics: progress.length,
      completedTopics: completed,
      inProgressTopics: inProgress,
      averageScore: Math.round(avgScore * 100) / 100,
      totalTimeSpent: totalTime,
      completionPercentage: progress.length > 0 ? Math.round((completed / progress.length) * 100) : 0,
    };
  }

  /**
   * Get topics for a system with progress
   */
  async getSystemTopicsWithProgress(userId: string, systemId: string) {
    const topics = await prisma.anatomyTopic.findMany({
      where: { systemId, isActive: true },
      include: {
        learningProgress: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return topics.map((t) => ({
      ...t,
      progress: t.learningProgress[0] || null,
    }));
  }

  /**
   * Mark topic as completed
   */
  async completeTopic(userId: string, topicId: string, score?: number) {
    const progress = await prisma.learningProgress.upsert({
      where: { userId_topicId: { userId, topicId } },
      create: {
        userId,
        topicId,
        status: 'COMPLETED',
        score,
        completedAt: new Date(),
        lastAccessedAt: new Date(),
      },
      update: {
        status: 'COMPLETED',
        score,
        completedAt: new Date(),
        lastAccessedAt: new Date(),
      },
      include: { topic: true },
    });

    return progress;
  }
}

export default new LearningProgressService();
