import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

/**
 * Time-of-day greeting, resolved once at module load so the component itself
 * stays pure during render.
 */
const greetingKey = (() => {
  const hour = new Date().getHours();
  if (hour >= 18) return 'greeting.evening';
  if (hour >= 12) return 'greeting.afternoon';
  return 'greeting.morning';
})();

interface DashboardHeroProps {
  /** Where the primary action leads — the next topic to study, or the system list. */
  continueHref: string;
  onViewProgress: () => void;
  sessionsThisWeek: number;
  overallPercentage: number;
}

/**
 * Welcome panel: personalised greeting from the authenticated profile, a short
 * motivational line, real weekly/overall figures and the main actions.
 */
export const DashboardHero = ({
  continueHref,
  onViewProgress,
  sessionsThisWeek,
  overallPercentage,
}: DashboardHeroProps) => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  const greeting = t(greetingKey);

  const firstName = (user?.fullName?.trim() || '').split(/\s+/)[0] || t('common.student');

  return (
    <section className="dash-rise relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0a1a33] via-[#071228] to-[#050c1a]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-32 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 start-1/3 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
      <img
        src="/images/anatomy-torso.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 hidden h-full w-[38%] object-cover opacity-25 lg:block"
        style={{ maskImage: 'linear-gradient(to left, black 10%, transparent 92%)' }}
      />

      <div className="relative p-6 sm:p-8 lg:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
          {t('studentDash.welcome.eyebrow')}
        </p>

        <h1 className="mt-3 text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
          {greeting},{' '}
          <span className="bg-gradient-to-r from-cyan-200 to-sky-400 bg-clip-text text-transparent">
            {firstName}
          </span>
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {t('studentDash.welcome.subtitle')}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={continueHref}
            className="dash-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-2.5 text-sm font-semibold text-[#04101f] shadow-[0_14px_34px_-18px_rgba(34,211,238,0.9)] transition-[filter,transform] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            {t('dashboard.continueLearning')}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
          <button
            type="button"
            onClick={onViewProgress}
            className="dash-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <GraduationCap size={16} />
            {t('dashboard.viewProgress')}
          </button>
        </div>

        <dl className="mt-7 flex flex-wrap gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <dt className="text-xs text-slate-400">{t('studentDash.welcome.sessionsThisWeek')}</dt>
            <dd className="text-xs font-semibold text-white">{sessionsThisWeek}</dd>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <dt className="text-xs text-slate-400">{t('dashboard.overallProgress')}</dt>
            <dd className="text-xs font-semibold text-white">{overallPercentage}%</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
