import { resolveControlledState, setUncontrolledOrNotify } from "@headless-ui-toolkit/core";
import { useCallback, useState } from "react";

export type UseControllableStateOptions<T> = {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
};

/**
 * Controlled / uncontrolled 값을 한 훅으로 맞춥니다. `value`가 `undefined`이면 uncontrolled입니다.
 */
export function useControllableState<T>(options: UseControllableStateOptions<T>): [T, (next: T) => void, boolean] {
  const { value, defaultValue, onChange } = options;
  const { isControlled } = resolveControlledState(value, defaultValue);
  const [internal, setInternal] = useState(defaultValue);

  const state = isControlled ? (value as T) : internal;

  const setState = useCallback(
    (next: T) => {
      setUncontrolledOrNotify(next, isControlled, setInternal, onChange);
    },
    [isControlled, onChange],
  );

  return [state, setState, isControlled];
}
