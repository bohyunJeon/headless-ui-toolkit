/** 요청 직전 URL·`RequestInit`을 가공한다. */
export type RequestInterceptor = (
  input: RequestInfo | URL,
  init: RequestInit | undefined,
) => Promise<[RequestInfo | URL, RequestInit | undefined]>;

/** 응답을 후처리한다(로깅·토큰 갱신 재시도 등). */
export type ResponseInterceptor = (response: Response, request: Request) => Promise<Response>;

export type HttpClientOptions = {
  /** 상대 `path`와 결합할 기준 URL(슬래시 규칙은 `joinUrl` 참고). */
  baseUrl?: string;
  /** 테스트·SSR용 `fetch` 대체 구현. */
  fetchImpl?: typeof fetch;
  requestInterceptors?: RequestInterceptor[];
  responseInterceptors?: ResponseInterceptor[];
  /** `> 0`이면 `AbortController`로 타임아웃(밀리초). 부모 `signal`과 병합된다. */
  timeoutMs?: number;
};

/** `parseJson` 등에서 비정상 상태 코드일 때 던진다. `status`·파싱된 `body`를 담는다. */
export class HttpError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.body = body;
  }
}

/** `request` / `get` / `post` 메서드를 가진 얇은 HTTP 클라이언트. */
export type HttpClient = {
  request: (path: string, init?: RequestInit) => Promise<Response>;
  get: (path: string, init?: RequestInit) => Promise<Response>;
  post: (path: string, body?: BodyInit | null, init?: RequestInit) => Promise<Response>;
};

function joinUrl(base: string, path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

/**
 * 브라우저 `fetch` 위에 인터셉터·타임아웃·베이스 URL을 얹는다. JSON 본문 파싱은 `parseJson`을 사용한다.
 */
export function createHttpClient(options: HttpClientOptions = {}): HttpClient {
  const fetchFn = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const base = options.baseUrl ?? "";

  const request = async (path: string, init: RequestInit = {}): Promise<Response> => {
    let input: RequestInfo | URL = joinUrl(base, path);
    let nextInit: RequestInit | undefined = init;

    for (const fn of options.requestInterceptors ?? []) {
      [input, nextInit] = await fn(input, nextInit);
    }

    const controller = new AbortController();
    const parentSignal = nextInit?.signal;
    if (parentSignal) {
      if (parentSignal.aborted) controller.abort();
      else parentSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    const timeout = options.timeoutMs;
    const timer =
      timeout != null && timeout > 0 ? setTimeout(() => controller.abort(), timeout) : undefined;

    try {
      const req = new Request(input, { ...nextInit, signal: controller.signal });
      let res = await fetchFn(req);
      for (const fn of options.responseInterceptors ?? []) {
        res = await fn(res, req);
      }
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  return {
    request,
    get: (path, init) => request(path, { ...init, method: "GET" }),
    post: (path, body, init) => request(path, { ...init, method: "POST", body: body ?? null }),
  };
}

/**
 * `res.ok`일 때만 JSON을 파싱한다. 실패 시 응답 본문을 읽어 `HttpError`를 던진다.
 */
export async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }
    throw new HttpError(`HTTP ${res.status}`, res.status, body);
  }
  return res.json() as Promise<T>;
}
