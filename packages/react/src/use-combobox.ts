import {
  createCombobox,
  type ComboboxController,
  type ComboboxOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseComboboxOptions = Omit<ComboboxOptions, "input" | "listbox">;

/**
 * 입력 포커스를 유지한 채 `aria-activedescendant`로 목록을 탐색합니다. 목록이 열린 상태에서 **Enter**로 확정, **Tab**으로 확정 후 닫기. 필터링·옵션 DOM 갱신은 앱에서 처리한 뒤 `syncOptions()`를 호출하세요.
 *
 * @see {@link createCombobox}
 */
export function useCombobox(options: UseComboboxOptions = {}) {
  const [input, setInput] = useState<HTMLElement | null>(null);
  const [listbox, setListbox] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<ComboboxController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  const onChangeRef = useRef(options.onChange);
  const consumeEscapeRef = useRef(options.consumeEscape);
  onOpenChangeRef.current = options.onOpenChange;
  onChangeRef.current = options.onChange;
  consumeEscapeRef.current = options.consumeEscape;

  useLayoutEffect(() => {
    if (!input || !listbox) return;
    const ctrl = createCombobox({
      input,
      listbox,
      optionSelector: options.optionSelector,
      initialOpen: options.initialOpen,
      initialActiveIndex: options.initialActiveIndex,
      onOpenChange: (open) => onOpenChangeRef.current?.(open),
      onChange: (index, opt) => onChangeRef.current?.(index, opt),
      consumeEscape: () => consumeEscapeRef.current?.() === true,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [input, listbox, options.optionSelector, options.initialOpen, options.initialActiveIndex]);

  const inputRef = useCallback((el: HTMLElement | null) => {
    setInput(el);
  }, []);

  const listboxRef = useCallback((el: HTMLElement | null) => {
    setListbox(el);
  }, []);

  return {
    inputRef,
    listboxRef,
    open: useCallback(() => ctrlRef.current?.open(), []),
    close: useCallback(() => ctrlRef.current?.close(), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
    isOpen: useCallback(() => ctrlRef.current?.isOpen() ?? false, []),
    activeIndex: useCallback(() => ctrlRef.current?.activeIndex() ?? 0, []),
    setActiveIndex: useCallback((index: number) => ctrlRef.current?.setActiveIndex(index), []),
    syncOptions: useCallback(() => ctrlRef.current?.syncOptions(), []),
  };
}
