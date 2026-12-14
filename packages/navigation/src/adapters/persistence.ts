/**
 * 브라우저 저장소·서버 세션 등 어디에도 직접 묶이지 않도록 문자열 KV만 정의한다.
 * SSR에서는 어댑터 구현이 no-op이거나 메모리를 쓰면 된다.
 */
export type NavigationPersistenceAdapter = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
};

export type NavigationPersistedSnapshot = {
  expandedIds?: readonly string[];
  selectedId?: string | null;
  /** 사이드바·레일 레이아웃용 — 코어 엔진과 분리된 `createSidebarLayoutState`와 공유 가능 */
  sidebarCollapsed?: boolean;
};

const PREFIX = "headless-nav:";

export function defaultNavigationPersistenceKey(scope: string): string {
  return `${PREFIX}${scope}`;
}

export function serializeNavigationSnapshot(snapshot: NavigationPersistedSnapshot): string {
  return JSON.stringify(snapshot);
}

export function parseNavigationSnapshot(raw: string | null): NavigationPersistedSnapshot | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object") return null;
    return v as NavigationPersistedSnapshot;
  } catch {
    return null;
  }
}

export function loadNavigationSnapshot(
  adapter: NavigationPersistenceAdapter,
  key: string,
): NavigationPersistedSnapshot | null {
  return parseNavigationSnapshot(adapter.getItem(key));
}

export function saveNavigationSnapshot(
  adapter: NavigationPersistenceAdapter,
  key: string,
  snapshot: NavigationPersistedSnapshot,
): void {
  adapter.setItem(key, serializeNavigationSnapshot(snapshot));
}

/** 기존 스냅샷 필드를 유지하면서 일부만 갱신 */
export function mergeNavigationSnapshot(
  adapter: NavigationPersistenceAdapter,
  key: string,
  patch: NavigationPersistedSnapshot,
): void {
  const cur = loadNavigationSnapshot(adapter, key) ?? {};
  saveNavigationSnapshot(adapter, key, { ...cur, ...patch });
}

/** 테스트·SSR 기본값 */
export function createMemoryNavigationPersistence(
  initial?: Record<string, string>,
): NavigationPersistenceAdapter {
  const store = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}
