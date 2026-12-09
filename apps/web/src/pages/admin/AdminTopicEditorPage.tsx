import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Eye, Globe2, Save } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, Input } from '../../components/common';
import { Dialog, Field, Select, StatusPill, Textarea } from '../../components/admin/Controls';
import { PublishDialog } from '../../components/admin/PublishDialog';
import {
  useAdminTopic,
  useCreateAdminTopic,
  usePublishAdminTopic,
  useUnpublishAdminTopic,
  useUpdateAdminTopic,
} from '../../hooks/queries/useAdminTopics';
import { useSystems } from '../../hooks/queries/useSystems';
import {
  ADMIN_TRANSLATION_LOCALES,
  apiErrorMessage,
  buildTopicPayload,
  emptyTopicEditorState,
  formatAdminDate,
  hasErrors,
  missingTranslationsLabel,
  topicToEditorState,
  translationProgressLabel,
  translationStateLabel,
  updateLocaleField,
  validateEditorState,
  type EditorFieldErrors,
  type LocaleFormState,
  type TopicEditorState,
} from '../../lib/adminTopics';
import type { AdminTopicDetail } from '../../types';

/**
 * Create / edit one anatomy topic.
 *
 * English is the canonical record (`title`, `description.en`); the other five
 * languages are drafts. Saving never changes publication state — the topics
 * API rejects any attempt to smuggle `contentStatus` into an edit, and publish /
 * unpublish are separate confirmed actions. Reviewing a translation always
 * needs an explicit review date, and editing translated text clears it.
 */
