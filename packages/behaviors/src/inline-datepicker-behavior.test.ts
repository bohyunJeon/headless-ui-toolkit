import { describe, expect, it } from "vitest";
import { createInlineDatePicker, formatLocalDateKey } from "./inline-datepicker-behavior.js";

describe("createInlineDatePicker", () => {
  it("selects a day on gridcell click using data-datepicker-day", () => {
    const root = document.createElement("div");
    const grid = document.createElement("div");
    grid.setAttribute("role", "grid");
    document.body.append(root);
    document.body.append(grid);

    const cell = document.createElement("div");
    cell.setAttribute("role", "gridcell");
    const day = new Date(2025, 2, 20);
    cell.setAttribute("data-datepicker-day", formatLocalDateKey(day));
    grid.append(cell);

    let last: Date | null = null;
    const ctrl = createInlineDatePicker({
      root,
      gridRoot: grid,
      onValueChange: (v) => {
        last = v;
      },
    });

    cell.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(last).not.toBeNull();
    expect(last!.getFullYear()).toBe(2025);
    expect(last!.getMonth()).toBe(2);
    expect(last!.getDate()).toBe(20);

    ctrl.destroy();
    grid.remove();
    root.remove();
  });

  it("commits cursor date on Enter when grid root is focused", () => {
    const root = document.createElement("div");
    const grid = document.createElement("div");
    grid.setAttribute("role", "grid");
    grid.tabIndex = 0;
    document.body.append(root);
    document.body.append(grid);

    let last: Date | null = null;
    const ctrl = createInlineDatePicker({
      root,
      gridRoot: grid,
      initialValue: new Date(2025, 2, 1),
      onValueChange: (v) => {
        last = v;
      },
    });

    ctrl.setCursor(new Date(2025, 2, 14));
    grid.focus();
    grid.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(last).not.toBeNull();
    expect(last!.getDate()).toBe(14);

    ctrl.destroy();
    grid.remove();
    root.remove();
  });
});
