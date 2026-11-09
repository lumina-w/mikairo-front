import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { AppShell } from '@/app/layout/app-shell';
import { NotFoundPage } from '@/app/errors/not-found-page';
import { RouteError } from '@/app/errors/route-error';
import { PageSkeleton } from '@/shared/ui/templates/page-skeleton';
import { RequireAuth, RequireGuest } from './guards';

type PageModule = Record<string, React.ComponentType>;

/** Lazy route: each screen is its own chunk, loaded on first visit. */
function page(load: () => Promise<PageModule>, name: string): Pick<RouteObject, 'lazy'> {
  return {
    lazy: async () => {
      const module = await load();
      const Component = module[name];
      if (!Component) throw new Error(`Route component ${name} not found`);
      return { Component };
    },
  };
}

export const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageSkeleton />,
    children: [
      {
        element: <RequireGuest />,
        children: [
          { path: '/login', ...page(() => import('@/features/auth/login-page'), 'LoginPage') },
          {
            path: '/register',
            ...page(() => import('@/features/auth/register-page'), 'RegisterPage'),
          },
          {
            path: '/forgot-password',
            ...page(() => import('@/features/auth/forgot-password-page'), 'ForgotPasswordPage'),
          },
          {
            path: '/reset-password',
            ...page(() => import('@/features/auth/reset-password-page'), 'ResetPasswordPage'),
          },
        ],
      },
      {
        path: '/verify-email',
        ...page(() => import('@/features/auth/verify-email-page'), 'VerifyEmailPage'),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: '/welcome/:step',
            ...page(() => import('@/features/onboarding/onboarding-page'), 'OnboardingPage'),
          },
          {
            path: '/welcome/2/import',
            ...page(() => import('@/features/onboarding/onboarding-page'), 'OnboardingImportPage'),
          },
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <Navigate to="/today" replace /> },
              { path: '/today', ...page(() => import('@/features/today/today-page'), 'TodayPage') },
              {
                path: '/week/:isoWeek?',
                ...page(() => import('@/features/week/week-page'), 'WeekPage'),
              },
              {
                path: '/calendar/:param?',
                ...page(() => import('@/features/calendar/calendar-page'), 'CalendarPage'),
              },
              {
                path: '/habits/new',
                ...page(() => import('@/features/habits/habit-form-page'), 'HabitFormPage'),
              },
              {
                path: '/habits/:id/edit',
                ...page(() => import('@/features/habits/habit-form-page'), 'HabitFormPage'),
              },
              {
                path: '/habits/:id',
                ...page(() => import('@/features/habits/habit-detail-page'), 'HabitDetailPage'),
              },
              {
                path: '/categories/:id?',
                ...page(() => import('@/features/categories/categories-page'), 'CategoriesPage'),
              },
              {
                path: '/sessions',
                ...page(() => import('@/features/sessions/sessions-page'), 'SessionsPage'),
              },
              {
                path: '/sessions/active',
                ...page(
                  () => import('@/features/sessions/active-session-page'),
                  'ActiveSessionPage',
                ),
              },
              {
                path: '/sessions/manual',
                ...page(() => import('@/features/sessions/sessions-page'), 'SessionsPage'),
              },
              {
                path: '/sessions/:id/summary',
                ...page(
                  () => import('@/features/sessions/session-summary-page'),
                  'SessionSummaryPage',
                ),
              },
              {
                path: '/dashboard',
                ...page(() => import('@/features/dashboard/dashboard-page'), 'DashboardPage'),
              },
              {
                path: '/report/:isoWeek',
                ...page(() => import('@/features/report/report-page'), 'ReportPage'),
              },
              {
                path: '/archive',
                ...page(() => import('@/features/archive/archive-page'), 'ArchivePage'),
              },
              {
                path: '/shop',
                ...page(() => import('@/features/gamification/shop-page'), 'ShopPage'),
              },
              {
                path: '/settings/*',
                ...page(() => import('@/features/settings/settings-page'), 'SettingsPage'),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function createRouter() {
  return createBrowserRouter(routes);
}
