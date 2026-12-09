import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthSubmit, FormAlert, PasswordField } from '../components/auth/AuthForm';

const loginSchema = z.object({
  email: z.string().min(1, 'errors.emailRequired').email('errors.emailInvalid'),
  password: z.string().min(1, 'errors.passwordRequired'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const SUPPORT_EMAIL = 'support@anatomy-ai.com';

export const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login.mutateAsync(data);
      navigate('/dashboard');
    } catch {
      // Rendered from the mutation state below.
    }
  };

  const fieldError = (message?: string) => (message ? t(`authPage.${message}`) : undefined);

  const requestError = login.error as { response?: { status?: number } } | null;
  const errorMessage = requestError
    ? requestError.response?.status === 401
      ? t('auth.invalidCredentials')
      : t('authPage.errors.loginFailed')
    : null;

  return (
    <AuthShell
      headline={t('authPage.loginHeadline')}
      headlineAccent={t('authPage.loginHeadlineAccent')}
      heroText={t('authPage.loginHeroText')}
    >
      <h2 className="text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[24px]">
        {t('authPage.signInHeading')}
      </h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
        {t('authPage.signInSubtitle')}
      </p>

      {errorMessage && <div className="mt-4"><FormAlert>{errorMessage}</FormAlert></div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-2.5">
        <div className="auth-rise" style={{ ['--auth-delay' as string]: '380ms' }}>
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

        <div className="auth-rise" style={{ ['--auth-delay' as string]: '450ms' }}>
          <PasswordField
            label={t('common.password')}
            autoComplete="current-password"
            placeholder="••••••••"
            error={fieldError(errors.password?.message)}
            {...register('password')}
          />

          <div className="-mt-0.5 flex justify-end">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="rounded text-[11.5px] font-medium text-cyan-300/90 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
            >
              {t('auth.forgotPassword')}
            </a>
          </div>
        </div>

        <div className="auth-rise pt-1" style={{ ['--auth-delay' as string]: '520ms' }}>
          <AuthSubmit
            pending={login.isPending}
            label={t('common.login')}
            pendingLabel={t('authPage.signingIn')}
          />
        </div>
      </form>

      <p
        className="auth-rise mt-5 text-center text-[12.5px] text-slate-400"
        style={{ ['--auth-delay' as string]: '600ms' }}
      >
        {t('auth.noAccount')}{' '}
        <Link
          to="/register"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
        >
          {t('auth.registerTitle')}
        </Link>
      </p>
    </AuthShell>
  );
};
