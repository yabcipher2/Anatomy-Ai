import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Eye, Pencil } from 'lucide-react';
import { Button, Card, CardBody } from '../../components/common';
import { StatusPill } from '../../components/admin/Controls';
import {
  useAdminTopic,
  useAdminTopicPreview,
} from '../../hooks/queries/useAdminTopics';
import { formatAdminDate } from '../../lib/adminTopics';
import { LessonRenderer } from '../../components/lesson';

const PREVIEW_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'am', label: 'አማርኛ' },
  { code: 'om', label: 'Afaan Oromoo' },
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
];

/**
 * Administrator draft preview.
 *
 * Uses the authorized `/topics/:slug/preview` endpoint — the same route that
 * returns drafts to admins only (401 anonymous, 403 for students). The page
 * always labels the content DRAFT so a reviewer never mistakes a preview for the
 * published article.
 */
export const AdminTopicPreviewPage = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const [language, setLanguage] = useState('en');

  const meta = useAdminTopic(topicId);
  const preview = useAdminTopicPreview(meta.data?.slug, language);
  const topic = preview.data;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            to="/admin/topics"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
          >
            <ArrowLeft size={14} /> All topics
          </Link>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-semibold text-white">
            {topic?.title ?? meta.data?.title ?? 'Topic preview'}
            {topic && <StatusPill status={topic.contentStatus} />}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Administrator preview · slug {meta.data?.slug ?? '—'}
          </p>
        </div>

        {topicId && (
          <Link to={`/admin/topics/${topicId}/edit`}>
            <Button variant="secondary" size="sm">
              <Pencil size={15} /> Edit topic
            </Button>
          </Link>
        )}
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
        <AlertTriangle size={18} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Draft preview — not visible to students</p>
          <p className="mt-1 text-amber-100/80">
            {topic?.contentStatus === 'PUBLISHED'
              ? 'This topic is published. The preview shows the same content students receive.'
              : 'This content is unpublished. Only administrators can open this preview; public endpoints return 404.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Preview language
        </span>
        {PREVIEW_LANGUAGES.map((option) => (
          <button
            key={option.code}
            type="button"
            onClick={() => setLanguage(option.code)}
            aria-pressed={language === option.code}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              language === option.code
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100'
                : 'border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {preview.isLoading && <p className="text-sm text-slate-400">Loading preview…</p>}
      {preview.isError && (
        <p className="text-sm text-red-300">
          The preview could not be loaded. Only administrators can preview drafts.
        </p>
      )}

      {topic && (
        <Card>
          <CardBody className="space-y-5">
            <div dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
              <h2 className="text-xl font-semibold text-white">{topic.title}</h2>
              {topic.titleEn && topic.titleEn !== topic.title && (
                <p className="mt-1 text-xs text-slate-500">English: {topic.titleEn}</p>
              )}
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {typeof topic.description === 'string'
                  ? topic.description
                  : topic.description?.en || 'No description yet.'}
              </p>
            </div>

            <dl className="grid gap-3 border-t border-white/[0.07] pt-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">Anatomy system</dt>
                <dd className="mt-0.5 text-slate-200">{topic.system?.name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Difficulty</dt>
                <dd className="mt-0.5 text-slate-200">{topic.difficulty}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Published at</dt>
                <dd className="mt-0.5 text-slate-200">{formatAdminDate(meta.data?.publishedAt)}</dd>
              </div>
            </dl>

            {topic.localization && language !== 'en' && (
              <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
                {topic.localization.translation?.status === 'DRAFT' && (
                  <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10.5px] font-medium text-amber-100">
                    Draft translation
                  </span>
                )}
                {(topic.localization.fallbackFields ?? []).length > 0 && (
                  <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400">
                    Showing English for: {topic.localization.fallbackFields.join(', ')}
                  </span>
                )}
              </div>
            )}

            <div className="border-t border-white/[0.07] pt-5">
              {topic.lesson ? (
                <LessonRenderer
                  lesson={topic.lesson}
                  systemSlug={topic.system?.slug ?? null}
                  readOnlyQuiz
                />
              ) : (
                <p className="text-xs text-slate-500">
                  No structured lesson content has been authored for this topic yet. Add sections in
                  the lesson editor.
                </p>
              )}
            </div>

            <p className="flex items-center gap-2 text-[11px] text-slate-500">
              <Eye size={13} /> Rendered through the admin preview endpoint authenticated as an
              administrator.
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default AdminTopicPreviewPage;
