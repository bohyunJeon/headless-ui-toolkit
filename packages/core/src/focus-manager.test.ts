import { describe, expect, it } from "vitest";
import { createFocusManager, saveActiveElement } from "./focus-manager.js";

describe("focus-manager", () => {
  it("saveActiveElement restores focus", () => {
    const a = document.createElement("button");
    const b = document.createElement("button");
    document.body.append(a, b);
    a.focus();
    const s = saveActiveElement();
    b.focus();
    s.restore();
    expect(document.activeElement).toBe(a);
    a.remove();
    b.remove();
  });

  it("createFocusManager is createFocusTrap compatible", async () => {
    const { createFocusTrap } = await import("./a11y/focus-trap.js");
    const el = document.createElement("div");
    const inner = document.createElement("button");
    el.append(inner);
    document.body.append(el);
    const t1 = createFocusManager(el);
    const t2 = createFocusTrap(el);
    expect(typeof t1.activate).toBe(typeof t2.activate);
    el.remove();
  });
});
