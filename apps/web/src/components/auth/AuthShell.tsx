import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Brain, Layers, Sparkles, TrendingUp } from 'lucide-react';
import { LanguageSelector } from '../LanguageSelector';
import { AnimatedHeadline } from '../landing/motion';

interface AuthShellProps {
  headline: string;
  headlineAccent: string;
  heroText: string;
  children: ReactNode;
}

const highlights = [
  { key: 'highlight1', icon: Layers },
  { key: 'highlight2', icon: Sparkles },
  { key: 'highlight3', icon: TrendingUp },
] as const;

/**
 * AuthShell — split-screen authentication frame.
 *
 * Left: brand, animated headline, hologram visual and ambient lighting.
 * Right: the form panel, which the page renders as children.
 */
export const AuthShell = ({ headline, headlineAccent, heroText, children }: AuthShellProps) => {
  const { t } = useTranslation();

  return (
    <div className="auth-scope relative min-h-screen overflow-hidden bg-[#020a18] text-white">
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="auth-fade absolute inset-0 bg-[radial-gradient(120%_120%_at_18%_-10%,#123a70_0%,#0a2450_28%,#051530_58%,#020a18_100%)]" />
        <div
          className="auth-fade absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse at 30% 20%, #000 25%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 30% 20%, #000 25%, transparent 78%)',
            animationDelay: '120ms',
          }}
        />
        <div className="auth-glow absolute start-[8%] top-[18%] h-[420px] w-[420px] rounded-full bg-cyan-500/12 blur-[130px]" />
        <div
          className="auth-glow absolute end-[6%] bottom-[6%] h-[360px] w-[360px] rounded-full bg-blue-600/12 blur-[130px]"
          style={{ animationDelay: '5s' }}
        />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1560px] lg:grid-cols-[1.05fr_1fr] xl:grid-cols-[1.12fr_1fr]">
        {/* Brand panel */}
        <aside className="relative flex flex-col gap-7 px-5 pb-2 pt-6 sm:px-8 sm:pt-8 lg:justify-between lg:gap-6 lg:px-12 lg:py-10 xl:px-16">
          <div className="auth-fade flex items-center justify-between gap-4">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
              aria-label={t('authPage.backHome')}
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#1a4a8f] to-[#08203f] text-cyan-300 shadow-lg shadow-blue-950/60 ring-1 ring-cyan-400/30 transition-transform duration-500 group-hover:scale-105">
                <Brain size={19} />
              </span>
              <span className="text-[15px] font-bold tracking-tight text-white sm:text-base">
                Anatomy <span className="text-cyan-400">AI</span>
              </span>
            </Link>

            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-400 sm:inline-flex">
              <ArrowLeft size={12} className="rtl:rotate-180" />
              {t('authPage.backHome')}
            </span>
          </div>

          <div className="max-w-[520px] lg:my-auto">
            <AnimatedHeadline
              line1={headline}
              line2={headlineAccent}
              baseDelay={200}
              step={85}
              className="text-[26px] font-black leading-[1.08] tracking-tight text-white sm:text-[32px] lg:text-[40px] xl:text-[44px]"
              lineClassName="landing-headline-line"
            />

            <p
              className="auth-rise mt-3.5 max-w-[420px] text-[13px] leading-relaxed text-slate-300/85 sm:text-sm lg:mt-4 lg:text-[15px]"
              style={{ ['--auth-delay' as string]: '560ms' }}
            >
              {heroText}
            </p>

            {/* Anatomical visual — no transformed ancestor, it blends with the backdrop. */}
            <div
              className="auth-fade relative mt-7 hidden h-[290px] justify-center lg:flex xl:h-[330px]"
              style={{ ['--auth-delay' as string]: '320ms' }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-8 top-6 bottom-0 rounded-full bg-cyan-400/15 blur-[80px]"
              />
              <img
                src="/images/anatomy-body.jpg"
                alt={t('landing.heroImageAlt')}
                className="relative h-full w-auto object-contain opacity-90 mix-blend-screen"
              />
            </div>

            <ul className="mt-6 hidden flex-col gap-2.5 lg:flex">
              {highlights.map(({ key, icon: Icon }, index) => (
                <li
                  key={key}
                  className="auth-rise flex items-center gap-2.5 text-[12.5px] text-slate-400"
                  style={{ ['--auth-delay' as string]: `${680 + index * 90}ms` }}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
                    <Icon size={13} />
                  </span>
                  {t(`authPage.${key}`)}
                </li>
              ))}
            </ul>
          </div>

          <p
            className="auth-fade hidden font-serif text-[13px] italic tracking-wide text-cyan-100/60 lg:block"
            style={{ ['--auth-delay' as string]: '900ms' }}
          >
            {t('landing.motto')}
          </p>
        </aside>

        {/* Form panel */}
        <section className="relative flex items-start justify-center px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:items-center lg:px-10 lg:py-10">
          <div className="w-full max-w-[432px]">
            <div
              className="auth-fade mb-3 flex items-center justify-end gap-2 lg:mb-4"
              style={{ ['--auth-delay' as string]: '120ms' }}
            >
              <LanguageSelector variant="dark" />
            </div>

            <div
              className="auth-panel-in rounded-2xl border border-white/[0.09] bg-[#071427]/75 p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7"
              style={{ ['--auth-delay' as string]: '180ms' }}
            >
              {children}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
