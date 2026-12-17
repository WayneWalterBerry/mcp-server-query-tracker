import { QueryTracker } from './querytracker.ts';
import { createApiServer } from './server.ts';

const username = process.env.QUERYTRACKER_USERNAME;
const password = process.env.QUERYTRACKER_PASSWORD;
const portText = process.env.QUERYTRACKER_API_PORT ?? '3000';
if (!username || !password || !/^\d{1,5}$/.test(portText) || Number(portText) < 1 || Number(portText) > 65535) {
  console.error('Set QUERYTRACKER_USERNAME and QUERYTRACKER_PASSWORD; QUERYTRACKER_API_PORT must be 1–65535.');
  process.exit(1);
}
const server = createApiServer(new QueryTracker({ username, password }));
server.listen(Number(portText), '127.0.0.1', () => console.log(`API listening on 127.0.0.1:${portText}`));
