import { z } from 'zod';
import type { components } from '@/shared/api/schema.gen';

type HabitCreate = components['schemas']['HabitCreate'];

/** Title limit of the design (the contract accepts up to 60, so 40 is always valid). */
export const TITLE_MAX = 40;

export const habitFormSchema = z
  .object({
    kind: z.enum(['positive', 'negative']),
    title: z.string().trim().min(1, 'titleRequired').max(TITLE_MAX, 'titleTooLong'),
    description: z.string().max(500),
    category: z.string(),
    link_type: z.enum(['free', 'calendar']),
    calendar_series: z.string(),
    unit: z.enum(['check', 'times', 'minutes', 'hours', 'liters', 'milliliters', 'grams']),
    minimum: z.number().nullable(),
    target: z.number().nullable(),
    frequency: z.enum(['daily', 'weekly', 'monthly']),
    schedule_days: z.array(z.number().int().min(1).max(7)),
    times_per_period: z.number().int().min(1).max(31),
    checkins_per_day: z.number().int().min(1).max(10),
    reminders: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)),
  })
  .superRefine((value, ctx) => {
    if (value.kind === 'positive') {
      if (value.minimum === null || value.minimum <= 0)
        ctx.addIssue({ code: 'custom', path: ['minimum'], message: 'minRequired' });
      if (value.target !== null && value.minimum !== null && value.target < value.minimum)
        ctx.addIssue({ code: 'custom', path: ['target'], message: 'goalBelowMin' });
    }
    if (value.frequency === 'daily' && value.schedule_days.length === 0)
      ctx.addIssue({ code: 'custom', path: ['schedule_days'], message: 'daysRequired' });
    if (value.link_type === 'calendar' && !value.calendar_series)
      ctx.addIssue({ code: 'custom', path: ['calendar_series'], message: 'blockRequired' });
    if (value.frequency !== 'daily' && value.frequency === 'weekly' && value.times_per_period > 7)
      ctx.addIssue({ code: 'custom', path: ['times_per_period'], message: 'invalidNumber' });
  });

export type HabitFormValues = z.infer<typeof habitFormSchema>;

export const habitFormDefaults: HabitFormValues = {
  kind: 'positive',
  title: '',
  description: '',
  category: '',
  link_type: 'free',
  calendar_series: '',
  unit: 'times',
  minimum: 1,
  target: null,
  frequency: 'daily',
  schedule_days: [1, 2, 3, 4, 5, 6, 7],
  times_per_period: 3,
  checkins_per_day: 1,
  reminders: [],
};

/** Form values to the contract body (R3, R4, R6 shapes). */
export function toHabitBody(values: HabitFormValues): Omit<HabitCreate, 'reminders'> {
  const negative = values.kind === 'negative';
  const everyDay = values.schedule_days.length === 7;
  return {
    kind: values.kind,
    title: values.title.trim(),
    description: values.description.trim() || null,
    category: values.category || null,
    link_type: values.link_type,
    calendar_series: values.link_type === 'calendar' ? values.calendar_series : null,
    unit: negative ? 'check' : values.unit,
    minimum: negative ? null : values.minimum,
    target: negative ? null : (values.target ?? values.minimum),
    frequency: values.frequency,
    schedule_days: values.frequency === 'daily' && !everyDay ? values.schedule_days : null,
    times_per_period: !negative && values.frequency !== 'daily' ? values.times_per_period : null,
    checkins_per_day: !negative && values.unit === 'check' ? values.checkins_per_day : 1,
  };
}

export function fromHabit(
  habit: components['schemas']['Habit'],
  reminders: string[],
): HabitFormValues {
  return {
    kind: habit.kind,
    title: habit.title,
    description: habit.description ?? '',
    category: habit.category ?? '',
    link_type: habit.link_type,
    calendar_series: habit.calendar_series ?? '',
    unit: habit.unit,
    minimum: habit.minimum ?? null,
    target: habit.target ?? null,
    frequency: habit.frequency,
    schedule_days: habit.schedule_days ?? [1, 2, 3, 4, 5, 6, 7],
    times_per_period: habit.times_per_period ?? 3,
    checkins_per_day: habit.checkins_per_day,
    reminders,
  };
}
