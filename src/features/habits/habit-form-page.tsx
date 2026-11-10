import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { CategoryFormDialog } from '@/features/categories/category-form-dialog';
import { useCategories } from '@/features/categories/use-categories';
import { useCalendarIntegration, useCalendarSeries } from '@/features/integrations/use-calendar';
import { useEnums } from '@/shared/api/enums';
import { isApiError } from '@/shared/api/problem';
import { useOnline } from '@/shared/hooks/use-online';
import { parseDecimal } from '@/shared/lib/decimal';
import { formatNumber, unitSymbolKey } from '@/shared/lib/format';
import { Button, IconButton } from '@/shared/ui/atoms/button';
import { Banner } from '@/shared/ui/molecules/banner';
import { DayPicker } from '@/shared/ui/molecules/day-picker';
import { NumberWithUnit } from '@/shared/ui/molecules/number-with-unit';
import { RadioCard } from '@/shared/ui/molecules/radio-card';
import { SegmentedControl } from '@/shared/ui/molecules/segmented-control';
import { SelectField } from '@/shared/ui/molecules/select-field';
import { Stepper } from '@/shared/ui/molecules/stepper';
import { TextAreaField, TextField } from '@/shared/ui/molecules/text-field';
import { AddTimeChip, TimeChip } from '@/shared/ui/molecules/time-chip';
import { HabitCard } from '@/shared/ui/organisms/habit-card';
import { toast } from '@/shared/ui/organisms/toast-store';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { Page } from '@/shared/ui/templates/page';
import {
  DEFAULT_LIMITS,
  TITLE_MAX,
  fromHabit,
  habitFormDefaults,
  isValidQuickAdd,
  makeHabitFormSchema,
  toHabitBody,
  usesCheckinLabels,
  usesQuickAdds,
  type HabitFormValues,
} from './habit-form-schema';
import { useCreateHabit, useHabit, useUpdateHabit } from './use-habits';
import { useReminders, useSaveReminders } from './use-reminders';

const UNITS = ['times', 'minutes', 'hours', 'liters', 'milliliters', 'grams', 'check'] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-4">
      <legend className="float-left mb-1 w-full text-md font-semibold text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

/**
 * Create and edit habit (artboards 6a to 6c). Validation on blur and on submit;
 * the save button stays enabled and focuses the first invalid field. Habits
 * are edited online (offline sync protocol: habits are pulled, not pushed).
 */
export function HabitFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const habit = useHabit(id);
  const reminders = useReminders(id);
  if (editing && (habit.isPending || reminders.isPending)) return <PageSkeleton />;
  if (editing && habit.isError) throw habit.error;
  const initial =
    editing && habit.data
      ? fromHabit(
          habit.data,
          (reminders.data ?? []).map((r) => r.local_time.slice(0, 5)),
        )
      : habitFormDefaults;
  return (
    <HabitForm
      key={habit.data?.updated_at ?? 'new'}
      id={id}
      initial={initial}
      updatedAt={habit.data?.updated_at}
    />
  );
}

