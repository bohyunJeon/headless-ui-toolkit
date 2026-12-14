import { describe, expect, it, vi } from "vitest";
import { attachOutsidePointerDown, createDismissManager } from "./dismiss-manager.js";

function firePointerDown(target: EventTarget) {
  const C = typeof PointerEvent !== "undefined" ? PointerEvent : MouseEvent;
  target.dispatchEvent(new C("pointerdown", { bubbles: true }) as PointerEvent);
}

describe("dismiss-manager", () => {
  it("attachOutsidePointerDown fires outside root", () => {
    const a = document.createElement("div");
    const b = document.createElement("button");
    const outside = document.createElement("button");
    document.body.append(a, b, outside);
    a.append(b);
    const fn = vi.fn();
    const cleanup = attachOutsidePointerDown([a], fn);
    firePointerDown(b);
    expect(fn).not.toHaveBeenCalled();
    firePointerDown(outside);
    expect(fn).toHaveBeenCalled();
    cleanup();
    a.remove();
    b.remove();
    outside.remove();
  });

  it("createDismissManager activates escape and outside", () => {
    const fn = vi.fn();
    const root = document.createElement("div");
    document.body.append(root);
    const dm = createDismissManager({
      rootElements: [root],
      onDismiss: (reason, ev) => fn(reason, ev),
    });
    dm.activate();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(fn.mock.calls[0]?.[0]).toBe("escape");
    expect(fn.mock.calls[0]?.[1]).toBeInstanceOf(KeyboardEvent);
    fn.mockClear();
    firePointerDown(document.body);
    expect(fn.mock.calls[0]?.[0]).toBe("outside");
    dm.destroy();
    root.remove();
  });
});
