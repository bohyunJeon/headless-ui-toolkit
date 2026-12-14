import type { NavigationPersistenceAdapter } from "../adapters/persistence.js";
import {
  loadNavigationSnapshot,
  mergeNavigationSnapshot,
  type NavigationPersistedSnapshot,
} from "../adapters/persistence.js";

export type SidebarLayoutState = {
  collapsed: boolean;
  /**
   * 레일만 보이는 모드 등 — 호버 확장 behavior에서 `true`일 때 패널 오버레이를 열 수 있다.
   * 코어는 불리언만 보관; DOM 이벤트는 소비 측 behavior에서 처리.
   */
  railMode: boolean;
};

export type CreateSidebarLayoutStateOptions = {
  initial?: Partial<SidebarLayoutState>;
  /** `NavigationPersistedSnapshot.sidebarCollapsed`와 동기화 */
  persistence?: {
    adapter: NavigationPersistenceAdapter;
    key: string;
  };
};

/**
 * 사이드바 접힘·레일 모드는 내비 트리 엔진과 독립된 UI 레이아웃 상태로 둔다.
 * React/Vue/Svelte에서는 이 객체를 store에 넣거나 `useSyncExternalStore`로 구독하면 된다.
 */
export function createSidebarLayoutState(options?: CreateSidebarLayoutStateOptions): {
  getState: () => SidebarLayoutState;
  subscribe: (listener: () => void) => () => void;
  setCollapsed: (collapsed: boolean) => void;
  setRailMode: (rail: boolean) => void;
  toggleCollapsed: () => void;
  persist: () => void;
  hydrateFromPersistence: () => void;
} {
  let state: SidebarLayoutState = {
    collapsed: options?.initial?.collapsed ?? false,
    railMode: options?.initial?.railMode ?? false,
  };
  const listeners = new Set<() => void>();

  const persistSidebar = (snap: NavigationPersistedSnapshot) => {
    const p = options?.persistence;
    if (!p) return;
    mergeNavigationSnapshot(p.adapter, p.key, snap);
  };

  const notify = () => {
    for (const l of listeners) l();
  };

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setCollapsed: (collapsed) => {
      state = { ...state, collapsed };
      notify();
      persistSidebar({ sidebarCollapsed: collapsed });
    },
    setRailMode: (railMode) => {
      state = { ...state, railMode };
      notify();
    },
    toggleCollapsed: () => {
      state = { ...state, collapsed: !state.collapsed };
      notify();
      persistSidebar({ sidebarCollapsed: state.collapsed });
    },
    persist: () => {
      persistSidebar({ sidebarCollapsed: state.collapsed });
    },
    hydrateFromPersistence: () => {
      const p = options?.persistence;
      if (!p) return;
      const snap = loadNavigationSnapshot(p.adapter, p.key);
      if (snap?.sidebarCollapsed !== undefined) {
        state = { ...state, collapsed: Boolean(snap.sidebarCollapsed) };
        notify();
      }
    },
  };
}
