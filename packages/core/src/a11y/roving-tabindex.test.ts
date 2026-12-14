import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createRovingTabIndex } from "./roving-tabindex.js";

function keydown(el: HTMLElement, key: string, init: Partial<KeyboardEvent> = {}) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
}

describe("createRovingTabIndex", () => {
  let root: HTMLDivElement;
  let tabs: HTMLButtonElement[];
  let roving: ReturnType<typeof createRovingTabIndex>;

  beforeEach(() => {
    root = document.createElement("div");
    root.setAttribute("role", "tablist");
    tabs = [0, 1, 2].map((i) => {
      const b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.textContent = `Tab ${i}`;
      root.appendChild(b);
      return b;
    });
    document.body.appendChild(root);
    roving = createRovingTabIndex(root, {
      itemSelector: '[role="tab"]',
      orientation: "horizontal",
    });
    roving.syncItems();
    roving.focusIndex(0);
  });

  afterEach(() => {
    roving.destroy();
    root.remove();
  });

  it("focuses the first tab and sets roving tabindex (only one tabIndex 0)", () => {
    expect(document.activeElement).toBe(tabs[0]);
    expect(tabs[0].tabIndex).toBe(0);
    expect(tabs[1].tabIndex).toBe(-1);
    expect(tabs[2].tabIndex).toBe(-1);
  });

  it("moves focus with ArrowRight and ArrowLeft", () => {
    keydown(tabs[0], "ArrowRight");
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].tabIndex).toBe(0);
    keydown(tabs[1], "ArrowLeft");
    expect(document.activeElement).toBe(tabs[0]);
  });

  it("jumps with Home and End", () => {
    keydown(tabs[0], "End");
    expect(document.activeElement).toBe(tabs[2]);
    keydown(tabs[2], "Home");
    expect(document.activeElement).toBe(tabs[0]);
  });

  it("clamps ArrowLeft at the first tab", () => {
    keydown(tabs[0], "ArrowLeft");
    expect(document.activeElement).toBe(tabs[0]);
  });

  it("clamps ArrowRight at the last tab", () => {
    roving.focusIndex(2);
    keydown(tabs[2], "ArrowRight");
    expect(document.activeElement).toBe(tabs[2]);
  });

  it("syncs roving tabindex when focus moves by focusin (e.g. click)", () => {
    tabs[2].focus();
    expect(document.activeElement).toBe(tabs[2]);
    expect(tabs[2].tabIndex).toBe(0);
    expect(tabs[0].tabIndex).toBe(-1);
    expect(tabs[1].tabIndex).toBe(-1);
  });

  it("does not navigate when no tab is focused", () => {
    const outside = document.createElement("button");
    outside.textContent = "outside";
    document.body.appendChild(outside);
    outside.focus();
    expect(tabs.includes(document.activeElement as HTMLButtonElement)).toBe(false);
    keydown(root, "ArrowRight");
    expect(document.activeElement).not.toBe(tabs[1]);
    outside.remove();
  });
});

describe("createRovingTabIndex vertical", () => {
  let root: HTMLDivElement;
  let tabs: HTMLButtonElement[];
  let roving: ReturnType<typeof createRovingTabIndex>;

  beforeEach(() => {
    root = document.createElement("div");
    root.setAttribute("role", "tablist");
    tabs = [0, 1].map((i) => {
      const b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.textContent = `Tab ${i}`;
      root.appendChild(b);
      return b;
    });
    document.body.appendChild(root);
    roving = createRovingTabIndex(root, {
      itemSelector: '[role="tab"]',
      orientation: "vertical",
    });
    roving.syncItems();
    roving.focusIndex(0);
  });

  afterEach(() => {
    roving.destroy();
    root.remove();
  });

  it("uses ArrowDown and ArrowUp", () => {
    keydown(tabs[0], "ArrowDown");
    expect(document.activeElement).toBe(tabs[1]);
    keydown(tabs[1], "ArrowUp");
    expect(document.activeElement).toBe(tabs[0]);
  });

  it("ignores horizontal arrows", () => {
    keydown(tabs[0], "ArrowRight");
    expect(document.activeElement).toBe(tabs[0]);
  });
});
