/**
 * Mock-only session flag, kept in localStorage so a reload keeps the mock
 * signed in or out. Never used outside the mocks.
 */
const KEY = 'kairo.mock.signedIn';

export const mockSession = {
  get signedIn(): boolean {
    try {
      return localStorage.getItem(KEY) !== 'false';
    } catch {
      return true;
    }
  },
  set signedIn(value: boolean) {
    try {
      localStorage.setItem(KEY, String(value));
    } catch {
      /* ignore */
    }
  },
};