export const AdminTopicEditorPage = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const isNew = !topicId;

  const topic = useAdminTopic(isNew ? undefined : topicId);
  const systems = useSystems({ take: 50 });
  const create = useCreateAdminTopic();
  const update = useUpdateAdminTopic(topicId);
  const publish = usePublishAdminTopic();
  const unpublish = useUnpublishAdminTopic();

  const [form, setForm] = useState<TopicEditorState>(emptyTopicEditorState);
  const [errors, setErrors] = useState<EditorFieldErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [unpublishOpen, setUnpublishOpen] = useState(false);
  const hydrated = useRef<string | null>(null);

  // Hydrate once per topic so a refetch cannot overwrite what is being typed.
  useEffect(() => {
    if (!topic.data) return;
    if (hydrated.current === topic.data.id) return;
    hydrated.current = topic.data.id;
    setForm(topicToEditorState(topic.data));
  }, [topic.data]);

  const setField = <K extends keyof TopicEditorState>(key: K, value: TopicEditorState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const setLocale = (
    code: string,
    change: (locale: LocaleFormState) => LocaleFormState
  ) => {
    setForm((current) => ({
      ...current,
      locales: {
        ...current.locales,
        [code]: change(current.locales[code]),
      },
    }));
  };

  const save = async () => {
    setError(null);
    setNotice(null);
    const validation = validateEditorState(form, { requireSlug: isNew });
    setErrors(validation);
    if (hasErrors(validation)) return;

    const payload = buildTopicPayload(form, { includeSlug: isNew });
    try {
      if (isNew) {
        const created = await create.mutateAsync(payload);
        navigate(`/admin/topics/${created.id}/edit`, { replace: true });
        return;
      }
      const saved = await update.mutateAsync(payload);
      setForm(topicToEditorState(saved));
      setNotice('Changes saved. The topic stayed in its current publication state.');
    } catch (caught) {
      setError(apiErrorMessage(caught, 'The topic could not be saved.'));
    }
  };

  const confirmUnpublish = async () => {
    if (!topicId) return;
    try {
      await unpublish.mutateAsync(topicId);
      setUnpublishOpen(false);
      setNotice('The topic is now a draft.');
    } catch (caught) {
      setUnpublishOpen(false);
      setError(apiErrorMessage(caught, 'The topic could not be unpublished.'));
    }
  };

  if (!isNew && topic.isLoading) {
    return <p className="text-sm text-slate-400">Loading topic…</p>;
  }

  if (!isNew && topic.isError) {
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

  const detail: AdminTopicDetail | undefined = topic.data;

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
          <h1 className="mt-2 truncate text-2xl font-semibold text-white">
            {isNew ? 'New topic' : form.title || 'Untitled topic'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isNew
              ? 'Creates a DRAFT topic. Nothing is visible to students until it is published.'
              : `Slug ${form.slug} · created ${formatAdminDate(detail?.createdAt)}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isNew && detail && (
            <Link to={`/admin/topics/${detail.id}/lesson`}>
              <Button variant="secondary" size="sm">
                <BookOpen size={15} /> Lesson content
              </Button>
            </Link>
          )}
          {!isNew && detail && (
            <Link to={`/admin/topics/${detail.id}/preview`}>
              <Button variant="secondary" size="sm">
                <Eye size={15} /> Preview
              </Button>
            </Link>
          )}
          <Button variant="primary" size="sm" onClick={save} isLoading={create.isPending || update.isPending}>
            <Save size={15} /> {isNew ? 'Create draft' : 'Save changes'}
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
        <div role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-100">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-white">English (canonical)</h2>
              <p className="mt-1 text-xs text-slate-400">
                The English record is the source of truth. Translations never overwrite it.
              </p>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <label
                  htmlFor="topic-title"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  English title
                </label>
                <Input
                  id="topic-title"
                  value={form.title}
                  onChange={(event) => setField('title', event.target.value)}
                  error={errors.title}
                  placeholder="e.g. Axial Skeleton"
                  maxLength={200}
                />
              </div>

              {isNew && (
                <div>
                  <label
                    htmlFor="topic-slug"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Slug
                  </label>
                  <Input
                    id="topic-slug"
                    value={form.slug}
                    onChange={(event) => setField('slug', event.target.value)}
                    error={errors.slug}
                    placeholder="axial-skeleton"
                    maxLength={120}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Lowercase letters, numbers and hyphens. The slug is fixed after creation.
                  </p>
                </div>
              )}

              <Field
                label="English description"
                htmlFor="topic-description-en"
                error={errors.descriptionEn}
                hint="Required before the topic can be published."
              >
                <Textarea
                  id="topic-description-en"
                  rows={4}
                  value={form.descriptionEn}
                  onChange={(event) => setField('descriptionEn', event.target.value)}
                  error={!!errors.descriptionEn}
                  maxLength={5000}
                />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Globe2 size={16} className="text-cyan-300" /> Translations
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Optional for publication. A translation counts as reviewed only with a review
                  date, and editing the text clears that date.
                </p>
              </div>
              {detail && (
                <p className="text-xs text-slate-400">
                  {translationProgressLabel(detail.translations)}
                </p>
              )}
            </CardHeader>
            <CardBody className="space-y-4">
              {ADMIN_TRANSLATION_LOCALES.map(({ code, englishName, nativeName, rtl }) => {
                const locale = form.locales[code];
                const stored = detail?.translations.locales[code];
                return (
                  <div
                    key={code}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={code}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {englishName}{' '}
                        <span className="text-xs font-normal text-slate-400">{nativeName}</span>
                      </p>
                      {stored && (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            stored.state === 'REVIEWED'
                              ? 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100'
                              : stored.state === 'DRAFT'
                                ? 'border-amber-300/30 bg-amber-400/10 text-amber-100'
                                : 'border-white/10 bg-white/[0.04] text-slate-400'
                          }`}
                        >
                          {translationStateLabel(stored.state)}
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 text-start" dir="ltr">
                      <Field label={`${englishName} title`} htmlFor={`topic-title-${code}`}>
                        <Input
                          id={`topic-title-${code}`}
                          dir={rtl ? 'rtl' : 'ltr'}
                          lang={code}
                          value={locale.title}
                          onChange={(event) =>
                            setLocale(code, (current) =>
                              updateLocaleField(current, 'title', event.target.value)
                            )
                          }
                          maxLength={200}
                        />
                      </Field>

                      <Field label={`${englishName} description`} htmlFor={`topic-description-${code}`}>
                        <Textarea
                          id={`topic-description-${code}`}
                          dir={rtl ? 'rtl' : 'ltr'}
                          lang={code}
                          rows={3}
                          value={locale.description}
                          onChange={(event) =>
                            setLocale(code, (current) =>
                              updateLocaleField(current, 'description', event.target.value)
                            )
                          }
                          maxLength={5000}
                        />
                      </Field>

                      <div className="flex flex-wrap items-end gap-3">
                        <Field
                          label="Reviewed on"
                          htmlFor={`topic-review-${code}`}
                          hint="Leave empty for an unreviewed draft."
                          className="min-w-[180px]"
                        >
                          <input
                            id={`topic-review-${code}`}
                            type="date"
                            value={locale.reviewDate}
                            onChange={(event) =>
                              setLocale(code, (current) => ({
                                ...current,
                                reviewDate: event.target.value,
                              }))
                            }
                            className="h-11 w-full rounded-lg border border-white/10 bg-[#0b1a30] px-3 text-sm text-slate-100 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                          />
                        </Field>
                        {!locale.title.trim() && !locale.description.trim() && (
                          <p className="pb-2 text-xs text-slate-500">No translation entered.</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-white">Publication</h2>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status</span>
                <StatusPill status={detail?.contentStatus ?? 'DRAFT'} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Published</span>
                <span className="text-xs text-slate-300">
                  {formatAdminDate(detail?.publishedAt)}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Saving edits never changes the publication state.
              </p>

              {detail?.contentStatus === 'PUBLISHED' ? (
                <Button variant="secondary" size="sm" fullWidth onClick={() => setUnpublishOpen(true)}>
                  Unpublish
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  disabled={isNew}
                  onClick={() => setPublishOpen(true)}
                >
                  Publish…
                </Button>
              )}
              {isNew && (
                <p className="text-xs text-slate-500">Create the draft first, then publish it.</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-white">Classification</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Field label="Anatomy system" htmlFor="topic-system" error={errors.systemId}>
                <Select
                  id="topic-system"
                  value={form.systemId}
                  onChange={(event) => setField('systemId', event.target.value)}
                  error={!!errors.systemId}
                >
                  <option value="">Select a system</option>
                  {(systems.data?.systems ?? []).map((system) => (
                    <option key={system.id} value={system.id}>
                      {system.name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Difficulty" htmlFor="topic-difficulty">
                <Select
                  id="topic-difficulty"
                  value={form.difficulty}
                  onChange={(event) => setField('difficulty', event.target.value)}
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </Select>
              </Field>

              <Field label="Sort order" htmlFor="topic-sort-order">
                <Input
                  id="topic-sort-order"
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(event) => setField('sortOrder', Number(event.target.value))}
                />
              </Field>
            </CardBody>
          </Card>

          {detail && (
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-white">Translation status</h2>
              </CardHeader>
              <CardBody className="space-y-2 text-xs text-slate-400">
                <p>{translationProgressLabel(detail.translations)}</p>
                <p>{missingTranslationsLabel(detail.translations.missing)}</p>
                <ul className="space-y-1">
                  {ADMIN_TRANSLATION_LOCALES.map(({ code, nativeName }) => (
                    <li key={code} className="flex items-center justify-between gap-2">
                      <span dir={code === 'ar' ? 'rtl' : 'ltr'}>{nativeName}</span>
                      <span className="text-slate-300">
                        {translationStateLabel(detail.translations.locales[code].state)}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      <PublishDialog
        topic={publishOpen && detail ? detail : null}
        onClose={() => setPublishOpen(false)}
        onPublished={(message) => {
          setNotice(message);
          void publish.reset();
        }}
      />

      <Dialog
        open={unpublishOpen}
        title="Unpublish topic"
        onClose={() => setUnpublishOpen(false)}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setUnpublishOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={confirmUnpublish} isLoading={unpublish.isPending}>
              Unpublish
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-300">
          The topic returns to DRAFT and is hidden from students, search and progress. Content and
          translations are kept.
        </p>
      </Dialog>
    </div>
  );
};

export default AdminTopicEditorPage;
