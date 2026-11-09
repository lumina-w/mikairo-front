import {
  Bell,
  CalendarDays,
  Download,
  Lock,
  LogOut,
  MonitorSmartphone,
  RefreshCw,
  Smartphone,
  Timer,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Route, Routes, useNavigate } from 'react-router';
import { env } from '@/app/env/env';
import { applyTheme } from '@/app/theme';
import { useMe, useUpdateMe } from '@/features/account/use-me';
import { useLogout } from '@/features/auth/use-auth';
import { ImportWizard } from '@/features/imports/import-wizard';
import { useCalendarIntegration } from '@/features/integrations/use-calendar';
import { useOnline } from '@/shared/hooks/use-online';
import { deviceTimeZone } from '@/shared/lib/dates';
import { useSyncStore } from '@/shared/offline/sync-store';
import { Button } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { SegmentedControl } from '@/shared/ui/molecules/segmented-control';
import { SelectField } from '@/shared/ui/molecules/select-field';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { SettingsTemplate } from '@/shared/ui/templates/settings-template';
import { SettingsCalendar } from './settings-calendar';
import { useInstallPrompt } from './use-install-prompt';

const SettingsNotifications = lazy(() =>
  import('./settings-notifications').then((m) => ({ default: m.SettingsNotifications })),
);
const SettingsFocus = lazy(() =>
  import('./settings-focus').then((m) => ({ default: m.SettingsFocus })),
);
const SettingsPrivacy = lazy(() =>
  import('./settings-privacy').then((m) => ({ default: m.SettingsPrivacy })),
);
const SettingsSessions = lazy(() =>
  import('./settings-sessions').then((m) => ({ default: m.SettingsSessions })),
);
const SettingsSync = lazy(() =>
  import('./settings-sync').then((m) => ({ default: m.SettingsSync })),
);

function iconOf(Icon: typeof User) {
  return <Icon size={18} strokeWidth={1.75} aria-hidden="true" />;
}

