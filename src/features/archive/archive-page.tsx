import { Archive, Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { useCategories } from '@/features/categories/use-categories';
import {
  useArchiveHabit,
  useHabits,
  useUpdateHabit,
  type Habit,
} from '@/features/habits/use-habits';
import { useOnline } from '@/shared/hooks/use-online';
import { formatInstant } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/atoms/button';
import { Switch } from '@/shared/ui/atoms/switch';
import { EmptyArchiveIllustration } from '@/shared/ui/atoms/svg.gen';
import { Banner } from '@/shared/ui/molecules/banner';
import { EmptyState } from '@/shared/ui/molecules/empty-state';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { toast } from '@/shared/ui/organisms/toast-store';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';

/**
 * Archive (12a): consolidated habits (R8) and the ones archived by hand,
 * each with its streak, the "Keep logging" switch (`keep_logging`) and
 * "Reactivate in Today" (unarchive). Both are online only. An archived habit
 * never appears in Today; with the switch on it keeps accepting logs and
 * sessions and keeps its streak, with it off its evaluation is paused (R8).
 */
export function ArchivePage() {
  const { t, i18n } = useTranslation(['archive', 'common']);
  const navigate = useNavigate();
  const online = useOnline();
  const me = useMe();
  const habits = useHabits({ status: 'archived' });
  const categories = useCategories();
  const unarchive = useArchiveHabit();
  const update = useUpdateHabit();
  const locale = i18n.language;
  const zone = me.data?.timezone ?? 'UTC';

  if (habits.isError) throw habits.error;
  if (!habits.data) return <PageSkeleton />;

  const categoryName = (habit: Habit) =>
    categories.data?.find((category) => category.id === habit.category)?.name ?? '';
  const subtitle = (habit: Habit) => {
    const date = habit.archived_at
      ? formatInstant(habit.archived_at, zone, locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '';
    const key = habit.archived_reason === 'auto_consolidated' ? 'consolidatedOn' : 'archivedOn';
    return t(key, { category: categoryName(habit), date }).replace(/^ · /, '');
  };
  const reactivate = (habit: Habit) =>
    unarchive.mutate(
      { id: habit.id, archive: false },
      {
        onSuccess: () => toast.success(t('reactivated', { habit: habit.title })),
        onError: () => toast.error(t('common:networkError')),
      },
    );

  const setKeepLogging = (habit: Habit, keep_logging: boolean) =>
    update.mutate(
      { id: habit.id, body: { keep_logging, updated_at: habit.updated_at } },
      {
        onSuccess: () =>
          toast.success(
            t(keep_logging ? 'keepLoggingOn' : 'keepLoggingOff', { habit: habit.title }),
          ),
        onError: () => toast.error(t('common:networkError')),
      },
    );

  const consolidated = habits.data.filter((h) => h.archived_reason === 'auto_consolidated');
  const manual = habits.data.filter((h) => h.archived_reason !== 'auto_consolidated');
  const card = (habit: Habit) => (
    <ListSection key={habit.id}>
      <ListRow
        icon={
          habit.archived_reason === 'auto_consolidated' ? (
            <Sprout size={18} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Archive size={18} strokeWidth={1.75} aria-hidden="true" />
          )
        }
        iconTone={habit.archived_reason === 'auto_consolidated' ? 'success' : 'neutral'}
        title={habit.title}
        subtitle={subtitle(habit)}
        to={`/habits/${habit.id}`}
        trailing={
          habit.current_streak > 0 ? (
            <span className="rounded-full bg-ember-soft px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-ember-text">
              {t('streakDays', { count: habit.current_streak })}
            </span>
          ) : undefined
        }
      />
      <ListRow
        title={t('keepLogging')}
        subtitle={t('keepLoggingHelp')}
        trailing={
          <Switch
            aria-label={`${t('keepLogging')}: ${habit.title}`}
            checked={habit.keep_logging}
            disabled={!online || (update.isPending && update.variables.id === habit.id)}
            onCheckedChange={(checked) => setKeepLogging(habit, checked)}
          />
        }
      />
      <ListRow
        title={t('reactivate')}
        trailing={
          <Button
            size={40}
            variant="secondary"
            disabled={!online}
            loading={unarchive.isPending && unarchive.variables.id === habit.id}
            aria-label={`${t('reactivateBtn')}: ${habit.title}`}
            onClick={() => reactivate(habit)}
          >
            {t('reactivateBtn')}
          </Button>
        }
      />
    </ListSection>
  );

  return (
    <Page title={t('title')} description={t('subtitle')}>
      {!online ? <Banner variant="offline">{t('common:onlineOnly')}</Banner> : null}
      {habits.data.length === 0 ? (
        <EmptyState
          illustration={<EmptyArchiveIllustration className="size-40" />}
          title={t('empty.title')}
          body={t('empty.body')}
          action={<Button onClick={() => void navigate('/today')}>{t('empty.cta')}</Button>}
        />
      ) : (
        <div className="flex max-w-2xl flex-col gap-4">
          {consolidated.map(card)}
          {manual.length ? (
            <section className="flex flex-col gap-3" aria-labelledby="archive-manual">
              <h2
                id="archive-manual"
                className="px-1 text-caption font-semibold tracking-wide text-ink-2 uppercase"
              >
                {t('manualTitle')}
              </h2>
              {manual.map(card)}
            </section>
          ) : null}
        </div>
      )}
    </Page>
  );
}
