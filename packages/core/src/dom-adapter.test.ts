import { describe, expect, it } from "vitest";
import { getDocument, getWindow, isBrowser, safeRequestAnimationFrame } from "./dom-adapter.js";

describe("dom-adapter", () => {
  it("isBrowser and getters work in jsdom", () => {
    expect(isBrowser()).toBe(true);
    expect(getDocument()).toBe(document);
    expect(getWindow()).toBe(window);
  });

  it("safeRequestAnimationFrame returns a number in browser", () => {
    const id = safeRequestAnimationFrame(() => {});
    expect(typeof id).toBe("number");
    if (typeof id === "number") cancelAnimationFrame(id);
  });
});
