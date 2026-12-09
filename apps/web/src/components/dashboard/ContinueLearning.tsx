import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { DashboardTopic } from '../../hooks/queries/useDashboard';
import { ProgressBar } from './ProgressBar';
import { getSystemVisual } from './systemVisuals';

interface ContinueLearningProps {
  topics: DashboardTopic[];
  isLoading?: boolean;
}

export const ContinueLearning = ({ topics, isLoading = false }: ContinueLearningProps) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-64 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-8 text-center">
        <BookOpen size={22} className="mx-auto text-slate-500" />
        <p className="mt-3 text-sm font-semibold text-slate-200">
          {t('studentDash.continue.empty')}
        </p>
        <p className="mt-1 text-sm text-slate-500">{t('studentDash.continue.emptyHint')}</p>
        <Link
          to="/anatomy/systems"
          className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-400/15"
        >
          {t('studentDash.continue.browse')}
          <ArrowRight size={15} className="rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {topics.map((topic) => {
        const visual = getSystemVisual(topic.systemSlug);
        const Icon = visual.icon;

        return (
          <Link
            key={topic.id}
            to={`/anatomy/topics/${topic.slug}`}
            className="dash-card group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <div
              className="relative h-24 shrink-0 overflow-hidden"
              style={{
                background: `radial-gradient(120% 120% at 20% 0%, ${visual.color}2e, transparent 70%)`,
              }}
            >
              <span
                aria-hidden="true"
                className="absolute -end-2 top-1/2 -translate-y-1/2 opacity-30 transition-opacity group-hover:opacity-50"
              >
                <Icon size={72} style={{ color: visual.color }} strokeWidth={1.2} />
              </span>
              <span className="absolute bottom-3 start-4 rounded-full border border-white/10 bg-[#050c1a]/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                {topic.systemName}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="line-clamp-2 text-sm font-semibold text-white transition-colors group-hover:text-cyan-200">
                {topic.title}
              </h3>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span>{t('studentDash.continue.progress', { percent: topic.progress })}</span>
                <span className="text-slate-500">{t('progress.inProgress')}</span>
              </div>

              <div className="mt-2">
                <ProgressBar
                  value={topic.progress}
                  label={t('studentDash.continue.progress', { percent: topic.progress })}
                />
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                {t('studentDash.continue.resume')}
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
};
