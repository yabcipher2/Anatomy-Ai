import { useTranslation } from 'react-i18next';
import type { DashboardStats } from '../../hooks/queries/useDashboard';
import { ProgressBar } from './ProgressBar';

interface LearningGoalsProps {
  stats: DashboardStats;
  isLoading?: boolean;
}

/**
 * Weekly learning goals.
 *
 * Per-topic `lastAccessedAt` / `completedAt` timestamps are real, so this week's
 * sessions and completions are counted from them. The API stores no weekly
 * target, so that row is an explicit unavailable state instead of a made-up goal.
 */
export const LearningGoals = ({ stats, isLoading = false }: LearningGoalsProps) => {
  const { t } = useTranslation();

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5">
      <dl className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs text-slate-400">{t('studentDash.goals.target')}</dt>
          <dd className="text-xs font-semibold text-slate-500">
            {t('studentDash.goals.targetNa')}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs text-slate-400">{t('studentDash.goals.sessions')}</dt>
          <dd className="text-sm font-semibold text-white">
            {isLoading ? '—' : stats.sessionsThisWeek}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs text-slate-400">{t('studentDash.goals.completed')}</dt>
          <dd className="text-sm font-semibold text-white">
            {isLoading ? '—' : stats.completedThisWeek}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs text-slate-400">{t('studentDash.goals.systems')}</dt>
          <dd className="text-sm font-semibold text-white">
            {isLoading ? '—' : `${stats.systemsStarted}/${stats.systemsAvailable}`}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">{t('dashboard.overallProgress')}</span>
          <span className="font-semibold text-cyan-300">{stats.overallPercentage}%</span>
        </div>
        <ProgressBar value={stats.overallPercentage} tone="emerald" size="md" />
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        {t('studentDash.goals.targetHint')}
      </p>
    </div>
  );
};
