/** `subscribe`로 등록하는 History 변경 알림. */
export type RouterListener = () => void;

/** `push` / `replace` / `getPath` / `subscribe` — 브라우저 History API 얇은 래퍼. */
export type Router = {
  push: (path: string) => void;
  replace: (path: string) => void;
  getPath: () => string;
  subscribe: (fn: RouterListener) => () => void;
};

/**
 * SPA용 최소 라우터. `popstate`와 `pushState`/`replaceState` 호출 시 구독자에게 알린다.
 *
 * @param options.basePath — 앱이 하위 경로에 마운트될 때 URL에서 제거할 접두사.
 */
export function createRouter(options?: { basePath?: string }): Router {
  const base = options?.basePath?.replace(/\/$/, "") ?? "";

  const normalize = (fullPath: string) => {
    if (!base) return fullPath;
    return fullPath.startsWith(base) ? fullPath.slice(base.length) || "/" : fullPath;
  };

  const getPath = () => normalize(`${window.location.pathname}${window.location.search}`);

  const listeners = new Set<RouterListener>();
  const notify = () => {
    listeners.forEach((l) => l());
  };

  const onPopState = () => notify();
  window.addEventListener("popstate", onPopState);

  function navigate(path: string, replaceNav: boolean) {
    const url = base ? `${base}${path.startsWith("/") ? path : `/${path}`}` : path;
    if (replaceNav) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    notify();
  }

  return {
    push: (path) => navigate(path, false),
    replace: (path) => navigate(path, true),
    getPath,
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

/** `matchPattern`이 `:id` 세그먼트를 채울 때 돌려주는 경로 파라미터. */
export type MatchResult = { params: Record<string, string> };

/**
 * `/users/:id` 형태 패턴과 실제 경로를 비교한다. 쿼리 문자열은 `path`에서 무시된다.
 */
export function matchPattern(pattern: string, path: string): MatchResult | null {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("?")[0].split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    const segment = pathParts[i];
    if (p?.startsWith(":")) {
      params[p.slice(1)] = segment ?? "";
    } else if (p !== segment) {
      return null;
    }
  }
  return { params };
}

/**
 * `?a=1&b=2` 또는 선행 `?` 없는 쿼리 문자열을 디코딩한 키·값 맵으로 만든다.
 */
export function parseQuery(search: string): Record<string, string> {
  const q = search.startsWith("?") ? search.slice(1) : search;
  const out: Record<string, string> = {};
  for (const part of q.split("&")) {
    if (!part) continue;
    const [k, v = ""] = part.split("=");
    out[decodeURIComponent(k)] = decodeURIComponent(v);
  }
  return out;
}
