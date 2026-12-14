import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useCalendarMonth } from "./use-calendar-month.js";

describe("useCalendarMonth", () => {
  it("attaches keyboard navigation to root", () => {
    const { result } = renderHook(() =>
      useCalendarMonth({
        initialDate: new Date(2024, 5, 10),
      }),
    );
    const root = document.createElement("div");
    act(() => {
      result.current.rootRef(root);
    });
    const before = result.current.getCursor()?.getDate();
    act(() => {
      root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    const after = result.current.getCursor()?.getDate();
    expect(after).toBe((before ?? 0) + 1);
  });
});
