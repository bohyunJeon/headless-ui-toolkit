import {
  createDisclosure,
  type DisclosureController,
  type DisclosureOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createDisclosure`에 넘길 옵션 중 `trigger`·`content`를 제외한 부분. */
export type UseDisclosureOptions = Omit<DisclosureOptions, "trigger" | "content">;

/**
 * 단일 트리거·패널 디스클로저(아코디언 한 칸). 스타일은 `data-state`·`STYLE_CONTRACT.md`를 따른다.
 *
 * @see {@link createDisclosure}
 */
export function useDisclosure(options: UseDisclosureOptions = {}) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [content, setContent] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<DisclosureController | null>(null);
  const onOpenChangeRef = useRef(options.onOpenChange);
  onOpenChangeRef.current = options.onOpenChange;

  useLayoutEffect(() => {
    if (!trigger || !content) return;
    const ctrl = createDisclosure({
      trigger,
      content,
      initialOpen: options.initialOpen,
      onOpenChange: (open) => onOpenChangeRef.current?.(open),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [trigger, content, options.initialOpen]);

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
