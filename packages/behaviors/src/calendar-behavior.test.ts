import { describe, expect, it } from "vitest";
import { createCalendarMonthBehavior } from "./calendar-behavior.js";

describe("createCalendarMonthBehavior", () => {
  it("moves cursor on ArrowRight", () => {
    const root = document.createElement("div");
    document.body.append(root);
    const ctrl = createCalendarMonthBehavior({
      root,
      initialDate: new Date(2024, 0, 15),
    });
    const before = ctrl.getCursor().getDate();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(ctrl.getCursor().getDate()).toBe(before + 1);
    ctrl.destroy();
    root.remove();
  });
});
