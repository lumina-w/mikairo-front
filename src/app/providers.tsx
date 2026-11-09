import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { createQueryClient, setGlobalErrorHandler } from '@/shared/api/query-client';
import { isApiError } from '@/shared/api/problem';
import { toast } from '@/shared/ui/organisms/toast-store';

/** Server state and the global error policy for errors no screen handles. */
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

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
