import { describe, expect, it } from "vitest";
import { createFocusTrap } from "./focus-trap.js";

function keyTab(from: HTMLElement, shift = false) {
  const ev = new KeyboardEvent("keydown", {
    key: "Tab",
    shiftKey: shift,
    bubbles: true,
    cancelable: true,
  });
  from.dispatchEvent(ev);
  return ev;
}

describe("createFocusTrap", () => {
  it("focuses the first focusable on activate", () => {
    const container = document.createElement("div");
    const a = document.createElement("button");
    a.textContent = "A";
    const b = document.createElement("button");
    b.textContent = "B";
    container.append(a, b);
    document.body.appendChild(container);

    const trap = createFocusTrap(container);
    trap.activate();
    expect(document.activeElement).toBe(a);

    trap.deactivate();
    container.remove();
  });

  it("wraps Tab from last to first", () => {
    const container = document.createElement("div");
    const a = document.createElement("button");
    const b = document.createElement("button");
    container.append(a, b);
    document.body.appendChild(container);

    const trap = createFocusTrap(container);
    trap.activate();
    b.focus();
    const ev = keyTab(b, false);
    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(a);

    trap.deactivate();
    container.remove();
  });

  it("wraps Shift+Tab from first to last", () => {
    const container = document.createElement("div");
    const a = document.createElement("button");
    const b = document.createElement("button");
    container.append(a, b);
    document.body.appendChild(container);

    const trap = createFocusTrap(container);
    trap.activate();
    const ev = keyTab(a, true);
    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(b);

    trap.deactivate();
    container.remove();
  });

  it("returns focus to the previously focused element on deactivate", () => {
    const outside = document.createElement("button");
    outside.textContent = "outside";
    const container = document.createElement("div");
    const inner = document.createElement("button");
    inner.textContent = "inner";
    container.appendChild(inner);
    document.body.append(outside, container);

    outside.focus();
    expect(document.activeElement).toBe(outside);

    const trap = createFocusTrap(container);
    trap.activate();
    expect(document.activeElement).toBe(inner);

    trap.deactivate();
    expect(document.activeElement).toBe(outside);

    outside.remove();
    container.remove();
  });

  it("skips return focus when returnFocus is false", () => {
    const outside = document.createElement("button");
    const container = document.createElement("div");
    const inner = document.createElement("button");
    container.appendChild(inner);
    document.body.append(outside, container);

    outside.focus();
    const trap = createFocusTrap(container, { returnFocus: false });
    trap.activate();
    trap.deactivate();
    expect(document.activeElement).toBe(inner);

    outside.remove();
    container.remove();
  });
});
