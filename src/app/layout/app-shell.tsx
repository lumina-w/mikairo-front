import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { markNavigated } from '@/app/routing/route-focus';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { BottomNav } from '@/shared/ui/organisms/bottom-nav';
import { SideNav } from '@/shared/ui/organisms/side-nav';
import { ToastRegion } from '@/shared/ui/organisms/toast-region';
import { AppShellTemplate } from '@/shared/ui/templates/app-shell-template';
import { Header } from './header';
import { UpdatePrompt } from './update-prompt';
import { useAccountPreferences } from './use-account-preferences';

/** Signed-in shell container: route focus management plus the AppShell template. */
export function AppShell() {
  const location = useLocation();
  const first = useRef(true);
  useAccountPreferences();

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    markNavigated();
  }, [location.pathname]);

  return (
    <AppShellTemplate
      sideNav={<SideNav />}
      header={<Header />}
      bottomNav={<BottomNav />}
      overlays={
        <>
          <ToastRegion />
          <UpdatePrompt />
        </>
      }
    >
      <Suspense fallback={<PageSkeleton />}>
        <Outlet />
      </Suspense>
    </AppShellTemplate>
  );
}
