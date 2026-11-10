import { CalendarDays, LineChart, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useMe, useUpdateMe } from '@/features/account/use-me';
import { useCreateCategory } from '@/features/categories/use-categories';
import { useCreateHabit } from '@/features/habits/use-habits';
import { ImportWizard } from '@/features/imports/import-wizard';
import { useConnectGoogleCalendar } from '@/features/integrations/use-calendar';
import { deviceTimeZone, type WeekStartDay } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/atoms/button';
import type { CategoryColor } from '@/shared/ui/atoms/category-dot';
import { Banner } from '@/shared/ui/molecules/banner';
import { ColorPicker } from '@/shared/ui/molecules/color-picker';
import { SegmentedControl } from '@/shared/ui/molecules/segmented-control';
import { SelectField } from '@/shared/ui/molecules/select-field';
import { Stepper } from '@/shared/ui/molecules/stepper';
import { TextField } from '@/shared/ui/molecules/text-field';
import { HabitCard } from '@/shared/ui/organisms/habit-card';
import { toast } from '@/shared/ui/organisms/toast-store';
import { OnboardingTemplate } from '@/shared/ui/templates/onboarding-template';

/** IANA zones the browser knows, with the detected one first. */
function timeZoneOptions(detected: string) {
  const zones =
    typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [detected];
  return [detected, ...zones.filter((zone) => zone !== detected)].map((zone) => ({
    value: zone,
    label: zone.replaceAll('_', ' '),
  }));
}

/** Step 1 (3h): language, timezone and week start, saved to the account. */
function StepPreferences() {
  const { t, i18n } = useTranslation(['onboarding', 'habitForm', 'categories', 'auth']);
  const navigate = useNavigate();
  const me = useMe();
  const update = useUpdateMe();
  const detected = deviceTimeZone();
  const [locale, setLocale] = useState<'es' | 'en'>(
    me.data?.locale ?? (i18n.language === 'en' ? 'en' : 'es'),
  );
  const [timezone, setTimezone] = useState(me.data?.timezone ?? detected);
  const [weekStart, setWeekStart] = useState<WeekStartDay>(
    (me.data?.week_start_day ?? 0) as WeekStartDay,
  );
  const zones = useMemo(() => timeZoneOptions(detected), [detected]);

  return (
    <OnboardingTemplate
      step={1}
      title={t('step1.title')}
      subtitle={t('step1.subtitle')}
      skipTo="/welcome/2"
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void update
            .mutateAsync({ locale, timezone, week_start_day: weekStart })
            .then(() => navigate('/welcome/2'));
        }}
      >
        <div className="flex flex-col gap-1.5">
          <span id="lang-label" className="text-sm font-medium text-ink">
            {t('step1.language')}
          </span>
          <SegmentedControl
            label={t('step1.language')}
            value={locale}
            onChange={(value) => {
              setLocale(value);
              void i18n.changeLanguage(value);
            }}
            options={[
              { value: 'es', label: 'Español' },
              { value: 'en', label: 'English' },
            ]}
          />
        </div>
        <SelectField
          label={t('step1.timezone')}
          helper={timezone === detected ? t('step1.detected') : undefined}
          value={timezone}
          onChange={(event) => setTimezone(event.target.value)}
          options={zones}
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">{t('step1.weekStart')}</span>
          <SegmentedControl
            label={t('step1.weekStart')}
            value={String(weekStart)}
            onChange={(value) => setWeekStart(Number(value) as WeekStartDay)}
            options={[
              { value: '0', label: t('step1.monday') },
              { value: '6', label: t('step1.sunday') },
              { value: '5', label: t('step1.saturday') },
            ]}
          />
          <p className="text-xs text-ink-2">{t('step1.weekStartHelp')}</p>
        </div>
        {update.isError ? <Banner variant="error">{t('auth:errors.generic')}</Banner> : null}
        <Button type="submit" size={48} fullWidth loading={update.isPending}>
          {t('step1.submit')}
        </Button>
      </form>
    </OnboardingTemplate>
  );
}

