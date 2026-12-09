import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, BookOpen, CheckCircle2, Eye, Save } from 'lucide-react';
import { Button, Card, CardBody, CardHeader } from '../../components/common';
import { StatusPill } from '../../components/admin/Controls';
import { LessonEditor } from '../../components/admin/LessonEditor';
import {
  useAdminTopic,
  useSaveAdminTopicContent,
} from '../../hooks/queries/useAdminTopics';
import { useStructures } from '../../hooks/queries/useStructures';
import { useVideoLessons } from '../../hooks/queries/useVideoLessons';
import {
  buildLessonPayload,
  lessonBlockCount,
  validateLessonDocument,
  LESSON_LOCALES,
} from '../../lib/lessonContent';
import type { LessonDocument } from '../../types';

/**
 * Structured lesson editor.
 *
 * Content is edited per language and saved through the admin topic endpoint,
 * which re-validates every block and every referenced structure/video. Saving
 * never publishes: publication stays on the topic editor's explicit action.
 */
export const AdminLessonEditorPage = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = useAdminTopic(topicId);
  const save = useSaveAdminTopicContent(topicId);
  const structures = useStructures({ take: 100 });
  const videos = useVideoLessons({ take: 50 });

  const [lessons, setLessons] = useState<Record<string, LessonDocument>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hydrated = useRef<string | null>(null);

  useEffect(() => {
    if (!topic.data) return;
    if (hydrated.current === topic.data.id) return;
    hydrated.current = topic.data.id;
    setLessons({ ...topic.data.lessonContent });
  }, [topic.data]);

  const detail = topic.data;
  const structureOptions = (structures.data?.data ?? []).map((structure) => ({
    id: structure.id,
    name: structure.name,
  }));
  const videoOptions = (videos.data?.lessons ?? []).map((video) => ({
    id: video.id,
    title: typeof video.title === 'string' ? video.title : video.slug,
    durationSeconds: video.durationSeconds,
  }));

  const reviewState = Object.fromEntries(
    LESSON_LOCALES.filter(({ code }) => code !== 'en').map(({ code }) => [
      code,
      detail?.translations.locales[code as 'am' | 'om' | 'ar' | 'fr' | 'es']?.state ?? 'MISSING',
    ])
  );

  const issuesByLocale = Object.entries(lessons)
    .map(([locale, doc]) => ({
      locale,
      issues: validateLessonDocument(doc),
    }))
    .filter((entry) => entry.issues.length > 0);

  const totalBlocks = LESSON_LOCALES.reduce(
    (total, { code }) => total + lessonBlockCount(lessons[code]),
    0
  );

  const handleSave = async () => {
    setNotice(null);
    setError(null);

    if (issuesByLocale.length > 0) {
      setError(
        'Fix the lesson issues before saving: ' +
          issuesByLocale
            .flatMap((entry) => entry.issues.slice(0, 3).map((issue) => `${entry.locale}: ${issue.message}`))
            .join(' · ')
      );
      return;
    }

    try {
      const saved = await save.mutateAsync(buildLessonPayload(lessons));
      setLessons({ ...saved.lessonContent });
      setNotice(
        'Lesson saved. Publication state is unchanged — publish from the topic editor when the content is ready.'
      );
    } catch (caught) {
      const message = (
        caught as { response?: { data?: { error?: string } } }
      )?.response?.data?.error;
      setError(message || 'The lesson could not be saved.');
    }
  };

  if (!topicId) {
    return <p className="text-sm text-slate-400">Select a topic to edit its lesson.</p>;
  }

  if (topic.isLoading) {
    return <p className="text-sm text-slate-400">Loading lesson…</p>;
  }

  if (topic.isError || !detail) {
    return (
      <Card>
        <CardBody className="space-y-4 py-10 text-center">
          <p className="text-sm text-slate-300">This topic could not be loaded.</p>
          <Link to="/admin/topics">
            <Button variant="secondary" size="sm">
              Back to topics
            </Button>
          </Link>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            to={`/admin/topics/${detail.id}/edit`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
          >
            <ArrowLeft size={14} /> Topic settings
          </Link>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-semibold text-white">
            <BookOpen size={20} className="text-cyan-300" /> Lesson content
            <StatusPill status={detail.contentStatus} />
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {detail.title} · {totalBlocks} block{totalBlocks === 1 ? '' : 's'} across{' '}
            {LESSON_LOCALES.filter(({ code }) => lessonBlockCount(lessons[code]) > 0).length}{' '}
            language(s)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/admin/topics/${detail.id}/preview`}>
            <Button variant="secondary" size="sm">
              <Eye size={15} /> Preview lesson
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={handleSave} isLoading={save.isPending}>
            <Save size={15} /> Save lesson
          </Button>
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-2.5 text-sm text-emerald-100"
        >
          <CheckCircle2 size={15} /> {notice}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-100"
        >
          {error}
        </div>
      )}

      {!detail.lessonSummary.hasEnglishLesson && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <p>
            This topic has no English lesson yet. You can save a partial draft, but students only
            see published content.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-white">Lesson blocks</h2>
            <p className="mt-1 text-xs text-slate-400">
              Blocks are saved in this order. Section headings and navigation are derived from each
              block's type.
            </p>
          </CardHeader>
          <CardBody>
            <LessonEditor
              lessons={lessons}
              onChange={setLessons}
              structures={structureOptions}
              videos={videoOptions}
              reviewState={reviewState}
            />
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-white">References</h2>
            </CardHeader>
            <CardBody className="space-y-2 text-xs text-slate-400">
              <p>
                {structures.isLoading
                  ? 'Loading anatomical structures…'
                  : `${structureOptions.length} anatomical structures available`}
              </p>
              <p>
                {videos.isLoading
                  ? 'Loading video lessons…'
                  : `${videoOptions.length} published video lessons available`}
              </p>
              {(structures.isError || videos.isError) && (
                <p className="text-amber-200">
                  Some reference lists could not be loaded. Existing references are kept, but new
                  ones cannot be chosen until the lists load.
                </p>
              )}
              <p className="text-slate-500">
                3D structures and videos are referenced by their real record IDs; nothing is
                invented or downloaded.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-white">Publication</h2>
            </CardHeader>
            <CardBody className="space-y-2 text-xs text-slate-400">
              <p>
                Status: <StatusPill status={detail.contentStatus} />
              </p>
              <p>Quizzes on English blocks: {detail.lessonSummary.quizBlockCount}</p>
              <p>Translations never publish on their own, and a machine translation stays DRAFT.</p>
              <Link to={`/admin/topics/${detail.id}/edit`}>
                <Button variant="secondary" size="sm" fullWidth className="mt-2">
                  Topic settings &amp; publishing
                </Button>
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminLessonEditorPage;
