import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { useToday } from '@/features/today/use-today';
import { cn } from '@/shared/lib/cn';
import { formatNumber, unitSymbolKey } from '@/shared/lib/format';
import { ProgressBar } from '@/shared/ui/atoms/progress-bar';
import { FocusTimer } from '@/shared/ui/organisms/focus-timer';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { useSessionStore } from './session-store';
import { useRunningSession } from './use-running-session';

function useTimerSize(): 280 | 400 {
  const query = '(min-width: 64rem)';
  const [large, setLarge] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setLarge(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return large ? 400 : 280;
}

/** Running session (1g, 1h, 8b): timer from timestamps, habit progress live with the running focus, cycle strip. */
export function ActiveSessionPage() {
  const { t, i18n } = useTranslation(['sessions', 'common']);
  const navigate = useNavigate();
  const restored = useSessionStore((store) => store.restored);
  const active = useSessionStore((store) => store.active);
  const { pause, resume, skipBreak, end } = useSessionStore();
  const { state } = useRunningSession();
  const today = useToday();
  const size = useTimerSize();

  if (!restored) return <PageSkeleton />;
  if (!active || !state) return <Navigate to="/sessions" replace />;
  const item = today.data?.habits.find((h) => h.habit.id === active.habitId);
  const unitKey = item ? unitSymbolKey[item.habit.unit] : null;
  const unit = unitKey ? t(`common:units.${unitKey}`) : '';
  const runningInUnit =
    item?.habit.unit === 'hours' ? state.focusedSec / 3600 : state.focusedSec / 60;
  const value = (item?.period.total_value ?? 0) + runningInUnit;

  async function onEnd() {
    const result = await end();
    if (result) await navigate(`/sessions/${result.id}/summary`, { replace: true });
  }

  return (
    <Page title={t('title')} heading={active.habitTitle} hideHeading={false}>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="flex justify-center">
          <FocusTimer
            phase={state.phase === 'done' ? 'focus' : state.phase}
            paused={state.paused}
            remainingSec={state.remainingSec}
            phaseLengthSec={state.phaseLengthSec}
            cycle={state.cycle}
            cycles={state.cycles}
            size={size}
            onPause={() => void pause()}
            onResume={() => void resume()}
            onSkipBreak={() => void skipBreak()}
            onEnd={() => void onEnd()}
          />
        </div>
        <aside className="flex flex-col gap-4">
          {state.phase === 'break' ? (
            <p className="rounded-card bg-primary-soft p-4 text-sm text-ink">
              {t('run.breakHint')}
            </p>
          ) : null}
          {item ? (
            <section
              aria-labelledby="today-progress"
              className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
            >
              <h2 id="today-progress" className="text-md font-semibold text-ink">
                {t('run.todayIn', { habit: active.habitTitle })}
              </h2>
              <ProgressBar
                value={value}
                min={item.period.minimum}
                goal={item.period.target ?? item.period.minimum ?? 1}
                label={active.habitTitle}
                valueText={`${formatNumber(value, i18n.language)} ${unit}`}
              />
              <p className="text-xs text-ink-2 tabular-nums">
                <span className="font-bold text-ink">
                  {formatNumber(value, i18n.language)} {unit}
                </span>{' '}
                ·{' '}
                {t('common:target.minGoal', {
                  min: formatNumber(item.period.minimum ?? 0, i18n.language),
                  goal: formatNumber(item.period.target ?? item.period.minimum ?? 0, i18n.language),
                })}
              </p>
            </section>
          ) : null}
          <ol
            aria-label={t('run.cycle', { cycle: state.cycle, total: state.cycles })}
            className="hidden gap-1.5 lg:flex"
          >
            {Array.from({ length: state.cycles }, (_, i) => (
              <li
                key={i}
                className={cn(
                  'h-2 flex-1 rounded-full',
                  i < state.cyclesCompleted
                    ? 'bg-ember'
                    : i === state.cycle - 1
                      ? 'bg-ember-soft'
                      : 'bg-track',
                )}
              />
            ))}
          </ol>
        </aside>
      </div>
    </Page>
  );
}
