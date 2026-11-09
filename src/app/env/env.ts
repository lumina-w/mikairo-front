/**
 * Public build configuration. Every value is visible in the bundle: never put
 * a secret here (security requirement, kairo-front/docs/architecture.md).
 */
const raw = import.meta.env;

export type MockModule =
  | 'auth'
  | 'me'
  | 'categories'
  | 'habits'
  | 'logs'
  | 'today'
  | 'week'
  | 'calendar'
  | 'sync'
  | 'dashboard'
  | 'integrations'
  | 'focus'
  | 'wallet'
  | 'notifications'
  | 'milestones'
  | 'reports'
  | 'imports';

function parseMocks(value: string | undefined): ReadonlySet<string> {
  if (!value) return new Set();
  return new Set(
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

const mocks = parseMocks(raw.VITE_MOCKS);

export const env = {
  appName: raw.VITE_APP_NAME || 'Kairo',
  apiBaseUrl: raw.VITE_API_BASE_URL || '/api/v1',
  defaultLanguage: raw.VITE_DEFAULT_LANGUAGE === 'en' ? 'en' : 'es',
  supportEmail: raw.VITE_SUPPORT_EMAIL || '',
  privacyPolicyUrl: raw.VITE_PRIVACY_POLICY_URL || '',
  /** Version of the privacy policy the signup consent refers to (Law 1581). */
  privacyPolicyVersion: raw.VITE_PRIVACY_POLICY_VERSION || '',
  mocksEnabled: mocks.size > 0,
  isMocked: (module: MockModule): boolean => mocks.has('all') || mocks.has(module),
} as const;
