import { describe, expect, it } from "vitest";
import { createToolbar } from "./toolbar.js";

function keydown(el: HTMLElement, key: string) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
}

describe("createToolbar", () => {
  it("sets role and wires roving focus", () => {
    const root = document.createElement("div");
    const b1 = document.createElement("button");
    b1.type = "button";
    const b2 = document.createElement("button");
    b2.type = "button";
    root.append(b1, b2);
    document.body.append(root);

    const ctrl = createToolbar({ root });
    expect(root.getAttribute("role")).toBe("toolbar");
    expect(root.getAttribute("aria-orientation")).toBe("horizontal");
    ctrl.focusIndex(1);
    expect(document.activeElement).toBe(b2);

    ctrl.destroy();
    root.remove();
  });

  it("moves focus with ArrowRight and Home", () => {
    const root = document.createElement("div");
    const b1 = document.createElement("button");
    b1.type = "button";
    const b2 = document.createElement("button");
    b2.type = "button";
    root.append(b1, b2);
    document.body.append(root);
    const ctrl = createToolbar({ root });
    b1.focus();
    keydown(root, "ArrowRight");
    expect(document.activeElement).toBe(b2);
    keydown(root, "Home");
    expect(document.activeElement).toBe(b1);
    ctrl.destroy();
    root.remove();
  });

  it("excludes disabled buttons from roving items", () => {
    const root = document.createElement("div");
    const b1 = document.createElement("button");
    b1.type = "button";
    const b2 = document.createElement("button");
    b2.type = "button";
    b2.disabled = true;
    root.append(b1, b2);
    document.body.append(root);
    const ctrl = createToolbar({ root });
    b1.focus();
    keydown(root, "ArrowRight");
    expect(document.activeElement).toBe(b1);
    ctrl.destroy();
    root.remove();
  });
});
