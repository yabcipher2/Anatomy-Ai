import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock, CheckCircle2 } from 'lucide-react';
import { Badge } from '../common/Badge';
import { getSystemColor } from '../../lib/theme';

interface TopicHeaderProps {
  title: string;
  systemName?: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  estimatedTime?: number;
  progress?: number;
  completionStatus?: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  onBack?: () => void;
}

/**
 * TopicHeader - Premium header section for topic detail page
 * Displays title, difficulty badge, system info, and progress
 */
export const TopicHeader: React.FC<TopicHeaderProps> = ({
  title,
  systemName,
  difficulty,
  estimatedTime = 15,
  progress = 0,
  completionStatus = 'NOT_STARTED',
  onBack,
}) => {
  const { t } = useTranslation();
  const systemColor = getSystemColor(systemName);

  const getDifficultyColor = () => {
    switch (difficulty) {
      case 'BEGINNER':
        return 'bg-emerald-400/10 text-emerald-200 border-emerald-400/30';
      case 'INTERMEDIATE':
        return 'bg-amber-400/10 text-amber-200 border-amber-400/30';
      case 'ADVANCED':
        return 'bg-rose-400/10 text-rose-200 border-rose-400/30';
      default:
        return 'bg-white/[0.06] text-slate-200 border-white/15';
    }
  };

  return (
    <div className="space-y-4">
      {/* Back button and system breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft size={18} />
          {t('common.back', { defaultValue: 'Back' })}
        </button>
        {systemName && (
          <span
            className="rounded-full border px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: `${systemColor.color}1a`,
              borderColor: `${systemColor.color}40`,
              color: systemColor.color,
            }}
          >
            {systemName}
          </span>
        )}
      </div>

      {/* Title and difficulty */}
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
          {title}
        </h1>

        {/* Meta info */}
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary" className={getDifficultyColor()}>
            {t(`difficulty.${difficulty.toLowerCase()}`, {
              defaultValue: difficulty,
            })}
          </Badge>

          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Clock size={16} />
            <span>{estimatedTime} min</span>
          </div>

          {completionStatus === 'COMPLETED' && (
            <div className="flex items-center gap-1 text-sm font-semibold text-emerald-300">
              <CheckCircle2 size={16} />
              <span>{t('progress.completed', { defaultValue: 'Completed' })}</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {progress > 0 && (
        <div className="relative h-2 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-2 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 to-cyan-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};
