import { createServer, type Server } from 'node:http';
import { ApiError, type JsonObject, type SearchOptions } from './querytracker.ts';

type SearchClient = { search(options: SearchOptions): Promise<JsonObject> };
const allowed = new Set(['name', 'genre', 'hideClosed', 'page', 'itemsPerPage']);

function parseOptions(url: URL): SearchOptions {
  for (const key of url.searchParams.keys()) {
    if (!allowed.has(key) || (key !== 'genre' && url.searchParams.getAll(key).length !== 1)) {
      throw new ApiError('invalid_request', 400, 'Unknown or repeated parameter.');
    }
  }
  const name = url.searchParams.get('name') ?? '';
  const genres = url.searchParams.getAll('genre');
  const hide = url.searchParams.get('hideClosed') ?? 'false';
  const page = url.searchParams.get('page') ?? '1';
  const size = url.searchParams.get('itemsPerPage') ?? '50';
  if (name.length > 200 || genres.length > 10 || genres.some(g => !/^\d{1,10}$/.test(g)) ||
      !['true', 'false'].includes(hide) || !/^[1-9]\d{0,5}$/.test(page) ||
      !/^[1-9]\d?$/.test(size) || Number(size) > 50) {
    throw new ApiError('invalid_request', 400, 'Invalid search parameter.');
  }
  return { name, genres, hideClosed: hide === 'true', page: Number(page), itemsPerPage: Number(size) };
}

export function createApiServer(client: SearchClient): Server {
  return createServer(async (req, res) => {
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    res.setHeader('x-content-type-options', 'nosniff');
    const send = (status: number, data: unknown) => { res.statusCode = status; res.end(JSON.stringify(data)); };
    try {
      if (!/^127\.0\.0\.1(?::\d+)?$/.test(req.headers.host ?? '') || req.headers.origin) {
        throw new ApiError('forbidden', 403, 'Only local non-browser requests are accepted.');
      }
      if (req.method !== 'GET') throw new ApiError('method_not_allowed', 405, 'Only GET is supported.');
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      if (url.pathname !== '/agents') throw new ApiError('not_found', 404, 'Not found.');
      send(200, await client.search(parseOptions(url)));
    } catch (error) {
      const safe = error instanceof ApiError ? error : new ApiError('internal_error', 500, 'Internal error.');
      send(safe.httpStatus, { error: { code: safe.code, message: safe.message } });
    }
  });
}
