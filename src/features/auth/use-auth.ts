import { useMutation, useQueryClient } from '@tanstack/react-query';
import { env } from '@/app/env/env';
import { getCsrfToken, resetCsrfToken } from '@/shared/api/csrf';
import { queryKeys } from '@/shared/api/query-keys';
import { i18n } from '@/shared/i18n/i18n';
import { deviceTimeZone } from '@/shared/lib/dates';
import { wipeLocalData } from '@/shared/offline/db';
import { allauth, submitGoogleRedirect } from './allauth';
import type { LoginValues, RegisterValues } from './schemas';

/** Email and password sign-in. A pending `verify_email` flow means the account is not verified yet (3c). */
export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginValues) => allauth('POST', '/auth/browser/v1/auth/login', values),
    onSuccess: async (result) => {
      if (result.authenticated) {
        resetCsrfToken();
        await client.invalidateQueries({ queryKey: queryKeys.me.all });
      }
    },
  });
}

/** Registration with the policy consent and the separate sensitive data consent (Law 1581). */
export function useSignup() {
  return useMutation({
    mutationFn: (values: RegisterValues) =>
      allauth('POST', '/auth/browser/v1/auth/signup', {
        email: values.email,
        password: values.password,
        display_name: values.display_name,
        locale: i18n.language === 'en' ? 'en' : 'es',
        timezone: deviceTimeZone(),
        privacy_policy_version: env.privacyPolicyVersion,
        sensitive_data_consent: values.sensitive_data_consent,
      }),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: () => allauth('POST', '/auth/browser/v1/auth/email/verify/resend'),
  });
}

export function useVerifyEmail() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => allauth('POST', '/auth/browser/v1/auth/email/verify', { key }),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.me.all }),
  });
}

export function usePasswordRequest() {
  return useMutation({
    mutationFn: (email: string) =>
      allauth('POST', '/auth/browser/v1/auth/password/request', { email }),
  });
}

export function checkResetKey(key: string) {
  return allauth('GET', '/auth/browser/v1/auth/password/reset', undefined, {
    'X-Password-Reset-Key': key,
  });
}

export function usePasswordReset() {
  return useMutation({
    mutationFn: ({ key, password }: { key: string; password: string }) =>
      allauth('POST', '/auth/browser/v1/auth/password/reset', { key, password }),
  });
}

/** Ends the session and wipes every local table of the user (security: logout clears IndexedDB and caches). */
export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => allauth('DELETE', '/auth/browser/v1/auth/session'),
    onSettled: async () => {
      resetCsrfToken();
      client.clear();
      await wipeLocalData();
    },
  });
}

export async function startGoogleSignIn(next = '/today'): Promise<void> {
  const token = await getCsrfToken(env.apiBaseUrl);
  submitGoogleRedirect(token, next);
}
