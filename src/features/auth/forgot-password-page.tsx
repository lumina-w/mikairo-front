import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { TextField } from '@/shared/ui/molecules/text-field';
import { AuthTemplate } from '@/shared/ui/templates/auth-template';
import { recoverSchema, type RecoverValues } from './schemas';
import { usePasswordRequest } from './use-auth';

/** Recover (3f): the success message never reveals whether the account exists. */
export function ForgotPasswordPage() {
  const { t } = useTranslation('auth');
  const request = usePasswordRequest();
  const form = useForm<RecoverValues>({
    resolver: zodResolver(recoverSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });
  const error = form.formState.errors.email?.message;
  return (
    <AuthTemplate
      title={t('recover.title')}
      subtitle={t('recover.subtitle')}
      footer={
        <Link to="/login" className="font-semibold">
          {t('recover.backToLogin')}
        </Link>
      }
    >
      {request.isSuccess ? <Banner variant="info">{t('recover.sent')}</Banner> : null}
      {request.isError ? <Banner variant="error">{t('errors.generic')}</Banner> : null}
      <form
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit((values) => request.mutate(values.email))(event)
        }
        className="flex flex-col gap-4"
      >
        <TextField
          label={t('login.email')}
          type="email"
          autoComplete="email"
          error={error ? t(`errors.${error}`) : undefined}
          {...form.register('email')}
        />
        <Button type="submit" size={48} fullWidth loading={request.isPending}>
          {t('recover.submit')}
        </Button>
      </form>
    </AuthTemplate>
  );
}
