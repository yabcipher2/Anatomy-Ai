import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './motion';

export const CTABottom = () => {
  const { t } = useTranslation();

  return (
    <Reveal
      dir="end"
      delay={120}
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:border-s lg:border-white/10 lg:ps-7"
    >
      <div className="min-w-0">
        <h2 className="text-base font-bold leading-snug text-white sm:text-lg">
          {t('landing.ctaHeading')}
        </h2>
        <p className="mt-1 text-xs text-slate-400">{t('landing.ctaDesc')}</p>
      </div>
      <Link
        to="/register"
        className="landing-press group inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#38bdf8] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition-all hover:from-[#3b82f6] hover:to-[#7dd3fc] hover:shadow-cyan-500/25"
      >
        {t('landing.getStarted')}
        <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
      </Link>
    </Reveal>
  );
};
