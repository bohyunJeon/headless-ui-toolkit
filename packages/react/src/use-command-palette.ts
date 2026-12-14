import {
  createCommandPalette,
  type ComboboxController,
  type CommandPaletteOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseCommandPaletteOptions = Omit<CommandPaletteOptions, "input" | "listbox">;

/**
 * `createCommandPalette` — 필터 목록·확정은 `useCombobox`와 같고, Escape 단계 소비용 `onEscape`를 쓸 수 있다.
 *
 * @see {@link createCommandPalette}
 */
export function useCommandPalette(options: UseCommandPaletteOptions = {}) {
  const [input, setInput] = useState<HTMLElement | null>(null);
  const [listbox, setListbox] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<ComboboxController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  const onChangeRef = useRef(options.onChange);
  const onEscapeRef = useRef(options.onEscape);
  onOpenChangeRef.current = options.onOpenChange;
  onChangeRef.current = options.onChange;
  onEscapeRef.current = options.onEscape;

  useLayoutEffect(() => {
    if (!input || !listbox) return;
    const ctrl = createCommandPalette({
      input,
      listbox,
      optionSelector: options.optionSelector,
      initialOpen: options.initialOpen,
      initialActiveIndex: options.initialActiveIndex,
      onOpenChange: (open: boolean) => onOpenChangeRef.current?.(open),
      onChange: (index: number, opt: HTMLElement) => onChangeRef.current?.(index, opt),
      onEscape: () => {
        const fn = onEscapeRef.current;
        return fn ? fn() === true : false;
      },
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
