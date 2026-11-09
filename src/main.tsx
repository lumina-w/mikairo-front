import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/app';
import { applyTheme, storedTheme } from '@/app/theme';
import { initI18n } from '@/shared/i18n/i18n';
import './app/styles/app.css';

async function bootstrap(): Promise<void> {
  // Static check on the build-time value so production builds drop the mocks entirely.
  if (import.meta.env.VITE_MOCKS) {
    const { startMocks } = await import('./mocks/browser');
    await startMocks();
  }
  applyTheme(storedTheme());
  await initI18n();
  const container = document.getElementById('root');
  if (!container) throw new Error('Root element not found');
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
