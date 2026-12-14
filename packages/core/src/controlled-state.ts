/**
 * React 없이도 쓸 수 있는 controlled / uncontrolled 판별·갱신 헬퍼.
 */

export type ControlledResolution<T> = {
  value: T;
  isControlled: boolean;
};

/** `value`가 `undefined`가 아니면 controlled로 봅니다. */
export function resolveControlledState<T>(value: T | undefined, defaultValue: T): ControlledResolution<T> {
  const isControlled = value !== undefined;
  return {
    value: isControlled ? (value as T) : defaultValue,
    isControlled,
  };
}

/**
 * controlled가 아닐 때만 내부 상태를 바꾸고, 항상 `onChange`를 호출합니다(제공된 경우).
 */
export function setUncontrolledOrNotify<T>(
  next: T,
  isControlled: boolean,
  setInternal: (v: T) => void,
  onChange?: (v: T) => void,
): void {
  if (!isControlled) {
    setInternal(next);
  }
  onChange?.(next);
}
