import { describe, expect, it, vi } from "vitest";
import { createTreeView } from "./tree-view.js";

describe("createTreeView", () => {
  it("defaultExpanded sets initial aria-expanded on items that declare it", () => {
    const root = document.createElement("div");
    root.setAttribute("role", "tree");
    const a = document.createElement("div");
    a.setAttribute("role", "treeitem");
    a.setAttribute("tabindex", "0");
    a.setAttribute("aria-expanded", "false");
    root.append(a);
    document.body.append(root);
    const ctrl = createTreeView({ root, defaultExpanded: true });
    expect(a.getAttribute("aria-expanded")).toBe("true");
    const leaf = document.createElement("div");
    leaf.setAttribute("role", "treeitem");
    leaf.setAttribute("tabindex", "-1");
    root.append(leaf);
    expect(leaf.getAttribute("aria-expanded")).toBe(null);
    ctrl.destroy();
    root.remove();
  });

  it("expands and collapses with arrow keys", () => {
    const root = document.createElement("div");
    root.setAttribute("role", "tree");
    const a = document.createElement("div");
    a.setAttribute("role", "treeitem");
    a.setAttribute("tabindex", "0");
    a.setAttribute("aria-expanded", "false");
    root.append(a);
    document.body.append(root);

    const onToggle = vi.fn();
    const ctrl = createTreeView({ root, onToggleExpand: onToggle });

    a.focus();
    a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(a.getAttribute("aria-expanded")).toBe("true");
    expect(onToggle).toHaveBeenCalledWith(a, true);

    a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(a.getAttribute("aria-expanded")).toBe("false");
    expect(onToggle).toHaveBeenCalledWith(a, false);

    ctrl.destroy();
    root.remove();
  });

  it("does not toggle when ArrowRight but already expanded or ArrowLeft but already collapsed", () => {
    const root = document.createElement("div");
    const a = document.createElement("div");
    a.setAttribute("role", "treeitem");
    a.setAttribute("tabindex", "0");
    a.setAttribute("aria-expanded", "true");
    root.append(a);
    document.body.append(root);
    const onToggle = vi.fn();
    const ctrl = createTreeView({ root, onToggleExpand: onToggle });
    a.focus();
    a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(onToggle).not.toHaveBeenCalled();
    a.setAttribute("aria-expanded", "false");
    a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(onToggle).not.toHaveBeenCalled();
    ctrl.destroy();
    root.remove();
  });

  it("defaultExpanded false sets aria-expanded false on expandable items", () => {
    const root = document.createElement("div");
    const a = document.createElement("div");
    a.setAttribute("role", "treeitem");
    a.setAttribute("aria-expanded", "true");
    root.append(a);
    document.body.append(root);
    const ctrl = createTreeView({ root, defaultExpanded: false });
    expect(a.getAttribute("aria-expanded")).toBe("false");
    ctrl.destroy();
    root.remove();
  });

  it("ignores expand keys when focus is outside the tree", () => {
    const root = document.createElement("div");
    const a = document.createElement("div");
    a.setAttribute("role", "treeitem");
    a.setAttribute("tabindex", "0");
    a.setAttribute("aria-expanded", "false");
    root.append(a);
    const outsider = document.createElement("button");
    outsider.type = "button";
    document.body.append(root, outsider);
    const onToggle = vi.fn();
    const ctrl = createTreeView({ root, onToggleExpand: onToggle });
    outsider.focus();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(a.getAttribute("aria-expanded")).toBe("false");
    expect(onToggle).not.toHaveBeenCalled();
    ctrl.destroy();
    root.remove();
    outsider.remove();
  });
});
