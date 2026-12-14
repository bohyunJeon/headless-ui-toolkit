import { createVerticalListKeyboardNavigation } from "@headless-ui-toolkit/core";

export type TreeViewController = {
  destroy: () => void;
  syncItems: () => void;
};

export type TreeViewOptions = {
  root: HTMLElement;
  /** @default '[role="treeitem"]' */
  itemSelector?: string;
  /**
   * 마운트 시 DOM에 이미 `aria-expanded`가 있는 `treeitem`만 일괄 설정한다.
   * 생략하면 초기 열림/닫힘은 마크업·프레임워크 상태 그대로다.
   * (React 등 제어 컴포넌트는 초기 state와 맞출 것)
   */
  defaultExpanded?: boolean;
  /**
   * `aria-expanded`가 있는 항목에서 ArrowRight(펼침) / ArrowLeft(접음) 시 호출.
   * 자식 노드 표시·DOM 갱신은 소비자가 하고 `syncItems()`를 호출한다.
   */
  onToggleExpand?: (item: HTMLElement, expanded: boolean) => void;
};

/**
 * `role="tree"` 아래 `treeitem`에 roving 탐색과 기본 펼침/접기 키를 붙인다.
 * 중첩 트리·지연 로딩은 `onToggleExpand` + 마크업 갱신으로 확장한다.
 */
export function createTreeView(options: TreeViewOptions): TreeViewController {
  const itemSelector = options.itemSelector ?? '[role="treeitem"]';
  if (!options.root.getAttribute("role")) {
    options.root.setAttribute("role", "tree");
  }

  const nav = createVerticalListKeyboardNavigation(options.root, { itemSelector });

  if (options.defaultExpanded !== undefined) {
    const val = String(options.defaultExpanded);
    options.root.querySelectorAll<HTMLElement>(itemSelector).forEach((el) => {
      if (el.getAttribute("aria-expanded") !== null) {
        el.setAttribute("aria-expanded", val);
      }
    });
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const active = document.activeElement as HTMLElement | null;
    if (!active || !options.root.contains(active)) return;
    if (!active.matches(itemSelector)) return;

    const expanded = active.getAttribute("aria-expanded");
    if (expanded === null) return;

    if (e.key === "ArrowRight" && expanded === "false") {
      e.preventDefault();
      active.setAttribute("aria-expanded", "true");
      options.onToggleExpand?.(active, true);
      nav.syncItems();
    } else if (e.key === "ArrowLeft" && expanded === "true") {
      e.preventDefault();
      active.setAttribute("aria-expanded", "false");
      options.onToggleExpand?.(active, false);
      nav.syncItems();
    }
  };

  options.root.addEventListener("keydown", onKeyDown);

  return {
    syncItems: () => nav.syncItems(),
    destroy() {
      options.root.removeEventListener("keydown", onKeyDown);
      nav.destroy();
    },
  };
}
