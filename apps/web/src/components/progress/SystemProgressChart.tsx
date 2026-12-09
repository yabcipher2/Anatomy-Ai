import { useTranslation } from 'react-i18next';
import { getSystemColor } from '../../lib/theme';

interface SystemProgress {
  id: string;
  name: string;
  slug: string;
  /** `null` when the API has no per-system aggregate for this user yet. */
  progress: number | null;
  topicsCompleted: number;
  topicsTotal: number;
}

interface SystemProgressChartProps {
  systems: SystemProgress[];
  isLoading?: boolean;
}

/**
 * SystemProgressChart - Shows learning progress across all systems
 * Displays color-coded progress bars for each anatomical system
 */
export const SystemProgressChart: React.FC<SystemProgressChartProps> = ({
  systems,
  isLoading = false,
}) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6">
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <div className="h-4 w-1/3 rounded bg-white/[0.08] mb-2 animate-pulse" />
              <div className="h-2 rounded bg-white/[0.06] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!systems || systems.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 text-center">
        <p className="text-slate-400">
          {t('progress.noSystems', { defaultValue: 'No system progress yet' })}
        </p>
      </div>
    );
  }

  const tracked = systems.filter((s) => s.progress !== null) as Array<
    SystemProgress & { progress: number }
  >;

  return (
    <div className="space-y-6 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6">
      <div className="space-y-6">
        {systems.map((system) => {
          const systemColor = getSystemColor(system.name);

          return (
            <div key={system.id} className="border-b border-white/[0.06] pb-4 last:border-b-0 last:pb-0">
              {/* Header with name and percentage */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3 flex-1">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: systemColor.color }}
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {system.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {system.topicsCompleted} / {system.topicsTotal}{' '}
                      {t('topics.topics', { defaultValue: 'topics' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-slate-200">
                    {system.progress === null ? '—' : `${system.progress}%`}
                  </span>
                </div>
              </div>

              {/* Progress bar with gradient */}
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                {system.progress !== null && (
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${system.progress}%`,
                      backgroundColor: systemColor.color,
                      boxShadow: `0 0 10px ${systemColor.color}40`,
                    }}
                  />
                )}
              </div>

              {/* Optional: Status indicator */}
              {system.progress === 100 && (
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <span>✓</span>
                  <span>{t('progress.completed', { defaultValue: 'Completed' })}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary stats — only when the API actually reports per-system numbers */}
      {tracked.length > 0 && (
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
          <span className="text-xs text-slate-500">
            {tracked.filter((s) => s.progress === 100).length} / {tracked.length}{' '}
            {t('progress.systemsCompleted', { defaultValue: 'systems completed' })}
          </span>
          <span className="text-xs font-semibold text-slate-300">
            Avg:{' '}
            {Math.round(
              tracked.reduce((acc, s) => acc + s.progress, 0) / tracked.length
            )}
            %
          </span>
        </div>
      )}
    </div>
  );
};
