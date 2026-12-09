import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { AnatomySystem } from '../../types';
import { getSystemVisual } from './systemVisuals';

interface SystemsGridProps {
  systems: AnatomySystem[];
  isLoading?: boolean;
}

/** The nine anatomy systems straight from GET /systems. */
export const SystemsGrid = ({ systems, isLoading = false }: SystemsGridProps) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
    );
  }

  if (systems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-8 text-center">
        <p className="text-sm font-semibold text-slate-200">{t('studentDash.systems.empty')}</p>
        <p className="mt-1 text-sm text-slate-500">{t('studentDash.systems.emptyHint')}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {systems.map((system) => {
        const visual = getSystemVisual(system.slug);
        const Icon = visual.icon;
        const topicsCount = system.topicsCount ?? system._count?.topics ?? 0;

        return (
          <Link
            key={system.id}
            to={`/anatomy/systems/${system.slug}`}
            className="dash-card group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -end-10 -top-10 h-28 w-28 rounded-full opacity-40 blur-2xl transition-opacity group-hover:opacity-70"
              style={{ backgroundColor: `${visual.color}33` }}
            />

            <div className="relative flex items-start justify-between gap-3">
              <span
                className="grid h-11 w-11 place-items-center rounded-xl ring-1 ring-inset"
                style={{
                  backgroundColor: `${visual.color}1a`,
                  color: visual.color,
                  borderColor: `${visual.color}44`,
                }}
              >
                <Icon size={20} />
              </span>
              <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-slate-400">
                {topicsCount} {t('studentDash.systems.topicsLabel')}
              </span>
            </div>

            <h3 className="relative mt-4 line-clamp-1 text-sm font-semibold text-white transition-colors group-hover:text-cyan-200">
              {system.name}
            </h3>
            <p className="relative mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
              {system.description ?? t('studentDash.systems.noDescription')}
            </p>

            <span
              className="relative mt-4 inline-flex items-center gap-1 text-xs font-semibold"
              style={{ color: visual.color }}
            >
              {t('common.explore')}
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              />
            </span>
          </Link>
        );
      })}
    </div>
  );
};
