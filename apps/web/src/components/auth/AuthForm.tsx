import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ChevronDown, Eye, EyeOff, Loader2, Lock } from 'lucide-react';

const inputBase =
  'w-full min-h-[46px] rounded-xl border bg-[#061427]/85 px-3.5 py-2.5 text-sm text-white transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-slate-500 focus:outline-none';

const inputIdle =
  'border-white/[0.12] hover:border-white/20 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 focus:bg-[#07182e]';

const inputInvalid =
  'border-rose-400/55 hover:border-rose-400/70 focus:border-rose-400/75 focus:ring-2 focus:ring-rose-400/15';

const labelClass = 'mb-1.5 block text-[12.5px] font-medium text-slate-300';

const iconClass =
  'pointer-events-none absolute inset-y-0 start-3 flex items-center text-slate-500 transition-colors duration-200';

interface FieldChrome {
  label: string;
  error?: string;
  icon: ReactNode;
  id?: string;
}

/** Reserved error row: validation messages never shift the form. */
const ErrorRow = ({ id, message }: { id: string; message?: string }) => (
  <p id={id} aria-live="polite" className="mt-1 min-h-[15px] text-[11px] leading-[15px] text-rose-300">
    {message ?? ''}
  </p>
);

export interface AuthFieldProps extends FieldChrome, InputHTMLAttributes<HTMLInputElement> {
  trailing?: ReactNode;
}

export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ label, error, icon, trailing, id, className = '', ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div>
        <label htmlFor={inputId} className={labelClass}>
          {label}
        </label>
        <div className="relative">
          <span aria-hidden className={iconClass}>
            {icon}
          </span>
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${inputId}-error`}
            className={`${inputBase} ps-10 ${trailing ? 'pe-12' : ''} ${
              error ? inputInvalid : inputIdle
            } ${className}`}
            {...props}
          />
          {trailing && <div className="absolute inset-y-0 end-1.5 flex items-center">{trailing}</div>}
        </div>
        <ErrorRow id={`${inputId}-error`} message={error} />
      </div>
    );
  }
);
AuthField.displayName = 'AuthField';

interface PasswordFieldProps extends Omit<AuthFieldProps, 'type' | 'icon' | 'trailing'> {
  /** Rendered between the input and its error row. */
  strength?: ReactNode;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ label, error, id, strength, ...props }, ref) => {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div>
        <label htmlFor={inputId} className={labelClass}>
          {label}
        </label>
        <div className="relative">
          <span aria-hidden className={iconClass}>
            <Lock size={15} />
          </span>
          <input
            ref={ref}
            id={inputId}
            type={visible ? 'text' : 'password'}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${inputId}-error`}
            className={`${inputBase} ps-10 pe-12 ${error ? inputInvalid : inputIdle}`}
            {...props}
          />
          <div className="absolute inset-y-0 end-1.5 flex items-center">
            <button
              type="button"
              onClick={() => setVisible((value) => !value)}
              aria-pressed={visible}
              aria-label={visible ? t('authPage.hidePassword') : t('authPage.showPassword')}
              title={visible ? t('authPage.hidePassword') : t('authPage.showPassword')}
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition-colors duration-200 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {strength}
        <ErrorRow id={`${inputId}-error`} message={error} />
      </div>
    );
  }
);
PasswordField.displayName = 'PasswordField';

interface AuthSelectProps extends FieldChrome, SelectHTMLAttributes<HTMLSelectElement> {}

export const AuthSelect = forwardRef<HTMLSelectElement, AuthSelectProps>(
  ({ label, error, icon, id, className = '', children, ...props }, ref) => {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
      <div>
        <label htmlFor={selectId} className={labelClass}>
          {label}
        </label>
        <div className="relative">
          <span aria-hidden className={iconClass}>
            {icon}
          </span>
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${selectId}-error`}
            className={`${inputBase} cursor-pointer appearance-none ps-10 pe-10 ${
              error ? inputInvalid : inputIdle
            } ${className}`}
            {...props}
          >
            {children}
          </select>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-slate-500"
          >
            <ChevronDown size={15} />
          </span>
        </div>
        <ErrorRow id={`${selectId}-error`} message={error} />
      </div>
    );
  }
);
AuthSelect.displayName = 'AuthSelect';

const STRENGTH_KEYS = ['strengthWeak', 'strengthFair', 'strengthGood', 'strengthStrong'] as const;
const STRENGTH_COLORS = ['bg-rose-400', 'bg-amber-400', 'bg-cyan-400', 'bg-emerald-400'] as const;

/** 1–4, based on length and character variety. */
const passwordScore = (value: string) => {
  if (!value) return 0;
  let score = value.length >= 8 ? 1 : 0;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.max(1, Math.min(4, score));
};

/** Fixed-height meter so typing never reflows the form. */
export const PasswordStrength = ({ value }: { value: string }) => {
  const { t } = useTranslation();
  const score = passwordScore(value);

  return (
    <div className="mt-1 flex h-4 items-center gap-1.5" aria-hidden={score === 0}>
      {[0, 1, 2, 3].map((index) => (
        <span
          key={index}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            score > index ? STRENGTH_COLORS[score - 1] : 'bg-white/10'
          }`}
        />
      ))}
      <span className="w-[58px] shrink-0 text-end text-[10px] font-medium leading-none text-slate-400">
        {score > 0 ? t(`authPage.${STRENGTH_KEYS[score - 1]}`) : ''}
      </span>
      <span className="sr-only">
        {score > 0 ? `${t('authPage.strengthLabel')}: ${t(`authPage.${STRENGTH_KEYS[score - 1]}`)}` : ''}
      </span>
    </div>
  );
};

export const FormAlert = ({ children }: { children: ReactNode }) => (
  <div
    role="alert"
    className="auth-rise mb-4 flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] leading-snug text-rose-100"
  >
    <AlertCircle size={15} className="mt-0.5 shrink-0 text-rose-300" />
    <span>{children}</span>
  </div>
);

interface AuthSubmitProps {
  pending: boolean;
  label: string;
  pendingLabel: string;
}

export const AuthSubmit = ({ pending, label, pendingLabel }: AuthSubmitProps) => (
  <button
    type="submit"
    disabled={pending}
    aria-busy={pending}
    className="auth-press group mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#0891b2] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 transition-all hover:from-[#2563eb] hover:via-[#2f7ff0] hover:to-[#22d3ee] hover:shadow-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071427] disabled:cursor-not-allowed disabled:opacity-70"
  >
    {pending ? (
      <>
        <Loader2 size={16} className="animate-spin" />
        {pendingLabel}
      </>
    ) : (
      label
    )}
  </button>
);
