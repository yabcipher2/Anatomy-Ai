import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ListOrdered, Play } from 'lucide-react';
import { Button, Card, CardBody } from '../common';
import { useTopics } from '../../hooks/queries/useTopics';
import { lessonSectionNavigation } from '../../lib/lessonContent';
import { resumeBlockId, sectionsLabel } from '../../lib/progress';
import { LessonRenderer } from './LessonRenderer';
import type { AnatomyTopic, TopicLessonProgress } from '../../types';

interface LessonViewProps {
  topic: AnatomyTopic;
  progress?: TopicLessonProgress;
  onToggleSection?: (blockId: string) => void;
  onComplete?: () => void;
  isUpdating?: boolean;
  isCompleting?: boolean;
}

/**
 * Student-facing structured lesson with real progress.
 *
 * Section completion and the resume position come from the progress API, which
 * computes the percentage from the actual lesson blocks. Only published topics
 * reach this view, and the previous/next links stay inside the same system.
 */
export const LessonView = ({
  topic,
  progress,
  onToggleSection,
  onComplete,
  isUpdating = false,
  isCompleting = false,
}: LessonViewProps) => {
  const lesson = topic.lesson ?? null;
  const sections = lessonSectionNavigation(lesson?.document);
  const completedBlockIds = progress?.completedBlockIds ?? [];
  const blockIds = lesson?.document.blocks.map((block) => block.id) ?? [];

  // Only published topics come back from this public endpoint.
  const siblings = useTopics({ systemId: topic.systemId, limit: 100 });
  const topics = siblings.data?.topics ?? [];
  const index = topics.findIndex((item) => item.id === topic.id);
  const previous = index > 0 ? topics[index - 1] : null;
  const next = index >= 0 && index < topics.length - 1 ? topics[index + 1] : null;

  const resumeTarget = resumeBlockId(blockIds, progress?.lastBlockId, completedBlockIds);
  const resumed = useRef<string | null>(null);

  // Resuming opens the lesson where the student stopped, once per topic.
  useEffect(() => {
    if (!progress?.lesson.canResume || !resumeTarget) return;
    if (resumed.current === topic.id) return;
    resumed.current = topic.id;

    const timer = window.setTimeout(() => {
      document.getElementById(resumeTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [progress?.lesson.canResume, resumeTarget, topic.id]);

  if (!lesson) return null;

  const completedCount = progress?.lesson.completedBlocks ?? 0;
  const totalBlocks = progress?.lesson.totalBlocks ?? blockIds.length;
  const percentage = progress?.progressPercentage ?? 0;

  return (
    <div id="lesson" className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Lesson sections" className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              <ListOrdered size={14} /> Sections
            </h2>
            <ol className="space-y-1.5">
              {sections.map((section, sectionIndex) => {
                const done = completedBlockIds.includes(section.blockId);
                return (
                  <li key={section.blockId}>
                    <a
                      href={`#${section.blockId}`}
                      className="flex gap-2 text-xs text-slate-400 hover:text-cyan-200"
                    >
                      {done ? (
                        <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-300" />
                      ) : (
                        <span className="text-slate-600">{sectionIndex + 1}.</span>
                      )}
                      {section.label}
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>

        <Card>
          <CardBody className="space-y-6 py-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="flex items-center gap-2 text-xl font-semibold text-white">
                  <BookOpen size={18} className="text-cyan-300" /> Lesson
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  {sectionsLabel(completedCount, totalBlocks)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {resumeTarget && progress?.lesson.canResume && (
                  <a href={`#${resumeTarget}`}>
                    <Button variant="secondary" size="sm">
                      <Play size={14} /> Resume
                    </Button>
                  </a>
                )}
                {progress?.completionStatus === 'COMPLETED' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-xs font-medium text-emerald-100">
                    <CheckCircle2 size={13} /> Completed
                  </span>
                ) : (
                  onComplete && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={onComplete}
                      isLoading={isCompleting}
                    >
                      Mark topic complete
                    </Button>
                  )
                )}
              </div>
            </div>

            {progress && progress.completionStatus !== 'NOT_STARTED' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{percentage}% of this lesson</span>
                  {progress.lastAccessedAt && (
                    <span>
                      Last opened{' '}
                      {new Date(progress.lastAccessedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: '2-digit',
                      })}
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/[0.08]">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )}

            <LessonRenderer
              lesson={lesson}
              topicSlug={topic.slug}
              systemSlug={topic.system?.slug ?? null}
              completedBlockIds={completedBlockIds}
              onToggleBlock={onToggleSection}
              isUpdatingProgress={isUpdating}
            />
          </CardBody>
        </Card>
      </div>

      {(previous || next) && (
        <nav aria-label="Lesson navigation" className="grid gap-3 sm:grid-cols-2">
          {previous ? (
            <Link
              to={`/anatomy/topics/${previous.slug}`}
              className="group rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 transition-colors hover:border-cyan-400/30"
            >
              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-slate-500">
                <ArrowLeft size={12} /> Previous topic
              </span>
              <span className="mt-1 block truncate text-sm font-medium text-slate-200 group-hover:text-cyan-100">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to={`/anatomy/topics/${next.slug}`}
              className="group rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-end transition-colors hover:border-cyan-400/30"
            >
              <span className="flex items-center justify-end gap-1.5 text-[11px] uppercase tracking-wide text-slate-500">
                Next topic <ArrowRight size={12} />
              </span>
              <span className="mt-1 block truncate text-sm font-medium text-slate-200 group-hover:text-cyan-100">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
};

export default LessonView;
