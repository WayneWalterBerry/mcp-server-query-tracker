import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawnSync } from 'node:child_process';
import { QueryTracker } from '../src/api/querytracker.ts';
import { createApiServer } from '../src/api/server.ts';

test('live authenticated directory search and filters', {
  skip: process.env.QUERYTRACKER_LIVE_TEST !== '1', timeout: 90000
}, async () => {
  let username = process.env.QUERYTRACKER_USERNAME;
  let password = process.env.QUERYTRACKER_PASSWORD;
  if ((!username || !password) && process.platform === 'win32') {
    const script = "$ErrorActionPreference='Stop'; $c=Import-Clixml (Join-Path $env:USERPROFILE '.querytracker-research-credential.xml'); $n=$c.GetNetworkCredential(); @{username=$n.UserName;password=$n.Password}|ConvertTo-Json -Compress";
    const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error('Windows DPAPI credential import or decryption failed.');
    try { ({ username, password } = JSON.parse(result.stdout)); } catch {
      throw new Error('Windows DPAPI credential format was invalid.');
    }
  }
  if (!username || !password) throw new Error('Live test credentials are unavailable.');
  const server = createApiServer(new QueryTracker({ username, password }));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}/agents`;
  try {
    async function read(query: string) {
      const response = await fetch(`${base}?${query}`);
      if (!response.ok) {
        const error = await response.json() as { error?: { code?: string } };
        throw new Error(`Live API request failed: HTTP ${response.status}, ${error.error?.code ?? 'unknown'}.`);
      }
      const result = await response.json() as { rows: Record<string, unknown>[], status: string, itemsFound: string | number };
      assert.equal(result.status, 'ok');
      assert.ok(Array.isArray(result.rows));
      await new Promise(resolve => setTimeout(resolve, 2000));
      return result;
    }
    const first = await read('itemsPerPage=10');
    assert.ok(first.rows.length > 0 && first.rows.length <= 10);
    const second = await read('itemsPerPage=10&page=2');
    assert.ok(second.rows.length > 0 && second.rows.length <= 10);
    assert.ok(first.rows[0].agentID !== second.rows[0].agentID);
    const named = await read('itemsPerPage=10&name=David');
    assert.ok(named.rows.length > 0);
    assert.ok(named.rows.every(row => `${row.name ?? ''} ${row.agency ?? ''}`.toLowerCase().includes('david')));
    const genre = await read('itemsPerPage=10&genre=15');
    assert.ok(genre.rows.length > 0);
    const open = await read('itemsPerPage=10&hideClosed=true');
    assert.ok(open.rows.length > 0 && open.rows.every(row => Number(row.status) > 0));
  } finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
});
