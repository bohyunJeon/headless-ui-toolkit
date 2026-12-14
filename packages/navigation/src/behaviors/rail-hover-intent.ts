/**
 * 레일·아이콘만 보이는 사이드바에서 “호버 시 패널 확장”을 붙일 때의 타이머 래퍼.
 * DOM 이벤트는 소비 컴포넌트에서 `scheduleOpen`/`scheduleClose`에 연결한다.
 * `createSidebarLayoutState`의 `railMode`와 함께 쓰는 것을 권장한다.
 */
export function createRailHoverExpandIntent(options?: {
  openDelayMs?: number;
  closeDelayMs?: number;
}): {
  scheduleOpen: (fn: () => void) => void;
  scheduleClose: (fn: () => void) => void;
  cancel: () => void;
} {
  const openDelayMs = options?.openDelayMs ?? 120;
  const closeDelayMs = options?.closeDelayMs ?? 200;
  let openT: ReturnType<typeof setTimeout> | null = null;
  let closeT: ReturnType<typeof setTimeout> | null = null;

  const cancel = () => {
    if (openT) clearTimeout(openT);
    if (closeT) clearTimeout(closeT);
    openT = null;
    closeT = null;
  };

  return {
    scheduleOpen: (fn) => {
      if (closeT) {
        clearTimeout(closeT);
        closeT = null;
      }
      if (openT) clearTimeout(openT);
      openT = setTimeout(() => {
        openT = null;
        fn();
      }, openDelayMs);
    },
    scheduleClose: (fn) => {
      if (openT) {
        clearTimeout(openT);
        openT = null;
      }
      if (closeT) clearTimeout(closeT);
      closeT = setTimeout(() => {
        closeT = null;
        fn();
      }, closeDelayMs);
    },
    cancel,
  };
}
