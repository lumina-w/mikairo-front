import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api, unwrap } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import type { components } from '@/shared/api/schema.gen';

export type WeeklyReport = components['schemas']['WeeklyReport'];
export type WeeklyReportHabit = components['schemas']['WeeklyReportHabit'];

/** One weekly report by its week start (R11); marked read the first time it is opened. */
export function useWeeklyReport(weekStart: string, online: boolean) {
  const client = useQueryClient();
  const report = useQuery({
    queryKey: queryKeys.reports.detail(weekStart),
    queryFn: () =>
      unwrap(
        api.GET('/reports/weekly/{week_start}', { params: { path: { week_start: weekStart } } }),
      ),
    enabled: online && weekStart !== '',
  });
  const read = useMutation({
    mutationFn: () =>
      unwrap(
        api.POST('/reports/weekly/{week_start}/read', {
          params: { path: { week_start: weekStart } },
        }),
      ),
    onSuccess: (updated) => {
      client.setQueryData(queryKeys.reports.detail(weekStart), updated);
      return client.invalidateQueries({ queryKey: queryKeys.reports.list() });
    },
  });
  const unread = report.data?.read_at === null;
  const { mutate, isIdle } = read;
  useEffect(() => {
    if (unread && online && isIdle) mutate();
  }, [unread, online, isIdle, mutate]);
  return report;
}

/**
 * Share of the scheduled days of the week's daily habits that closed with the
 * minimum (`days_met / days_due`, R11); null when no daily period was due, so
 * the line is hidden.
 */
export function reportDaysRatio(
  summary: Pick<WeeklyReport['payload']['summary'], 'days_due' | 'days_met'>,
): number | null {
  return summary.days_due > 0 ? summary.days_met / summary.days_due : null;
}

export type HabitVerdict = 'goal' | 'met' | 'near' | 'clean';

/** Verdict of a habit row: clean week for a habit to quit, goal or minimum met, or near miss. */
export function habitVerdict(habit: WeeklyReportHabit): HabitVerdict {
  if (habit.kind === 'negative') {
    return habit.clean_days !== null && habit.clean_days === habit.due_days
      ? 'clean'
      : habit.met_minimum
        ? 'met'
        : 'near';
  }
  if (habit.met_target) return 'goal';
  return habit.met_minimum ? 'met' : 'near';
}
