import { useTranslation } from 'react-i18next';
import { BookOpen, Box, Heart, Layers, Atom, Sparkles } from 'lucide-react';
import { Reveal } from './motion';

const steps = [
  { key: 'journeySystems', icon: BookOpen },
  { key: 'journeyOrgans', icon: Heart },
  { key: 'journeyStructures', icon: Box },
  { key: 'journeyTissues', icon: Layers },
  { key: 'journeyCells', icon: Atom },
] as const;

export const LearningJourney = () => {
  const { t } = useTranslation();

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0a2144] via-[#071a38] to-[#060f22] p-5 sm:p-6 lg:p-7">
      <div aria-hidden className="pointer-events-none absolute -start-16 top-10 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

      <Reveal dir="start" className="relative">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-300 sm:text-[11px]">
          <Sparkles size={13} />
          {t('landing.journeyBadge')}
        </span>

        <h2 className="mt-4 text-[24px] font-bold leading-[1.2] text-white sm:text-[26px] lg:text-[28px]">
          {t('landing.journeyHeading')}
        </h2>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-slate-400 sm:text-sm">
          {t('landing.journeyDesc')}
        </p>
      </Reveal>

      <ol className="relative mt-5 flex flex-1 items-center justify-between gap-0.5 sm:mt-auto sm:gap-1 sm:pt-4">
        {steps.map(({ key, icon: Icon }, index) => (
          <li key={key} className="flex min-w-0 flex-1 items-center">
            <Reveal
              delay={index * 110}
              dir="up"
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-400/25 bg-[#0b2145] text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.1)] transition-all duration-500 hover:border-cyan-300/50 hover:shadow-[0_0_26px_rgba(34,211,238,0.22)] sm:h-14 sm:w-14">
                <Icon size={22} />
              </span>
              <span className="text-[10px] font-medium leading-tight text-slate-300 sm:text-[11px]">
                {t(`landing.${key}`)}
              </span>
            </Reveal>

            {index < steps.length - 1 && (
              <Reveal delay={index * 110 + 60} dir="fade" className="shrink-0">
                <span aria-hidden className="flex items-center gap-0.5 text-cyan-400/45">
                  <span className="hidden h-px w-2 bg-current sm:block" />
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Reveal>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
};
