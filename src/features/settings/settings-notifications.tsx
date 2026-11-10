import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import {
  getAlertPreference,
  permissionState,
  setAlertPreference,
  type AlertPreference,
} from '@/features/notifications/local-notifications';
import { NoticesSection } from '@/features/notifications/notices-section';
import { api, unwrap } from '@/shared/api/client';
import { db } from '@/shared/offline/db';
import { Button } from '@/shared/ui/atoms/button';
import { Switch } from '@/shared/ui/atoms/switch';
import { NotificationsBlockedIllustration } from '@/shared/ui/atoms/svg.gen';
import { Banner } from '@/shared/ui/molecules/banner';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';

/** Notifications (15c, 15d): permission request or blocked instructions, reminder toggles, device alerts. */
export function SettingsNotifications() {
  const { t } = useTranslation('settings');
  const [permission, setPermission] = useState(permissionState());
  const reminders = useLiveQuery(() => db.reminders.toArray(), [], []);
  const habits = useLiveQuery(() => db.habits.toArray(), [], []);
  const [alerts, setAlerts] = useState<Record<AlertPreference, boolean>>({
    phase_end: true,
    weekly_report: true,
  });
  const toggleReminder = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      unwrap(api.PATCH('/reminders/{id}', { params: { path: { id } }, body: { enabled } })),
    onSuccess: (reminder) => db.reminders.put(reminder),
  });

  useEffect(() => {
    void Promise.all([getAlertPreference('phase_end'), getAlertPreference('weekly_report')]).then(
      ([phase, report]) => setAlerts({ phase_end: phase, weekly_report: report }),
    );
  }, []);

  const titleOf = (habitId: string) => habits.find((h) => h.id === habitId)?.title ?? '';
  const steps = t('notifications.blockedSteps', { returnObjects: true }) as string[];

  return (
    <div className="flex flex-col gap-6">
      <NoticesSection />
      {permission === 'default' ? (
        <Banner
          variant="info"
          title={t('notifications.askTitle')}
          action={{
            label: t('notifications.allow'),
            onClick: () => void Notification.requestPermission().then(setPermission),
          }}
        >
          {t('notifications.askBody')}
        </Banner>
      ) : null}
      {permission === 'denied' ? (
        <section className="flex flex-col items-start gap-3 rounded-card bg-warning-soft p-4">
          <NotificationsBlockedIllustration className="size-16" />
          <h2 className="text-md font-semibold text-ink">{t('notifications.blockedTitle')}</h2>
          <p className="text-sm text-ink">{t('notifications.blockedBody')}</p>
          <ol className="flex flex-col gap-1 text-sm text-ink">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <Button variant="secondary" size={40} onClick={() => window.location.reload()}>
            {t('common:actions.reload')}
          </Button>
        </section>
      ) : null}
      <p className="text-xs text-ink-2">{t('notifications.iosNote')}</p>
      <ListSection
        title={t('notifications.reminders')}
        footer={permission === 'denied' ? t('notifications.remindersKept') : undefined}
      >
        {reminders.length === 0 ? <ListRow title={t('notifications.noReminders')} /> : null}
        {reminders.map((reminder) => (
          <ListRow
            key={reminder.id}
            title={titleOf(reminder.habit)}
            subtitle={reminder.local_time.slice(0, 5)}
            trailing={
              <Switch
                aria-label={`${titleOf(reminder.habit)} ${reminder.local_time.slice(0, 5)}`}
                checked={reminder.enabled}
                onCheckedChange={(enabled) => toggleReminder.mutate({ id: reminder.id, enabled })}
              />
            }
          />
        ))}
      </ListSection>
      <ListSection
        title={t('notifications.sessionsAndReport')}
        footer={t('notifications.deviceOnly')}
      >
        {(['phase_end', 'weekly_report'] as const).map((key) => (
          <ListRow
            key={key}
            title={
              key === 'phase_end' ? t('notifications.phaseEnd') : t('notifications.weeklyReport')
            }
            trailing={
              <Switch
                aria-label={
                  key === 'phase_end'
                    ? t('notifications.phaseEnd')
                    : t('notifications.weeklyReport')
                }
                checked={alerts[key]}
                onCheckedChange={(enabled) => {
                  setAlerts((current) => ({ ...current, [key]: enabled }));
                  void setAlertPreference(key, enabled);
                }}
              />
            }
          />
        ))}
      </ListSection>
    </div>
  );
}
