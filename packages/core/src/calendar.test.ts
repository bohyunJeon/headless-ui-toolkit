import { describe, expect, it } from "vitest";
import { buildMonthGrid, mapCalendarKey } from "./calendar.js";

describe("buildMonthGrid", () => {
  it("includes padding days from adjacent months", () => {
    const anchor = new Date(2025, 2, 15);
    const grid = buildMonthGrid(anchor, { weekStartsOn: 0 });
    expect(grid.length).toBeGreaterThan(28);
    expect(grid.some((c) => c.inCurrentMonth)).toBe(true);
    expect(grid.some((c) => !c.inCurrentMonth)).toBe(true);
  });
});

describe("mapCalendarKey", () => {
  it("maps arrows", () => {
    const ev = (init: Partial<KeyboardEvent>) => init as KeyboardEvent;
    expect(mapCalendarKey(ev({ key: "ArrowLeft", shiftKey: false }))).toBe("prevDay");
    expect(mapCalendarKey(ev({ key: "ArrowRight", shiftKey: true }))).toBe("nextMonth");
  });
});
