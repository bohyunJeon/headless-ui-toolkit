import { createRovingTabIndex } from "@headless-ui-toolkit/core";

export type TabsController = {
  select: (index: number) => void;
  selectedIndex: () => number;
  destroy: () => void;
};

export type TabsOptions = {
  /** Root that contains `[role="tablist"]` or is the tablist */
  root: HTMLElement;
  onChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
};

/**
 * WAI-ARIA 탭 패턴: roving `tabIndex`, 화살표 키, 선택된 탭·패널 동기화.
 */
export function createTabs(options: TabsOptions): TabsController {
  const orientation = options.orientation ?? "horizontal";
  const tablist =
    options.root.getAttribute("role") === "tablist"
      ? options.root
      : (options.root.querySelector('[role="tablist"]') as HTMLElement | null);
  if (!tablist) {
    throw new Error("createTabs: missing [role=tablist]");
  }

  const tabs = () => Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]'));
  const panels = () =>
    Array.from(options.root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

  let selected = Math.max(
    0,
    tabs().findIndex((t) => t.getAttribute("aria-selected") === "true"),
  );
  if (selected < 0) selected = 0;

  const roving = createRovingTabIndex(tablist, {
    itemSelector: '[role="tab"]',
    orientation,
  });

  const apply = () => {
    const ts = tabs();
    const ps = panels();
    ts.forEach((tab, i) => {
      const active = i === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("data-state", active ? "active" : "inactive");
      if (!tab.id) tab.id = `tabheadless-${i}`;
    });
    ps.forEach((panel, i) => {
      const active = i === selected;
      panel.setAttribute("data-state", active ? "active" : "hidden");
      panel.hidden = !active;
      panel.setAttribute("aria-hidden", active ? "false" : "true");
      panel.setAttribute("tabindex", active ? "0" : "-1");
      const id = ts[i]?.id;
      if (id) panel.setAttribute("aria-labelledby", id);
    });
  };

  apply();
  roving.syncItems();
  roving.focusIndex(selected);

  const onTabClick = (e: Event) => {
    const target = e.currentTarget as HTMLElement;
    const idx = tabs().indexOf(target);
    if (idx >= 0) select(idx);
  };

  tabs().forEach((tab) => tab.addEventListener("click", onTabClick));

  function select(index: number) {
    const ts = tabs();
    if (index < 0 || index >= ts.length) return;
    selected = index;
    apply();
    roving.focusIndex(selected);
    options.onChange?.(selected);
  }

  return {
    select,
    selectedIndex: () => selected,
    destroy() {
      tabs().forEach((tab) => tab.removeEventListener("click", onTabClick));
      roving.destroy();
    },
  };
}
