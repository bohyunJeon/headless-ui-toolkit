import {
  createToastRegion,
  type ToastPushOptions,
  type ToastRegionController,
  type ToastRegionOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseToastRegionOptions = ToastRegionOptions;

/**
 * 라이브 영역 컨테이너에 `createToastRegion`을 연결한다.
 *
 * @see {@link createToastRegion}
 */
export function useToastRegion(options: UseToastRegionOptions = {}) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<ToastRegionController | null>(null);
  const onDismissRef = useRef(options.onDismiss);
  onDismissRef.current = options.onDismiss;

  useLayoutEffect(() => {
    if (!container) return;
    const ctrl = createToastRegion(container, {
      politeness: options.politeness,
      onDismiss: (id: string) => onDismissRef.current?.(id),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [container, options.politeness]);

  const regionRef = useCallback((el: HTMLElement | null) => {
    setContainer(el);
  }, []);

  const push = useCallback((opts: ToastPushOptions) => ctrlRef.current?.push(opts) ?? "", []);
  const dismiss = useCallback((id: string) => ctrlRef.current?.dismiss(id), []);
  const clear = useCallback(() => ctrlRef.current?.clear(), []);

  return { regionRef, push, dismiss, clear };
}
