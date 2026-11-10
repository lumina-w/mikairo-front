import { CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { useMe } from '@/features/account/use-me';
import {
  useCalendarIntegration,
  useCalendarSources,
  useConnectGoogleCalendar,
  useDisconnectGoogleCalendar,
  useSyncCalendar,
  useUpdateCalendarSource,
} from '@/features/integrations/use-calendar';
import { useOnline } from '@/shared/hooks/use-online';
import { formatInstant } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/atoms/button';
import { Checkbox } from '@/shared/ui/atoms/checkbox';
import { Banner } from '@/shared/ui/molecules/banner';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { toast } from '@/shared/ui/organisms/toast-store';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';

/** Google Calendar settings (15b): account, included calendars, sync and disconnect. Online only. */
export function SettingsCalendar() {
  const { t, i18n } = useTranslation(['settings', 'common']);
  const online = useOnline();
  const me = useMe();
  const [params, setParams] = useSearchParams();
  const integration = useCalendarIntegration();
  const connected = integration.data?.connected === true;
  const sources = useCalendarSources(connected);
  const connect = useConnectGoogleCalendar();
  const disconnect = useDisconnectGoogleCalendar();
  const sync = useSyncCalendar();
  const update = useUpdateCalendarSource();
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  useEffect(() => {
    if (params.get('connected') !== '1') return;
    toast.success(t('calendar.connectedToast'));
    setParams({}, { replace: true });
  }, [params, setParams, t]);

  if (integration.isPending) return <PageSkeleton />;
  const connection = integration.data?.connection;
  const lastSync = connection?.last_synced_at
    ? formatInstant(connection.last_synced_at, me.data?.timezone ?? 'UTC', i18n.language, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : t('calendar.never');

  if (!online) return <Banner variant="offline">{t('common:onlineOnly')}</Banner>;

  if (!connected || !connection) {
    return (
      <section className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 flex-none items-center justify-center rounded-control bg-info-soft text-info-text">
            <CalendarDays size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-md font-semibold text-ink">{t('calendar.title')}</h2>
            <p className="text-sm text-ink-2">{t('calendar.connectHelp')}</p>
          </div>
        </div>
        {connect.isError ? (
          <Banner variant="error">{t('onboarding:step3.connectError')}</Banner>
        ) : null}
        <Button loading={connect.isPending} onClick={() => connect.mutate()}>
          {t('calendar.connect')}
        </Button>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {connection.status !== 'active' ? (
        <Banner
          variant="warning"
          action={{ label: t('calendar.reauthorize'), onClick: () => connect.mutate() }}
        >
          {t(`calendar.status.${connection.status}`)}
          {connection.last_error ? ` · ${connection.last_error}` : ''}
        </Banner>
      ) : null}
      <ListSection title={t('calendar.account')}>
        <ListRow
          icon={<CalendarDays size={18} strokeWidth={1.75} aria-hidden="true" />}
          title={connection.account_email}
          subtitle={t('calendar.readOnly')}
          trailing={
            <span className="text-xs font-medium text-success-text">
              {t(`calendar.status.${connection.status}`)}
            </span>
          }
        />
      </ListSection>
      <ListSection title={t('calendar.included')} footer={t('calendar.includedHelp')}>
        {(sources.data ?? []).map((source) => (
          <label key={source.id} className="flex min-h-14 items-center gap-3 px-3.5 py-2.5">
            <Checkbox
              checked={source.included}
              disabled={update.isPending}
              onChange={(event) => update.mutate({ id: source.id, included: event.target.checked })}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-md font-medium text-ink">{source.name}</span>
              <span className="block text-caption text-ink-2">
                {source.included
                  ? `${t('calendar.eventsThisWeek', { count: source.events_this_week })} · ${t('calendar.linkedHabits', { count: source.linked_habits })}`
                  : t('calendar.linkedHabits', { count: source.linked_habits })}
              </span>
            </span>
          </label>
        ))}
      </ListSection>
      <ListSection title={t('calendar.sync')}>
        <ListRow title={t('calendar.lastSync')} value={lastSync} />
        <ListRow
          title={t('calendar.syncNow')}
          subtitle={t('calendar.syncNowHelp')}
          trailing={
            <Button
              size={40}
              variant="outline"
              loading={sync.isPending}
              onClick={() => void sync.mutateAsync().then(() => toast.info(t('calendar.synced')))}
            >
              {t('calendar.syncBtn')}
            </Button>
          }
        />
      </ListSection>
      <div className="flex flex-col gap-2">
        <Button variant="dangerGhost" onClick={() => setConfirmDisconnect(true)}>
          {t('calendar.disconnect')}
        </Button>
        <p className="text-xs text-ink-2">{t('calendar.disconnectHelp')}</p>
      </div>
      <ConfirmDialog
        open={confirmDisconnect}
        destructive
        title={t('calendar.disconnect')}
        body={t('calendar.disconnectHelp')}
        confirmLabel={t('calendar.disconnectConfirm')}
        loading={disconnect.isPending}
        onCancel={() => setConfirmDisconnect(false)}
        onConfirm={() => void disconnect.mutateAsync().then(() => setConfirmDisconnect(false))}
      />
    </div>
  );
}
