import { createTabs, type TabsController } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** 탭 리스트가 들어 있는 루트에 연결. `[role="tablist"]`·`[role="tab"]`·`[role="tabpanel"]` 마크업이 필요하다. */
export type UseTabsOptions = {
  orientation?: "horizontal" | "vertical";
  onChange?: (index: number) => void;
};

/**
 * Roving tabindex·화살표 키로 탭을 전환한다.
 *
 * @see {@link createTabs}
 */
export function useTabs(options: UseTabsOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<TabsController | null>(null);
  const onChangeRef = useRef(options.onChange);
  onChangeRef.current = options.onChange;
  const initialOrientationRef = useRef(options.orientation);

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createTabs({
      root,
      orientation: initialOrientationRef.current,
      onChange: (index: number) => onChangeRef.current?.(index),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [root]);

  const rootRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  return {
    rootRef,
    select: useCallback((index: number) => ctrlRef.current?.select(index), []),
    selectedIndex: useCallback(() => ctrlRef.current?.selectedIndex() ?? 0, []),
  };
}
