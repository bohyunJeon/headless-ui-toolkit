import type { NavigationPersistenceAdapter } from "./persistence.js";

function tryGetLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * 브라우저 전용 샘플. `window`/`localStorage`가 없으면 메모리 fallback(SSG/테스트 안전).
 */
export function createLocalStorageNavigationPersistence(
  storageKeyPrefix = "headless-ui-toolkit:nav",
): NavigationPersistenceAdapter {
  const memory = new Map<string, string>();

  return {
    getItem: (key) => {
      const full = `${storageKeyPrefix}:${key}`;
      const ls = tryGetLocalStorage();
      if (!ls) return memory.get(full) ?? null;
      try {
        return ls.getItem(full);
      } catch {
        return memory.get(full) ?? null;
      }
    },
    setItem: (key, value) => {
      const full = `${storageKeyPrefix}:${key}`;
      const ls = tryGetLocalStorage();
      if (!ls) {
        memory.set(full, value);
        return;
      }
      try {
        ls.setItem(full, value);
      } catch {
        memory.set(full, value);
      }
    },
    removeItem: (key) => {
      const full = `${storageKeyPrefix}:${key}`;
      const ls = tryGetLocalStorage();
      if (!ls) {
        memory.delete(full);
        return;
      }
      try {
        ls.removeItem(full);
      } catch {
        memory.delete(full);
      }
    },
  };
}
