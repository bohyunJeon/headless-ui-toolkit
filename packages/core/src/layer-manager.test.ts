import { describe, expect, it } from "vitest";
import { createLayerManager } from "./layer-manager.js";

describe("createLayerManager", () => {
  it("mounts and assigns z-index", () => {
    const lm = createLayerManager({ baseZIndex: 100 });
    const n = document.createElement("div");
    const un = lm.mount(n);
    expect(n.parentElement).toBe(document.body);
    expect(parseInt(n.style.zIndex, 10)).toBeGreaterThan(100);
    un();
    expect(n.parentElement).toBeNull();
  });
});
