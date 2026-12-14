import { createSwitch, type SwitchController } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createSwitch`에 넘기는 옵션과 동일. */
export type UseSwitchOptions = {
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
};

/**
 * `role="switch"` 스위치. 루트 요소 ref 하나로 연결한다.
 *
 * @see {@link createSwitch}
 */
export function useSwitch(options: UseSwitchOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<SwitchController | null>(null);
  const onChangeRef = useRef(options.onChange);
  onChangeRef.current = options.onChange;
  const initialCheckedRef = useRef(options.checked);
  const initialDisabledRef = useRef(options.disabled);

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createSwitch(root, {
      checked: initialCheckedRef.current,
      disabled: initialDisabledRef.current,
      onChange: (checked: boolean) => onChangeRef.current?.(checked),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [root]);

  const rootRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  return {
    rootRef,
    setChecked: useCallback((v: boolean) => ctrlRef.current?.setChecked(v), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
  };
}
