import { describe, expect, it } from "vitest";
import { clampPage, getPageSlice, getTotalPages, getVisiblePageWindow } from "./pagination.js";

describe("pagination", () => {
  it("clampPage", () => {
    expect(clampPage(2, 5)).toBe(2);
    expect(clampPage(-1, 5)).toBe(0);
    expect(clampPage(10, 5)).toBe(4);
    expect(clampPage(0, 0)).toBe(0);
  });

  it("getTotalPages", () => {
    expect(getTotalPages(100, 10)).toBe(10);
    expect(getTotalPages(101, 10)).toBe(11);
    expect(getTotalPages(0, 10)).toBe(0);
  });

  it("getPageSlice", () => {
    expect(getPageSlice([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]);
  });

  it("getVisiblePageWindow", () => {
    expect(getVisiblePageWindow(4, 10, 5)).toEqual({ startPage: 2, endPage: 6 });
  });
});
