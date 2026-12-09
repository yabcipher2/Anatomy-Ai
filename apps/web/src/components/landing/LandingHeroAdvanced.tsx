import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, ChevronDown, Globe, Heart, Layers, Play, Sparkles, Utensils, Wind } from 'lucide-react';
import { AnatomyHeroVisual } from './AnatomyHeroVisual';
import { AnimatedHeadline, CountUp } from './motion';

const primaryCta =
  'landing-press inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#1d4ed8] to-[#3b82f6] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition-all hover:from-[#2563eb] hover:to-[#60a5fa] hover:shadow-cyan-500/25 sm:text-[15px]';

const secondaryCta =
  'landing-press inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-white/30 hover:bg-white/[0.08] sm:text-[15px]';

const floatingLabels = [
  {
    key: 'respiratory',
    icon: Wind,
    iconClass: 'text-cyan-300',
    position: 'start-0 top-[14%] sm:-start-4 lg:-start-6',
  },
  {
    key: 'cardiovascular',
    icon: Heart,
    iconClass: 'text-rose-300',
    position: 'end-0 top-[28%] sm:-end-2',
  },
  {
    key: 'digestive',
    icon: Utensils,
    iconClass: 'text-orange-300',
    position: 'start-[6%] top-[56%]',
  },
];

export const LandingHeroAdvanced = () => {
  const { t } = useTranslation();

  const stats = [
    { icon: Layers, value: '9', label: t('landing.statSystems') },
    { icon: Globe, value: '6', label: t('landing.statLanguages') },
    { icon: Box, value: '3D', label: t('landing.statInteractive') },
  ];

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(125%_135%_at_62%_-25%,#1a4a8a_0%,#0d2f63_26%,#071a3c_55%,#030a18_100%)]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse at 55% 35%, #000 30%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 55% 35%, #000 30%, transparent 80%)',
          }}
        />
        <img
          src="/images/dna-helix.jpg"
          alt=""
          className="landing-enter absolute -start-12 -top-10 hidden h-[420px] w-auto opacity-60 mix-blend-screen sm:block sm:h-[520px] lg:h-[560px]"
          style={{ ['--enter-delay' as string]: '120ms' }}
          data-enter="fade"
        />
        <img
          src="/images/dna-helix.jpg"
          alt=""
          className="landing-enter absolute -end-20 bottom-[-60px] hidden h-[380px] w-auto rotate-180 opacity-25 mix-blend-screen lg:block"
          style={{ ['--enter-delay' as string]: '260ms' }}
          data-enter="fade"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#030a18]" />
      </div>

      <div className="relative mx-auto grid max-w-[1400px] items-center gap-8 px-4 pb-8 pt-8 sm:px-6 md:grid-cols-[1.02fr_0.98fr] md:gap-2 md:pb-0 md:pt-4 lg:px-8 lg:pt-6">
        {/* Copy */}
        <div className="max-w-[560px]">
          <span
            className="landing-enter inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#132c56]/70 px-3 py-1.5 text-[11px] font-medium text-cyan-200 sm:text-xs"
            style={{ ['--enter-delay' as string]: '120ms' }}
          >
            <Sparkles size={13} />
            {t('landing.heroBadge')}
          </span>

          <AnimatedHeadline
            line1={t('landing.heroTitle')}
            line2={t('landing.heroTitleAccent')}
            baseDelay={260}
            step={95}
            className="mt-4 text-[34px] font-black leading-[1.05] tracking-tight text-white sm:text-[40px] md:text-[34px] lg:text-[42px] xl:text-[46px]"
            lineClassName="landing-headline-line"
          />

          <p
            className="landing-enter mt-4 max-w-md text-sm leading-relaxed text-slate-300/90 sm:text-base"
            style={{ ['--enter-delay' as string]: '740ms' }}
          >
            {t('landing.heroSubtitle')}
          </p>

          <div
            className="landing-enter mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ ['--enter-delay' as string]: '840ms', ['--enter' as string]: 'scale' }}
            data-enter="scale"
          >
            <Link to="/register" className={primaryCta}>
              {t('landing.getStartedFree')}
              <ArrowRight size={17} className="rtl:rotate-180" />
            </Link>
            <a href="#features" className={secondaryCta}>
              <span className="grid h-6 w-6 place-items-center rounded-full border border-white/25 bg-white/5">
                <Play size={10} className="fill-current" />
              </span>
              {t('landing.watchIntro')}
            </a>
          </div>

          <div
            className="landing-enter mt-8 flex items-center gap-4 sm:gap-6"
            style={{ ['--enter-delay' as string]: '940ms' }}
          >
            {stats.map(({ icon: Icon, value, label }, index) => (
              <div key={label} className="flex items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className="text-lg font-bold leading-none text-white">
                      <CountUp value={value} />
                    </p>
                    <p className="mt-1 text-[11px] leading-none text-slate-400">{label}</p>
                  </div>
                </div>
                {index < stats.length - 1 && <span className="h-9 w-px bg-white/10" />}
              </div>
            ))}
          </div>
        </div>

        {/* Anatomical visual */}
        <div
          className="landing-enter relative flex justify-center lg:justify-end"
          style={{ ['--enter-delay' as string]: '560ms', ['--enter' as string]: 'scale' }}
          data-enter="scale"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="landing-ambient absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/20 blur-[100px] sm:h-[420px] sm:w-[420px]" />
          </div>

          {/*
            No transformed ancestor here: the hologram and its still fallback
            blend with mix-blend-screen, which would be isolated by a transform.
          */}
          <div className="relative w-full max-w-md lg:-mb-14 lg:max-w-lg">
            <AnatomyHeroVisual alt={t('landing.heroImageAlt')} />

            {floatingLabels.map(({ key, icon: Icon, iconClass, position }, index) => (
              <div
                key={key}
                className={`landing-drift absolute ${position} z-10 hidden items-center gap-2 rounded-lg border border-white/15 bg-[#0a1c3a]/70 px-2.5 py-2 shadow-xl shadow-black/40 backdrop-blur-md sm:flex`}
                style={{ animationDelay: `${index * 1.6}s` }}
              >
                <Icon size={16} className={`shrink-0 ${iconClass}`} />
                <span className="max-w-[92px] text-[11px] font-medium leading-tight text-slate-200">
                  {t(`systemNames.${key}`)}
                </span>
              </div>
            ))}

            <span className="pointer-events-none absolute bottom-24 end-0 hidden -rotate-6 font-serif text-lg italic tracking-wide text-cyan-100/90 lg:block">
              {t('landing.motto')}
            </span>
          </div>
        </div>
      </div>

      <div className="relative flex justify-center">
        <a
          href="#systems"
          aria-label={t('landing.systemsHeading')}
          className="absolute bottom-0 z-20 grid h-9 w-9 translate-y-1/2 place-items-center rounded-full border border-cyan-400/40 bg-[#061530] text-cyan-300 transition-colors hover:border-cyan-300 hover:text-cyan-200"
        >
          <ChevronDown size={18} className="landing-bob" />
        </a>
      </div>
    </section>
  );
};
