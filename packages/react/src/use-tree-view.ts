import { createTreeView, type TreeViewController, type TreeViewOptions } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type UseTreeViewOptions = Omit<TreeViewOptions, "root">;

/**
 * `role="tree"` 루트에 `treeitem` 키보드 탐색을 연결한다.
 *
 * @see {@link createTreeView}
 */
export function useTreeView(options: UseTreeViewOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<TreeViewController | null>(null);
  const onToggleExpandRef = useRef(options.onToggleExpand);
  onToggleExpandRef.current = options.onToggleExpand;
  const initialDefaultExpandedRef = useRef(options.defaultExpanded);

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createTreeView({
      root,
      itemSelector: options.itemSelector,
      defaultExpanded: initialDefaultExpandedRef.current,
      onToggleExpand: (item: HTMLElement, expanded: boolean) =>
        onToggleExpandRef.current?.(item, expanded),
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
    syncItems: useCallback(() => ctrlRef.current?.syncItems(), []),
  };
}
