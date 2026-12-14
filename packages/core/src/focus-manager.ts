import { createFocusTrap, type FocusTrap } from "./a11y/focus-trap.js";

/**
 * 포커스 트랩의 별칭. 모달·포커스 스코프에 `createFocusTrap`과 동일하게 사용합니다.
 *
 * @see {@link createFocusTrap}
 */
export function createFocusManager(
  container: HTMLElement,
  options?: {
    initialFocus?: HTMLElement | null;
    returnFocus?: boolean;
  },
): FocusTrap {
  return createFocusTrap(container, options);
}

export type SavedFocus = {
  restore: () => void;
};

/**
 * 현재 포커스 요소를 기억했다가 `restore()`로 되돌립니다. SSR에서는 noop입니다.
 */
export function saveActiveElement(): SavedFocus {
  const doc = typeof document !== "undefined" ? document : undefined;
  const prev = doc?.activeElement as HTMLElement | null | undefined;
  return {
    restore() {
      prev?.focus?.();
    },
  };
}
