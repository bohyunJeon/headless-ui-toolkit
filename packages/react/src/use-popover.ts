import {
  createPopover,
  type PopoverController,
  type PopoverOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UsePopoverOptions = Omit<PopoverOptions, "trigger" | "content">;

/**
 * 트리거·콘텐츠에 연결하는 플로팅 패널. `trapFocus`는 기본 끔(가벼운 팝오버).
 *
 * @see {@link createPopover}
 */
export function usePopover(options: UsePopoverOptions = {}) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [content, setContent] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<PopoverController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  onOpenChangeRef.current = options.onOpenChange;

  useLayoutEffect(() => {
    if (!trigger || !content) return;
    const ctrl = createPopover({
      trigger,
      content,
      initialOpen: options.initialOpen,
      closeOnEscape: options.closeOnEscape,
      closeOnOutsideClick: options.closeOnOutsideClick,
      trapFocus: options.trapFocus,
      placement: options.placement,
      onOpenChange: (open) => onOpenChangeRef.current?.(open),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [
    trigger,
    content,
    options.initialOpen,
    options.closeOnEscape,
    options.closeOnOutsideClick,
    options.trapFocus,
    options.placement,
  ]);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  const contentRef = useCallback((el: HTMLElement | null) => {
    setContent(el);
  }, []);

  return {
    triggerRef,
    contentRef,
    open: useCallback(() => ctrlRef.current?.open(), []),
    close: useCallback(() => ctrlRef.current?.close(), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
    isOpen: useCallback(() => ctrlRef.current?.isOpen() ?? false, []),
  };
}
