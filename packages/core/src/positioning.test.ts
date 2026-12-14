import { describe, expect, it } from "vitest";
import { applyFloatingPosition, syncFloatingWithComputePosition } from "./positioning.js";

describe("positioning", () => {
  it("applyFloatingPosition sets styles", () => {
    const el = document.createElement("div");
    applyFloatingPosition(el, { x: 12, y: 34, strategy: "fixed" });
    expect(el.style.position).toBe("fixed");
    expect(el.style.left).toBe("12px");
    expect(el.style.top).toBe("34px");
  });

  it("syncFloatingWithComputePosition uses injected compute", async () => {
    const ref = document.createElement("button");
    const flo = document.createElement("div");
    document.body.append(ref, flo);
    const compute = async () => ({ x: 1, y: 2, strategy: "fixed" as const, placement: "bottom" });
    await syncFloatingWithComputePosition(ref, flo, compute);
    expect(flo.style.left).toBe("1px");
    expect(flo.style.top).toBe("2px");
    ref.remove();
    flo.remove();
  });
});
