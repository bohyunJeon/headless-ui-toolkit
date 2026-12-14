import { createRovingTabIndex, type RovingTabIndex } from "./a11y/roving-tabindex.js";

export type VerticalListKeyboardNavigation = RovingTabIndex & {
  destroy: () => void;
};

/**
 * 세로 목록용 키보드 탐색: roving tabindex + `PageUp` / `PageDown` 점프.
 * 탭·메뉴·리스트박스 등에 재사용할 수 있습니다.
 */
export function createVerticalListKeyboardNavigation(
  root: HTMLElement,
  options: { itemSelector: string },
): VerticalListKeyboardNavigation {
  const roving = createRovingTabIndex(root, {
    itemSelector: options.itemSelector,
    orientation: "vertical",
  });

  const items = () => Array.from(root.querySelectorAll<HTMLElement>(options.itemSelector));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "PageDown" && e.key !== "PageUp") return;
    const list = items();
    if (list.length === 0) return;
    const cur = list.indexOf(document.activeElement as HTMLElement);
    if (cur < 0) return;
    e.preventDefault();
    const jump = Math.max(1, Math.floor(list.length * 0.85));
    if (e.key === "PageDown") {
      roving.focusIndex(Math.min(list.length - 1, cur + jump));
    } else {
      roving.focusIndex(Math.max(0, cur - jump));
    }
  };

  root.addEventListener("keydown", onKeyDown);

  return {
    ...roving,
    destroy() {
      root.removeEventListener("keydown", onKeyDown);
      roving.destroy();
    },
  };
}
