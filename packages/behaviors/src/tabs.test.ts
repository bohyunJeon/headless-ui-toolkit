import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTabs } from "./tabs.js";

function keydown(el: HTMLElement, key: string) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

describe("createTabs", () => {
  let root: HTMLDivElement;
  let tablist: HTMLDivElement;
  let tabEls: HTMLButtonElement[];
  let ctrl: ReturnType<typeof createTabs>;

  beforeEach(() => {
    root = document.createElement("div");
    tablist = document.createElement("div");
    tablist.setAttribute("role", "tablist");
    tabEls = [0, 1, 2].map((i) => {
      const t = document.createElement("button");
      t.setAttribute("role", "tab");
      t.textContent = `Tab ${i}`;
      tablist.appendChild(t);
      return t;
    });
    const [p0, p1, p2] = [0, 1, 2].map((i) => {
      const p = document.createElement("div");
      p.setAttribute("role", "tabpanel");
      p.textContent = `Panel ${i}`;
      return p;
    });
    root.append(tablist, p0, p1, p2);
    document.body.appendChild(root);
    ctrl = createTabs({ root, orientation: "horizontal" });
  });

  afterEach(() => {
    ctrl.destroy();
    root.remove();
  });

  it("selects the first tab and exposes aria-selected", () => {
    expect(tabEls[0].getAttribute("aria-selected")).toBe("true");
    expect(tabEls[1].getAttribute("aria-selected")).toBe("false");
    expect(ctrl.selectedIndex()).toBe(0);
  });

  it("moves roving focus with ArrowRight (selection stays until click or select())", () => {
    tabEls[0].focus();
    keydown(tabEls[0], "ArrowRight");
    expect(document.activeElement).toBe(tabEls[1]);
    expect(ctrl.selectedIndex()).toBe(0);
    expect(tabEls[0].getAttribute("aria-selected")).toBe("true");

    ctrl.select(1);
    expect(ctrl.selectedIndex()).toBe(1);
    expect(tabEls[1].getAttribute("aria-selected")).toBe("true");
  });

  it("hides inactive panels with hidden and aria-hidden", () => {
    const panels = root.querySelectorAll('[role="tabpanel"]');
    expect((panels[0] as HTMLElement).hidden).toBe(false);
    expect((panels[1] as HTMLElement).hidden).toBe(true);
    expect(panels[0].getAttribute("aria-hidden")).toBe("false");
    expect(panels[1].getAttribute("aria-hidden")).toBe("true");
  });
});
