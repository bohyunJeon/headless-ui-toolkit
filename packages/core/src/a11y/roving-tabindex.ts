import { getDocument } from "../dom-adapter.js";

function getActiveElement(): Element | null {
  return getDocument()?.activeElement ?? null;
}

export type RovingOrientation = "horizontal" | "vertical";

export type RovingTabIndex = {
  destroy: () => void;
  focusIndex: (index: number) => void;
  syncItems: () => void;
};

export function createRovingTabIndex(
  root: HTMLElement,
  options: { itemSelector: string; orientation: RovingOrientation },
): RovingTabIndex {
  const items = (): HTMLElement[] => Array.from(root.querySelectorAll(options.itemSelector));

  const applyTabIndices = (activeIndex: number) => {
    const list = items();
    list.forEach((el, i) => {
      el.tabIndex = i === activeIndex ? 0 : -1;
    });
  };

  const focusIndex = (index: number) => {
    const list = items();
    if (list.length === 0) return;
    const clamped = Math.max(0, Math.min(list.length - 1, index));
    applyTabIndices(clamped);
    list[clamped]?.focus();
  };

  /** 클릭 등으로 포커스가 항목 사이를 옮겨도 roving `tabIndex`가 한 항목만 0을 유지하도록 맞춘다. */
  const onFocusIn = (e: FocusEvent) => {
    const list = items();
    const target = e.target as HTMLElement;
    const idx = list.indexOf(target);
    if (idx >= 0) {
      applyTabIndices(idx);
    }
  };

  root.addEventListener("focusin", onFocusIn);

  const onKeyDown = (e: KeyboardEvent) => {
    const list = items();
    if (list.length === 0) return;
    const current = list.indexOf(getActiveElement() as HTMLElement);
    if (current === -1) return;

    const { orientation } = options;
    let next = current;
    const isHorizontal = orientation === "horizontal";

    if (isHorizontal) {
      if (e.key === "ArrowRight") next = current + 1;
      else if (e.key === "ArrowLeft") next = current - 1;
    } else {
      if (e.key === "ArrowDown") next = current + 1;
      else if (e.key === "ArrowUp") next = current - 1;
    }

    if (e.key === "Home") next = 0;
    if (e.key === "End") next = list.length - 1;

    const navKeys = isHorizontal
      ? ["ArrowRight", "ArrowLeft", "Home", "End"]
      : ["ArrowDown", "ArrowUp", "Home", "End"];

    if (navKeys.includes(e.key) && next !== current) {
      e.preventDefault();
      focusIndex(next);
    }
  };

  root.addEventListener("keydown", onKeyDown);

  return {
    destroy() {
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("keydown", onKeyDown);
    },
    focusIndex,
    syncItems() {
      const list = items();
      const active = list.findIndex((el) => el === getActiveElement());
      if (active >= 0) applyTabIndices(active);
      else if (list[0]) applyTabIndices(0);
    },
  };
}
