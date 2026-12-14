import { describe, expect, it, vi } from "vitest";
import { createAccordion } from "./accordion.js";

function buildItem() {
  const item = document.createElement("div");
  item.setAttribute("data-accordion-item", "");
  const trig = document.createElement("button");
  trig.type = "button";
  trig.setAttribute("data-accordion-trigger", "");
  const panel = document.createElement("div");
  panel.setAttribute("data-accordion-panel", "");
  item.append(trig, panel);
  return item;
}

describe("createAccordion", () => {
  it("toggles panels and enforces single mode", () => {
    const root = document.createElement("div");
    for (let i = 0; i < 2; i++) {
      const item = document.createElement("div");
      item.setAttribute("data-accordion-item", "");
      const trig = document.createElement("button");
      trig.type = "button";
      trig.setAttribute("data-accordion-trigger", "");
      const panel = document.createElement("div");
      panel.setAttribute("data-accordion-panel", "");
      item.append(trig, panel);
      root.append(item);
    }
    document.body.append(root);

    const ctrl = createAccordion({ root, type: "single" });
    const triggers = root.querySelectorAll("button");
    const panels = root.querySelectorAll("[data-accordion-panel]");

    (triggers[0] as HTMLButtonElement).click();
    expect(triggers[0].getAttribute("aria-expanded")).toBe("true");
    expect((panels[0] as HTMLElement).hidden).toBe(false);

    (triggers[1] as HTMLButtonElement).click();
    expect(triggers[0].getAttribute("aria-expanded")).toBe("false");
    expect(triggers[1].getAttribute("aria-expanded")).toBe("true");

    ctrl.destroy();
    root.remove();
  });

  it("multiple mode allows several panels open", () => {
    const root = document.createElement("div");
    root.append(buildItem(), buildItem());
    document.body.append(root);
    const ctrl = createAccordion({ root, type: "multiple" });
    const triggers = root.querySelectorAll("button");
    (triggers[0] as HTMLButtonElement).click();
    (triggers[1] as HTMLButtonElement).click();
    expect(ctrl.getOpenIndices().size).toBe(2);
    expect(ctrl.isOpen(0) && ctrl.isOpen(1)).toBe(true);
    ctrl.destroy();
    root.remove();
  });

  it("defaultOpenIndices: single uses first in-range index only", () => {
    const root = document.createElement("div");
    root.append(buildItem(), buildItem());
    document.body.append(root);
    const ctrl = createAccordion({
      root,
      type: "single",
      defaultOpenIndices: [99, 1, 0],
    });
    expect(ctrl.isOpen(1)).toBe(true);
    expect(ctrl.isOpen(0)).toBe(false);
    ctrl.destroy();
    root.remove();
  });

  it("defaultOpenIndices: multiple applies all in range", () => {
    const root = document.createElement("div");
    root.append(buildItem(), buildItem(), buildItem());
    document.body.append(root);
    const ctrl = createAccordion({
      root,
      type: "multiple",
      defaultOpenIndices: [-1, 0, 2, 5],
    });
    expect(ctrl.isOpen(0) && ctrl.isOpen(2)).toBe(true);
    expect(ctrl.isOpen(1)).toBe(false);
    ctrl.destroy();
    root.remove();
  });

  it("fires onOpenChange and ignores out-of-range API indices", () => {
    const root = document.createElement("div");
    root.append(buildItem());
    document.body.append(root);
    const onOpenChange = vi.fn();
    const ctrl = createAccordion({ root, type: "multiple", onOpenChange });
    ctrl.open(-1);
    ctrl.open(99);
    expect(onOpenChange).not.toHaveBeenCalled();
    ctrl.open(0);
    expect(onOpenChange).toHaveBeenLastCalledWith(new Set([0]));
    ctrl.close(0);
    expect(onOpenChange).toHaveBeenLastCalledWith(new Set());
    ctrl.destroy();
    root.remove();
  });

  it("throws when an item is missing trigger or panel", () => {
    const root = document.createElement("div");
    const bad = document.createElement("div");
    bad.setAttribute("data-accordion-item", "");
    bad.append(document.createElement("button"));
    root.append(bad);
    document.body.append(root);
    expect(() => createAccordion({ root })).toThrow(/missing trigger or panel/);
    root.remove();
  });

  it("destroy removes click handlers", () => {
    const root = document.createElement("div");
    root.append(buildItem());
    document.body.append(root);
    const trig = root.querySelector("button") as HTMLButtonElement;
    const ctrl = createAccordion({ root });
    ctrl.destroy();
    trig.click();
    expect(trig.getAttribute("aria-expanded")).toBe("false");
    root.remove();
  });
});