function HabitForm({
  id,
  initial,
  updatedAt,
}: {
  id?: string;
  initial: HabitFormValues;
  updatedAt?: string;
}) {
  const { t, i18n } = useTranslation(['habitForm', 'common', 'categories']);
  const navigate = useNavigate();
  const online = useOnline();
  const me = useMe();
  const categories = useCategories();
  const calendar = useCalendarIntegration();
  const connected = calendar.data?.connected === true;
  const series = useCalendarSeries(connected);
  const create = useCreateHabit();
  const update = useUpdateHabit();
  const existingReminders = useReminders(id);
  const saveReminders = useSaveReminders();
  const [categoryDialog, setCategoryDialog] = useState(false);
  const [stale, setStale] = useState(false);
  const [newTime, setNewTime] = useState('');
  const [quickText, setQuickText] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);
  const enums = useEnums();
  const labelMax = enums.data?.limits.checkin_label_max ?? DEFAULT_LIMITS.checkinLabelMax;
  const quickAddsMax = enums.data?.limits.quick_adds_max ?? DEFAULT_LIMITS.quickAddsMax;
  const schema = useMemo(
    () => makeHabitFormSchema({ checkinLabelMax: labelMax, quickAddsMax }),
    [labelMax, quickAddsMax],
  );
  const [minText, setMinText] = useState(
    initial.minimum === null ? '' : formatNumber(initial.minimum, i18n.language),
  );
  const [goalText, setGoalText] = useState(
    initial.target === null ? '' : formatNumber(initial.target, i18n.language),
  );

  const form = useForm<HabitFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: initial,
    shouldFocusError: true,
  });
  const { errors, isSubmitting } = form.formState;
  const values = useWatch({ control: form.control }) as HabitFormValues;
  const negative = values.kind === 'negative';
  const unitLabel = (unit: string) => {
    const key = unitSymbolKey[unit as keyof typeof unitSymbolKey];
    return key ? t(`common:units.${key}`) : '';
  };
  const error = (name: keyof HabitFormValues, params: Record<string, unknown> = {}) => {
    const message = errors[name]?.message;
    return message ? t(`errors.${message}`, params) : undefined;
  };
  const labelError = (index: number) => {
    const message = errors.checkin_labels?.[index]?.message;
    return message ? t(`errors.${message}`, { max: labelMax }) : undefined;
  };
  const fmtQuick = (amount: number) =>
    `+${formatNumber(amount, i18n.language)} ${unitLabel(values.unit)}`.trim();
  const addQuick = () => {
    const amount = parseDecimal(quickText, i18n.language);
    if (!isValidQuickAdd(amount)) {
      setQuickError(t('errors.quickAddInvalid'));
      return;
    }
    setQuickError(null);
    setQuickText('');
    if (values.quick_adds.includes(amount) || values.quick_adds.length >= quickAddsMax) return;
    form.setValue(
      'quick_adds',
      [...values.quick_adds, amount].sort((a, b) => a - b),
      { shouldValidate: true },
    );
  };

  useEffect(() => {
    if (negative) form.setValue('unit', 'check');
  }, [negative, form]);

  const categoryOptions = useMemo(
    () => [
      { value: '', label: t('category.none') },
      ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.name })),
    ],
    [categories.data, t],
  );
  const selectedCategory = categories.data?.find((c) => c.id === values.category);

  const onSubmit = form.handleSubmit(async (formValues) => {
    setStale(false);
    const body = toHabitBody(formValues);
    try {
      if (id) {
        await update.mutateAsync({ id, body: { ...body, updated_at: updatedAt } });
        await saveReminders(id, existingReminders.data ?? [], formValues.reminders);
        toast.success(t('saved'));
        await navigate(`/habits/${id}`);
      } else {
        const created = await create.mutateAsync({
          ...body,
          keep_logging: true,
          reminders: formValues.reminders.map((time) => ({ local_time: time, enabled: true })),
        });
        toast.success(t('common:toast.habitCreated', { habit: created.title }));
        await navigate('/today');
      }
    } catch (problem) {
      if (isApiError(problem) && problem.code === 'stale_update') {
        setStale(true);
        return;
      }
      if (isApiError(problem)) {
        for (const [field, list] of Object.entries(problem.fieldErrors)) {
          if (field in initial)
            form.setError(field as keyof HabitFormValues, { message: list[0]?.message });
        }
      }
    }
  });

  const title = id ? t('titleEdit') : t('titleNew');

  return (
    <Page
      title={title}
      actions={
        <div className="flex items-center gap-2">
          <IconButton label={t('common:actions.close')} onClick={() => void navigate(-1)}>
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <Button type="submit" form="habit-form" loading={isSubmitting} disabled={!online}>
            {t('save')}
          </Button>
        </div>
      }
    >
      {!online ? <Banner variant="offline">{t('common:onlineOnly')}</Banner> : null}
      {stale ? <Banner variant="warning">{t('stale')}</Banner> : null}
      {id ? <p className="text-sm text-ink-2">{t('changesFrom')}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <form
          id="habit-form"
          noValidate
          onSubmit={(event) => void onSubmit(event)}
          className="grid min-w-0 gap-4 xl:grid-cols-2"
        >
          <div className="flex min-w-0 flex-col gap-4">
            <Section title={t('type.label')}>
              <Controller
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <SegmentedControl
                    label={t('type.label')}
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: 'positive', label: t('type.build') },
                      { value: 'negative', label: t('type.quit') },
                    ]}
                  />
                )}
              />
              <TextField
                label={t('title.label')}
                placeholder={t('title.placeholder')}
                maxLength={TITLE_MAX}
                showCounter
                value={values.title}
                error={error('title')}
                {...form.register('title')}
              />
              <TextAreaField
                label={`${t('description.label')} ${t('common:actions.optional')}`}
                placeholder={t('description.placeholder')}
                maxLength={500}
                {...form.register('description')}
              />
              <div className="flex items-end gap-2">
                <SelectField
                  className="flex-1"
                  label={t('category.label')}
                  options={categoryOptions}
                  {...form.register('category')}
                />
                <Button variant="outline" onClick={() => setCategoryDialog(true)}>
                  {t('category.new')}
                </Button>
              </div>
            </Section>
            <Section title={t('link.section')}>
              <div role="radiogroup" aria-label={t('link.section')} className="flex flex-col gap-2">
                <RadioCard
                  name="link_type"
                  value="free"
                  checked={values.link_type === 'free'}
                  onChange={() => form.setValue('link_type', 'free')}
                  title={t('link.free')}
                  description={t('link.freeHelp')}
                />
                <RadioCard
                  name="link_type"
                  value="calendar"
                  checked={values.link_type === 'calendar'}
                  disabled={!connected}
                  onChange={() => form.setValue('link_type', 'calendar')}
                  title={t('link.calendar')}
                  description={t('link.calendarHelp')}
                />
              </div>
              {!connected ? (
                <p className="text-sm text-ink-2">
                  {t('link.noCalendar')}{' '}
                  <Link to="/settings/calendar" className="font-semibold">
                    {t('link.connect')}
                  </Link>
                </p>
              ) : null}
              {values.link_type === 'calendar' ? (
                <SelectField
                  label={t('link.seriesLabel')}
                  error={error('calendar_series')}
                  options={[
                    { value: '', label: t('link.seriesPlaceholder') },
                    ...(series.data ?? []).map((s) => ({
                      value: s.id,
                      label: `${s.title} · ${s.source_name}`,
                    })),
                  ]}
                  {...form.register('calendar_series')}
                />
              ) : null}
            </Section>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Section title={t('measure.section')}>
              {negative ? (
                <p className="text-sm text-ink-2">{t('negativeHelp')}</p>
              ) : (
                <>
                  <SelectField
                    label={t('measure.unit')}
                    options={UNITS.map((unit) => ({ value: unit, label: t(`units.${unit}`) }))}
                    {...form.register('unit')}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <NumberWithUnit
                      label={t('measure.min')}
                      unit={unitLabel(values.unit)}
                      value={minText}
                      error={error('minimum')}
                      onChange={(event) => setMinText(event.target.value)}
                      onBlur={() =>
                        form.setValue('minimum', parseDecimal(minText, i18n.language), {
                          shouldValidate: true,
                        })
                      }
                    />
                    <NumberWithUnit
                      label={t('measure.goal')}
                      unit={unitLabel(values.unit)}
                      value={goalText}
                      error={error('target', { goal: goalText, min: minText })}
                      onChange={(event) => setGoalText(event.target.value)}
                      onBlur={() =>
                        form.setValue('target', parseDecimal(goalText, i18n.language), {
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                  <p className="text-xs text-ink-2">{t('measure.help')}</p>
                  {usesQuickAdds(values) ? (
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-ink">{t('quickAdds.title')}</span>
                      {values.quick_adds.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {values.quick_adds.map((amount) => (
                            <TimeChip
                              key={amount}
                              icon={null}
                              time={fmtQuick(amount)}
                              removeLabel={t('quickAdds.remove', { amount: fmtQuick(amount) })}
                              onRemove={() =>
                                form.setValue(
                                  'quick_adds',
                                  values.quick_adds.filter((value) => value !== amount),
                                  { shouldValidate: true },
                                )
                              }
                            />
                          ))}
                        </div>
                      ) : null}
                      {values.quick_adds.length < quickAddsMax ? (
                        <div className="flex flex-wrap items-end gap-2">
                          <NumberWithUnit
                            className="w-40"
                            label={t('quickAdds.value')}
                            unit={unitLabel(values.unit)}
                            value={quickText}
                            error={quickError ?? error('quick_adds', { max: quickAddsMax })}
                            onChange={(event) => setQuickText(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                addQuick();
                              }
                            }}
                          />
                          <AddTimeChip
                            className="mb-0.5"
                            label={t('quickAdds.add')}
                            onClick={addQuick}
                          />
                        </div>
                      ) : null}
                      <p className="text-xs text-ink-2">
                        {t('quickAdds.help', { count: quickAddsMax })}
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </Section>
            <Section title={t('frequency.section')}>
              <Controller
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <SegmentedControl
                    label={t('frequency.section')}
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: 'daily', label: t('frequency.daily') },
                      { value: 'weekly', label: t('frequency.weekly') },
                      { value: 'monthly', label: t('frequency.monthly') },
                    ]}
                  />
                )}
              />
              {values.frequency === 'daily' ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink">
                    {t('frequency.specificDays')}
                  </span>
                  <Controller
                    control={form.control}
                    name="schedule_days"
                    render={({ field }) => (
                      <DayPicker
                        label={t('frequency.specificDays')}
                        value={field.value}
                        onChange={field.onChange}
                        weekStartDay={me.data?.week_start_day ?? 0}
                      />
                    )}
                  />
                  {error('schedule_days') ? (
                    <p className="text-xs font-medium text-danger-text">{error('schedule_days')}</p>
                  ) : null}
                </div>
              ) : negative ? null : (
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink">
                    {t('frequency.timesPerPeriod')}
                  </span>
                  <Controller
                    control={form.control}
                    name="times_per_period"
                    render={({ field }) => (
                      <Stepper
                        value={field.value}
                        step={1}
                        min={1}
                        max={values.frequency === 'weekly' ? 7 : 31}
                        decreaseLabel="−1"
                        increaseLabel="+1"
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
              )}
              {!negative && values.unit === 'check' ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink">{t('frequency.logsPerDay')}</span>
                  <Controller
                    control={form.control}
                    name="checkins_per_day"
                    render={({ field }) => (
                      <Stepper
                        value={field.value}
                        step={1}
                        min={1}
                        max={10}
                        decreaseLabel="−1"
                        increaseLabel="+1"
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
              ) : null}
              {usesCheckinLabels(values) ? (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium text-ink">{t('labels.title')}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Array.from({ length: values.checkins_per_day }, (_, index) => (
                      <TextField
                        key={index}
                        label={t('labels.item', { number: index + 1 })}
                        placeholder={String(index + 1)}
                        maxLength={labelMax}
                        value={values.checkin_labels[index] ?? ''}
                        error={labelError(index)}
                        onChange={(event) => {
                          const next = Array.from(
                            { length: Math.max(values.checkin_labels.length, index + 1) },
                            (_, i) => values.checkin_labels[i] ?? '',
                          );
                          next[index] = event.target.value;
                          form.setValue('checkin_labels', next, { shouldValidate: true });
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-ink-2">{t('labels.help')}</p>
                </fieldset>
              ) : null}
            </Section>
            <Section title={t('reminders.section')}>
              <div className="flex flex-wrap gap-2">
                {values.reminders.map((time) => (
                  <TimeChip
                    key={time}
                    time={time}
                    removeLabel={t('reminders.remove', { time })}
                    onRemove={() =>
                      form.setValue(
                        'reminders',
                        values.reminders.filter((r) => r !== time),
                      )
                    }
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                  {t('reminders.add')}
                  <input
                    type="time"
                    value={newTime}
                    onChange={(event) => setNewTime(event.target.value)}
                    className="min-h-tap rounded-control border border-border bg-surface px-3 text-md text-ink"
                  />
                </label>
                <AddTimeChip
                  label={t('reminders.add')}
                  onClick={() => {
                    if (
                      newTime &&
                      !values.reminders.includes(newTime) &&
                      values.reminders.length < 10
                    )
                      form.setValue('reminders', [...values.reminders, newTime].sort());
                    setNewTime('');
                  }}
                />
              </div>
            </Section>
          </div>
        </form>
        <aside
          aria-label={t('preview.label')}
          className="flex flex-col gap-2 lg:sticky lg:top-24 lg:self-start"
        >
          <h2 className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
            {t('preview.label')}
          </h2>
          <HabitCard
            habit={{
              id: 'preview',
              title: values.title.trim() || t('title.placeholder'),
              kind: negative
                ? 'negative'
                : values.link_type === 'calendar'
                  ? 'calendar'
                  : values.unit === 'check'
                    ? values.checkins_per_day > 1
                      ? 'multi'
                      : 'check'
                    : 'quantity',
              category: selectedCategory
                ? { name: selectedCategory.name, color: selectedCategory.color }
                : null,
              unitLabel: unitLabel(values.unit),
              min: values.minimum ?? 0,
              goal: values.target ?? values.minimum ?? 0,
              value: 0,
              streak: 0,
              negativeWhat: values.title,
              segments: Array.from({ length: values.checkins_per_day }, (_, i) => ({
                label: values.checkin_labels[i]?.trim() || String(i + 1),
                done: false,
              })),
              quickAdds: usesQuickAdds(values) ? values.quick_adds : undefined,
            }}
            status="pending"
            detailsHref="#"
            onLog={() => undefined}
          />
        </aside>
      </div>
      <CategoryFormDialog
        open={categoryDialog}
        onClose={() => setCategoryDialog(false)}
        onSaved={(category) => form.setValue('category', category.id)}
      />
    </Page>
  );
}
