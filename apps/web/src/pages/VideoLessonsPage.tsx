import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AlertCircle, CirclePlay, Clock, Filter, Play, RotateCcw, Search, Video } from 'lucide-react';
import { useSystems, useVideoLessons } from '../hooks';
import { CardSkeleton, Input } from '../components/common';
import { formatDuration } from '../lib/video';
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

const LessonCard = ({ lesson }: { lesson: VideoLesson }) => {
  const { t } = useTranslation();
  const systemColor = getSystemColor(lesson.system?.name);

  return (
    <Link
      to={`/anatomy/videos/${lesson.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] transition-colors hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="relative aspect-video overflow-hidden border-b border-white/[0.06] bg-[#081222]">
        {lesson.thumbnailUrl ? (
          <img
            src={lesson.thumbnailUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{
              backgroundImage: `radial-gradient(circle at 30% 20%, ${systemColor.color}26, transparent 60%)`,
            }}
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
              <Video size={22} className="text-slate-400" aria-hidden="true" />
            </span>
          </div>
        )}

        <span className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-lg bg-[#020617]/85 px-2 py-1 text-[11px] font-semibold text-slate-200">
          <Clock size={11} aria-hidden="true" />
          <span dir="ltr">{formatDuration(lesson.durationSeconds)}</span>
        </span>

        <span className="absolute inset-0 grid place-items-center bg-[#020617]/0 transition-colors group-hover:bg-[#020617]/35">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-cyan-400/90 text-[#04121f] opacity-0 transition-opacity group-hover:opacity-100">
            <Play size={20} className="ms-0.5" fill="currentColor" aria-hidden="true" />
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span
            className={`rounded-full px-2 py-0.5 font-semibold ring-1 ring-inset ${difficultyChip[lesson.difficulty]}`}
          >
            {t(difficultyKey[lesson.difficulty], { defaultValue: lesson.difficulty })}
          </span>
          {lesson.system && (
            <span
              className="rounded-full px-2 py-0.5 font-medium"
              style={{
                backgroundColor: `${systemColor.color}1a`,
                color: systemColor.color,
              }}
            >
              {lesson.system.name}
            </span>
          )}
        </div>

        <h3 className="text-sm font-semibold leading-snug text-white">{lesson.title}</h3>

        {lesson.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
            {lesson.description}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-cyan-300 group-hover:text-cyan-200">
          <CirclePlay size={14} aria-hidden="true" />
          {t('videos.watchLesson', { defaultValue: 'Watch lesson' })}
        </span>
      </div>
    </Link>
  );
};

export const VideoLessonsPage = () => {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [systemId, setSystemId] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'ALL'>('ALL');

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  const { data: systems } = useSystems({ take: 50, language: i18n.language });
  const { data, isLoading, isError, refetch } = useVideoLessons({
    systemId: systemId || undefined,
    difficulty: difficulty === 'ALL' ? undefined : difficulty,
    q: debouncedSearch.length >= 2 ? debouncedSearch : undefined,
    language: i18n.language,
  });

  const lessons = data?.lessons ?? [];
  const filtersActive = Boolean(systemId) || difficulty !== 'ALL' || debouncedSearch.length >= 2;

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
            <CirclePlay size={13} aria-hidden="true" />
            {t('videos.badge', { defaultValue: 'Video library' })}
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            {t('nav.videos', { defaultValue: 'Videos' })}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            {t('videos.subtitle', {
              defaultValue: 'Short lessons recorded for each anatomy topic, with progress saved as you watch.',
            })}
          </p>
        </div>
      </header>

      {/* Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="absolute start-3 top-3 text-slate-500"
            size={18}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t('videos.searchPlaceholder', {
              defaultValue: 'Search lessons by title or description',
            })}
            className="ps-10"
            aria-label={t('videos.searchPlaceholder', {
              defaultValue: 'Search lessons by title or description',
            })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            <Filter size={15} aria-hidden="true" />
            {t('videos.filters', { defaultValue: 'Filters' })}
          </div>

          <select
            value={systemId}
            onChange={(event) => setSystemId(event.target.value)}
            aria-label={t('videos.filterSystem', { defaultValue: 'Filter by system' })}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-200 focus:border-cyan-400/50 focus:outline-none"
          >
            <option value="" className="bg-[#0b1526]">
              {t('videos.allSystems', { defaultValue: 'All systems' })}
            </option>
            {(systems?.systems ?? []).map((system) => (
              <option key={system.id} value={system.id} className="bg-[#0b1526]">
                {system.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                aria-pressed={difficulty === level}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                  difficulty === level
                    ? 'bg-cyan-400/15 text-cyan-100 ring-1 ring-inset ring-cyan-400/30'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {level === 'ALL'
                  ? t('common.all', { defaultValue: 'All' })
                  : t(difficultyKey[level], { defaultValue: level })}
              </button>
            ))}
          </div>

          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSystemId('');
                setDifficulty('ALL');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-2 text-xs text-slate-400 transition-colors hover:text-white"
            >
              <RotateCcw size={13} aria-hidden="true" />
              {t('videos.clearFilters', { defaultValue: 'Clear filters' })}
            </button>
          )}
        </div>

        {!isLoading && !isError && (
          <p className="text-sm text-slate-500">
            {t('videos.resultCount', {
              count: data?.pagination.total ?? lessons.length,
              defaultValue: `${data?.pagination.total ?? lessons.length} lesson(s)`,
            })}
          </p>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.06] p-8 text-center">
          <AlertCircle className="mx-auto mb-3 text-rose-300" size={28} aria-hidden="true" />
          <p className="text-sm font-semibold text-rose-100">
            {t('videos.loadError', { defaultValue: 'The video library could not be loaded.' })}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            {t('videos.retry', { defaultValue: 'Try again' })}
          </button>
        </div>
      ) : lessons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-10 text-center">
          <CirclePlay className="mx-auto mb-3 text-slate-600" size={36} aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-200">
            {t('videos.emptyLibrary', { defaultValue: 'No lessons available yet' })}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            {t('videos.emptyLibraryHint', {
              defaultValue:
                'Lessons appear here once an approved recording is published for a topic.',
            })}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </div>
  );
};
