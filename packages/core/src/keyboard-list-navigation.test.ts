import { describe, expect, it } from "vitest";
import { createVerticalListKeyboardNavigation } from "./keyboard-list-navigation.js";

describe("createVerticalListKeyboardNavigation", () => {
  it("adds PageDown navigation", () => {
    const root = document.createElement("div");
    const a = document.createElement("div");
    const b = document.createElement("div");
    a.setAttribute("role", "option");
    b.setAttribute("role", "option");
    root.append(a, b);
    document.body.append(root);
    const nav = createVerticalListKeyboardNavigation(root, { itemSelector: '[role="option"]' });
    nav.syncItems();
    nav.focusIndex(0);
    a.focus();
    const ev = new KeyboardEvent("keydown", { key: "PageDown", bubbles: true });
    root.dispatchEvent(ev);
    expect(document.activeElement).toBe(b);
    nav.destroy();
    root.remove();
  });
});
