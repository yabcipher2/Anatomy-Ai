import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Baby, Bone, Brain, Droplet, Fingerprint, Heart, Sparkles, Utensils, Wind, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useSystems } from '../../hooks';
import type { AnatomySystem } from '../../types';
import { Reveal, TiltCard } from './motion';

const fallbackSystems: Pick<AnatomySystem, 'id' | 'name' | 'slug'>[] = [
  { id: 'skeletal', name: 'Skeletal System', slug: 'skeletal-system' },
  { id: 'muscular', name: 'Muscular System', slug: 'muscular-system' },
  { id: 'nervous', name: 'Nervous System', slug: 'nervous-system' },
  { id: 'cardiovascular', name: 'Cardiovascular System', slug: 'cardiovascular-system' },
  { id: 'respiratory', name: 'Respiratory System', slug: 'respiratory-system' },
  { id: 'digestive', name: 'Digestive System', slug: 'digestive-system' },
  { id: 'urinary', name: 'Urinary System', slug: 'urinary-system' },
  { id: 'reproductive', name: 'Reproductive System', slug: 'reproductive-system' },
  { id: 'integumentary', name: 'Integumentary System', slug: 'integumentary-system' },
];

const systemStyles: Record<string, { icon: LucideIcon; className: string }> = {
  skeletal: { icon: Bone, className: 'from-amber-500/25 to-orange-500/10 text-amber-300' },
  muscular: { icon: Zap, className: 'from-orange-500/25 to-red-500/10 text-orange-300' },
  nervous: { icon: Brain, className: 'from-violet-500/25 to-blue-500/10 text-violet-300' },
  cardiovascular: { icon: Heart, className: 'from-rose-500/25 to-pink-500/10 text-rose-300' },
  respiratory: { icon: Wind, className: 'from-cyan-500/25 to-blue-500/10 text-cyan-300' },
  digestive: { icon: Utensils, className: 'from-emerald-500/25 to-teal-500/10 text-emerald-300' },
  urinary: { icon: Droplet, className: 'from-sky-500/25 to-blue-500/10 text-sky-300' },
  reproductive: { icon: Baby, className: 'from-pink-500/25 to-fuchsia-500/10 text-pink-300' },
  integumentary: { icon: Fingerprint, className: 'from-amber-400/25 to-yellow-500/10 text-amber-200' },
};

const getSystemKey = (slug: string) => slug.replace(/-system$/, '');

export const AnatomySystemsGrid = () => {
  const { t, i18n } = useTranslation();
  const { data } = useSystems({ take: 50, language: i18n.language });

  const apiSystems = data?.systems && data.systems.length > 0 ? data.systems : [];
  const systems: Pick<AnatomySystem, 'id' | 'name' | 'slug'>[] =
    apiSystems.length > 0 ? apiSystems : fallbackSystems;

  return (
    <div className="relative flex h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0a1d3c] via-[#071630] to-[#060f22] p-5 sm:p-6 lg:p-7">
      <div aria-hidden className="pointer-events-none absolute -end-16 -top-16 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative grid w-full gap-5 md:grid-cols-[minmax(0,0.5fr)_minmax(0,1fr)] md:gap-6 lg:grid-cols-[minmax(0,0.46fr)_minmax(0,1fr)]">
        <Reveal dir="start" className="flex flex-col">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-300 sm:text-[11px]">
            <Sparkles size={13} />
            {t('landing.systemsBadge')}
          </span>

          <h2 className="mt-4 text-[26px] font-bold leading-[1.15] text-white sm:text-[28px] lg:text-[30px]">
            {t('landing.systemsHeading')}
          </h2>
          <p className="mt-3 max-w-[310px] text-[13px] leading-relaxed text-slate-400 sm:text-sm">
            {t('landing.systemsDesc')}
          </p>

          <Link
            to="/anatomy/systems"
            className="landing-press mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-3 text-[13px] font-semibold text-white shadow-lg shadow-blue-900/30 transition-colors hover:bg-[#3b82f6] sm:mt-auto sm:text-sm"
          >
            {t('landing.browseAllSystems')}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:auto-rows-fr md:grid-cols-3 md:gap-3">
          {systems.slice(0, 9).map((system, index) => {
            const key = getSystemKey(system.slug);
            const style = systemStyles[key] ?? {
              icon: Brain,
              className: 'from-blue-500/25 to-cyan-500/10 text-blue-300',
            };
            const Icon = style.icon;

            return (
              <Reveal key={system.id} className="h-full" delay={index * 55} dir="up">
                <TiltCard className="h-full rounded-lg" max={4}>
                  <Link
                    to={`/anatomy/systems/${system.slug}`}
                    className="group flex h-full min-h-[54px] items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0b1a33] px-2 py-2 transition-colors hover:border-cyan-400/45 hover:bg-[#0e2142]"
                  >
                    <span
                      className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-md bg-gradient-to-br ${style.className} ring-1 ring-inset ring-white/10`}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1 break-words text-[11px] font-semibold leading-[1.25] text-white">
                      {t(`systemNames.${key}`, { defaultValue: system.name })}
                    </span>
                    <ArrowRight
                      size={13}
                      className="shrink-0 text-slate-500 transition-colors group-hover:text-cyan-300 rtl:rotate-180"
                    />
                  </Link>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
};
