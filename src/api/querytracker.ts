export type JsonObject = Record<string, unknown>;
export type SearchOptions = {
  name?: string;
  genres?: string[];
  hideClosed?: boolean;
  page?: number;
  itemsPerPage?: number;
};

export class ApiError extends Error {
  readonly code: string;
  readonly httpStatus: number;
  constructor(code: string, httpStatus: number, message: string) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

type Credentials = { username: string; password: string };
type Fetch = typeof fetch;
const origin = 'https://querytracker.net';

function object(value: unknown): value is JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export class QueryTracker {
  private cookies = new Map<string, string>();
  private projectId: string | number | undefined;
  private xrefAll = false;
  private loginPromise?: Promise<void>;
  private readonly credentials: Credentials;
  private readonly transport: Fetch;

  constructor(credentials: Credentials, transport: Fetch = fetch) {
    this.credentials = credentials;
    this.transport = transport;
  }

  private async request(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    if (this.cookies.size) headers.set('cookie', [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '));
    let response: Response;
    try {
      response = await this.transport(origin + path, {
        ...init, headers, redirect: 'manual', signal: AbortSignal.timeout(20000)
      });
    } catch {
      throw new ApiError('upstream_unavailable', 502, 'QueryTracker could not be reached.');
    }
    if (response.status >= 300 && response.status < 400) {
      throw new ApiError('upstream_redirect', 502, 'QueryTracker returned an unexpected redirect.');
    }
    if (!response.ok) {
      throw new ApiError('upstream_http_error', 502, `QueryTracker returned HTTP ${response.status}.`);
    }
    for (const header of response.headers.getSetCookie()) {
      const [pair, ...attributes] = header.split(';').map(s => s.trim());
      const equals = pair.indexOf('=');
      if (equals <= 0) continue;
      const domain = attributes.find(a => /^domain=/i.test(a))?.slice(7).toLowerCase().replace(/^\./, '');
      const pathAttribute = attributes.find(a => /^path=/i.test(a))?.slice(5);
      if ((domain && domain !== 'querytracker.net') || (pathAttribute && pathAttribute !== '/')) continue;
      const name = pair.slice(0, equals);
      const value = pair.slice(equals + 1);
      if (!value || attributes.some(a => /^max-age=0$/i.test(a))) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
    return response;
  }

  private async login(): Promise<void> {
    this.cookies.clear();
    await this.request('/dashboard/');
    const body = new URLSearchParams({
      username: this.credentials.username, password: this.credentials.password, login: '', tz: 'UTC'
    });
    await this.request('/dashboard/index.php', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body
    });
    const html = await (await this.request('/dashboard/')).text();
    const match = html.match(/\b(?:let|var|const)\s+user\s*=\s*(\{[^\r\n]*\})\s*;/);
    let user: unknown;
    try { user = match ? JSON.parse(match[1]) : undefined; } catch { /* malformed bootstrap */ }
    if (!object(user) || user.userID == null) {
      throw new ApiError('authentication_failed', 401, 'QueryTracker authentication was not confirmed.');
    }
    if ((typeof user.projectID !== 'string' && typeof user.projectID !== 'number') ||
        user.projectID === '' || !/^\d+$/.test(String(user.projectID)) ||
        !['string', 'number'].includes(typeof user.xref_all) ||
        !/^\d+$/.test(String(user.xref_all))) {
      throw new ApiError('invalid_project_context', 502, 'QueryTracker project context was not available.');
    }
    this.projectId = user.projectID;
    this.xrefAll = Number(user.xref_all) > 0;
  }

  private async ensureLogin(): Promise<void> {
    if (this.projectId !== undefined) return;
    this.loginPromise ??= this.login().finally(() => { this.loginPromise = undefined; });
    await this.loginPromise;
  }

  async search(options: SearchOptions = {}): Promise<JsonObject> {
    await this.ensureLogin();
    const body = {
      version: '20230314', name: options.name ?? '', queryMethodAll: true,
      querySnail: false, queryEmail: false, queryForm: false, queryQm: false,
      country: '-', tag: 0, hasNote: false, noteSearch: '', hasReminder: false,
      reminderSearch: '', reminderDue: 0, priority: 0, gender: 0, aala: 0,
      twitter: 0, watching: 0, hasComments: 0, hasUpdates: 0,
      hideClosed: options.hideClosed ?? false, hideDnq: false, showQueryList: false,
      status: 0, projectId: this.projectId, itemsPerPage: options.itemsPerPage ?? 50,
      viewList: 0, page: options.page ?? 1, genreCond: 'ANY', genres: options.genres ?? [],
      orderBy: 'agency', orderAsc: 'asc', report: 0, reportGenre: 0,
      xrefAll: this.xrefAll, retryAttempt: 0, msgCounter: 0, tz: 'UTC'
    };
    const response = await this.request(`/api/?task=agents%3Afetch&v=${Date.now()}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
    });
    let data: unknown;
    try { data = await response.json(); } catch {
      throw new ApiError('invalid_upstream_response', 502, 'QueryTracker returned invalid JSON.');
    }
    if (object(data) && (data.reload === 1 || data.reload === '1')) {
      this.projectId = undefined;
      this.cookies.clear();
      throw new ApiError('session_expired', 401, 'QueryTracker session expired; retry to sign in again.');
    }
    if (!object(data) || data.status !== 'ok' || !Array.isArray(data.rows) ||
        !data.rows.every(object) || typeof data.showing !== 'number' ||
        !['string', 'number'].includes(typeof data.itemsFound) || typeof data.pagesFound !== 'number') {
      throw new ApiError('invalid_upstream_response', 502, 'QueryTracker returned an unexpected search response.');
    }
    return data;
  }
}
