import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Compass, Info, Search } from 'lucide-react';
import { useSystems } from '../hooks';
import { CardSkeleton } from '../components/common';
import { SystemCardEnhanced } from '../components/systems';
import { hasAnySystemIllustration } from '../data/systemIllustrations';

/**
 * Explore Anatomy — the nine body systems.
 *
 * Uses the same navy surface, spacing and micro-typography as the student
 * dashboard. Cards show a system diagram only when a licence-cleared image is
 * registered in `data/systemIllustrations.ts`; until then each card renders its
 * own icon plate and the page says so once, instead of implying artwork exists.
 */
export const SystemsPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: systems, isLoading } = useSystems({ take: 50, language: i18n.language });
  const illustrationsPending = !hasAnySystemIllustration();

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="dash-rise relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-cyan-400/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 start-1/3 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
            <Compass size={13} aria-hidden="true" />
            {t('nav.systems', { defaultValue: 'Explore Anatomy' })}
          </span>

          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            {t('nav.systems', { defaultValue: 'Explore Anatomy' })}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            {t('systems.description', {
              defaultValue:
                'Explore the nine major systems of the human body and master their anatomy.',
            })}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <Search size={14} aria-hidden="true" />
            <span>
              {t('systems.tip', {
                defaultValue: 'Click on any system to explore topics and content',
              })}
            </span>
          </div>
        </div>
      </header>

      {/* Systems grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : systems?.systems && systems.systems.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {systems.systems.map((system, index) => {
            const topicsCount = system._count?.topics || system.topicsCount || 0;
            // No per-system progress aggregate endpoint exists yet, so the bar
            // reports a truthful zero rather than an invented number.
            const progress = 0;

            return (
              <div
                key={system.id}
                className="dash-rise"
                style={{ ['--dash-delay' as string]: `${index * 45}ms` }}
              >
                <SystemCardEnhanced
                  id={system.id}
                  name={system.name}
                  slug={system.slug}
                  description={system.description}
                  topicsCount={topicsCount}
                  progress={progress}
                  onClick={() => navigate(`/anatomy/systems/${system.slug}`)}
                  hoverable
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-10 text-center">
          <Compass className="mx-auto mb-3 text-slate-600" size={36} aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-200">
            {t('common.noData', { defaultValue: 'No systems available' })}
          </p>
        </div>
      )}

      {/* Artwork status — one honest line instead of nine badges */}
      {illustrationsPending && (
        <p className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-500">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t('systems.illustrationsPending', {
            defaultValue:
              'System diagrams appear once a licence-cleared illustration is registered for each system. No unverified or generated artwork is shown in their place.',
          })}
        </p>
      )}

      {/* Learning tip */}
      <section className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.07] to-blue-500/[0.04] p-6 sm:p-8">
        <h2 className="text-base font-semibold text-white sm:text-lg">
          {t('systems.learningTip', { defaultValue: 'Tip: Where to Start' })}
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-cyan-300">
              •
            </span>
            {t('systems.beginnerTip', {
              defaultValue:
                'If you are new to anatomy, start with the Skeletal System for foundational knowledge.',
            })}
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-cyan-300">
              •
            </span>
            {t('systems.interactiveTip', {
              defaultValue: 'Use the 3D Explorer to visualize structures in three dimensions.',
            })}
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="text-cyan-300">
              •
            </span>
            {t('systems.progressTip', {
              defaultValue: 'Complete topics sequentially to build comprehensive understanding.',
            })}
          </li>
        </ul>
      </section>
    </div>
  );
};
