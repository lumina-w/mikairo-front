import { useQuery } from '@tanstack/react-query';
import { fromZonedTime } from 'date-fns-tz';
import { Clock, Play, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { useHabits } from '@/features/habits/use-habits';
import {
  useCalendarIntegration,
  useConnectGoogleCalendar,
} from '@/features/integrations/use-calendar';
import { api, unwrap } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import { useOnline } from '@/shared/hooks/use-online';
import {
  addDaysLocal,
  formatInstant,
  todayIn,
  weekStartFor,
  type WeekStartDay,
} from '@/shared/lib/dates';
import { splitMinutes } from '@/shared/lib/format';
import { writeLocal } from '@/shared/offline/outbox';
import { Button } from '@/shared/ui/atoms/button';
import { Chip } from '@/shared/ui/atoms/chip';
import { Switch } from '@/shared/ui/atoms/switch';
import {
  SessionsLockedCalendarIllustration,
  EmptySessionsIllustration,
} from '@/shared/ui/atoms/svg.gen';
import { Banner } from '@/shared/ui/molecules/banner';
import { EmptyState } from '@/shared/ui/molecules/empty-state';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { RadioCard } from '@/shared/ui/molecules/radio-card';
import { SelectField } from '@/shared/ui/molecules/select-field';
import { Stepper } from '@/shared/ui/molecules/stepper';
import { TextAreaField, TextField } from '@/shared/ui/molecules/text-field';
import { Dialog } from '@/shared/ui/organisms/dialog';
import { toast } from '@/shared/ui/organisms/toast-store';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { useSessionStore } from './session-store';
import { plannedEnd, type TimerConfig } from './timer';
import { useFocusPresets } from './use-presets';
import type { Habit } from '@/features/habits/use-habits';

/** R15 preconditions checked on the client too; the server answers the same codes. */
function unavailableReason(habit: Habit): 'unitNotTime' | 'linkBroken' | null {
  if (habit.calendar_link_broken) return 'linkBroken';
  if (habit.unit !== 'minutes' && habit.unit !== 'hours') return 'unitNotTime';
  return null;
}

function duration(minutes: number): string {
  const { hours, minutes: m } = splitMinutes(minutes);
  return hours ? `${hours} h ${m ? `${m} min` : ''}`.trim() : `${m} min`;
}

/** Sessions start (1f, 1k, 8a), history of today and this week, and the manual log sheet. */
export function SessionsPage() {
  const { t, i18n } = useTranslation(['sessions', 'common', 'settings']);
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const online = useOnline();
  const me = useMe();
  const integration = useCalendarIntegration();
  const connect = useConnectGoogleCalendar();
  const connected = integration.data?.connected === true;
  const habits = useHabits({ status: 'active', link_type: 'calendar' });
  const presets = useFocusPresets();
  const active = useSessionStore((store) => store.active);
  const start = useSessionStore((store) => store.start);
  const timezone = me.data?.timezone ?? 'UTC';
  const locale = i18n.language;
  const today = todayIn(timezone);
  const weekStart = weekStartFor(today, (me.data?.week_start_day ?? 0) as WeekStartDay);
  const history = useQuery({
    queryKey: queryKeys.focus.sessions({ from: weekStart, to: today }),
    queryFn: () =>
      unwrap(
        api.GET('/focus/sessions', {
          params: { query: { from: weekStart, to: today, limit: 100 } },
        }),
      ),
    select: (page) => page.results.filter((s) => !s.is_deleted),
    enabled: connected,
  });
  const [habitId, setHabitId] = useState<string>(params.get('habit') ?? '');
  const currentBlock = useQuery({
    queryKey: [...queryKeys.focus.currentBlock(), habitId],
    queryFn: () =>
      unwrap(api.GET('/focus/current-block', { params: { query: { habit: habitId } } })),
    enabled: connected && online && habitId !== '',
  });
  const [linkBlock, setLinkBlock] = useState(true);
  const [presetId, setPresetId] = useState<string>('');
  const [openedAt] = useState(() => Date.now());
  const [custom, setCustom] = useState<TimerConfig>({
    work_minutes: 25,
    break_minutes: 5,
    long_break_minutes: null,
    cycles: 4,
  });
  const manualOpen = location.pathname === '/sessions/manual';

  const presetList = presets.data ?? [];
  const selectedPreset =
    presetId === 'custom'
      ? null
      : (presetList.find((p) => p.id === presetId) ?? presetList[0] ?? null);
  const config: TimerConfig = presetId === 'custom' || !selectedPreset ? custom : selectedPreset;
  const selectedHabit = (habits.data ?? []).find((h) => h.id === habitId);
  const block = currentBlock.data?.instance ?? null;
  const endsAt = useMemo(
    () =>
      formatInstant(
        new Date(
          plannedEnd({ startedAt: openedAt, config, pauses: [], skips: [] }, openedAt),
        ).toISOString(),
        timezone,
        locale,
        { hour: 'numeric', minute: '2-digit' },
      ),
    [config, timezone, locale, openedAt],
  );

  if (integration.isPending) return <PageSkeleton />;

  if (!connected) {
    return (
      <Page title={t('title')} description={t('subtitle')}>
        <EmptyState
          illustration={<SessionsLockedCalendarIllustration />}
          title={t('locked.title')}
          body={t('locked.body')}
          action={
            <Button
              size={48}
              disabled={!online}
              loading={connect.isPending}
              onClick={() => connect.mutate()}
            >
              {t('locked.cta')}
            </Button>
          }
        />
        <p className="text-center text-sm text-ink-2">{t('locked.note')}</p>
      </Page>
    );
  }

  async function onStart() {
    if (!selectedHabit) return;
    await start({
      habitId: selectedHabit.id,
      habitTitle: selectedHabit.title,
      config,
      presetId: selectedPreset && presetId !== 'custom' ? selectedPreset.id : null,
      eventInstance: linkBlock ? (block?.id ?? null) : null,
    });
    await navigate('/sessions/active');
  }

  const todaySessions = (history.data ?? []).filter(
    (s) =>
      formatInstant(s.started_at, timezone, 'en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }) === today,
  );
  const weekMinutes = Math.round(
    (history.data ?? []).reduce((total, s) => total + s.focused_seconds, 0) / 60,
  );
  const habitTitle = (id: string) => (habits.data ?? []).find((h) => h.id === id)?.title ?? '';

  return (
    <Page title={t('title')} description={t('subtitle')}>
      <p className="text-xs text-ink-2">{t('iosNote')}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,40rem)_25rem]">
        <div className="flex min-w-0 flex-col gap-5">
          {active ? (
            <Banner
              variant="info"
              action={{
                label: t('today:card.viewSession'),
                onClick: () => void navigate('/sessions/active'),
              }}
            >
              {t('reasons.running')}
            </Banner>
          ) : null}
          {block ? (
            <section className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4">
              <p className="text-xs font-semibold text-info-text">
                {t('start.liveBlock', {
                  start: formatInstant(block.start_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  }),
                  end: formatInstant(block.end_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  }),
                })}
              </p>
              <p className="text-md font-semibold text-ink">{block.title}</p>
              <div className="flex items-center justify-between gap-3">
                <span id="link-block" className="text-sm text-ink">
                  {t('start.linkToBlock')}
                </span>
                <Switch
                  aria-labelledby="link-block"
                  checked={linkBlock}
                  onCheckedChange={setLinkBlock}
                />
              </div>
            </section>
          ) : null}
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-md font-semibold text-ink">
              {t('start.habit')}{' '}
              <span className="text-xs font-normal text-ink-2">· {t('start.required')}</span>
            </legend>
            <p className="text-xs text-ink-2">{t('start.onlyCalendar')}</p>
            {(habits.data ?? []).length === 0 ? (
              <p className="text-sm text-ink-2">{t('noHabits')}</p>
            ) : null}
            {(habits.data ?? []).map((habit) => {
              const reason = unavailableReason(habit);
              return (
                <RadioCard
                  key={habit.id}
                  name="session-habit"
                  value={habit.id}
                  checked={habitId === habit.id}
                  disabled={reason !== null}
                  onChange={setHabitId}
                  title={habit.title}
                  description={
                    reason
                      ? t(`reasons.${reason}`)
                      : (habit.calendar_series_detail?.title ?? undefined)
                  }
                />
              );
            })}
          </fieldset>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-md font-semibold text-ink">{t('start.config')}</legend>
            <div className="flex flex-wrap gap-2">
              {presetList.map((preset) => (
                <Chip
                  key={preset.id}
                  size={44}
                  selected={(selectedPreset?.id ?? '') === preset.id && presetId !== 'custom'}
                  onClick={() => setPresetId(preset.id)}
                >
                  {preset.name}
                </Chip>
              ))}
              <Chip
                size={44}
                selected={presetId === 'custom'}
                onClick={() => setPresetId('custom')}
              >
                {t('start.custom')}
              </Chip>
            </div>
            {presetId === 'custom' ? (
              <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3">
                {(['work_minutes', 'break_minutes', 'cycles'] as const).map((field) => (
                  <div key={field} className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-ink">
                      {t(
                        `custom.${field === 'work_minutes' ? 'work' : field === 'break_minutes' ? 'break' : 'cycles'}`,
                      )}
                    </span>
                    <Stepper
                      size={44}
                      value={custom[field]}
                      step={field === 'cycles' ? 1 : 5}
                      min={field === 'break_minutes' ? 0 : 1}
                      max={field === 'cycles' ? 12 : 180}
                      decreaseLabel={`${field} −`}
                      increaseLabel={`${field} +`}
                      onChange={(value) => setCustom((c) => ({ ...c, [field]: value }))}
                    />
                  </div>
                ))}
              </div>
            ) : null}
            <p className="text-sm text-ink-2">
              {t('start.configDetail', {
                focus: config.work_minutes,
                break: config.break_minutes,
                cycles: config.cycles,
              })}{' '}
              {t('start.endsAt', { time: endsAt })}
            </p>
          </fieldset>
          <Button
            size={52}
            icon={<Play size={20} strokeWidth={1.75} aria-hidden="true" />}
            disabled={!selectedHabit || Boolean(active)}
            onClick={() => void onStart()}
          >
            {t('start.submit')}
          </Button>
          <Button
            variant="ghost"
            icon={<Clock size={18} strokeWidth={1.75} aria-hidden="true" />}
            onClick={() => void navigate('/sessions/manual')}
          >
            {t('start.manual')}
          </Button>
        </div>
        <aside className="flex flex-col gap-4">
          <ListSection title={t('history.today')}>
            {todaySessions.length === 0 ? (
              <EmptyState
                headingLevel={3}
                illustration={<EmptySessionsIllustration />}
                title={t('history.empty.title')}
                body={t('history.empty.body')}
                className="py-6"
              />
            ) : (
              todaySessions.map((session) => (
                <ListRow
                  key={session.id}
                  icon={<Timer size={18} strokeWidth={1.75} aria-hidden="true" />}
                  title={habitTitle(session.habit)}
                  subtitle={`${formatInstant(session.started_at, timezone, locale, { hour: 'numeric', minute: '2-digit' })} · ${session.source === 'manual' ? t('history.manual') : t('history.session')}`}
                  value={duration(Math.round(session.focused_seconds / 60))}
                />
              ))
            )}
          </ListSection>
          <ListSection title={t('history.week')}>
            <ListRow
              title={t('history.weekSummary', {
                time: duration(weekMinutes),
                count: history.data?.length ?? 0,
              })}
            />
          </ListSection>
        </aside>
      </div>
      <ManualLogDialog
        open={manualOpen}
        habits={habits.data ?? []}
        today={today}
        timezone={timezone}
        onClose={() => void navigate('/sessions')}
      />
    </Page>
  );
}

