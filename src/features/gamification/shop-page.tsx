import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Shield } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMe } from '@/features/account/use-me';
import { isApiError } from '@/shared/api/problem';
import { useOnline } from '@/shared/hooks/use-online';
import { formatInstant, formatLocalDate } from '@/shared/lib/dates';
import { formatNumber } from '@/shared/lib/format';
import { db } from '@/shared/offline/db';
import { Button } from '@/shared/ui/atoms/button';
import { CoinIcon } from '@/shared/ui/atoms/svg.gen';
import { Banner } from '@/shared/ui/molecules/banner';
import { ListRow, ListSection } from '@/shared/ui/molecules/list-row';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { StreakShieldCard } from '@/shared/ui/organisms/streak-shield-card';
import { toast } from '@/shared/ui/organisms/toast-store';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import {
  type CoinTransaction,
  type FreezeOffer,
  useApplyFreeze,
  useCoinTransactions,
  useFreezeOffers,
  usePurchaseFreeze,
} from './use-gamification';
import { useWallet } from './use-wallet';

const SHOP_ERRORS = new Set([
  'insufficient_coins',
  'freeze_limit_reached',
  'freeze_not_available',
  'freeze_window_closed',
  'period_already_protected',
  'period_not_failed',
  'period_not_closed',
]);

function errorKey(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'rate_limited') return 'common:rateLimited';
    if (error.code === 'network_error') return 'common:networkError';
    if (SHOP_ERRORS.has(error.code)) return `errors.${error.code}`;
  }
  return 'errors.generic';
}

function Pill({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-2">
      {children}
    </span>
  );
}

