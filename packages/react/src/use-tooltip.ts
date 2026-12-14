import {
  createTooltip,
  type PopoverPlacement,
  type TooltipController,
  type TooltipOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseTooltipOptions = Omit<TooltipOptions, "trigger" | "content">;

/**
 * 트리거·툴팁 패널에 연결한다. 배치는 패널 `data-placement` + 제품 CSS.
 *
 * @see {@link createTooltip}
 */
export function useTooltip(options: UseTooltipOptions = {}) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [content, setContent] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<TooltipController | null>(null);

  useLayoutEffect(() => {
    if (!trigger || !content) return;
    const ctrl = createTooltip({
      trigger,
      content,
      openDelayMs: options.openDelayMs,
      closeDelayMs: options.closeDelayMs,
      placement: options.placement,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [trigger, content, options.openDelayMs, options.closeDelayMs, options.placement]);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  const contentRef = useCallback((el: HTMLElement | null) => {
    setContent(el);
  }, []);

  return {
    triggerRef,
    contentRef,
    show: useCallback(() => ctrlRef.current?.show(), []),
    hide: useCallback(() => ctrlRef.current?.hide(), []),
    setPlacement: useCallback((p: PopoverPlacement) => {
      ctrlRef.current?.setPlacement(p);
    }, []),
  };
}
