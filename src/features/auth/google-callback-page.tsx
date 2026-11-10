import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { env } from '@/app/env/env';
import { isApiError } from '@/shared/api/problem';
import { safeNext } from '@/shared/lib/safe-next';
import { Button } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { TextField } from '@/shared/ui/molecules/text-field';
import { AuthTemplate } from '@/shared/ui/templates/auth-template';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { ConsentFields } from './consent-fields';
import { consentParams, providerSignupSchema, type ProviderSignupValues } from './schemas';
import { useAuthSession, useProviderSignup } from './use-auth';

/**
 * Google returns here. A known account goes on to `next`; a new one is in the
 * `provider_signup` flow and completes its name and the same consents as the
 * email signup before it exists (composed from the register form pieces).
 */
export function GoogleCallbackPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const providerError = params.has('error');
  const session = useAuthSession();
  const signup = useProviderSignup();
  const [failed, setFailed] = useState(false);
  const form = useForm<ProviderSignupValues>({
    resolver: zodResolver(providerSignupSchema),
    mode: 'onTouched',
    defaultValues: { display_name: '' },
  });
  const { errors } = form.formState;
  const authenticated = session.data?.authenticated === true;

  useEffect(() => {
    if (authenticated && !providerError) void navigate(next, { replace: true });
  }, [authenticated, providerError, navigate, next]);

  const onSubmit = form.handleSubmit(async (values) => {
    setFailed(false);
    try {
      const result = await signup.mutateAsync(values);
      if (result.authenticated) void navigate('/welcome/1', { replace: true });
      else if (result.pendingFlow === 'verify_email')
        void navigate('/verify-email', { replace: true });
      else setFailed(true);
    } catch (error) {
      if (isApiError(error)) {
        for (const [field, list] of Object.entries(error.fieldErrors)) {
          if (field === 'display_name') form.setError(field, { message: list[0]?.message });
          const consent = consentParams[field];
          if (consent) form.setError(consent, { message: list[0]?.message });
        }
      }
      setFailed(true);
    }
  });

  if (session.isPending || (authenticated && !providerError)) return <PageSkeleton />;

  if (providerError || session.data?.pendingFlow !== 'provider_signup') {
    return (
      <AuthTemplate title={t('login.title')}>
        <Banner variant="error">{t('google.failed')}</Banner>
        <Link to="/login" className="self-center text-sm font-semibold">
          {t('google.backToLogin')}
        </Link>
      </AuthTemplate>
    );
  }

  return (
    <AuthTemplate
      title={t('google.title')}
      subtitle={t('google.subtitle', { appName: env.appName })}
    >
      {failed && !Object.keys(errors).length ? (
        <Banner variant="error">{t('google.failed')}</Banner>
      ) : null}
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <TextField
          label={t('register.name')}
          autoComplete="name"
          error={
            errors.display_name?.message
              ? t(`errors.${errors.display_name.message}`, errors.display_name.message)
              : undefined
          }
          {...form.register('display_name')}
        />
        <ConsentFields
          terms={form.register('terms')}
          sensitive={form.register('sensitive_data_consent')}
          termsError={Boolean(errors.terms)}
          sensitiveError={Boolean(errors.sensitive_data_consent)}
        />
        <Button type="submit" size={48} fullWidth loading={signup.isPending}>
          {t('google.submit')}
        </Button>
      </form>
    </AuthTemplate>
  );
}
