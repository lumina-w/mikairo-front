import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { createQueryClient, setGlobalErrorHandler } from '@/shared/api/query-client';
import { isApiError } from '@/shared/api/problem';
import {
  PERSIST_MAX_AGE_MS,
  queryPersister,
  shouldPersistQuery,
} from '@/shared/offline/query-persister';
import { toast } from '@/shared/ui/organisms/toast-store';

/** Server state (persisted to IndexedDB for offline starts) and the global error policy. */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  const { t } = useTranslation('common');

  useEffect(() => {
    setGlobalErrorHandler((error) => {
      if (!isApiError(error)) return;
      if (error.status === 429) {
        toast.warning(
          error.retryAfterSeconds
            ? t('rateLimitedRetry', { seconds: error.retryAfterSeconds })
            : t('rateLimited'),
        );
      }
    });
  }, [t]);

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        persister: queryPersister,
        maxAge: PERSIST_MAX_AGE_MS,
        buster: __APP_VERSION__,
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
