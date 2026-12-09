import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import type { DashboardTopic } from '../../hooks/queries/useDashboard';
import { getSystemVisual } from './systemVisuals';

interface RecentActivityProps {
  items: DashboardTopic[];
  isLoading?: boolean;
}

export const RecentActivity = ({ items, isLoading = false }: RecentActivityProps) => {
  const { t, i18n } = useTranslation();

  const formatDate = (value: string | null) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(i18n.language, {
      day: 'numeric',
      month: 'short',
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-16 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-6 text-center">
        <Activity size={20} className="mx-auto text-slate-500" />
        <p className="mt-2 text-sm font-semibold text-slate-200">
          {t('studentDash.activity.empty')}
        </p>
        <p className="mt-1 text-xs text-slate-500">{t('studentDash.activity.emptyHint')}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035]">
      {items.map((item) => {
        const visual = getSystemVisual(item.systemSlug);
        const completed = item.status === 'COMPLETED';

        return (
          <li key={item.id}>
            <Link
              to={`/anatomy/topics/${item.slug}`}
              className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: visual.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-200">{item.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {item.systemName} · {formatDate(item.lastAccessedAt)}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  completed
                    ? 'bg-emerald-400/10 text-emerald-300'
                    : 'bg-cyan-400/10 text-cyan-300'
                }`}
              >
                {completed ? t('progress.completed') : t('progress.inProgress')}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
