import {
  createDropdownMenu,
  type DropdownMenuController,
  type DropdownMenuOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseDropdownMenuOptions = Omit<DropdownMenuOptions, "trigger" | "menu">;

/**
 * 메뉴 버튼 + `role="menu"` 패널. 항목은 `[role="menuitem"]`.
 *
 * @see {@link createDropdownMenu}
 */
export function useDropdownMenu(options: UseDropdownMenuOptions = {}) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<DropdownMenuController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  const onSelectRef = useRef(options.onSelect);
  onOpenChangeRef.current = options.onOpenChange;
  onSelectRef.current = options.onSelect;

  useLayoutEffect(() => {
    if (!trigger || !menu) return;
    const ctrl = createDropdownMenu({
      trigger,
      menu,
      itemSelector: options.itemSelector,
      initialOpen: options.initialOpen,
      onOpenChange: (open) => onOpenChangeRef.current?.(open),
      onSelect: (item) => onSelectRef.current?.(item),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [trigger, menu, options.itemSelector, options.initialOpen]);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  const menuRef = useCallback((el: HTMLElement | null) => {
    setMenu(el);
  }, []);

  return {
    triggerRef,
    menuRef,
    open: useCallback(() => ctrlRef.current?.open(), []),
    close: useCallback(() => ctrlRef.current?.close(), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
    isOpen: useCallback(() => ctrlRef.current?.isOpen() ?? false, []),
  };
}