/** Manual time log (BottomSheet): marked `manual` in the history and the dashboard (R16). */
function ManualLogDialog({
  open,
  habits,
  today,
  timezone,
  onClose,
}: {
  open: boolean;
  habits: Habit[];
  today: string;
  timezone: string;
  onClose: () => void;
}) {
  const { t } = useTranslation('sessions');
  const [habit, setHabit] = useState('');
  const [date, setDate] = useState(today);
  const [minutes, setMinutes] = useState(30);
  const [note, setNote] = useState('');
  const usable = habits.filter((h) => unavailableReason(h) === null);

  async function save() {
    const chosen = habit || usable[0]?.id;
    if (!chosen) return;
    const end = fromZonedTime(`${date}T12:00:00`, timezone).getTime();
    const now = new Date().toISOString();
    await writeLocal('focus_session', 'upsert', {
      id: crypto.randomUUID(),
      habit: chosen,
      event_instance: null,
      preset: null,
      config: { work_minutes: minutes, break_minutes: 0, long_break_minutes: null, cycles: 1 },
      started_at: new Date(end - minutes * 60_000).toISOString(),
      ended_at: new Date(end).toISOString(),
      focused_seconds: minutes * 60,
      cycles_completed: 1,
      status: 'completed',
      source: 'manual',
      note: note.trim() || null,
      is_deleted: false,
      created_at: now,
      updated_at: now,
    });
    toast.success(t('manualSaved'));
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} title={t('manual.title')}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <SelectField
          label={t('manual.habit')}
          value={habit || usable[0]?.id || ''}
          options={usable.map((h) => ({ value: h.id, label: h.title }))}
          onChange={(event) => setHabit(event.target.value)}
        />
        <TextField
          label={t('manual.date')}
          type="date"
          max={today}
          min={addDaysLocal(today, -30)}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-ink">{t('durationMinutes')}</span>
          <Stepper
            value={minutes}
            step={5}
            min={5}
            max={600}
            unitLabel="min"
            decreaseLabel="−5 min"
            increaseLabel="+5 min"
            onChange={setMinutes}
          />
        </div>
        <TextAreaField
          label={`${t('manual.note')} ${t('common:actions.optional')}`}
          maxLength={280}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="text-xs text-ink-2">{t('manual.notice')}</p>
        <Button type="submit" disabled={usable.length === 0}>
          {t('manual.save')}
        </Button>
      </form>
    </Dialog>
  );
}
