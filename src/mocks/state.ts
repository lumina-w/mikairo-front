/**
 * Mock-only session flag, kept in localStorage so a reload keeps the mock
 * signed in or out. Never used outside the mocks.
 */
const KEY = 'kairo.mock.signedIn';
const GOOGLE_KEY = 'kairo.mock.googlePending';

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
  /** A first Google sign-in waiting for its consents (`provider_signup`). */
  get googlePending(): boolean {
    try {
      return localStorage.getItem(GOOGLE_KEY) === 'true';
    } catch {
      return false;
    }
  },
  set googlePending(value: boolean) {
    try {
      localStorage.setItem(GOOGLE_KEY, String(value));
    } catch {
      /* ignore */
    }
  },
};

const SEEN_KEY = 'kairo.mock.seenMilestones';

/** Mock-only list of milestone ids already seen (`*` marks every one), so a reload does not show them again. */
export const mockSeenMilestones = {
  has(id: string): boolean {
    try {
      const seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
      return seen.includes('*') || seen.includes(id);
    } catch {
      return false;
    }
  },
  add(id: string): void {
    try {
      const seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
      localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, id]));
    } catch {
      /* ignore */
    }
  },
};
