import { afterEach, describe, expect, it } from "vitest";
import { createRouter, matchPattern, parseQuery } from "./router.js";

describe("createRouter", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("push updates getPath", () => {
    const r = createRouter();
    r.push("/foo");
    expect(r.getPath().split("?")[0]).toBe("/foo");
  });

  it("calls subscribers on navigation", () => {
    const r = createRouter();
    let n = 0;
    const off = r.subscribe(() => {
      n++;
    });
    r.push("/a");
    expect(n).toBe(1);
    off();
    r.push("/b");
    expect(n).toBe(1);
  });
});

describe("matchPattern", () => {
  it("extracts named params", () => {
    expect(matchPattern("/demo/:id", "/demo/42")).toEqual({ params: { id: "42" } });
  });

  it("returns null when segment count differs", () => {
    expect(matchPattern("/demo/:id", "/demo/extra/42")).toBeNull();
  });
});

describe("parseQuery", () => {
  it("decodes query pairs", () => {
    expect(parseQuery("?a=1&b=hello%20world")).toEqual({ a: "1", b: "hello world" });
  });
});
