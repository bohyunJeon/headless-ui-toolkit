import { createRovingTabIndex } from "@headless-ui-toolkit/core";

export type ToolbarController = {
  destroy: () => void;
  syncItems: () => void;
  focusIndex: (index: number) => void;
};

export type ToolbarOptions = {
  root: HTMLElement;
  /**
   * 툴바 포커스 가능 항목. 기본은 `button`·`[role="button"]`·`[href]`(링크 툴바).
   * @default 'button, [role="button"], [href]'
   */
  itemSelector?: string;
};

/**
 * [WAI-ARIA Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) 패턴의 **키보드·포커스 동작**만 담당한다.
 *
 * **하는 일:** 컨테이너에 `role="toolbar"`·`aria-orientation="horizontal"`, 자식 컨트롤에 roving `tabIndex`
 * (←/→·Home/End, Tab은 툴바를 한 탭 스톱으로 취급). 스타일·아이콘·구분선·드롭다운·토글 그룹은 전부 소비자 마크업/CSS.
 *
 * **하지 않는 일:** 앱 상단 고정 바, `position: sticky` 레이아웃, 메뉴바, 리본 UI 등 “보이는 툴바 뼈대”는 제공하지 않는다.
 * 그런 UI는 일반 `div`/`header` 레이아웃으로 만들고, 그 안의 **버튼 묶음**에만 이 함수를 붙이면 된다.
 */
export function createToolbar(options: ToolbarOptions): ToolbarController {
  const itemSelector =
    options.itemSelector ?? 'button:not([disabled]), [role="button"]:not([disabled]), a[href]';
  if (!options.root.getAttribute("role")) {
    options.root.setAttribute("role", "toolbar");
  }
  if (!options.root.getAttribute("aria-orientation")) {
    options.root.setAttribute("aria-orientation", "horizontal");
  }

  const roving = createRovingTabIndex(options.root, {
    itemSelector,
    orientation: "horizontal",
  });

  roving.syncItems();

  return {
    syncItems: () => roving.syncItems(),
    focusIndex: (i) => roving.focusIndex(i),
    destroy() {
      roving.destroy();
    },
  };
}
