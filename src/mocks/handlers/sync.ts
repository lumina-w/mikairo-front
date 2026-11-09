import { HttpResponse } from 'msw';
import { http } from '../http';

/**
 * Sync mocks: every pushed operation is applied (the server version is the
 * pushed data) and pull has nothing new. Enough to exercise the offline flow
 * end to end before the backend exists.
 */
export const syncHandlers = [
  http.post('/sync/push', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      results: body.operations.map((operation, index) => ({
        index,
        entity: operation.entity,
        id: (operation.data as { id: string }).id,
        status: 'applied' as const,
        code: null,
        errors: null,
        clock_skew: false,
        server_version: operation.op === 'upsert' ? (operation.data as never) : null,
      })),
      cursor: `c${Date.now()}`,
    });
  }),
  http.get('/sync/pull', () =>
    HttpResponse.json({ changes: [], next_cursor: `c${Date.now()}`, has_more: false }),
  ),
];
