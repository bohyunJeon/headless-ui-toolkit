/**
 * 오버레이·드로어를 닫을 때 내비 포커스를 복구하기 위한 최소 스냅샷.
 * 실제 `element.focus()`는 프레임워크 레이어에서 수행.
 */
export type NavigationFocusRestoreHandle = {
  /** 내비 엔진의 `focusedId` 또는 DOM에 대응하는 논리 id */
  id: string | null;
  capturedAt: number;
};

export function captureNavigationFocus(id: string | null): NavigationFocusRestoreHandle {
  return { id, capturedAt: Date.now() };
}

export type RestoreNavigationFocusOptions = {
  /** 밀리초. 초과 시 복구 생략 */
  maxAgeMs?: number;
};

/**
 * `select`/`setFocused`를 호출할지 여부만 결정; 호출은 소비자가 `controller`에 연결.
 */
export function shouldRestoreNavigationFocus(
  handle: NavigationFocusRestoreHandle,
  options?: RestoreNavigationFocusOptions,
): boolean {
  const max = options?.maxAgeMs ?? 60_000;
  return handle.id !== null && Date.now() - handle.capturedAt <= max;
}
