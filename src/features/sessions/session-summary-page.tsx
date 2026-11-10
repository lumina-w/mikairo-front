import { useLiveQuery } from 'dexie-react-hooks';
import { Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { useToday } from '@/features/today/use-today';
import { formatNumber, splitMinutes, unitSymbolKey } from '@/shared/lib/format';
import { db } from '@/shared/offline/db';
import { Button } from '@/shared/ui/atoms/button';
import { ProgressBar } from '@/shared/ui/atoms/progress-bar';
import { KpiCard } from '@/shared/ui/molecules/kpi-card';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';

/** Session summary (1i): focus minutes, cycles and the habit progress against its minimum and goal. */
export function SessionSummaryPage() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation(['sessions', 'common']);
  const navigate = useNavigate();
  const session = useLiveQuery(() => db.focus_sessions.get(id), [id]);
  const today = useToday();
  if (session === undefined) return <PageSkeleton />;
  const minutes = Math.round(session.focused_seconds / 60);
  const item = today.data?.habits.find((h) => h.habit.id === session.habit);
  const title = item?.habit.title ?? '';
  const unitKey = item ? unitSymbolKey[item.habit.unit] : null;
  const unit = unitKey ? t(`common:units.${unitKey}`) : '';
  const value = item?.period.total_value ?? 0;
  const minimum = item?.period.minimum ?? 0;
  const metMinimum = minimum > 0 && value >= minimum;
  const remaining = Math.max(0, minimum - value);
  const { hours, minutes: rest } = splitMinutes(
    item?.habit.unit === 'hours' ? remaining * 60 : remaining,
  );
  const remainingLabel = hours ? `${hours} h ${rest} min` : `${rest} min`;
  return (
    <Page title={t('summary.title')}>
      <div className="flex max-w-xl flex-col gap-5">
        <p className="text-md text-ink">
          {metMinimum
            ? t('summary.minMet', { habit: title })
            : t('summary.progress', { habit: title, time: remainingLabel })}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <KpiCard
            label={t('summary.focusMinutes')}
            icon={Timer}
            value={formatNumber(minutes, i18n.language)}
          />
          <KpiCard
            label={t('run.cycle', {
              cycle: session.cycles_completed,
              total: session.config.cycles,
            })}
            value={`${session.cycles_completed}/${session.config.cycles}`}
          />
        </div>
        {item ? (
          <ProgressBar
            value={value}
            min={minimum}
            goal={item.period.target ?? minimum}
            label={title}
            valueText={`${formatNumber(value, i18n.language)} ${unit}`}
          />
        ) : null}
        <div className="flex flex-wrap gap-3 [&>*]:flex-1">
          <Button variant="secondary" onClick={() => void navigate('/today')}>
            {t('summary.backToToday')}
          </Button>
          <Button onClick={() => void navigate('/sessions')}>{t('summary.another')}</Button>
        </div>
      </div>
    </Page>
  );
}
