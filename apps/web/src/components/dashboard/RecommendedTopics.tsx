import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChevronRight, Sparkles } from 'lucide-react';
import type { DashboardTopic } from '../../hooks/queries/useDashboard';
import { getSystemVisual } from './systemVisuals';

interface RecommendedTopicsProps {
  topics: DashboardTopic[];
  isLoading?: boolean;
}

/**
 * Recommended topics.
 *
 * The rule is deliberately simple and transparent: topics that have not been
 * started yet, in the order the API already sorts them. There is no scoring
 * model, so nothing here pretends to know more than the progress data does.
 */
export const RecommendedTopics = ({ topics, isLoading = false }: RecommendedTopicsProps) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-[74px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-6 text-center">
        <Sparkles size={20} className="mx-auto text-slate-500" />
        <p className="mt-2 text-sm text-slate-400">{t('studentDash.recommended.empty')}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {topics.map((topic) => {
        const visual = getSystemVisual(topic.systemSlug);
        const Icon = visual.icon;

        return (
          <li key={topic.id}>
            <Link
              to={`/anatomy/topics/${topic.slug}`}
              className="dash-card group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset"
                style={{
                  backgroundColor: `${visual.color}1a`,
                  color: visual.color,
                  borderColor: `${visual.color}44`,
                }}
              >
                <Icon size={18} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-cyan-200">
                  {topic.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                  <span className="truncate">{topic.systemName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">
                    {t(`difficulty.${topic.difficulty.toLowerCase()}`)}
                  </span>
                </p>
              </div>

              <ChevronRight
                size={16}
                className="shrink-0 text-slate-600 transition-colors group-hover:text-cyan-300 rtl:rotate-180"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
