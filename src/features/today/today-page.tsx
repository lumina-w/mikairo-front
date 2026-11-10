import { useQuery } from '@tanstack/react-query';
import { BarChart3, Play, Plus, Timer, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { useCategories } from '@/features/categories/use-categories';
import { useFreezeOffers } from '@/features/gamification/use-gamification';
import { BrokenLinkNotice } from '@/features/integrations/broken-link-notice';
import {
  noticePayload,
  noticeTarget,
  useReadNotification,
} from '@/features/notifications/use-notifications';
import { api, unwrap } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import { useOnline } from '@/shared/hooks/use-online';
import { formatInstant, hourIn, isoWeekday, weekInfo, type WeekStartDay } from '@/shared/lib/dates';
import { formatPercent, unitSymbolKey } from '@/shared/lib/format';
import { r3DayStatus, r4DayStatus, r9NextMilestone, stepFor } from '@/shared/lib/rules';
import { Button } from '@/shared/ui/atoms/button';
import { ProgressRing } from '@/shared/ui/atoms/progress-ring';
import type { HabitStatus } from '@/shared/ui/atoms/status-pill';
import { EmptyTodayIllustration } from '@/shared/ui/atoms/svg.gen';
import { ActionBanner, Banner } from '@/shared/ui/molecules/banner';
import { EmptyState } from '@/shared/ui/molecules/empty-state';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { HabitCard, type HabitCardData } from '@/shared/ui/organisms/habit-card';
import { toast } from '@/shared/ui/organisms/toast-store';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { checkinLabel, quickAddsOf, showsInToday } from '@/shared/lib/habit-presentation';
import {
  useHabitPresentation,
  useLogActions,
  usePendingHabits,
  useToday,
  type Today,
  type TodayHabit,
} from './use-today';

function cardKind(item: TodayHabit): HabitCardData['kind'] {
  if (item.habit.kind === 'negative') return 'negative';
  if (item.habit.link_type === 'calendar') return 'calendar';
  if (item.habit.unit === 'check') return item.today.checkins_per_day > 1 ? 'multi' : 'check';
  return 'quantity';
}

function statusOf(item: TodayHabit): HabitStatus {
  if (item.habit.kind === 'negative') return r4DayStatus(item.today.negative_status);
  if (item.period.met_target) return 'goal-met';
  if (item.period.met_minimum) return 'min-met';
  return r3DayStatus(item.today.total_value, item.period.minimum, item.period.target);
}

/** Today (artboards 1b to 1e, 3o to 3q): summary, calendar blocks, habits to build and to quit. Works offline. */
export function TodayPage() {
  const { t, i18n } = useTranslation(['today', 'common', 'report', 'shop']);
  const navigate = useNavigate();
  const online = useOnline();
  const me = useMe();
  const today = useToday();
  const categories = useCategories();
  const pending = usePendingHabits();
  const presentation = useHabitPresentation();
  const actions = useLogActions(today.data?.date);
  const [relapse, setRelapse] = useState<TodayHabit | null>(null);
  const [justReached, setJustReached] = useState<string | null>(null);
  const [mountedAt] = useState(() => Date.now());
  const freezeOffer = useFreezeOffers(mountedAt)?.[0];
  const reportNotice = useQuery({
    queryKey: queryKeys.notifications.list({ unread: true }),
    queryFn: () => unwrap(api.GET('/notifications', { params: { query: { unread: true } } })),
    select: (page) => page.results.find((notification) => notification.type === 'weekly_report'),
    enabled: online,
  });
  const readNotice = useReadNotification();
  const reportTarget = reportNotice.data ? noticeTarget(reportNotice.data) : null;
  const reportStart = reportNotice.data ? noticePayload(reportNotice.data).week_start : null;
  const reportWeek =
    typeof reportStart === 'string'
      ? weekInfo(reportStart, (me.data?.week_start_day ?? 0) as WeekStartDay).number
      : null;
  const locale = i18n.language;
  const timezone = me.data?.timezone ?? 'UTC';

  const sections = useMemo(() => {
    const items = (today.data?.habits ?? []).filter(
      (item) => item.is_due_today && showsInToday(item.habit),
    );
    const build = items
      .filter((item) => item.habit.kind === 'positive')
      .sort((a, b) => b.priority - a.priority);
    const done = build.filter((item) => item.period.met_minimum);
    return {
      pending: build.filter((item) => !item.period.met_minimum),
      done,
      quit: items.filter((item) => item.habit.kind === 'negative'),
    };
  }, [today.data]);

  if (today.isPending)
    return <PageSkeleton label={t('common:a11y.loadingPage', { page: t('common:nav.today') })} />;
  if (today.isError) throw today.error;
  const data = today.data;
  const hour = hourIn(timezone);
  const greeting = t(
    hour < 12 ? 'greeting.morning' : hour < 19 ? 'greeting.afternoon' : 'greeting.evening',
    { name: me.data?.display_name ?? '' },
  );
  const due = data.summary.due;
  const ratio = due > 0 ? data.summary.met / due : 0;

  function toCard(item: TodayHabit): HabitCardData {
    const category = categories.data?.find((c) => c.id === item.habit.category);
    const key = unitSymbolKey[item.habit.unit];
    const kind = cardKind(item);
    const minimum = item.period.minimum ?? (kind === 'negative' ? 1 : 0);
    const block = item.calendar_block;
    const extra = presentation.get(item.habit.id);
    const periodType =
      item.period.period_start === item.period.period_end
        ? null
        : item.period.required_days
          ? item.period.period_end.slice(0, 7) === item.period.period_start.slice(0, 7) &&
            Number(item.period.period_end.slice(8)) - Number(item.period.period_start.slice(8)) > 7
            ? 'month'
            : 'week'
          : null;
    return {
      id: item.habit.id,
      title: item.habit.title,
      kind,
      category: category
        ? { name: category.name, color: category.color }
        : item.habit.category_color
          ? { name: '', color: item.habit.category_color }
          : null,
      unitLabel: key ? t(`common:units.${key}`) : undefined,
      min: minimum,
      goal: item.period.target ?? minimum,
      value:
        kind === 'check' || kind === 'multi'
          ? item.today.checkins_done.length
          : item.today.total_value,
      streak: item.streak.current,
      segments:
        kind === 'multi'
          ? Array.from({ length: item.today.checkins_per_day }, (_, i) => ({
              label: checkinLabel(extra?.checkin_labels, i),
              done: item.today.checkins_done.includes(i + 1),
            }))
          : undefined,
      quickAdds: kind === 'quantity' ? quickAddsOf(item.habit.kind, extra?.quick_adds) : undefined,
      calendarBlock: block
        ? {
            label: t('card.todayBlock', {
              start: formatInstant(block.start_at, timezone, locale, {
                hour: 'numeric',
                minute: '2-digit',
              }),
              end: formatInstant(block.end_at, timezone, locale, {
                hour: 'numeric',
                minute: '2-digit',
              }),
            }),
            live: block.in_progress,
          }
        : undefined,
      period:
        periodType && item.period.required_days
          ? {
              type: periodType,
              target: item.period.required_days,
              done: item.period.qualifying_days ?? 0,
            }
          : undefined,
      nextMilestone: kind === 'negative' ? r9NextMilestone(item.streak.current) : null,
      negativeWhat: item.habit.title,
    };
  }

  async function onLog(item: TodayHabit, delta: number) {
    const before = statusOf(item);
    const kind = cardKind(item);
    if (kind === 'check') await actions.toggleCheckin(item, 1);
    else await actions.logQuantity(item, delta);
    const minimum = item.period.minimum ?? 0;
    const next = kind === 'check' ? (delta > 0 ? 1 : 0) : item.today.total_value + delta;
    if (before !== 'min-met' && before !== 'goal-met' && minimum > 0 && next >= minimum) {
      setJustReached(item.habit.id);
      toast.success(t('common:toast.minMet', { habit: item.habit.title }));
    }
  }

  function renderCard(item: TodayHabit) {
    const card = toCard(item);
    const status = statusOf(item);
    return (
      <li key={item.habit.id}>
        <HabitCard
          habit={card}
          status={status}
          atRisk={item.period.at_risk}
          pendingSync={pending.has(item.habit.id)}
          justReached={justReached === item.habit.id}
          detailsHref={`/habits/${item.habit.id}`}
          step={stepFor(item.habit.unit)}
          onLog={(delta) => void onLog(item, delta)}
          onToggleSegment={(index) => void actions.toggleCheckin(item, index + 1)}
          onCleanDay={() => void actions.setNegative(item, 'clean')}
          onRelapse={() => setRelapse(item)}
          onStartSession={() => void navigate(`/sessions?habit=${item.habit.id}`)}
          onOpenSession={() => void navigate('/sessions/active')}
        />
      </li>
    );
  }

  const blocks = data.calendar_blocks;
  const summary = (
    <section
      aria-labelledby="summary-title"
      className="flex items-center gap-4 rounded-card border border-border bg-surface p-4"
    >
      <ProgressRing ratio={ratio} />
      <div className="min-w-0">
        <h2 id="summary-title" className="text-md font-semibold text-ink">
          {t('summary.title', { done: data.summary.met, total: due })}
        </h2>
        <p className="text-sm text-ink-2">
          {data.summary.pending > 0
            ? t('summary.pending', { count: data.summary.pending })
            : due > 0
              ? t('summary.allDone')
              : t('summary.none')}
          {due > 0 ? ` · ${formatPercent(ratio, locale)}` : ''}
        </p>
      </div>
    </section>
  );
  const blockList =
    blocks.length > 0 ? (
      <section aria-labelledby="blocks-title" className="flex flex-col gap-2">
        <h2 id="blocks-title" className="text-md font-semibold text-ink">
          {t('blocks.title')}
        </h2>
        <ul className="divide-y divide-border rounded-card border border-border bg-surface">
          {blocks.map((block) => (
            <li key={block.instance} className="flex items-center gap-3 px-4 py-3">
              <span
                className={
                  block.in_progress
                    ? 'h-10 w-1 rounded-full bg-primary'
                    : 'h-10 w-1 rounded-full bg-border'
                }
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-info-text tabular-nums">
                  {formatInstant(block.start_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                  –
                  {formatInstant(block.end_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                <p className="truncate text-md font-medium text-ink">{block.title}</p>
              </div>
              {block.habits[0] ? (
                <Button
                  size={40}
                  variant={block.in_progress ? 'primary' : 'outline'}
                  icon={<Play size={16} strokeWidth={1.75} aria-hidden="true" />}
                  aria-label={`${t('card.startSession')}: ${block.title}`}
                  onClick={() =>
                    void navigate(
                      `/sessions?habit=${block.habits[0] ?? ''}&block=${block.instance}`,
                    )
                  }
                >
                  {t('card.startSession')}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  return (
    <Page
      title={t('common:nav.today')}
      heading={greeting}
      actions={
        <Button
          variant="outline"
          icon={<Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
          disabled={!online}
          onClick={() => void navigate('/habits/new')}
        >
          {t('common:actions.create')}
        </Button>
      }
    >
      {!online ? <Banner variant="offline">{t('common:sync.offlineBanner')}</Banner> : null}
      {reportNotice.data && reportTarget ? (
        <ActionBanner
          icon={BarChart3}
          title={t('reportBanner.title', { number: reportWeek ?? data.week.number })}
          description={t('reportBanner.body')}
          onClick={() => {
            if (reportNotice.data) readNotice.mutate(reportNotice.data.id);
            void navigate(reportTarget);
          }}
        />
      ) : null}
      {freezeOffer ? (
        <Banner
          variant="warning"
          title={t('shop:offers.todayTitle', { habit: freezeOffer.habitTitle })}
          action={{ label: t('shop:shield.apply'), onClick: () => void navigate('/shop') }}
        >
          {t('shop:shield.available', {
            deadline: formatInstant(freezeOffer.period.freeze_deadline ?? '', timezone, locale, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: 'numeric',
              minute: '2-digit',
            }),
          })}
        </Banner>
      ) : null}
      {data.habits
        .filter((item) => item.habit.calendar_link_broken && showsInToday(item.habit))
        .map((item) => (
          <BrokenLinkNotice
            key={item.habit.id}
            habitId={item.habit.id}
            habitTitle={item.habit.title}
          />
        ))}
      {data.habits.filter((item) => showsInToday(item.habit)).length === 0 ? (
        <EmptyState
          illustration={<EmptyTodayIllustration />}
          title={t('empty.title')}
          body={t('empty.body')}
          action={
            <Button
              size={48}
              icon={<Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
              onClick={() => void navigate('/habits/new')}
            >
              {t('empty.cta')}
            </Button>
          }
          secondaryAction={
            <Link
              to="/settings/import"
              className="inline-flex min-h-tap items-center gap-2 font-semibold"
            >
              <Upload size={16} strokeWidth={1.75} aria-hidden="true" />
              {t('empty.import')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-4 lg:hidden">
              {summary}
              {blockList}
            </div>
            {sections.pending.length + sections.done.length > 0 ? (
              <section aria-labelledby="build-title" className="flex flex-col gap-3">
                <h2
                  id="build-title"
                  className="flex items-baseline justify-between gap-2 text-md font-semibold text-ink"
                >
                  {t('sections.build')}
                  {sections.pending.length > 0 ? (
                    <span className="text-xs font-medium text-ink-2">
                      {t('sections.pendingCount', { count: sections.pending.length })}
                    </span>
                  ) : null}
                </h2>
                <ul className="grid gap-3 md:grid-cols-2">{sections.pending.map(renderCard)}</ul>
                {sections.done.length > 0 ? (
                  <>
                    <h3 className="mt-2 text-sm font-semibold text-ink-2">
                      {t('sections.doneToday')}
                    </h3>
                    <ul className="grid gap-3 md:grid-cols-2">{sections.done.map(renderCard)}</ul>
                  </>
                ) : null}
              </section>
            ) : null}
            {sections.quit.length > 0 ? (
              <section aria-labelledby="quit-title" className="flex flex-col gap-3">
                <h2 id="quit-title" className="text-md font-semibold text-ink">
                  {t('sections.quit')}
                </h2>
                <ul className="grid gap-3 md:grid-cols-2">{sections.quit.map(renderCard)}</ul>
              </section>
            ) : null}
          </div>
          <aside
            aria-label={t('summary.title', { done: data.summary.met, total: due })}
            className="hidden flex-col gap-4 lg:sticky lg:top-24 lg:flex lg:self-start"
          >
            {summary}
            {blockList}
            <WeekStrip days={data.week_days} today={data.date} locale={locale} />
          </aside>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(relapse)}
        destructive
        title={t('relapseDialog.title')}
        body={t('relapseDialog.body', { count: relapse?.streak.current ?? 0 })}
        confirmLabel={t('relapseDialog.confirm')}
        onCancel={() => setRelapse(null)}
        onConfirm={() => {
          if (relapse) void actions.setNegative(relapse, 'relapse');
          setRelapse(null);
        }}
      />
    </Page>
  );
}

/**
 * Desktop week strip (the "Esta semana" aside) from `Today.week_days`: one
 * request for the whole screen. Days after today show no percentage, since
 * nothing of them is evaluated yet.
 */
function WeekStrip({
  days,
  today,
  locale,
}: {
  days: Today['week_days'];
  today: string;
  locale: string;
}) {
  const { t } = useTranslation('common');
  const short = t('weekdays.short', { returnObjects: true }) as string[];
  const long = t('weekdays.long', { returnObjects: true }) as string[];
  return (
    <section
      aria-label={t('nav.week')}
      className="rounded-card border border-border bg-surface p-4"
    >
      <ul className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isToday = day.date === today;
          const completion = day.date <= today ? day.completion_rate : null;
          const pct = completion == null ? '' : formatPercent(completion, locale);
          return (
            <li
              key={day.date}
              aria-label={`${long[isoWeekday(day.date) - 1] ?? ''}${pct ? `: ${pct}` : ''}`}
              className={
                isToday
                  ? 'border-1.5 flex flex-col items-center gap-1 rounded-control border-primary bg-primary-soft py-2'
                  : 'flex flex-col items-center gap-1 rounded-control border border-dashed border-border py-2'
              }
            >
              <span className="text-xs font-semibold text-ink-2">
                {short[isoWeekday(day.date) - 1]}
              </span>
              <span className="min-h-4 text-2xs text-primary-soft-text tabular-nums">{pct}</span>
            </li>
          );
        })}
      </ul>
      <Link
        to="/week"
        className="mt-3 inline-flex min-h-tap items-center gap-1 text-sm font-semibold"
      >
        <Timer size={16} strokeWidth={1.75} aria-hidden="true" />
        {t('nav.week')}
      </Link>
    </section>
  );
}