/** Coin shop (14a, 14b): balance, ways to earn, periods to protect (R19), the freeze card and the activity. */
export function ShopPage() {
  const { t, i18n } = useTranslation(['shop', 'common']);
  const online = useOnline();
  const me = useMe();
  const wallet = useWallet();
  const transactions = useCoinTransactions({ enabled: online });
  const [now] = useState(() => Date.now());
  const offers = useFreezeOffers(now);
  const purchase = usePurchaseFreeze();
  const apply = useApplyFreeze();
  const [pending, setPending] = useState<FreezeOffer | null>(null);
  const habitTitles = useLiveQuery(
    async () => new Map((await db.habits.toArray()).map((h) => [h.id, h.title])),
    [],
  );

  if (wallet.isError) throw wallet.error;
  if (!wallet.data || !me.data) return <PageSkeleton />;
  const { balance, available_freezes, streak_freeze_price, streak_freeze_max_available } =
    wallet.data;
  const zone = me.data.timezone;
  const locale = i18n.language;
  const periodLabel = (date: string) =>
    formatLocalDate(date, locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const deadlineLabel = (iso: string) =>
    formatInstant(iso, zone, locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });

  const buy = () =>
    purchase.mutate(undefined, {
      onSuccess: (result) =>
        toast.success(t('shield.bought', { count: result.wallet.available_freezes })),
      onError: (error) => {
        toast.error(t(errorKey(error)));
        // The wallet changed elsewhere (a purchase on another device): show the real count.
        if (isApiError(error) && error.code === 'freeze_limit_reached') void wallet.refetch();
      },
    });

  const confirmApply = () => {
    if (!pending) return;
    apply.mutate(
      { habitId: pending.period.habit, periodStart: pending.period.period_start },
      {
        onSuccess: (result) => {
          toast.success(
            t('shield.applied', { habit: pending.habitTitle, count: result.current_streak }),
          );
          setPending(null);
        },
        onError: (error) => {
          toast.error(t(errorKey(error)));
          setPending(null);
        },
      },
    );
  };

  const historyTitle = (tx: CoinTransaction) => {
    const habit = tx.habit ? (habitTitles?.get(tx.habit) ?? '') : '';
    switch (tx.reason) {
      case 'minimum_met':
        return t('history.minReached', { habit });
      case 'target_met':
        return t('history.goalReached', { habit });
      case 'streak_freeze_purchase':
        return t('history.shieldBought');
      case 'adjustment':
        return t('history.adjustment');
    }
  };

  return (
    <Page title={t('title')}>
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="flex flex-col gap-4">
          {!online ? <Banner variant="offline">{t('common:onlineOnly')}</Banner> : null}
          <section
            aria-labelledby="shop-balance"
            className="flex flex-col gap-3 rounded-sheet bg-gold-soft p-5"
          >
            <h2 id="shop-balance" className="text-sm font-medium text-gold-text">
              {t('balance')}
            </h2>
            <p className="flex items-center gap-3 text-4xl font-semibold tracking-tight text-ink tabular-nums">
              <CoinIcon width={36} height={36} aria-hidden="true" />
              {formatNumber(balance, locale, 0)}
            </p>
            <div>
              <h3 className="sr-only">{t('earnTitle')}</h3>
              <ul className="flex flex-wrap gap-1.5">
                <li>
                  <Pill>{t('earn.min', { coins: wallet.data.coins_per_minimum })}</Pill>
                </li>
                <li>
                  <Pill>{t('earn.goal', { coins: wallet.data.coins_per_target })}</Pill>
                </li>
              </ul>
            </div>
          </section>
          <StreakShieldCard
            owned={available_freezes}
            max={streak_freeze_max_available}
            price={streak_freeze_price}
            balance={balance}
            online={online}
            buying={purchase.isPending}
            body={t('shield.body')}
            onBuy={buy}
          />
          {offers && offers.length > 0 ? (
            <ListSection
              title={t('offers.title')}
              footer={available_freezes === 0 ? t('offers.noFreezes') : undefined}
            >
              {offers.map((offer) => (
                <ListRow
                  key={offer.period.id}
                  icon={<Shield size={18} strokeWidth={1.75} aria-hidden="true" />}
                  iconTone="gold"
                  title={offer.habitTitle}
                  subtitle={`${t('offers.period', { date: periodLabel(offer.period.period_start) })} · ${t(
                    'offers.until',
                    { deadline: deadlineLabel(offer.period.freeze_deadline ?? '') },
                  )}`}
                  trailing={
                    <Button
                      size={40}
                      variant="secondary"
                      disabled={!online || available_freezes === 0}
                      aria-label={`${t('shield.apply')}: ${offer.habitTitle}`}
                      onClick={() => setPending(offer)}
                    >
                      {t('shield.apply')}
                    </Button>
                  }
                />
              ))}
            </ListSection>
          ) : null}
        </div>
        <ListSection title={t('history.title')}>
          {transactions.data === undefined ? (
            <p className="px-3.5 py-4 text-sm text-ink-2">
              {online ? t('common:a11y.loading') : t('common:onlineOnly')}
            </p>
          ) : transactions.data.length === 0 ? (
            <p className="px-3.5 py-4 text-sm text-ink-2">{t('history.empty')}</p>
          ) : (
            transactions.data.map((tx) => {
              const plus = tx.amount > 0;
              return (
                <ListRow
                  key={tx.id}
                  icon={
                    plus ? (
                      <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Shield size={18} strokeWidth={1.75} aria-hidden="true" />
                    )
                  }
                  iconTone={plus ? 'success' : 'gold'}
                  title={historyTitle(tx)}
                  subtitle={
                    tx.period_start
                      ? periodLabel(tx.period_start)
                      : formatInstant(tx.created_at, zone, locale, {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })
                  }
                  value={
                    <span
                      className={
                        plus
                          ? 'font-semibold text-success-text tabular-nums'
                          : 'font-semibold text-ink tabular-nums'
                      }
                    >
                      {plus ? '+' : '−'}
                      {formatNumber(Math.abs(tx.amount), locale, 0)}
                    </span>
                  }
                />
              );
            })
          )}
        </ListSection>
      </div>
      <ConfirmDialog
        open={pending !== null}
        title={t('shield.applyTitle', { habit: pending?.habitTitle ?? '' })}
        body={t('shield.applyBody', {
          date: pending ? periodLabel(pending.period.period_start) : '',
        })}
        confirmLabel={t('shield.apply')}
        loading={apply.isPending}
        onCancel={() => setPending(null)}
        onConfirm={confirmApply}
      />
    </Page>
  );
}
