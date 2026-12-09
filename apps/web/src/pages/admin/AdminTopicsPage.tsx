import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Plus, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { Button, Card, CardBody } from '../../components/common';
import { Dialog, Select, StatusPill } from '../../components/admin/Controls';
import { PublishDialog } from '../../components/admin/PublishDialog';
import { useSystems } from '../../hooks/queries/useSystems';
import {
  useAdminTopics,
  useUnpublishAdminTopic,
} from '../../hooks/queries/useAdminTopics';
import {
  apiErrorMessage,
  formatAdminDate,
  localeNativeName,
  missingTranslationsLabel,
  translationProgressLabel,
} from '../../lib/adminTopics';
import type { AdminTopicSummary, ContentStatus } from '../../types';

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'REVIEW', label: 'In review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
];

/**
 * Administrator topic list.
 *
 * Unlike the public catalogue this view is explicitly allowed to show DRAFT and
 * ARCHIVED topics; publication state is a filter, not a gate. All data comes
 * from `/topics/admin/all`, which requires an ADMIN (or SUPER_ADMIN) token.
 */
export const AdminTopicsPage = () => {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [systemId, setSystemId] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [publishTarget, setPublishTarget] = useState<AdminTopicSummary | null>(null);
  const [unpublishTarget, setUnpublishTarget] = useState<AdminTopicSummary | null>(null);

  const systems = useSystems({ take: 50 });
  const topics = useAdminTopics({
    status: status || undefined,
    systemId: systemId || undefined,
    q: search || undefined,
    page,
    limit: 20,
  });
  const unpublish = useUnpublishAdminTopic();

  const confirmUnpublish = async () => {
    if (!unpublishTarget) return;
    try {
      await unpublish.mutateAsync(unpublishTarget.id);
      setNotice(`"${unpublishTarget.title}" was moved back to draft.`);
      setUnpublishTarget(null);
    } catch (error) {
      setNotice(apiErrorMessage(error, 'The topic could not be unpublished.'));
      setUnpublishTarget(null);
    }
  };

  const applyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const pagination = topics.data?.pagination;
  const rows = topics.data?.topics ?? [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300/80">
            <ShieldCheck size={14} /> Administration
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">Topic management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Drafts and published topics, their translations and publication state.
          </p>
        </div>
        <Link to="/admin/topics/new">
          <Button variant="primary" size="sm">
            <Plus size={16} /> New topic
          </Button>
        </Link>
      </header>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2.5 text-sm text-cyan-100"
        >
          {notice}
        </div>
      )}

      <Card>
        <CardBody className="space-y-4">
          <form onSubmit={applyFilters} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="admin-topic-search"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Search
              </label>
              <div className="relative">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 start-3 my-auto text-slate-500"
                />
                <input
                  id="admin-topic-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Title, slug or localized title"
                  className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] ps-9 pe-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                />
              </div>
            </div>

            <div className="w-[170px]">
              <label
                htmlFor="admin-topic-status"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Status
              </label>
              <Select
                id="admin-topic-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="w-[220px]">
              <label
                htmlFor="admin-topic-system"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Anatomy system
              </label>
              <Select
                id="admin-topic-system"
                value={systemId}
                onChange={(event) => {
                  setSystemId(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All systems</option>
                {(systems.data?.systems ?? []).map((system) => (
                  <option key={system.id} value={system.id}>
                    {system.name}
                  </option>
                ))}
              </Select>
            </div>

            <Button type="submit" variant="secondary" size="sm">
              Apply
            </Button>
          </form>

          {topics.isLoading && <p className="text-sm text-slate-400">Loading topics…</p>}

          {topics.isError && (
            <p className="text-sm text-red-300">Topics could not be loaded. Try again.</p>
          )}

          {!topics.isLoading && !topics.isError && rows.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
              No topics match these filters.
            </p>
          )}

          {rows.length > 0 && (
            <div className="-mx-2 overflow-x-auto">
              <table className="w-full min-w-[860px] border-separate border-spacing-y-1 text-sm">
                <thead>
                  <tr className="text-start text-[11px] uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-2 text-start font-semibold">Topic</th>
                    <th className="px-3 py-2 text-start font-semibold">System</th>
                    <th className="px-3 py-2 text-start font-semibold">Status</th>
                    <th className="px-3 py-2 text-start font-semibold">Translations</th>
                    <th className="px-3 py-2 text-start font-semibold">Last updated</th>
                    <th className="px-3 py-2 text-end font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((topic) => (
                    <tr key={topic.id} className="bg-white/[0.03] align-top">
                      <td className="rounded-s-xl px-3 py-3">
                        <p className="font-medium text-white">{topic.title}</p>
                        <p className="text-xs text-slate-500">{topic.slug}</p>
                      </td>
                      <td className="px-3 py-3 text-slate-300">{topic.system?.name ?? '—'}</td>
                      <td className="px-3 py-3">
                        <StatusPill status={topic.contentStatus as ContentStatus} />
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs text-slate-300">
                          {translationProgressLabel(topic.translations)}
                        </p>
                        <p className="mt-1 flex flex-wrap gap-1">
                          {topic.missingTranslations.length > 0 ? (
                            topic.missingTranslations.map((locale) => (
                              <span
                                key={locale}
                                className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-400"
                              >
                                {localeNativeName(locale)}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-emerald-300/80">
                              All languages present
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {missingTranslationsLabel(topic.missingTranslations)}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-400">
                        {formatAdminDate(topic.updatedAt)}
                        {topic.publishedAt && (
                          <span className="mt-1 block text-[10px] text-emerald-300/70">
                            Published {formatAdminDate(topic.publishedAt)}
                          </span>
                        )}
                      </td>
                      <td className="rounded-e-xl px-3 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Link
                            to={`/admin/topics/${topic.id}/edit`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          >
                            <Pencil size={13} /> Edit
                          </Link>
                          <Link
                            to={`/admin/topics/${topic.id}/preview`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          >
                            <Eye size={13} /> Preview
                          </Link>
                          {topic.contentStatus === 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => setUnpublishTarget(topic)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                            >
                              <RotateCcw size={13} /> Unpublish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPublishTarget(topic)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/30 px-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/10"
                            >
                              Publish
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination && pagination.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-400">
              <p>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} topics
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  Previous
                </Button>
                <span>
                  Page {pagination.page} of {Math.max(1, pagination.pages)}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasMore}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      <PublishDialog
        topic={publishTarget}
        onClose={() => setPublishTarget(null)}
        onPublished={(message) => setNotice(message)}
      />

      <Dialog
        open={!!unpublishTarget}
        title="Unpublish topic"
        onClose={() => setUnpublishTarget(null)}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setUnpublishTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={confirmUnpublish}
              isLoading={unpublish.isPending}
            >
              Unpublish
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-300">
          <span className="font-semibold text-white">{unpublishTarget?.title}</span> will return to
          DRAFT and disappear from the student catalogue, search and progress surfaces. Its content
          and translations are kept.
        </p>
      </Dialog>
    </div>
  );
};

export default AdminTopicsPage;
