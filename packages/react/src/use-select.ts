import { createSelect, type SelectController, type SelectOptions } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseSelectOptions = Omit<SelectOptions, "trigger" | "listbox">;

/**
 * 버튼 트리거 + `role="listbox"` 목록(옵션은 `[role="option"]`).
 *
 * @see {@link createSelect}
 */
export function useSelect(options: UseSelectOptions = {}) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [listbox, setListbox] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<SelectController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  const onChangeRef = useRef(options.onChange);
  onOpenChangeRef.current = options.onOpenChange;
  onChangeRef.current = options.onChange;

  useLayoutEffect(() => {
    if (!trigger || !listbox) return;
    const ctrl = createSelect({
      trigger,
      listbox,
      optionSelector: options.optionSelector,
      initialOpen: options.initialOpen,
      initialSelectedIndex: options.initialSelectedIndex,
      onOpenChange: (open) => onOpenChangeRef.current?.(open),
      onChange: (index, opt) => onChangeRef.current?.(index, opt),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [trigger, listbox, options.optionSelector, options.initialOpen, options.initialSelectedIndex]);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  const listboxRef = useCallback((el: HTMLElement | null) => {
    setListbox(el);
  }, []);

  return {
    triggerRef,
    listboxRef,
    open: useCallback(() => ctrlRef.current?.open(), []),
    close: useCallback(() => ctrlRef.current?.close(), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
    isOpen: useCallback(() => ctrlRef.current?.isOpen() ?? false, []),
    selectedIndex: useCallback(() => ctrlRef.current?.selectedIndex() ?? 0, []),
    setSelectedIndex: useCallback((index: number) => ctrlRef.current?.setSelectedIndex(index), []),
  };
}
