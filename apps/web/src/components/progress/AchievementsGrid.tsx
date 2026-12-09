import { useTranslation } from 'react-i18next';
import {
  Zap,
  BookOpen,
  Target,
  Trophy,
  Flame,
  Star,
  Medal,
  type LucideIcon,
} from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  progress: number;
  maxProgress: number;
  unlockedAt?: Date;
  color: 'gold' | 'silver' | 'bronze' | 'diamond' | 'platinum';
}

interface AchievementsGridProps {
  achievements?: Achievement[];
  stats?: {
    learningStreak: number;
    totalSystemsCompleted: number;
    totalSystemsAvailable: number;
    totalTopicsCompleted: number;
    overallPercentage: number;
  };
}

/**
 * AchievementsGrid - Premium achievement badges display
 * Shows earned and in-progress achievements with progress bars
 */
export const AchievementsGrid: React.FC<AchievementsGridProps> = ({
  achievements,
  stats,
}) => {
  const { t } = useTranslation();

  // Default achievements based on stats if not provided
  const defaultAchievements: Achievement[] = stats
    ? [
        {
          id: 'speed-learner',
          title: t('achievement.speedLearner', { defaultValue: 'Speed Learner' }),
          description: t('achievement.speedLearnerDesc', {
            defaultValue: 'Complete 10 topics in one week',
          }),
          icon: Zap,
          progress: stats.totalTopicsCompleted || 0,
          maxProgress: 10,
          color: 'gold',
        },
        {
          id: 'consistent',
          title: t('achievement.consistent', {
            defaultValue: 'Consistent Learner',
          }),
          description: t('achievement.consistentDesc', {
            defaultValue: 'Maintain a 7-day learning streak',
          }),
          icon: Flame,
          progress: stats.learningStreak || 0,
          maxProgress: 7,
          color: 'platinum',
        },
        {
          id: 'master-learner',
          title: t('achievement.masterLearner', {
            defaultValue: 'Master Learner',
          }),
          description: t('achievement.masterLearnerDesc', {
            defaultValue: 'Complete all systems',
          }),
          icon: Trophy,
          progress: stats.totalSystemsCompleted || 0,
          maxProgress: stats.totalSystemsAvailable || 1,
          color: 'gold',
        },
        {
          id: 'explorer',
          title: t('achievement.explorer', { defaultValue: 'Explorer' }),
          description: t('achievement.explorerDesc', {
            defaultValue: 'Explore 5 different systems',
          }),
          icon: Target,
          progress: Math.min(stats.totalSystemsCompleted || 0, 5),
          maxProgress: 5,
          color: 'silver',
        },
        {
          id: 'scholar',
          title: t('achievement.scholar', { defaultValue: 'Scholar' }),
          description: t('achievement.scholarDesc', {
            defaultValue: 'Reach 50% overall progress',
          }),
          icon: BookOpen,
          progress: Math.floor(stats.overallPercentage / 50 * 100),
          maxProgress: 100,
          color: 'bronze',
        },
        {
          id: 'perfectionist',
          title: t('achievement.perfectionist', {
            defaultValue: 'Perfectionist',
          }),
          description: t('achievement.perfectionistDesc', {
            defaultValue: 'Achieve 100% progress',
          }),
          icon: Star,
          progress: stats.overallPercentage || 0,
          maxProgress: 100,
          color: 'diamond',
        },
      ]
    : [];

  const displayAchievements = achievements || defaultAchievements;

  const colorSchemes = {
    gold: {
      bg: 'bg-gradient-to-br from-yellow-900/30 to-amber-900/30',
      border: 'border-yellow-700/50',
      icon: 'text-yellow-500',
      bar: 'bg-yellow-600',
      badge: 'bg-yellow-900/50',
    },
    silver: {
      bg: 'bg-gradient-to-br from-slate-900/30 to-gray-900/30',
      border: 'border-slate-700/50',
      icon: 'text-slate-400',
      bar: 'bg-slate-500',
      badge: 'bg-slate-900/50',
    },
    bronze: {
      bg: 'bg-gradient-to-br from-orange-900/30 to-amber-900/30',
      border: 'border-orange-700/50',
      icon: 'text-orange-500',
      bar: 'bg-orange-600',
      badge: 'bg-orange-900/50',
    },
    diamond: {
      bg: 'bg-gradient-to-br from-cyan-900/30 to-blue-900/30',
      border: 'border-cyan-700/50',
      icon: 'text-cyan-400',
      bar: 'bg-cyan-500',
      badge: 'bg-cyan-900/50',
    },
    platinum: {
      bg: 'bg-gradient-to-br from-blue-900/30 to-indigo-900/30',
      border: 'border-blue-700/50',
      icon: 'text-blue-400',
      bar: 'bg-blue-500',
      badge: 'bg-blue-900/50',
    },
  };

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-white sm:text-lg">
        {t('progress.achievements', { defaultValue: 'Achievements' })}
      </h2>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayAchievements.map((achievement) => {
          const colorScheme = colorSchemes[achievement.color];
          const Icon = achievement.icon;
          const isUnlocked = achievement.progress >= achievement.maxProgress;
          const progressPercent = Math.round(
            (achievement.progress / achievement.maxProgress) * 100
          );

          return (
            <div
              key={achievement.id}
              className={`${colorScheme.bg} border ${colorScheme.border} rounded-2xl p-5 transition-all hover:border-white/20`}
            >
              {/* Header with icon and badge */}
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${colorScheme.badge}`}>
                  <Icon className={`w-5 h-5 ${colorScheme.icon}`} />
                </div>
                {isUnlocked && (
                  <Medal className={`w-5 h-5 ${colorScheme.icon}`} />
                )}
              </div>

              {/* Title and description */}
              <h3 className="mb-1 text-sm font-semibold text-white">
                {achievement.title}
              </h3>
              <p className="mb-4 text-xs leading-relaxed text-slate-400">
                {achievement.description}
              </p>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.1]">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${colorScheme.bar}`}
                    style={{ width: `${Math.min(progressPercent, 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">
                    {achievement.progress} / {achievement.maxProgress}
                  </span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'currentColor' }}
                  >
                    {progressPercent}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
