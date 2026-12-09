import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Play, Plus, Sparkles, Video } from 'lucide-react';
import { Reveal, TiltCard, useInView, useReducedMotion } from './motion';

const cardClass =
  'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0a1d3d] via-[#071633] to-[#050f24] p-4 transition-colors duration-500 hover:border-cyan-400/30 sm:p-5';

const badgeClass =
  'relative inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-300';

const ctaClass =
  'landing-press inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-lg bg-[#12335f] px-3.5 py-2 text-xs font-semibold text-cyan-200 ring-1 ring-inset ring-cyan-400/25 transition-colors hover:bg-[#184172] hover:text-cyan-100';

/**
 * Staged chat preview. All bubbles are mounted from the start and only their
 * opacity changes, so the card never shifts layout while it animates.
 */
const TutorPreview = () => {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduced) {
      setStage(3);
      return;
    }
    if (!inView) return;

    const timers = [
      window.setTimeout(() => setStage(1), 380),
      window.setTimeout(() => setStage(2), 1150),
      window.setTimeout(() => setStage(3), 1950),
    ];

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [inView, reduced]);

  return (
    <div ref={ref} className="mt-3 flex flex-1 flex-col gap-2">
      <div className="landing-chat-step ms-auto flex max-w-[92%] items-start gap-1.5" data-shown={stage >= 1}>
        <p className="rounded-xl rounded-br-sm bg-slate-700/60 px-2.5 py-1.5 text-[10px] leading-snug text-slate-100 sm:text-[11px]">
          {t('landing.tutorSampleQuestion')}
        </p>
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-600 text-white">
          <MessageCircle size={10} />
        </span>
      </div>

      <div
        className="landing-chat-step flex max-w-[92%] items-center gap-1.5"
        data-shown={stage >= 1 && stage < 3}
      >
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30">
          <Sparkles size={10} />
        </span>
        <span className="landing-typing flex items-center gap-1 rounded-xl rounded-bl-sm border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-2 text-cyan-200">
          <span />
          <span />
          <span />
        </span>
      </div>

      <div className="landing-chat-step flex max-w-[92%] items-start gap-1.5" data-shown={stage >= 3}>
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30">
          <Sparkles size={10} />
        </span>
        <p className="rounded-xl rounded-bl-sm border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1.5 text-[10px] leading-snug text-cyan-50 sm:text-[11px]">
          {t('landing.tutorSampleAnswer')}
        </p>
      </div>
    </div>
  );
};

export const FeaturesGrid = () => {
  const { t } = useTranslation();

  const capabilities = [t('landing.featureRotate'), t('landing.featureZoom'), t('landing.featureInspect')];

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {/* 3D Heart Explorer */}
      <Reveal className="h-full" delay={0} dir="up">
        <TiltCard className="h-full rounded-2xl">
          <article className={cardClass}>
            <div
              aria-hidden
              className="pointer-events-none absolute -end-10 top-6 h-40 w-40 rounded-full bg-rose-500/15 blur-3xl transition-opacity duration-700 group-hover:opacity-80"
            />
            <span className={badgeClass}>
              <Sparkles size={11} />
              {t('landing.featureHeartBadge')}
            </span>

            <div className="relative mt-3 flex flex-1 gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="text-base font-bold leading-tight text-white">{t('landing.featureHeartTitle')}</h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
                  {t('landing.featureHeartDesc')}
                </p>
                <Link to="/anatomy/explorer/heart" className={`${ctaClass} mt-auto`}>
                  {t('landing.explore3D')}
                  <ArrowRight size={13} className="rtl:rotate-180" />
                </Link>
              </div>

              <div className="relative w-[42%] min-w-[110px] shrink-0 self-stretch overflow-hidden rounded-xl bg-[#05101f] ring-1 ring-white/10">
                <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                  <img
                    src="/images/anatomy-heart.jpg"
                    alt={t('landing.heartImageAlt')}
                    className="heartbeat h-full w-full object-cover"
                  />
                </div>
                <span
                  aria-hidden
                  className="heartbeat-glow pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_54%,rgba(244,63,94,0.42),transparent_62%)] mix-blend-screen"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#050f24]/80 via-transparent to-[#050f24]/30" />
                <ul className="absolute inset-y-0 end-0 flex flex-col justify-center gap-1 p-1.5">
                  {capabilities.map((capability) => (
                    <li
                      key={capability}
                      className="flex items-center gap-1 rounded bg-black/45 px-1.5 py-1 text-[9px] font-medium leading-none text-slate-100 backdrop-blur-sm sm:text-[10px]"
                    >
                      <Plus size={9} className="text-cyan-300" />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </TiltCard>
      </Reveal>

      {/* AI tutor preview */}
      <Reveal className="h-full" delay={90} dir="up">
        <TiltCard className="h-full rounded-2xl">
          <article className={cardClass}>
            <div
              aria-hidden
              className="pointer-events-none absolute -end-10 bottom-0 h-40 w-40 rounded-full bg-cyan-500/15 blur-3xl"
            />
            <span className={badgeClass}>
              <Sparkles size={11} />
              {t('landing.featureTutorBadge')}
            </span>

            <div className="relative mt-3 flex flex-1 gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="text-base font-bold leading-tight text-white">{t('landing.featureTutorTitle')}</h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
                  {t('landing.featureTutorDesc')}
                </p>

                <TutorPreview />

                <p className="mt-3 text-[10px] italic leading-snug text-slate-500">
                  {t('landing.tutorPreviewNote')}
                </p>
              </div>
            </div>
          </article>
        </TiltCard>
      </Reveal>

      {/* Video lessons */}
      <Reveal className="h-full md:col-span-2 lg:col-span-1" delay={180} dir="up">
        <TiltCard className="h-full rounded-2xl">
          <article className={cardClass}>
            <span className={badgeClass}>
              <Sparkles size={11} />
              {t('landing.featureVideoBadge')}
            </span>

            <div className="relative mt-3 flex flex-1 gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="text-base font-bold leading-tight text-white">{t('landing.featureVideoTitle')}</h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
                  {t('landing.featureVideoDesc')}
                </p>
                <Link to="/anatomy/topics" className={`${ctaClass} mt-auto`}>
                  {t('landing.browseVideos')}
                  <ArrowRight size={13} className="rtl:rotate-180" />
                </Link>
              </div>

              <div className="relative aspect-[4/3] w-[46%] min-w-[120px] shrink-0 self-start overflow-hidden rounded-xl bg-[#05101f] ring-1 ring-white/10">
                <img
                  src="/images/anatomy-body.jpg"
                  alt={t('landing.videoImageAlt')}
                  className="h-full w-full object-cover object-[50%_32%] opacity-95 mix-blend-screen transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#050f24] via-transparent to-transparent" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#0a1730] shadow-lg transition-transform duration-300 group-hover:scale-110">
                    <Play size={13} className="fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-1.5 start-1.5 inline-flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-sm">
                  <Video size={9} />
                  {t('landing.featureVideoBadge')}
                </span>
              </div>
            </div>
          </article>
        </TiltCard>
      </Reveal>
    </div>
  );
};
