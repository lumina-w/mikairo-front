import { HttpResponse } from 'msw';
import { http } from '../http';
import { gamificationDb } from './gamification';
import { mockDb } from './habits';

/**
 * Sync mocks: every pushed operation is applied (the server version is the
 * pushed data); the first pull returns the mock categories, habits and period results. Enough to exercise the offline flow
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
  // The first pull (no cursor) brings categories, habits and the evaluated period results (R19 offers).
  http.get('/sync/pull', ({ query }) =>
    HttpResponse.json({
      changes: query.get('cursor')
        ? []
        : [
            ...mockDb.categories.map((data) => ({ entity: 'category' as const, data })),
            ...mockDb.habits.map((data) => ({ entity: 'habit' as const, data })),
            ...gamificationDb.periods.map((data) => ({ entity: 'period_result' as const, data })),
          ].map((change, index) => ({
            entity: change.entity,
            id: change.data.id,
            op: 'upsert' as const,
            change_seq: index + 1,
            data: { ...change.data } as never,
          })),
      next_cursor: `c${Date.now()}`,
      has_more: false,
    }),
  ),
];