/** Step 2 (3i, 3m): first category and habit (daily, free) with a live preview card. */
function StepFirstHabit() {
  const { t } = useTranslation(['onboarding', 'habitForm', 'categories', 'auth']);
  const navigate = useNavigate();
  const createCategory = useCreateCategory();
  const createHabit = useCreateHabit();
  const [categoryName, setCategoryName] = useState('');
  const [color, setColor] = useState<CategoryColor>('blue');
  const [kind, setKind] = useState<'positive' | 'negative'>('positive');
  const [title, setTitle] = useState('');
  const [minimum, setMinimum] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const titleError = submitted && !title.trim() ? t('habitForm:errors.titleRequired') : undefined;
  const busy = createCategory.isPending || createHabit.isPending;

  async function submit() {
    setSubmitted(true);
    if (!title.trim()) return;
    const category = categoryName.trim()
      ? await createCategory.mutateAsync({ name: categoryName.trim(), color })
      : null;
    await createHabit.mutateAsync(
      kind === 'negative'
        ? {
            kind,
            title: title.trim(),
            link_type: 'free',
            frequency: 'daily',
            category: category?.id ?? null,
            keep_logging: true,
          }
        : {
            kind,
            title: title.trim(),
            link_type: 'free',
            frequency: 'daily',
            unit: 'times',
            minimum,
            category: category?.id ?? null,
            keep_logging: true,
          },
    );
    toast.success(t('step2.created'));
    await navigate('/welcome/3');
  }

  return (
    <OnboardingTemplate
      step={2}
      title={t('step2.title')}
      subtitle={t('step2.subtitle')}
      skipTo="/welcome/3"
    >
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit().catch(() => undefined);
        }}
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-semibold text-ink">{t('step2.category')}</legend>
          <TextField
            label={t('step2.categoryName')}
            value={categoryName}
            maxLength={40}
            onChange={(event) => setCategoryName(event.target.value)}
          />
          <ColorPicker label={t('categories:color')} value={color} onChange={setColor} />
        </fieldset>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-semibold text-ink">{t('step2.habit')}</legend>
          <SegmentedControl
            label={t('habitForm:type.label')}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'positive', label: t('habitForm:type.build') },
              { value: 'negative', label: t('habitForm:type.quit') },
            ]}
          />
          <TextField
            label={t('habitForm:title.label')}
            placeholder={t('habitForm:title.placeholder')}
            value={title}
            maxLength={40}
            showCounter
            error={titleError}
            onChange={(event) => setTitle(event.target.value)}
          />
          {kind === 'positive' ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">{t('habitForm:measure.min')}</span>
              <Stepper
                value={minimum}
                step={1}
                min={1}
                unitLabel={t('common:units.times')}
                decreaseLabel={`− 1`}
                increaseLabel={`+ 1`}
                onChange={setMinimum}
              />
            </div>
          ) : null}
          <p className="text-xs text-ink-2">{t('step2.help')}</p>
        </fieldset>
        <section aria-label={t('step2.preview')} className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
            {t('step2.preview')}
          </h2>
          <HabitCard
            habit={{
              id: 'preview',
              title: title.trim() || t('habitForm:title.placeholder'),
              kind: kind === 'negative' ? 'negative' : 'quantity',
              category: categoryName.trim() ? { name: categoryName.trim(), color } : null,
              unitLabel: t('common:units.times'),
              min: minimum,
              goal: minimum,
              value: 0,
              streak: 0,
              negativeWhat: title.trim(),
            }}
            status="pending"
            detailsHref="#"
            onLog={() => undefined}
          />
        </section>
        {createHabit.isError || createCategory.isError ? (
          <Banner variant="error">{t('auth:errors.generic')}</Banner>
        ) : null}
        <Button type="submit" size={48} fullWidth loading={busy}>
          {t('step2.submit')}
        </Button>
        <Button variant="ghost" onClick={() => void navigate('/welcome/2/import')}>
          {t('step2.importCsv')}
        </Button>
      </form>
    </OnboardingTemplate>
  );
}

/**
 * Step 3 (3k, 3n): optional calendar connection with its three value points.
 * Both ways out finish the onboarding first (`PATCH /me {"onboarding_completed": true}`),
 * so the Google redirect comes back to the app instead of to step 1.
 */
function StepCalendar() {
  const { t } = useTranslation(['onboarding', 'habitForm', 'categories', 'auth']);
  const navigate = useNavigate();
  const connect = useConnectGoogleCalendar();
  const update = useUpdateMe();
  const [choice, setChoice] = useState<'connect' | 'later' | null>(null);
  const finish = (next: 'connect' | 'later') => {
    setChoice(next);
    void update
      .mutateAsync({ onboarding_completed: true })
      .then(() => (next === 'connect' ? connect.mutate() : navigate('/today')))
      .catch(() => undefined);
  };
  const points = [
    { icon: CalendarDays, title: t('step3.point1Title'), body: t('step3.point1Body') },
    { icon: Timer, title: t('step3.point2Title'), body: t('step3.point2Body') },
    { icon: LineChart, title: t('step3.point3Title'), body: t('step3.point3Body') },
  ];
  return (
    <OnboardingTemplate step={3} title={t('step3.title')} subtitle={t('step3.subtitle')}>
      <ul className="flex flex-col gap-4">
        {points.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="flex size-10 flex-none items-center justify-center rounded-control bg-primary-soft text-primary-soft-text">
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-md font-semibold text-ink">{title}</span>
              <span className="block text-sm text-ink-2">{body}</span>
            </span>
          </li>
        ))}
      </ul>
      <Banner variant="info">{t('step3.note')}</Banner>
      {connect.isError ? <Banner variant="error">{t('step3.connectError')}</Banner> : null}
      {update.isError ? <Banner variant="error">{t('auth:errors.generic')}</Banner> : null}
      <div className="flex flex-col gap-3">
        <Button
          size={48}
          fullWidth
          loading={connect.isPending || (update.isPending && choice === 'connect')}
          onClick={() => finish('connect')}
        >
          {t('step3.connect')}
        </Button>
        <Button
          variant="secondary"
          size={48}
          fullWidth
          loading={update.isPending && choice === 'later'}
          onClick={() => finish('later')}
        >
          {t('step3.later')}
        </Button>
      </div>
    </OnboardingTemplate>
  );
}

/** Onboarding in three steps; any step can be skipped. */
export function OnboardingPage() {
  const { step } = useParams();
  if (step === '1') return <StepPreferences />;
  if (step === '2') return <StepFirstHabit />;
  if (step === '3') return <StepCalendar />;
  return <Navigate to="/welcome/1" replace />;
}

/** Step 2 alternative (3j): import habits from CSV. */
export function OnboardingImportPage() {
  const { t } = useTranslation(['onboarding', 'habitForm', 'categories', 'auth']);
  const navigate = useNavigate();
  return (
    <OnboardingTemplate
      step={2}
      title={t('csv.title')}
      subtitle={t('csv.subtitle')}
      skipTo="/welcome/3"
    >
      <ImportWizard onDone={() => void navigate('/welcome/3')} />
    </OnboardingTemplate>
  );
}
