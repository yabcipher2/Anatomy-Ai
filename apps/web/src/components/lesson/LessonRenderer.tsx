import { Link } from 'react-router-dom';
import { Box, CheckCircle2, Circle, ExternalLink, ImageOff, PlayCircle, VideoOff } from 'lucide-react';
import { formatVideoDuration, lessonSectionLabel } from '../../lib/lessonContent';
import { QuizCard } from './QuizCard';
import type { LessonBlock, LessonPayload } from '../../types';

interface LessonRendererProps {
  lesson: LessonPayload;
  /** Needed to grade quizzes; absent in preview surfaces. */
  topicSlug?: string;
  /** Explorer route segment for resolved 3D structures. */
  systemSlug?: string | null;
  /** Render quizzes as a read-only list (admin preview). */
  readOnlyQuiz?: boolean;
  /** Lesson blocks the student already completed. */
  completedBlockIds?: string[];
  /** Mark a section complete; omitted in preview surfaces. */
  onToggleBlock?: (blockId: string) => void;
  isUpdatingProgress?: boolean;
}

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">{children}</h2>
);

/** Citation recorded with a factual section: source title, link and license. */
const SourceNote = ({
  source,
}: {
  source: { title: string; url: string; license?: string };
}) => (
  <p className="mt-2 text-xs text-slate-500">
    Source:{' '}
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className="text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-cyan-300"
    >
      {source.title}
    </a>
    {source.license ? ` · ${source.license}` : ''}
  </p>
);

/**
 * Renders a structured lesson. Every block is rendered from its typed data, so
 * a missing image, structure or video is reported honestly instead of being
 * silently dropped or replaced with invented content.
 */
export const LessonRenderer = ({
  lesson,
  topicSlug,
  systemSlug,
  readOnlyQuiz = false,
  completedBlockIds = [],
  onToggleBlock,
  isUpdatingProgress = false,
}: LessonRendererProps) => {
  const structures = new Map(lesson.references.structures.map((item) => [item.id, item]));
  const videos = new Map(lesson.references.videos.map((item) => [item.id, item]));

  const renderBlock = (block: LessonBlock) => {
    switch (block.type) {
      case 'paragraph':
        return (
          <div>
            <p className="whitespace-pre-line text-[15px] leading-7 text-slate-300">
              {block.text}
            </p>
            {block.source && <SourceNote source={block.source} />}
          </div>
        );

      case 'objectives':
        return (
          <ul className="space-y-2">
            {block.items.map((item, index) => (
              <li key={`${block.id}-${index}`} className="flex gap-2.5 text-sm text-slate-300">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        );

      case 'terminology':
        return (
          <div>
            <dl className="space-y-3">
              {block.entries.map((entry, index) => (
                <div
                  key={`${block.id}-${index}`}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                >
                  <dt className="text-sm font-semibold text-cyan-100">{entry.term}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-slate-300">
                    {entry.definition}
                  </dd>
                </div>
              ))}
            </dl>
            {block.source && <SourceNote source={block.source} />}
          </div>
        );

      case 'image':
        return (
          <figure className="space-y-2">
            <img
              src={block.url}
              alt={block.alt}
              loading="lazy"
              className="w-full rounded-xl border border-white/10 bg-[#0b1a30] object-contain"
            />
            {(block.caption || block.attribution || block.license) && (
              <figcaption className="space-y-1 text-xs text-slate-400">
                {block.caption && <p>{block.caption}</p>}
                {(block.attribution || block.license) && (
                  <p className="text-slate-500">
                    {[block.attribution, block.license].filter(Boolean).join(' · ')}
                  </p>
                )}
              </figcaption>
            )}
          </figure>
        );

      case 'structure3d': {
        const reference = structures.get(block.structureId);
        const name = block.label?.trim() || reference?.name || 'Anatomical structure';
        return (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-medium text-white">
              <Box size={16} className="text-violet-300" /> {name}
            </p>
            {block.note && <p className="mt-1 text-sm text-slate-300">{block.note}</p>}
            {reference?.available && systemSlug ? (
              <Link
                to={`/anatomy/explorer/${systemSlug}`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                Open in the 3D explorer <ExternalLink size={12} />
              </Link>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-200/90">
                <ImageOff size={13} /> This 3D structure is not available right now.
              </p>
            )}
          </div>
        );
      }

      case 'video': {
        const reference = videos.get(block.videoLessonId);
        return (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex flex-wrap items-center gap-3">
              {reference?.thumbnailUrl ? (
                <img
                  src={reference.thumbnailUrl}
                  alt=""
                  loading="lazy"
                  className="h-16 w-28 rounded-lg object-cover"
                />
              ) : (
                <span className="grid h-16 w-28 place-items-center rounded-lg bg-[#0b1a30] text-slate-500">
                  <PlayCircle size={22} />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {reference?.title || 'Video lesson'}
                </p>
                {reference?.available && reference.slug ? (
                  <Link
                    to={`/anatomy/videos/${reference.slug}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                  >
                    Watch lesson · {formatVideoDuration(reference.durationSeconds)}{' '}
                    <ExternalLink size={12} />
                  </Link>
                ) : (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-200/90">
                    <VideoOff size={13} /> This video lesson is not available right now.
                  </p>
                )}
              </div>
            </div>
            {block.note && <p className="mt-2 text-sm text-slate-300">{block.note}</p>}
          </div>
        );
      }

      case 'quiz':
        return topicSlug ? (
          <QuizCard block={block} topicSlug={topicSlug} readOnly={readOnlyQuiz} />
        ) : (
          <ol className="space-y-4">
            {block.questions.map((question, index) => (
              <li key={question.id} className="text-sm text-slate-300">
                <p className="font-medium text-slate-100">
                  {index + 1}. {question.prompt}
                </p>
                <ul className="mt-1.5 space-y-1 pl-4 text-slate-400">
                  {question.options.map((option) => (
                    <li key={option.id}>· {option.text}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="space-y-8"
      dir={lesson.language === 'ar' ? 'rtl' : 'ltr'}
      lang={lesson.language}
    >
      {lesson.fallbackToEnglish && lesson.language !== 'en' && (
        <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
          This lesson has no translation in the selected language yet, so it is shown in English.
        </p>
      )}

      {lesson.document.blocks.map((block) => {
        const completed = completedBlockIds.includes(block.id);
        return (
          <section key={block.id} id={block.id} className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionHeading>{lessonSectionLabel(block)}</SectionHeading>
              {onToggleBlock && (
                <button
                  type="button"
                  disabled={completed || isUpdatingProgress}
                  onClick={() => onToggleBlock(block.id)}
                  className={`mb-3 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    completed
                      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100'
                      : 'border-white/15 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-100'
                  }`}
                >
                  {completed ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  {completed ? 'Section complete' : 'Mark section complete'}
                </button>
              )}
            </div>
            {renderBlock(block)}
          </section>
        );
      })}
    </div>
  );
};

export default LessonRenderer;
