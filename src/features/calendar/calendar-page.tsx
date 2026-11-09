import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { DayStatusMark } from '@/features/week/day-status';
import { dayStatusStyle } from '@/features/week/day-status-style';
import { api, unwrap } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import { cn } from '@/shared/lib/cn';
import {
  addDaysLocal,
  formatInstant,
  formatLocalDate,
  isLocalDate,
  todayIn,
  weekDates,
  weekStartFor,
  weekdayIndex,
  type WeekStartDay,
} from '@/shared/lib/dates';
import { capitalizeFirst, formatNumber, formatPercent } from '@/shared/lib/format';
import { Button, IconButton } from '@/shared/ui/atoms/button';
import { Dialog } from '@/shared/ui/organisms/dialog';
import { heatLevel } from '@/shared/ui/organisms/heat-level';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';

const heatBg = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4'] as const;

function parseParam(
  param: string | undefined,
  today: string,
): { month: string; day: string | null } {
  if (param && isLocalDate(param)) return { month: param.slice(0, 7), day: param };
  if (param && /^\d{4}-\d{2}$/.test(param)) return { month: param, day: null };
  return { month: today.slice(0, 7), day: null };
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const date = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Monthly calendar (5a, 5c) with a roving-tabindex day grid and the day detail (5b) in a sheet. */
export function CalendarPage() {
  const { param } = useParams();
  const { t, i18n } = useTranslation(['calendar', 'common', 'week']);
  const navigate = useNavigate();
  const me = useMe();
  const locale = i18n.language;
  const today = todayIn(me.data?.timezone ?? 'UTC');
  const { month, day } = parseParam(param, today);
  const [year, monthNumber] = month.split('-').map(Number) as [number, number];
  const weekStartDay = (me.data?.week_start_day ?? 0) as WeekStartDay;
  const [asList, setAsList] = useState(false);
  const [focusDate, setFocusDate] = useState<string>(
    day ?? (today.startsWith(month) ? today : `${month}-01`),
  );
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const calendar = useQuery({
    queryKey: queryKeys.views.month(year, monthNumber),
    queryFn: () =>
      unwrap(api.GET('/calendar/month', { params: { query: { year, month: monthNumber } } })),
  });

  if (calendar.isPending) return <PageSkeleton />;
  if (calendar.isError) throw calendar.error;
  const byDate = new Map(calendar.data.days.map((d) => [d.date, d]));
  const first = `${month}-01`;
  const gridStart = weekStartFor(first, weekStartDay);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const lastDay = `${month}-${String(daysInMonth).padStart(2, '0')}`;
  const weeks: string[][] = [];
  for (let start = gridStart; start <= lastDay; start = addDaysLocal(start, 7))
    weeks.push(weekDates(start));
  const short = t('common:weekdays.short', { returnObjects: true }) as string[];
  const title = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));

  function open(date: string) {
    void navigate(`/calendar/${date}`);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const index = weekdayIndex(date);
    const offset = (index - weekStartDay + 7) % 7;
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -offset,
      End: 6 - offset,
    };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open(date);
      return;
    }
    const delta = moves[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const next = addDaysLocal(date, delta);
    if (!next.startsWith(month)) return;
    setFocusDate(next);
    cellRefs.current.get(next)?.focus();
  }

  const dayLabel = (date: string) => {
    const info = byDate.get(date);
    return t('dayAria', {
      date: formatLocalDate(date, locale, { day: 'numeric', month: 'long' }),
      percent: info?.completion_rate == null ? '—' : formatPercent(info.completion_rate, locale),
    });
  };

  return (
    <Page
      title={t('title')}
      heading={capitalizeFirst(title, locale)}
      actions={
        <div className="flex items-center gap-1">
          <IconButton
            label={t('previousMonth')}
            onClick={() => void navigate(`/calendar/${shiftMonth(month, -1)}`)}
          >
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <IconButton
            label={t('nextMonth')}
            onClick={() => void navigate(`/calendar/${shiftMonth(month, 1)}`)}
          >
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <Button
            variant="ghost"
            size={40}
            aria-pressed={asList}
            onClick={() => setAsList((v) => !v)}
          >
            {t('common:actions.viewAsList')}
          </Button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
        {asList ? (
          <ul className="divide-y divide-border rounded-card border border-border bg-surface">
            {calendar.data.days.map((d) => (
              <li key={d.date}>
                <button
                  type="button"
                  onClick={() => open(d.date)}
                  className="flex min-h-tap w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm hover:bg-sunken focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="text-ink">
                    {capitalizeFirst(
                      formatLocalDate(d.date, locale, { weekday: 'long', day: 'numeric' }),
                      locale,
                    )}
                  </span>
                  <span className="text-ink-2 tabular-nums">
                    {d.due === 0
                      ? '—'
                      : `${d.met}/${d.due} · ${formatPercent(d.completion_rate ?? 0, locale)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-3">
            <div role="grid" aria-label={title} className="flex flex-col gap-1">
              <div role="row" className="grid grid-cols-7 gap-1">
                {weekDates(gridStart).map((date) => (
                  <span
                    key={date}
                    role="columnheader"
                    className="py-1 text-center text-xs font-semibold text-ink-2"
                  >
                    {short[weekdayIndex(date)]}
                  </span>
                ))}
              </div>
              {weeks.map((week) => (
                <div role="row" key={week[0]} className="grid grid-cols-7 gap-1">
                  {week.map((date) => {
                    if (!date.startsWith(month))
                      return <span key={date} role="gridcell" aria-hidden="true" />;
                    const info = byDate.get(date);
                    const level = info && info.due > 0 ? heatLevel(info.completion_rate) : 0;
                    return (
                      <span key={date} role="gridcell" aria-selected={date === day}>
                        <button
                          ref={(element) => {
                            if (element) cellRefs.current.set(date, element);
                          }}
                          type="button"
                          tabIndex={date === focusDate ? 0 : -1}
                          onKeyDown={(event) => onKeyDown(event, date)}
                          onClick={() => open(date)}
                          className={cn(
                            'flex min-h-12 w-full flex-col items-start justify-between rounded-control p-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-24 lg:p-2',
                            heatBg[level],
                            level >= 3 ? 'text-white' : 'text-ink',
                            date === today && 'ring-2 ring-primary',
                            date === day && 'ring-2 ring-ink',
                          )}
                        >
                          <span className="sr-only">{dayLabel(date)}</span>
                          <span aria-hidden="true" className="text-xs font-semibold tabular-nums">
                            {formatLocalDate(date, locale, { day: 'numeric' })}
                          </span>
                          {info && info.due > 0 ? (
                            <span
                              aria-hidden="true"
                              className="text-2xs font-medium tabular-nums lg:text-xs"
                            >
                              {formatPercent(info.completion_rate ?? 0, locale)}
                            </span>
                          ) : null}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="flex items-center gap-1 text-2xs text-ink-2">
              {t('legendMin')}
              {heatBg.map((bg) => (
                <span key={bg} className={cn('size-3 rounded-[3px]', bg)} />
              ))}
              {t('legendMax')}
            </div>
          </div>
        )}
        <div className="hidden lg:block">{day ? <DayDetail date={day} /> : null}</div>
      </div>
      <div className="lg:hidden">
        <Dialog
          open={Boolean(day)}
          onClose={() => void navigate(`/calendar/${month}`)}
          title={
            day
              ? capitalizeFirst(
                  formatLocalDate(day, locale, { weekday: 'long', day: 'numeric', month: 'long' }),
                  locale,
                )
              : ''
          }
        >
          {day ? <DayDetail date={day} embedded /> : null}
        </Dialog>
      </div>
    </Page>
  );
}

/** Day detail (5b): habits with status and value, logs and sessions, calendar blocks. */
function DayDetail({ date, embedded = false }: { date: string; embedded?: boolean }) {
  const { t, i18n } = useTranslation(['calendar', 'common']);
  const me = useMe();
  const locale = i18n.language;
  const timezone = me.data?.timezone ?? 'UTC';
  const detail = useQuery({
    queryKey: queryKeys.views.day(date),
    queryFn: () => unwrap(api.GET('/calendar/days/{date}', { params: { path: { date } } })),
  });
  if (!detail.data) return <p className="text-sm text-ink-2">{t('common:a11y.loading')}</p>;
  const habits = detail.data.habits;
  const done = habits.filter(
    (h) => h.status === 'met' || h.status === 'clean' || h.status === 'protected',
  ).length;
  return (
    <section
      aria-label={formatLocalDate(date, locale, { day: 'numeric', month: 'long' })}
      className={cn(
        'flex flex-col gap-4',
        !embedded && 'rounded-card border border-border bg-surface p-4',
      )}
    >
      {!embedded ? (
        <h2 className="text-md font-semibold text-ink">
          {capitalizeFirst(
            formatLocalDate(date, locale, { weekday: 'long', day: 'numeric', month: 'long' }),
            locale,
          )}
        </h2>
      ) : null}
      <p className="text-sm text-ink-2">
        {t('day.summary', {
          done,
          total: habits.length,
          percent: habits.length ? formatPercent(done / habits.length, locale) : '—',
        })}
      </p>
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
          {t('day.habits')}
        </h3>
        <ul className="flex flex-col gap-2">
          {habits.map((item) => (
            <li key={item.habit.id} className="flex items-center gap-3">
              <DayStatusMark status={item.status} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">
                  {item.habit.title}
                </span>
                <span className="block text-xs text-ink-2">
                  {t(`common:${dayStatusStyle[item.status].labelKey}`)}
                  {item.total_value ? ` · ${formatNumber(item.total_value, locale)}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {detail.data.events.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
            {t('day.blocks')}
          </h3>
          <ul className="flex flex-col gap-1 text-sm text-ink">
            {detail.data.events.map((event) => (
              <li key={event.id} className="flex justify-between gap-3">
                <span className="truncate">{event.title}</span>
                <span className="flex-none text-ink-2 tabular-nums">
                  {formatInstant(event.start_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                  –
                  {formatInstant(event.end_at, timezone, locale, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