/** Settings index (15a, 15h): profile, preferences, calendar, notifications and focus, data and privacy, app. */
function SettingsIndex() {
  const { t, i18n } = useTranslation(['settings', 'common', 'onboarding', 'auth']);
  const navigate = useNavigate();
  const online = useOnline();
  const me = useMe();
  const update = useUpdateMe();
  const logout = useLogout();
  const calendar = useCalendarIntegration({ enabled: online });
  const pending = useSyncStore((state) => state.pendingCount);
  const install = useInstallPrompt();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const zones = useMemo(() => {
    const detected = deviceTimeZone();
    const all =
      typeof Intl.supportedValuesOf === 'function'
        ? Intl.supportedValuesOf('timeZone')
        : [detected];
    const current = me.data?.timezone ?? detected;
    return [current, ...all.filter((zone) => zone !== current)].map((zone) => ({
      value: zone,
      label: zone.replaceAll('_', ' '),
    }));
  }, [me.data?.timezone]);

  if (!me.data) return <PageSkeleton />;
  const user = me.data;
  const save = (patch: Parameters<typeof update.mutate>[0]) => update.mutate(patch);

  return (
    <div className="flex flex-col gap-6">
      <ListSection title={t('sections.profile')}>
        <ListRow icon={iconOf(User)} title={user.display_name} subtitle={user.email} />
      </ListSection>
      <section
        aria-labelledby="prefs"
        className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4"
      >
        <h2 id="prefs" className="text-caption font-semibold tracking-wide text-ink-2 uppercase">
          {t('sections.preferences')}
        </h2>
        {!online ? <Banner variant="offline">{t('common:onlineOnly')}</Banner> : null}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">{t('preferences.language')}</span>
          <SegmentedControl
            label={t('preferences.language')}
            value={user.locale}
            onChange={(locale) => {
              void i18n.changeLanguage(locale);
              save({ locale });
            }}
            options={[
              { value: 'es', label: t('preferences.spanish') },
              { value: 'en', label: t('preferences.english') },
            ]}
          />
        </div>
        <SelectField
          label={t('preferences.timezone')}
          value={user.timezone}
          disabled={!online}
          options={zones}
          onChange={(event) => save({ timezone: event.target.value })}
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">{t('preferences.weekStart')}</span>
          <SegmentedControl
            label={t('preferences.weekStart')}
            value={String(user.week_start_day)}
            onChange={(value) => save({ week_start_day: Number(value) })}
            options={[
              { value: '0', label: t('onboarding:step1.monday') },
              { value: '6', label: t('onboarding:step1.sunday') },
              { value: '5', label: t('onboarding:step1.saturday') },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">{t('preferences.theme')}</span>
          <SegmentedControl
            label={t('preferences.theme')}
            value={user.theme}
            onChange={(theme) => {
              applyTheme(theme);
              save({ theme });
            }}
            options={[
              { value: 'light', label: t('preferences.light') },
              { value: 'dark', label: t('preferences.dark') },
              { value: 'system', label: t('preferences.system') },
            ]}
          />
        </div>
      </section>
      <ListSection title={t('sections.calendar')}>
        <ListRow
          icon={iconOf(CalendarDays)}
          title={t('calendar.title')}
          value={calendar.data?.connected ? t('calendar.connected') : t('calendar.notConnected')}
          to="/settings/calendar"
        />
      </ListSection>
      <ListSection title={t('sections.notificationsAndFocus')}>
        <ListRow
          icon={iconOf(Bell)}
          title={t('notifications.browserPermission')}
          to="/settings/notifications"
        />
        <ListRow icon={iconOf(Timer)} title={t('focus.title')} to="/settings/focus" />
      </ListSection>
      <ListSection title={t('sections.dataPrivacy')}>
        <ListRow icon={iconOf(Upload)} title={t('sections.import')} to="/settings/import" />
        <ListRow icon={iconOf(Download)} title={t('privacy.export')} to="/settings/privacy" />
        <ListRow icon={iconOf(RefreshCw)} title={t('nav.sync')} to="/settings/sync" />
        <ListRow
          icon={iconOf(MonitorSmartphone)}
          title={t('nav.sessions')}
          to="/settings/sessions"
        />
        {env.privacyPolicyUrl ? (
          <a
            href={env.privacyPolicyUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="flex min-h-14 items-center gap-3 px-3.5 py-2.5 text-md font-medium text-ink hover:bg-sunken"
          >
            <span className="flex size-9 items-center justify-center rounded-control bg-sunken text-ink-2">
              {iconOf(Lock)}
            </span>
            {t('privacy.policy')}
            <span className="sr-only">{t('common:a11y.newWindow')}</span>
          </a>
        ) : null}
        <ListRow
          icon={iconOf(Trash2)}
          title={t('privacy.deleteAccount')}
          danger
          to="/settings/privacy#delete"
        />
      </ListSection>
      <ListSection title={t('sections.app')}>
        <ListRow
          icon={iconOf(Smartphone)}
          title={t('app.install', { appName: env.appName })}
          subtitle={t('app.installHelp')}
          trailing={
            install.installed ? (
              <span className="text-xs font-medium text-success-text">{t('app.installed')}</span>
            ) : (
              <Button size={40} disabled={!install.canPrompt} onClick={() => void install.prompt()}>
                {t('app.installBtn')}
              </Button>
            )
          }
        />
        {install.ios && !install.installed ? (
          <p className="px-3.5 pb-3 text-xs text-ink-2">{t('app.iosHelp')}</p>
        ) : null}
        <ListRow title={t('app.version')} value={`${__APP_VERSION__} · MVP`} />
      </ListSection>
      <Button variant="secondary" icon={iconOf(LogOut)} onClick={() => setConfirmLogout(true)}>
        {t('profile.signOut')}
      </Button>
      <ConfirmDialog
        open={confirmLogout}
        destructive={pending > 0}
        title={t('auth:logout.title')}
        body={
          pending > 0 ? t('auth:logout.bodyPending', { count: pending }) : t('auth:logout.body')
        }
        confirmLabel={t('auth:logout.confirm')}
        loading={logout.isPending}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() =>
          void logout.mutateAsync().finally(() => void navigate('/login', { replace: true }))
        }
      />
    </div>
  );
}

/** Settings with sub-pages; desktop shows a 220 px sub-nav. */
export function SettingsPage() {
  const { t } = useTranslation('settings');
  const nav = [
    { to: '/settings', label: t('nav.general'), end: true },
    { to: '/settings/calendar', label: t('sections.calendar') },
    { to: '/settings/notifications', label: t('sections.notifications') },
    { to: '/settings/focus', label: t('sections.focus') },
    { to: '/settings/import', label: t('sections.import') },
    { to: '/settings/privacy', label: t('sections.privacy') },
    { to: '/settings/sessions', label: t('nav.sessions') },
    { to: '/settings/sync', label: t('nav.sync') },
  ];
  return (
    <Page title={t('title')}>
      <SettingsTemplate nav={nav} navLabel={t('title')}>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route index element={<SettingsIndex />} />
            <Route path="calendar" element={<SettingsCalendar />} />
            <Route path="notifications" element={<SettingsNotifications />} />
            <Route path="focus" element={<SettingsFocus />} />
            <Route path="import" element={<ImportWizard />} />
            <Route path="privacy" element={<SettingsPrivacy />} />
            <Route path="sessions" element={<SettingsSessions />} />
            <Route path="sync" element={<SettingsSync />} />
          </Routes>
        </Suspense>
      </SettingsTemplate>
    </Page>
  );
}
