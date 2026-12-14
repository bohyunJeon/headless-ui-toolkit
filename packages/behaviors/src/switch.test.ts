import { describe, expect, it } from "vitest";
import { createSwitch } from "./switch.js";

describe("createSwitch", () => {
  it("toggles checked on click and calls onChange", () => {
    const root = document.createElement("button");
    document.body.append(root);
    const log: boolean[] = [];
    const ctrl = createSwitch(root, {
      checked: false,
      onChange: (v) => log.push(v),
    });
    expect(ctrl.getChecked()).toBe(false);
    root.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(ctrl.getChecked()).toBe(true);
    expect(log).toEqual([true]);
    ctrl.destroy();
    root.remove();
  });

  it("does not toggle when disabled", () => {
    const root = document.createElement("button");
    document.body.append(root);
    const ctrl = createSwitch(root, { checked: false, disabled: true });
    root.click();
    expect(ctrl.getChecked()).toBe(false);
    ctrl.destroy();
    root.remove();
  });
});
