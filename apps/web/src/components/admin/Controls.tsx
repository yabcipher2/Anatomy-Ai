import React from 'react';
import type { ContentStatus } from '../../types';

/**
 * Small admin-only form primitives.
 *
 * The shared design-system components cover buttons, cards, inputs and badges;
 * the admin editor also needs a select, a textarea, a dialog shell and a status
 * pill, so they live here instead of widening the student components.
 */

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const Field = ({ label, htmlFor, hint, error, children, className = '' }: FieldProps) => (
  <div className={`space-y-1.5 ${className}`.trim()}>
    <label htmlFor={htmlFor} className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
      {label}
    </label>
    {children}
    {error ? (
      <p className="text-xs text-red-300">{error}</p>
    ) : hint ? (
      <p className="text-xs text-slate-500">{hint}</p>
    ) : null}
  </div>
);

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', error = false, children, ...props }, ref) => (
    <select
      ref={ref}
      className={`h-11 w-full rounded-lg border bg-[#0b1a30] px-3 text-sm text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${
        error ? 'border-red-500' : 'border-white/10 hover:border-white/20 focus:border-cyan-400/60'
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', error = false, ...props }, ref) => (
    <textarea
      ref={ref}
      className={`w-full rounded-lg border bg-white/[0.04] px-3 py-2 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${
        error ? 'border-red-500' : 'border-white/10 hover:border-white/20 focus:border-cyan-400/60'
      } ${className}`.trim()}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

const STATUS_STYLES: Record<ContentStatus, string> = {
  DRAFT: 'border-amber-300/30 bg-amber-400/10 text-amber-100',
  REVIEW: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-100',
  APPROVED: 'border-blue-300/30 bg-blue-400/10 text-blue-100',
  PUBLISHED: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100',
  ARCHIVED: 'border-slate-400/30 bg-slate-400/10 text-slate-300',
};

export const StatusPill = ({ status }: { status: ContentStatus }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT}`}
  >
    {status}
  </span>
);

export interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Dialog = ({ open, title, onClose, children, footer }: DialogProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#020617]/80 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0a1730] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-white/[0.07] px-5 py-3">{footer}</div>
        )}
      </div>
    </div>
  );
};
