import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { QueryTracker, ApiError } from '../src/api/querytracker.ts';
import { createApiServer } from '../src/api/server.ts';

const envelope = { status: 'ok', showing: 1, itemsFound: '1', pagesFound: 1,
  rows: [{ QMID: 'A', qmID: null, status: '1', extra: 'retained' }] };
const bootstrap = '<script>let user={"userID":"5","projectID":"42","xref_all":"1"};</script>';

function mockTransport(reply: () => Response = () => Response.json(envelope)) {
  const calls: { url: string; init: RequestInit }[] = [];
  const transport: typeof fetch = async (input, init = {}) => {
    calls.push({ url: String(input), init });
    if (calls.length === 1) return new Response('', { headers: { 'set-cookie': 'sid=secret; Path=/; Secure' } });
    if (calls.length === 2) return new Response('');
    if (calls.length === 3) return new Response(bootstrap);
    return reply();
  };
  return { calls, transport };
}

test('login and search send the full baseline with project context and preserve response keys', async () => {
  const { calls, transport } = mockTransport();
  const client = new QueryTracker({ username: 'test', password: 'test' }, transport);
  const result = await client.search({ name: 'Sam', genres: ['15'], hideClosed: true, page: 2, itemsPerPage: 10 });
  assert.deepEqual(result, envelope);
  assert.equal(calls.length, 4);
  assert.equal(new Headers(calls[1].init.headers).get('cookie'), 'sid=secret');
  assert.equal(calls[1].init.redirect, 'manual');
  const body = JSON.parse(String(calls[3].init.body));
  assert.deepEqual(body, {
    version: '20230314', name: 'Sam', queryMethodAll: true, querySnail: false,
    queryEmail: false, queryForm: false, queryQm: false, country: '-', tag: 0,
    hasNote: false, noteSearch: '', hasReminder: false, reminderSearch: '',
    reminderDue: 0, priority: 0, gender: 0, aala: 0, twitter: 0, watching: 0,
    hasComments: 0, hasUpdates: 0, hideClosed: true, hideDnq: false,
    showQueryList: false, status: 0, projectId: '42', itemsPerPage: 10,
    viewList: 0, page: 2, genreCond: 'ANY', genres: ['15'], orderBy: 'agency',
    orderAsc: 'asc', report: 0, reportGenre: 0, xrefAll: true,
    retryAttempt: 0, msgCounter: 0, tz: 'UTC'
  });
});

test('rejects expired sessions, malformed bodies, HTTP failures and redirects', async () => {
  for (const [response, code] of [
    [() => Response.json({ reload: 1 }), 'session_expired'],
    [() => new Response(''), 'invalid_upstream_response'],
    [() => Response.json({ status: 'error' }), 'invalid_upstream_response'],
    [() => new Response('', { status: 500 }), 'upstream_http_error'],
    [() => new Response('', { status: 302, headers: { location: 'http://querytracker.net/' } }), 'upstream_redirect']
  ] as const) {
    const { transport } = mockTransport(response);
    await assert.rejects(new QueryTracker({ username: 'a', password: 'b' }, transport).search(),
      (error: unknown) => error instanceof ApiError && error.code === code);
  }
});

test('failed login is not mistaken for a search result', async () => {
  const transport: typeof fetch = async () => new Response('<html>login</html>');
  await assert.rejects(new QueryTracker({ username: 'a', password: 'b' }, transport).search(),
    (error: unknown) => error instanceof ApiError && error.code === 'authentication_failed');
});

test('an expired session signs in again on the next search', async () => {
  let requests = 0;
  const transport: typeof fetch = async () => {
    requests++;
    const step = (requests - 1) % 4;
    if (step === 2) return new Response(bootstrap);
    if (step === 3) return Response.json(requests === 4 ? { reload: 1 } : envelope);
    return new Response('');
  };
  const client = new QueryTracker({ username: 'a', password: 'b' }, transport);
  await assert.rejects(client.search(), (error: unknown) => error instanceof ApiError && error.code === 'session_expired');
  assert.deepEqual(await client.search(), envelope);
  assert.equal(requests, 8);
});

test('missing project context is rejected rather than sending a fabricated project', async () => {
  const transport: typeof fetch = async () => new Response('<script>let user={"userID":"5"};</script>');
  await assert.rejects(new QueryTracker({ username: 'a', password: 'b' }, transport).search(),
    (error: unknown) => error instanceof ApiError && error.code === 'invalid_project_context');
});

test('HTTP API validates parameters, rejects cross-origin requests, and returns errors safely', async () => {
  let received: unknown;
  const server = createApiServer({ search: async options => { received = options; return envelope; } });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}`;
  try {
    const ok = await fetch(`${base}/agents?name=Sam&genre=15&genre=16&hideClosed=true&page=2&itemsPerPage=10`);
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get('cache-control'), 'no-store');
    assert.deepEqual(received, { name: 'Sam', genres: ['15', '16'], hideClosed: true, page: 2, itemsPerPage: 10 });
    assert.deepEqual(await ok.json(), envelope);
    for (const query of ['page=0', 'itemsPerPage=51', 'hideClosed=1', 'genre=x', 'name=a&name=b', 'country=USA']) {
      assert.equal((await fetch(`${base}/agents?${query}`)).status, 400);
    }
    assert.equal((await fetch(`${base}/agents`, { headers: { origin: 'https://example.com' } })).status, 403);
    const hostStatus = await new Promise<number | undefined>((resolve, reject) => {
      const req = request(`${base}/agents`, { headers: { host: 'attacker.example' } }, response => {
        response.resume();
        resolve(response.statusCode);
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(hostStatus, 403);
    assert.equal((await fetch(`${base}/agents`, { method: 'POST' })).status, 405);
    assert.equal((await fetch(`${base}/missing`)).status, 404);
  } finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
});
