import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '@/features/account/use-me';
import { isApiError } from '@/shared/api/problem';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';

function safeNext(path: string): string {
  return path.startsWith('/') && !path.startsWith('//') ? path : '/today';
}

/**
 * Private routes: the cached `/me` opens the app offline; only an explicit
 * 401 sends the user to sign in (frontend architecture: Routes).
 */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const me = useMe();
  const location = useLocation();
  if (me.data) return children ?? <Outlet />;
  if (me.isPending) return <PageSkeleton />;
  if (isApiError(me.error) && me.error.status === 401) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  throw me.error;
}

/** Public auth routes redirect to the requested page (or Today) when a session exists. */
export function RequireGuest({ children }: { children?: ReactNode }) {
  const me = useMe();
  const location = useLocation();
  if (me.data) {
    const next = new URLSearchParams(location.search).get('next');
    return <Navigate to={safeNext(next ?? '/today')} replace />;
  }
  return children ?? <Outlet />;
}
