import { useMutation } from '@tanstack/react-query';
import { Download, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { allauth } from '@/features/auth/allauth';
import { api, unwrap } from '@/shared/api/client';
import { newIdempotencyKey } from '@/shared/api/idempotency';
import { useOnline } from '@/shared/hooks/use-online';
import { formatInstant } from '@/shared/lib/dates';
import { wipeLocalData } from '@/shared/offline/db';
import { Button } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { PasswordField, TextField } from '@/shared/ui/molecules/text-field';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { Dialog } from '@/shared/ui/organisms/dialog';
import { toast } from '@/shared/ui/organisms/toast-store';

const POLL_MS = 3000;

/** Data export: request, poll until the archive is ready (202 then 200 zip), then download. */
function useExport() {
  const [exportId, setExportId] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'pending' | 'ready' | 'failed'>('idle');
  const [file, setFile] = useState<string | null>(null);
  const request = useMutation({
    mutationFn: () =>
      unwrap(
        api.POST('/me/export', { params: { header: { 'Idempotency-Key': newIdempotencyKey() } } }),
      ),
    onSuccess: (job) => {
      setExportId(job.id);
      setState('pending');
    },
    onError: () => setState('failed'),
  });
  useEffect(() => {
    if (!exportId || state !== 'pending') return;
    const poll = async () => {
      const { data, response } = await api.GET('/me/exports/{id}', {
        params: { path: { id: exportId } },
        parseAs: 'blob',
      });
      if (response.status === 200 && data) {
        setFile(URL.createObjectURL(data));
        setState('ready');
      } else if (response.status !== 202) setState('failed');
      else setState('pending');
    };
    const timer = window.setTimeout(() => void poll(), POLL_MS);
    return () => window.clearTimeout(timer);
  }, [exportId, state]);
  return { request, state, file };
}

/** Privacy (15g): export, policy and the two-step account deletion (reauthentication plus confirm_email). */
export function SettingsPrivacy() {
  const { t, i18n } = useTranslation(['settings', 'auth']);
  const navigate = useNavigate();
  const online = useOnline();
  const me = useMe();
  const exporter = useExport();
  const [step, setStep] = useState<0 | 1 | 2>(() => (window.location.hash === '#delete' ? 1 : 0));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const remove = useMutation({
    mutationFn: async () => {
      await allauth('POST', '/auth/browser/v1/auth/reauthenticate', { password });
      return unwrap(api.DELETE('/me', { body: { confirm_email: email.trim() } }));
    },
  });

  if (!online) return <Banner variant="offline">{t('common:onlineOnly')}</Banner>;
  const user = me.data;

  return (
    <div className="flex flex-col gap-6">
      <ListSection title={t('privacy.export')}>
        <ListRow
          icon={<Download size={18} strokeWidth={1.75} aria-hidden="true" />}
          title={t('privacy.export')}
          subtitle={
            exporter.state === 'pending'
              ? t('privacy.exportPending')
              : exporter.state === 'ready'
                ? t('privacy.exportReady')
                : t('privacy.exportHelp')
          }
          trailing={
            exporter.state === 'ready' && exporter.file ? (
              <a
                href={exporter.file}
                download="kairo-export.zip"
                className="inline-flex min-h-10 items-center rounded-control bg-primary px-3.5 text-caption font-semibold text-primary-on"
              >
                {t('privacy.download')}
              </a>
            ) : (
              <Button
                size={40}
                variant="outline"
                loading={exporter.state === 'pending'}
                onClick={() => exporter.request.mutate()}
              >
                {t('privacy.exportBtn')}
              </Button>
            )
          }
        />
      </ListSection>
      {exporter.state === 'failed' ? (
        <Banner variant="error">{t('privacy.exportFailed')}</Banner>
      ) : null}
      <Button
        id="delete"
        variant="dangerGhost"
        icon={<Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />}
        onClick={() => setStep(1)}
      >
        {t('privacy.deleteAccount')}
      </Button>
      <ConfirmDialog
        open={step === 1}
        destructive
        title={t('privacy.delete1Title')}
        body={t('privacy.delete1Body')}
        confirmLabel={t('privacy.delete1Confirm')}
        onCancel={() => setStep(0)}
        onConfirm={() => setStep(2)}
      />
      <Dialog
        kind="alert"
        open={step === 2}
        onClose={() => setStep(0)}
        title={t('privacy.delete2Title')}
        description={
          user?.has_password === false
            ? t('privacy.googleOnly')
            : t('privacy.delete2BodyEmail', { email: user?.email ?? '' })
        }
      >
        {user?.has_password === false ? null : (
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (email.trim().toLowerCase() !== user?.email.toLowerCase()) {
                setError(t('privacy.emailMismatch'));
                return;
              }
              void remove
                .mutateAsync()
                .then(async (result) => {
                  await wipeLocalData();
                  toast.info(
                    t('privacy.scheduled', {
                      date: formatInstant(result.purge_after, user.timezone, i18n.language, {
                        dateStyle: 'long',
                      }),
                    }),
                  );
                  await navigate('/login', { replace: true });
                })
                .catch(() => setError(t('auth:errors.generic')));
            }}
          >
            <p className="text-xs font-medium text-ink-2">
              {t('privacy.step', { current: 2, total: 2 })}
            </p>
            <TextField
              label={t('privacy.emailLabel')}
              type="email"
              autoComplete="email"
              value={email}
              error={error}
              onChange={(event) => setEmail(event.target.value)}
            />
            <PasswordField
              label={t('privacy.passwordLabel')}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <div className="flex flex-wrap gap-3 [&>*]:flex-1">
              <Button variant="secondary" onClick={() => setStep(0)}>
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" variant="danger" loading={remove.isPending}>
                {t('privacy.delete2Confirm')}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
