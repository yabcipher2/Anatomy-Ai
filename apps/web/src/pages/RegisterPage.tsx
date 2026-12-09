import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@anatomy-ai/i18n';
import { Languages, Mail, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthShell } from '../components/auth/AuthShell';
import {
  AuthField,
  AuthSelect,
  AuthSubmit,
  FormAlert,
  PasswordField,
  PasswordStrength,
} from '../components/auth/AuthForm';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'errors.nameShort'),
    email: z.string().min(1, 'errors.emailRequired').email('errors.emailInvalid'),
    password: z.string().min(8, 'errors.passwordShort'),
    confirmPassword: z.string().min(1, 'errors.confirmRequired'),
    preferredLanguage: z.string().min(2),
    acceptTerms: z.boolean().refine((value) => value === true, {
      message: 'errors.termsRequired',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'errors.confirmMismatch',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();

  const currentLanguage = i18n.language?.split('-')[0] ?? 'en';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      preferredLanguage: currentLanguage,
      acceptTerms: false,
    },
  });

  const password = useWatch({ control, name: 'password' });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser.mutateAsync({
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        password: data.password,
        preferredLanguage: data.preferredLanguage,
      });
      navigate('/dashboard');
    } catch {
      // Rendered from the mutation state below.
    }
  };

  const fieldError = (message?: string) => (message ? t(`authPage.${message}`) : undefined);

  const requestError = registerUser.error as { response?: { status?: number } } | null;
  const errorMessage = requestError
    ? requestError.response?.status === 409
      ? t('authPage.errors.accountExists')
      : t('authPage.errors.registerFailed')
    : null;

  return (
    <AuthShell
      headline={t('authPage.registerHeadline')}
      headlineAccent={t('authPage.registerHeadlineAccent')}
      heroText={t('authPage.registerHeroText')}
    >
      <h2 className="text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[24px]">
        {t('authPage.registerHeading')}
      </h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
        {t('authPage.registerSubtitle')}
      </p>

      {errorMessage && <div className="mt-4"><FormAlert>{errorMessage}</FormAlert></div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-2.5">
        <div className="auth-rise" style={{ ['--auth-delay' as string]: '340ms' }}>
          <AuthField
            label={t('common.fullName')}
            icon={<User size={15} />}
            type="text"
            autoComplete="name"
            placeholder={t('authPage.fullNamePlaceholder')}
            error={fieldError(errors.fullName?.message)}
            {...register('fullName')}
          />
        </div>

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '400ms' }}>
          <AuthField
            label={t('common.email')}
            icon={<Mail size={15} />}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="student@example.com"
            error={fieldError(errors.email?.message)}
            {...register('email')}
          />
        </div>

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '460ms' }}>
          <PasswordField
            label={t('common.password')}
            autoComplete="new-password"
            placeholder={t('authPage.passwordPlaceholder')}
            error={fieldError(errors.password?.message)}
            strength={<PasswordStrength value={password} />}
            {...register('password')}
          />
        </div>

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '520ms' }}>
          <PasswordField
            label={t('authPage.confirmPassword')}
            autoComplete="new-password"
            placeholder="••••••••"
            error={fieldError(errors.confirmPassword?.message)}
            {...register('confirmPassword')}
          />
        </div>

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '580ms' }}>
          <AuthSelect
            label={t('authPage.preferredLanguage')}
            icon={<Languages size={15} />}
            error={fieldError(errors.preferredLanguage?.message)}
            {...register('preferredLanguage')}
          >
            {supportedLanguages.map((language) => (
              <option key={language.code} value={language.code} className="bg-[#071427] text-white">
                {language.nativeName}
              </option>
            ))}
          </AuthSelect>
        </div>

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '640ms' }}>
          <label
            htmlFor="accept-terms"
            className="flex cursor-pointer items-start gap-2.5 rounded-lg py-1 text-[12px] leading-snug text-slate-400 transition-colors hover:text-slate-300"
          >
            <input
              id="accept-terms"
              type="checkbox"
              aria-invalid={errors.acceptTerms ? true : undefined}
              aria-describedby="accept-terms-error"
              className="mt-[1px] h-4 w-4 shrink-0 cursor-pointer rounded border-white/25 bg-[#061427] accent-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
              {...register('acceptTerms')}
            />
            <span>{t('authPage.termsLabel')}</span>
          </label>

          <div className="ms-[26px] flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            <Link
              to="/#about"
              className="text-slate-500 underline-offset-2 transition-colors hover:text-cyan-300 hover:underline"
            >
              {t('landing.footerTerms')}
            </Link>
            <span aria-hidden className="h-2.5 w-px bg-white/15" />
            <Link
              to="/#about"
              className="text-slate-500 underline-offset-2 transition-colors hover:text-cyan-300 hover:underline"
            >
              {t('landing.footerPrivacy')}
            </Link>
          </div>

          <p
            id="accept-terms-error"
            aria-live="polite"
            className="ms-[26px] mt-1 min-h-[15px] text-[11px] leading-[15px] text-rose-300"
          >
            {fieldError(errors.acceptTerms?.message) ?? ''}
          </p>
        </div>

        <div className="auth-rise pt-1" style={{ ['--auth-delay' as string]: '700ms' }}>
          <AuthSubmit
            pending={registerUser.isPending}
            label={t('auth.registerTitle')}
            pendingLabel={t('authPage.creatingAccount')}
          />
        </div>
      </form>

      <p
        className="auth-rise mt-5 text-center text-[12.5px] text-slate-400"
        style={{ ['--auth-delay' as string]: '760ms' }}
      >
        {t('auth.hasAccount')}{' '}
        <Link
          to="/login"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
        >
          {t('common.login')}
        </Link>
      </p>
    </AuthShell>
  );
};
