import { BarChart3, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { useMe } from '@/features/account/use-me';
import {
  addDaysLocal,
  formatLocalDate,
  isLocalDate,
  isoWeekday,
  todayIn,
  weekInfo,
  weekRangeParts,
  type WeekStartDay,
} from '@/shared/lib/dates';
import { formatPercent } from '@/shared/lib/format';
import { Button, IconButton } from '@/shared/ui/atoms/button';
import { ActionBanner } from '@/shared/ui/molecules/banner';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { DayStatusMark } from './day-status';
import { dayStatusStyle } from './day-status-style';
import { useWeek } from './use-week';
import { dayCompletion, weekCompletion, type Week } from './week-utils';

/**
 * Week grid (artboards 4a to 4c): habits to build, a separator, habits to
 * quit; seven status cells per row with an icon and an accessible label, the
 * met/scheduled counter, the per-day percentage and the week total.
 */
export function WeekPage() {
  const { isoWeek } = useParams();
  const { t, i18n } = useTranslation(['week', 'common', 'today']);
  const navigate = useNavigate();
  const me = useMe();
  const start = isoWeek && isLocalDate(isoWeek) ? isoWeek : undefined;
  const week = useWeek(start);
  const locale = i18n.language;
  const weekStartDay = (me.data?.week_start_day ?? 0) as WeekStartDay;
  const current = weekInfo(todayIn(me.data?.timezone ?? 'UTC'), weekStartDay);

  if (week.isPending) return <PageSkeleton />;
  if (week.isError) throw week.error;
  const data: Week = week.data;
  const long = t('common:weekdays.long', { returnObjects: true }) as string[];
  const short = t('common:weekdays.short', { returnObjects: true }) as string[];
  const build = data.habits.filter((row) => row.habit.kind === 'positive');
  const quit = data.habits.filter((row) => row.habit.kind === 'negative');
  const total = weekCompletion(data);
  const range = t(
    'common:header.weekRange',
    weekRangeParts(data.week.start, data.week.end, locale),
  );
  const go = (date: string) => void navigate(`/week/${date}`);

  const row = (item: Week['habits'][number]) => (
    <tr key={item.habit.id} className="border-t border-border">
      <th scope="row" className="max-w-0 truncate py-2 pr-2 text-left text-sm font-medium text-ink">
        <Link to={`/habits/${item.habit.id}`} className="text-ink hover:underline">
          {item.habit.title}
        </Link>
      </th>
      {item.cells.map((cell) => (
        <td key={cell.date} className="py-1 text-center">
          <span className="sr-only">
            {t('cellAria', {
              habit: item.habit.title,
              day: long[isoWeekday(cell.date) - 1],
              date: formatLocalDate(cell.date, locale, { day: 'numeric' }),
              status: t(`common:${dayStatusStyle[cell.status].labelKey}`),
            })}
          </span>
          <span className="inline-flex lg:hidden">
            <DayStatusMark status={cell.status} size="sm" />
          </span>
          <span className="hidden lg:inline-flex">
            <DayStatusMark status={cell.status} />
          </span>
        </td>
      ))}
      <td className="py-2 pl-2 text-right text-xs font-semibold text-ink-2 tabular-nums">
        {item.counters.met_days}/{item.counters.due_days}
      </td>
    </tr>
  );

  return (
    <Page
      title={t('title')}
      heading={t('common:header.week', { number: data.week.number })}
      description={range}
      actions={
        <div className="flex items-center gap-1">
          <IconButton label={t('previous')} onClick={() => go(addDaysLocal(data.week.start, -7))}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <IconButton label={t('next')} onClick={() => go(addDaysLocal(data.week.start, 7))}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          {data.week.start !== current.start ? (
            <Button variant="ghost" size={40} onClick={() => void navigate('/week')}>
              {t('backToCurrent')}
            </Button>
          ) : null}
        </div>
      }
    >
      {data.report_available ? (
        <ActionBanner
          icon={BarChart3}
          title={t('today:reportBanner.title', { number: data.week.number })}
          description={t('today:reportBanner.body')}
          onClick={() => void navigate(`/report/${data.week.start}`)}
        />
      ) : null}
      <div className="relative overflow-x-auto rounded-card border border-border bg-surface px-3 py-2 md:px-4">
        <table className="w-full min-w-[22rem] table-fixed border-collapse">
          <caption className="sr-only">{t('tableLabel')}</caption>
          <colgroup>
            <col className="w-23 md:w-50 lg:w-60" />
            {data.days.map((day) => (
              <col key={day} />
            ))}
            <col className="w-11 lg:w-18" />
          </colgroup>
          <thead>
            <tr className="text-xs text-ink-2">
              <th scope="col" className="py-2 text-left font-medium">
                <span className="sr-only">{t('common:nav.today')}</span>
              </th>
              {data.days.map((day) => (
                <th key={day} scope="col" className="py-2 text-center font-semibold">
                  <abbr title={long[isoWeekday(day) - 1]} className="no-underline">
                    {short[isoWeekday(day) - 1]}
                  </abbr>
                  <span className="block font-normal tabular-nums">
                    {formatLocalDate(day, locale, { day: 'numeric' })}
                  </span>
                </th>
              ))}
              <th scope="col" className="py-2 text-right font-medium">
                <span className="sr-only">{t('legend.min')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {build.map(row)}
            {quit.length > 0 ? (
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={9}
                  className="pt-4 pb-1 text-left text-xs font-semibold tracking-wide text-ink-2 uppercase"
                >
                  {t('quitSection')}
                </th>
              </tr>
            ) : null}
            {quit.map(row)}
          </tbody>
          <tfoot>
            <tr className="border-t border-border text-xs text-ink-2">
              <th scope="row" className="py-2 text-left font-semibold">
                {t('total')} {total == null ? '' : formatPercent(total, locale)}
              </th>
              {data.days.map((day, index) => {
                const value = dayCompletion(data, index);
                return (
                  <td key={day} className="py-2 text-center tabular-nums">
                    {value == null ? '' : formatPercent(value, locale)}
                  </td>
                );
              })}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <ul
        className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-2"
        aria-label={t('tableLabel')}
      >
        {(['met', 'missed', 'protected', 'pending', 'empty'] as const).map((status) => (
          <li key={status} className="inline-flex items-center gap-1.5">
            <DayStatusMark status={status} size="sm" />
            {t(`common:${dayStatusStyle[status].labelKey}`)}
          </li>
        ))}
      </ul>
    </Page>
  );
}
