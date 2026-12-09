import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '../common';
import { Dialog } from './Controls';
import {
  useAdminTopicValidation,
  usePublishAdminTopic,
} from '../../hooks/queries/useAdminTopics';
import { missingTranslationsLabel } from '../../lib/adminTopics';
import type { AdminTopicSummary } from '../../types';

interface PublishDialogProps {
  topic: AdminTopicSummary | null;
  onClose: () => void;
  onPublished?: (message: string) => void;
}

/**
 * Publication confirmation.
 *
 * Opens with the server's publish-readiness report, so the administrator sees
 * the required-field issues and the missing translations *before* confirming.
 * The publish button is disabled while any blocker remains; the API re-runs the
 * same validation, so this is a preview and not the authority.
 */
export const PublishDialog = ({ topic, onClose, onPublished }: PublishDialogProps) => {
  // The error is scoped to the topic it came from, so opening the dialog for a
  // different topic never shows a stale failure.
  const [error, setError] = useState<{ topicId: string; message: string } | null>(null);
  const validation = useAdminTopicValidation(topic?.id, !!topic);
  const publish = usePublishAdminTopic();

  const confirm = async () => {
    if (!topic) return;
    setError(null);
    try {
      await publish.mutateAsync(topic.id);
      onPublished?.(`"${topic.title}" is now published.`);
      onClose();
    } catch (caught) {
      const message =
        (caught as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'The topic could not be published.';
      setError({ topicId: topic.id, message });
    }
  };

  const shownError = error && topic && error.topicId === topic.id ? error.message : null;

  const data = validation.data;
  const canPublish = data?.canPublish === true;

  return (
    <Dialog
      open={!!topic}
      title="Publish topic"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={confirm}
            disabled={!canPublish}
            isLoading={publish.isPending}
          >
            Publish
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-slate-300">
        <p>
          Publishing makes <span className="font-semibold text-white">{topic?.title}</span> visible to
          students and in search. Drafts are otherwise private to administrators.
        </p>

        {validation.isLoading && <p className="text-slate-400">Checking publication requirements…</p>}

        {validation.isError && (
          <p className="text-red-300">The publication check could not be loaded.</p>
        )}

        {data && (
          <>
            {data.issues.length > 0 ? (
              <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-3">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-200">
                  <AlertTriangle size={14} /> Blocking issues
                </p>
                <ul className="list-disc space-y-1 ps-5 text-red-100">
                  {data.issues.map((issue) => (
                    <li key={`${issue.field}-${issue.message}`}>
                      {issue.message} <span className="text-red-300/70">({issue.field})</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-emerald-100">
                <CheckCircle2 size={15} /> Required content is complete.
              </p>
            )}

            {data.warnings.length > 0 && (
              <div className="rounded-xl border border-amber-300/25 bg-amber-400/10 p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-100">
                  Warnings
                </p>
                <ul className="list-disc space-y-1 ps-5 text-amber-100/90">
                  {data.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs text-slate-400">
              {missingTranslationsLabel(data.missingTranslations)} — translations are optional for
              publication and are never marked reviewed automatically.
            </p>
          </>
        )}

        {shownError && <p className="text-red-300">{shownError}</p>}
      </div>
    </Dialog>
  );
};
