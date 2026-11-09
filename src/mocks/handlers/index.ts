import type { RequestHandler } from 'msw';
import { env, type MockModule } from '@/app/env/env';
import { meHandlers } from './me';
import { walletHandlers } from './wallet';

/** Handlers grouped by module: VITE_MOCKS turns each group on (or "all"). */
const groups: Partial<Record<MockModule, RequestHandler[]>> = {
  me: meHandlers,
  wallet: walletHandlers,
};

export function activeHandlers(): RequestHandler[] {
  return Object.entries(groups).flatMap(([module, handlers]) =>
    env.isMocked(module as MockModule) ? handlers : [],
  );
}

export function allHandlers(): RequestHandler[] {
  return Object.values(groups).flat();
}
