import { createToolbar, type ToolbarController, type ToolbarOptions } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseToolbarOptions = Omit<ToolbarOptions, "root">;

/**
 * ARIA Toolbar 패턴(수평 roving 포커스·화살표 키). 시각적 “앱 바/리본”이 아니라 접근 가능한 컨트롤 그룹용이다.
 *
 * @see {@link createToolbar}
 */
export function useToolbar(options: UseToolbarOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<ToolbarController | null>(null);

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createToolbar({
      root,
      itemSelector: options.itemSelector,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [root, options.itemSelector]);

  const rootRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  return {
    rootRef,
    focusIndex: useCallback((i: number) => ctrlRef.current?.focusIndex(i), []),
    syncItems: useCallback(() => ctrlRef.current?.syncItems(), []),
  };
}
