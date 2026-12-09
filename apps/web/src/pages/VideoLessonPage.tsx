import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  CirclePlay,
  Clock,
  ListChecks,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  useRelatedVideoLessons,
  useSaveVideoProgress,
  useVideoLesson,
  useVideoProgress,
} from '../hooks';
import { CardSkeleton } from '../components/common';
import { VideoPlayer } from '../components/VideoPlayer';
import { formatDuration, progressPercent, resumePosition } from '../lib/video';
import { getSystemColor } from '../lib/theme';
import type { DifficultyLevel, VideoLesson } from '../types';

const difficultyKey: Record<DifficultyLevel, string> = {
  BEGINNER: 'difficulty.beginner',
  INTERMEDIATE: 'difficulty.intermediate',
  ADVANCED: 'difficulty.advanced',
};

const difficultyChip: Record<DifficultyLevel, string> = {
  BEGINNER: 'bg-emerald-400/10 text-emerald-200 ring-emerald-400/25',
  INTERMEDIATE: 'bg-amber-400/10 text-amber-200 ring-amber-400/25',
  ADVANCED: 'bg-rose-400/10 text-rose-200 ring-rose-400/25',
};

const RelatedCard = ({ lesson }: { lesson: VideoLesson }) => (
  <Link
    to={`/anatomy/videos/${lesson.slug}`}
    className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 transition-colors hover:border-cyan-400/30 hover:bg-white/[0.05]"
  >
    <span className="relative grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#081222]">
      {lesson.thumbnailUrl ? (
        <img src={lesson.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <Play size={18} className="text-slate-500" aria-hidden="true" />
      )}
      <span className="absolute bottom-1 end-1 rounded bg-[#020617]/85 px-1 text-[10px] font-semibold text-slate-200" dir="ltr">
        {formatDuration(lesson.durationSeconds)}
      </span>
    </span>
    <span className="min-w-0">
      <span className="line-clamp-2 text-xs font-semibold text-slate-100">{lesson.title}</span>
      <span className="mt-1 block truncate text-[11px] text-slate-500">
        {lesson.system?.name ?? ''}
      </span>
    </span>
  </Link>
);

export const VideoLessonPage = () => {
  const { t, i18n } = useTranslation();
  const { slug } = useParams<{ slug: string }>();

  const { data: lesson, isLoading, isError } = useVideoLesson(slug, i18n.language);
  const { data: related } = useRelatedVideoLessons(slug, i18n.language);
  const { data: progress } = useVideoProgress(slug, Boolean(lesson));
  const saveProgress = useSaveVideoProgress(slug);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <CardSkeleton count={2} />
      </div>
    );
  }

  if (isError || !lesson) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-white/[0.08] bg-white/[0.035] p-10 text-center">
        <AlertCircle className="mx-auto mb-3 text-amber-300" size={32} aria-hidden="true" />
        <h1 className="text-lg font-semibold text-white">
          {t('videos.notFound', { defaultValue: 'This lesson is not available' })}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
          {t('videos.notFoundHint', {
            defaultValue:
              'It may be unpublished, archived, or the link may be incorrect.',
          })}
        </p>
        <Link
          to="/anatomy/videos"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
        >
          <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
          {t('videos.backToLibrary', { defaultValue: 'Back to the video library' })}
        </Link>
      </div>
    );
  }

  const systemColor = getSystemColor(lesson.system?.name);
  const startAt = resumePosition(progress?.positionSeconds, lesson.durationSeconds);
  const percent = progressPercent(
    progress?.watchedSeconds ?? 0,
    lesson.durationSeconds
  );
  const isComplete = progress?.completionStatus === 'COMPLETED';

  return (
    <div className="space-y-6 sm:space-y-8">
      <Link
        to="/anatomy/videos"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('videos.backToLibrary', { defaultValue: 'Back to the video library' })}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className={`rounded-full px-2 py-0.5 font-semibold ring-1 ring-inset ${difficultyChip[lesson.difficulty]}`}
              >
                {t(difficultyKey[lesson.difficulty], { defaultValue: lesson.difficulty })}
              </span>
              {lesson.system && (
                <span
                  className="rounded-full px-2 py-0.5 font-medium"
                  style={{ backgroundColor: `${systemColor.color}1a`, color: systemColor.color }}
                >
                  {lesson.system.name}
                </span>
              )}
              {lesson.topic && (
                <Link
                  to={`/anatomy/topics/${lesson.topic.slug}`}
                  className="rounded-full border border-white/10 px-2 py-0.5 font-medium text-slate-300 transition-colors hover:text-white"
                >
                  {lesson.topic.title}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock size={12} aria-hidden="true" />
                <span dir="ltr">{formatDuration(lesson.durationSeconds)}</span>
              </span>
            </div>

            <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
              {lesson.title}
            </h1>
          </header>

          <VideoPlayer
            url={lesson.videoUrl}
            provider={lesson.provider}
            title={lesson.title}
            poster={lesson.thumbnailUrl}
            captions={lesson.captions}
            startAt={startAt}
            onProgress={(position, duration) => {
              saveProgress.mutate({
                positionSeconds: position,
                durationSeconds: duration || lesson.durationSeconds,
              });
            }}
          />

          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                {t('videos.yourProgress', { defaultValue: 'Your progress' })}
              </p>
              {isComplete ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {t('videos.statusCompleted', { defaultValue: 'Completed' })}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
                  <CirclePlay size={14} aria-hidden="true" />
                  {percent > 0
                    ? t('videos.statusInProgress', { defaultValue: 'In progress' })
                    : t('videos.statusNotStarted', { defaultValue: 'Not started' })}
                </span>
              )}
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {percent}% {t('videos.watched', { defaultValue: 'watched' })}
              </span>
              {startAt > 0 && (
                <span>
                  {t('videos.resumeAt', {
                    time: formatDuration(startAt),
                    defaultValue: `Resumes at ${formatDuration(startAt)}`,
                  })}
                </span>
              )}
            </div>
          </section>

          {lesson.learningObjectives.length > 0 && (
            <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ListChecks size={16} className="text-cyan-300" aria-hidden="true" />
                {t('videos.objectives', { defaultValue: 'Learning objectives' })}
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                {lesson.learningObjectives.map((objective) => (
                  <li key={objective} className="flex gap-2">
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-emerald-300/80"
                      aria-hidden="true"
                    />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {lesson.description && (
            <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <BookOpen size={16} className="text-cyan-300" aria-hidden="true" />
                {t('videos.aboutLesson', { defaultValue: 'About this lesson' })}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{lesson.description}</p>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles size={15} className="text-cyan-300" aria-hidden="true" />
              {t('videos.lessonDetails', { defaultValue: 'Lesson details' })}
            </h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t('videos.duration', { defaultValue: 'Duration' })}</dt>
                <dd className="font-medium text-slate-200" dir="ltr">
                  {formatDuration(lesson.durationSeconds)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t('videos.difficulty', { defaultValue: 'Difficulty' })}</dt>
                <dd className="font-medium text-slate-200">
                  {t(difficultyKey[lesson.difficulty], { defaultValue: lesson.difficulty })}
                </dd>
              </div>
              {lesson.system && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">{t('videos.system', { defaultValue: 'System' })}</dt>
                  <dd className="text-end font-medium text-slate-200">{lesson.system.name}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t('videos.source', { defaultValue: 'Source' })}</dt>
                <dd className="font-medium text-slate-200">{lesson.provider}</dd>
              </div>
            </dl>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-white">
              {t('videos.related', { defaultValue: 'Related lessons' })}
            </h2>
            {(related ?? []).length > 0 ? (
              <div className="space-y-2">
                {(related ?? []).map((item) => (
                  <RelatedCard key={item.id} lesson={item} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-slate-500">
                {t('videos.noRelated', {
                  defaultValue: 'No other published lessons in this system yet.',
                })}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
