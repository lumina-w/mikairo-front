import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { isApiError } from '@/shared/api/problem';
import { Button } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { PasswordField, TextField } from '@/shared/ui/molecules/text-field';
import { AuthTemplate } from '@/shared/ui/templates/auth-template';
import { toast } from '@/shared/ui/organisms/toast-store';
import { GoogleButton, OrDivider } from './google-button';
import { LanguageSwitch } from './language-switch';
import { PendingDeletionDialog } from './pending-deletion-dialog';
import { loginSchema, type LoginValues } from './schemas';
import { useLogin, useResendVerification } from './use-auth';
import { isPendingDeletion } from './use-restore';
import { safeNext } from '@/shared/lib/safe-next';

/**
 * Sign in (artboards 3a to 3c, 3l): credentials error, the unverified account
 * path and an account pending deletion, which can cancel it (owner decision).
 */
export function LoginPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const login = useLogin();
  const resend = useResendVerification();
  const [problem, setProblem] = useState<
    'invalid' | 'unverified' | 'generic' | 'restoreExpired' | 'deletionKept' | null
  >(null);
  const [purgeAfter, setPurgeAfter] = useState<string | null>(null);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setProblem(null);
    try {
      const result = await login.mutateAsync(values);
      if (result.authenticated) void navigate(next, { replace: true });
      else if (result.pendingFlow === 'verify_email') setProblem('unverified');
      else setProblem('invalid');
    } catch (error) {
      if (isPendingDeletion(error) && isApiError(error) && error.purgeAfter) {
        setPurgeAfter(error.purgeAfter);
        return;
      }
      setProblem(isApiError(error) && error.status === 400 ? 'invalid' : 'generic');
    }
  });

  return (
    <AuthTemplate
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <div className="flex flex-col items-center gap-3">
          <p>
            {t('login.noAccount')}{' '}
            <Link to="/register" className="font-semibold">
              {t('login.createAccount')}
            </Link>
          </p>
          <LanguageSwitch />
        </div>
      }
    >
      {problem === 'invalid' ? (
        <Banner variant="error">{t('errors.invalidCredentials')}</Banner>
      ) : null}
      {problem === 'generic' ? <Banner variant="error">{t('errors.generic')}</Banner> : null}
      {problem === 'restoreExpired' ? (
        <Banner variant="warning">{t('restore.expired')}</Banner>
      ) : null}
      {problem === 'deletionKept' ? <Banner variant="info">{t('restore.kept')}</Banner> : null}
      {problem === 'unverified' ? (
        <Banner
          variant="warning"
          action={{
            label: t('errors.resendLink'),
            onClick: () => void resend.mutateAsync().then(() => toast.success(t('verify.resent'))),
          }}
        >
          {t('errors.unverified', { email: form.getValues('email') })}
        </Banner>
      ) : null}
      <GoogleButton next={next} />
      <OrDivider />
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <TextField
          label={t('login.email')}
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message ? t(`errors.${errors.email.message}`) : undefined}
          {...form.register('email')}
        />
        <PasswordField
          label={t('login.password')}
          autoComplete="current-password"
          error={errors.password?.message ? t(`errors.${errors.password.message}`) : undefined}
          {...form.register('password')}
        />
        <Link to="/forgot-password" className="self-end text-sm font-semibold">
          {t('login.forgot')}
        </Link>
        <Button type="submit" size={48} fullWidth loading={login.isPending}>
          {t('login.submit')}
        </Button>
      </form>
      <PendingDeletionDialog
        purgeAfter={purgeAfter}
        onRestored={() => void navigate(next, { replace: true })}
        onExpired={() => {
          setPurgeAfter(null);
          setProblem('restoreExpired');
        }}
        onExit={() => {
          setPurgeAfter(null);
          setProblem('deletionKept');
        }}
      />
    </AuthTemplate>
  );
}
