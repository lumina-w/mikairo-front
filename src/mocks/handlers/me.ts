import { HttpResponse } from 'msw';
import type { components } from '@/shared/api/schema.gen';
import { example } from '../examples';
import { http, problem } from '../http';
import { mockSession } from '../state';

type User = components['schemas']['User'];

let user: User = example<User>('getMe');

export const meHandlers = [
  http.get('/auth/csrf', () => HttpResponse.json({ csrf_token: 'mock-csrf-token' })),
  http.get('/me', () =>
    mockSession.signedIn
      ? HttpResponse.json(user)
      : HttpResponse.json(problem(401, 'authentication_required', 'Authentication required'), {
          status: 401,
        }),
  ),
  http.patch('/me', async ({ request }) => {
    const patch = (await request.json()) as Partial<User>;
    user = { ...user, ...patch, updated_at: new Date().toISOString() };
    return HttpResponse.json(user);
  }),
];
