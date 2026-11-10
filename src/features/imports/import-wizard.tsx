import { Download, FileUp } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOnline } from '@/shared/hooks/use-online';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/atoms/button';
import { StatusPill } from '@/shared/ui/atoms/status-pill';
import { Banner } from '@/shared/ui/molecules/banner';
import { toast } from '@/shared/ui/organisms/toast-store';
import {
  checkCsvFile,
  downloadTemplate,
  useConfirmImport,
  useUploadImport,
  type ImportJob,
} from './use-imports';

/**
 * CSV import in three steps (15f, 3j): template, upload with client checks,
 * preview with per-row errors from the server, then "Import N". Online only.
 */
export function ImportWizard({ onDone }: { onDone?: (created: number) => void }) {
  const { t } = useTranslation('settings');
  const online = useOnline();
  const upload = useUploadImport();
  const confirm = useConfirmImport();
  const [fileError, setFileError] = useState<string | null>(null);
  const [job, setJob] = useState<ImportJob | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorsByRow = new Map(job?.errors.map((error) => [error.row, error]) ?? []);
  const step = job ? 3 : 2;

  async function onFile(file: File | undefined) {
    if (!file) return;
    const problem = checkCsvFile(file);
    setFileError(problem ? t(`import.fileErrors.${problem}`) : null);
    if (problem) return;
    try {
      setJob(await upload.mutateAsync(file));
    } catch {
      setJob(null);
    }
  }

  if (!online) return <Banner variant="offline">{t('import.online')}</Banner>;

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-wrap gap-2 text-xs font-medium" aria-label={t('import.title')}>
        {[t('import.step1'), t('import.step2'), t('import.step3')].map((label, i) => (
          <li
            key={label}
            aria-current={i + 1 === step ? 'step' : undefined}
            className={cn(
              'rounded-full px-3 py-1',
              i + 1 <= step ? 'bg-primary-soft text-primary-soft-text' : 'bg-sunken text-ink-2',
            )}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          icon={<Download size={18} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => void downloadTemplate()}
        >
          {t('import.download')}
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".csv,text/csv"
          aria-label={t('import.choose')}
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        <Button
          icon={<FileUp size={18} strokeWidth={1.75} aria-hidden="true" />}
          loading={upload.isPending}
          onClick={() => inputRef.current?.click()}
        >
          {t('import.choose')}
        </Button>
      </div>
      {fileError ? <Banner variant="error">{fileError}</Banner> : null}
      {upload.isError ? (
        <Banner variant="error">{upload.error.message || t('common:networkError')}</Banner>
      ) : null}
      {job ? (
        <section className="flex flex-col gap-3" aria-labelledby="import-preview">
          <h2 id="import-preview" className="text-md font-semibold text-ink">
            {t('import.fileMeta', {
              rows: job.total_rows,
              ok: job.valid_rows,
              errors: job.total_rows - job.valid_rows,
            })}
          </h2>
          <div className="relative overflow-x-auto rounded-card border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-sunken text-xs text-ink-2">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('import.colRow')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('import.colHabit')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('import.colType')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t('import.colStatus')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {job.preview.map((row) => {
                  const error = errorsByRow.get(row.row);
                  return (
                    <tr key={row.row} className="border-t border-border align-top">
                      <td className="px-3 py-2 text-ink-2 tabular-nums">{row.row}</td>
                      <th scope="row" className="px-3 py-2 font-medium text-ink">
                        {row.title ?? '—'}
                        {error ? (
                          <p className="mt-1 text-xs font-normal text-danger-text">
                            {error.message}
                          </p>
                        ) : null}
                      </th>
                      <td className="px-3 py-2 text-ink-2">
                        {row.kind === 'negative' ? t('import.negative') : t('import.positive')}
                      </td>
                      <td className="px-3 py-2">
                        {row.valid ? (
                          <StatusPill kind="min-met" label={t('import.ready')} />
                        ) : (
                          <StatusPill kind="missed" label={t('import.error')} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Button
            size={48}
            disabled={job.valid_rows === 0}
            loading={confirm.isPending}
            onClick={() =>
              void confirm
                .mutateAsync({
                  id: job.id,
                  mode: job.valid_rows === job.total_rows ? 'all' : 'valid_only',
                })
                .then((result) => {
                  const created = result.created_ids.length;
                  toast.success(t('import.done', { count: created }));
                  // Back to the first step: a confirmed job cannot be confirmed again (409).
                  setJob(null);
                  onDone?.(created);
                })
                .catch(() => toast.error(t('errors:general.title')))
            }
          >
            {t('import.confirm', { count: job.valid_rows })}
          </Button>
        </section>
      ) : null}
    </div>
  );
}
