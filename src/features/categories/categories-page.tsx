import { Plus, Tag } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { useOnline } from '@/shared/hooks/use-online';
import { Button } from '@/shared/ui/atoms/button';
import { CategoryDot } from '@/shared/ui/atoms/category-dot';
import { Radio } from '@/shared/ui/atoms/radio';
import { Banner } from '@/shared/ui/molecules/banner';
import { EmptyState } from '@/shared/ui/molecules/empty-state';
import { ConfirmDialog } from '@/shared/ui/organisms/confirm-dialog';
import { toast } from '@/shared/ui/organisms/toast-store';
import { Page } from '@/shared/ui/templates/page';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { CategoryFormDialog } from './category-form-dialog';
import { useCategories, useDeleteCategory, type Category } from './use-categories';

/** Categories (13a), edit sheet (13b) and delete with reassignment (13c). Edited online. */
export function CategoriesPage() {
  const { t } = useTranslation(['categories', 'common']);
  const { id } = useParams();
  const navigate = useNavigate();
  const online = useOnline();
  const categories = useCategories();
  const remove = useDeleteCategory();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const editing = categories.data?.find((c) => c.id === id) ?? null;

  if (categories.isPending) return <PageSkeleton />;
  if (categories.isError) throw categories.error;

  return (
    <Page
      title={t('title')}
      actions={
        <Button
          icon={<Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
          disabled={!online}
          onClick={() => setCreating(true)}
        >
          {t('new')}
        </Button>
      }
    >
      {!online ? <Banner variant="offline">{t('common:onlineOnly')}</Banner> : null}
      {categories.data.length === 0 ? (
        <EmptyState
          illustration={
            <Tag size={48} strokeWidth={1.5} aria-hidden="true" className="text-primary-text" />
          }
          title={t('new')}
          action={
            <Button disabled={!online} onClick={() => setCreating(true)}>
              {t('new')}
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {categories.data.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                disabled={!online}
                onClick={() => void navigate(`/categories/${category.id}`)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
              >
                <CategoryDot color={category.color} size={10} />
                <span className="min-w-0 flex-1 truncate text-md font-medium text-ink">
                  {category.name}
                </span>
                <span className="flex-none text-sm text-ink-2">
                  {t('habitCount', { count: category.habits_count })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <CategoryFormDialog open={creating} onClose={() => setCreating(false)} />
      <CategoryFormDialog
        open={Boolean(editing) && !deleting}
        category={editing}
        onClose={() => void navigate('/categories')}
        extraAction={
          editing ? (
            <Button variant="dangerGhost" onClick={() => setDeleting(editing)}>
              {t('delete')}
            </Button>
          ) : null
        }
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        destructive
        title={t('deleteDialog.title', { category: deleting?.name ?? '' })}
        body={t('deleteDialog.body', { count: deleting?.habits_count ?? 0 })}
        confirmLabel={t('deleteDialog.confirm', { count: deleting?.habits_count ?? 0 })}
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          void remove
            .mutateAsync({ id: deleting.id, reassignTo: reassignTo || undefined })
            .then(() => {
              toast.success(t('common:actions.delete'));
              setDeleting(null);
              void navigate('/categories');
            });
        }}
      >
        {deleting && deleting.habits_count > 0 ? (
          <fieldset className="flex flex-col gap-1">
            <legend className="sr-only">
              {t('deleteDialog.body', { count: deleting.habits_count })}
            </legend>
            {[...categories.data.filter((c) => c.id !== deleting.id), null].map((target) => (
              <label
                key={target?.id ?? 'none'}
                className="flex min-h-tap items-center gap-3 rounded-control px-2 text-sm text-ink hover:bg-sunken"
              >
                <Radio
                  name="reassign"
                  checked={reassignTo === (target?.id ?? '')}
                  onChange={() => setReassignTo(target?.id ?? '')}
                />
                {target ? <CategoryDot color={target.color} /> : null}
                {target?.name ?? t('deleteDialog.none')}
              </label>
            ))}
          </fieldset>
        ) : null}
      </ConfirmDialog>
    </Page>
  );
}
