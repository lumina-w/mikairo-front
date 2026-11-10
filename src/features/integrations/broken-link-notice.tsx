import { CalendarX2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useArchiveHabit, useUpdateHabit } from '@/features/habits/use-habits';
import { useOnline } from '@/shared/hooks/use-online';
import { Button } from '@/shared/ui/atoms/button';
import { toast } from '@/shared/ui/organisms/toast-store';

/**
 * Broken calendar link (R14): the series of a linked habit no longer exists.
 * Offers relinking, converting to a free habit or archiving. Built from the
 * Banner pattern and Button atoms (state not drawn in the handoff).
 */
export function BrokenLinkNotice({ habitId, habitTitle }: { habitId: string; habitTitle: string }) {
  const { t } = useTranslation('settings');
  const navigate = useNavigate();
  const online = useOnline();
  const update = useUpdateHabit();
  const archive = useArchiveHabit();
  return (
    <section
      role="status"
      aria-labelledby={`broken-${habitId}`}
      className="flex flex-col gap-3 rounded-card bg-warning-soft px-3.5 py-3"
    >
      <div className="flex items-start gap-3">
        <CalendarX2
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="mt-0.5 flex-none text-warning-text"
        />
        <div className="min-w-0 text-sm text-ink">
          <h2 id={`broken-${habitId}`} className="font-semibold">
            {t('broken.title', { habit: habitTitle })}
          </h2>
          <p>{t('broken.body')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          size={40}
          disabled={!online}
          onClick={() => void navigate(`/habits/${habitId}/edit`)}
        >
          {t('broken.relink')}
        </Button>
        <Button
          size={40}
          variant="secondary"
          disabled={!online}
          loading={update.isPending}
          onClick={() =>
            void update
              .mutateAsync({ id: habitId, body: { link_type: 'free', calendar_series: null } })
              .then(() => toast.success(t('broken.done')))
          }
        >
          {t('broken.toFree')}
        </Button>
        <Button
          size={40}
          variant="ghost"
          disabled={!online}
          loading={archive.isPending}
          onClick={() => void archive.mutateAsync({ id: habitId, archive: true })}
        >
          {t('broken.archive')}
        </Button>
      </div>
    </section>
  );
}
