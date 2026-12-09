import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

/**
 * AI tutor promotion.
 *
 * There is no tutor endpoint or tutor route yet, so the primary action is
 * disabled and labelled as unavailable rather than opening a fake conversation.
 */
export const AiTutorCard = () => {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#08203a] via-[#071a2f] to-[#06121f] p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <img
        src="/images/dna-helix.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 hidden h-full w-1/2 object-cover opacity-20 sm:block"
        style={{ maskImage: 'linear-gradient(to left, black 4%, transparent 88%)' }}
      />

      <div className="relative max-w-md">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
          <Sparkles size={12} />
          {t('studentDash.tutor.badge')}
        </span>

        <h3 className="mt-4 text-lg font-semibold text-white">{t('studentDash.tutor.title')}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{t('studentDash.tutor.body')}</p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled
            aria-disabled="true"
            title={t('studentDash.tutor.note')}
            className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-slate-400"
          >
            <Sparkles size={15} />
            {t('studentDash.tutor.cta')}
          </button>

          <Link
            to="/anatomy/explorer/heart"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
          >
            {t('studentDash.tutor.fallback')}
            <ArrowRight size={14} className="rtl:rotate-180" />
          </Link>
        </div>

        <p className="mt-3 text-xs text-slate-500">{t('studentDash.tutor.note')}</p>
      </div>
    </section>
  );
};
