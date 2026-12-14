import {
  createAccordion,
  type AccordionController,
  type AccordionOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseAccordionOptions = Omit<AccordionOptions, "root">;

/**
 * `[data-accordion-item]` / `[data-accordion-trigger]` / `[data-accordion-panel]` 마크업이 있는 루트에 연결한다.
 *
 * @see {@link createAccordion}
 */
export function useAccordion(options: UseAccordionOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<AccordionController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  onOpenChangeRef.current = options.onOpenChange;

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createAccordion({
      root,
      itemSelector: options.itemSelector,
      triggerSelector: options.triggerSelector,
      panelSelector: options.panelSelector,
      type: options.type,
      defaultOpenIndices: options.defaultOpenIndices,
      onOpenChange: (indices: ReadonlySet<number>) => onOpenChangeRef.current?.(indices),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [
    root,
    options.itemSelector,
    options.triggerSelector,
    options.panelSelector,
    options.type,
    options.defaultOpenIndices,
  ]);

  const rootRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  return {
    rootRef,
    open: useCallback((i: number) => ctrlRef.current?.open(i), []),
    close: useCallback((i: number) => ctrlRef.current?.close(i), []),
    toggle: useCallback((i: number) => ctrlRef.current?.toggle(i), []),
    isOpen: useCallback((i: number) => ctrlRef.current?.isOpen(i) ?? false, []),
    getOpenIndices: useCallback(() => ctrlRef.current?.getOpenIndices() ?? new Set(), []),
  };
}
