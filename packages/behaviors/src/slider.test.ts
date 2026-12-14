import { describe, expect, it } from "vitest";
import { createRangeSlider } from "./slider.js";

describe("createRangeSlider", () => {
  it("sets data-state from value", () => {
    const input = document.createElement("input");
    input.type = "range";
    input.min = "0";
    input.max = "10";
    input.value = "0";
    document.body.append(input);

    const ctrl = createRangeSlider(input);
    expect(input.getAttribute("data-state")).toBe("at-min");

    input.value = "10";
    ctrl.sync();
    expect(input.getAttribute("data-state")).toBe("at-max");

    input.value = "5";
    ctrl.sync();
    expect(input.getAttribute("data-state")).toBe("in-range");

    ctrl.destroy();
    input.remove();
  });

  it("uses fallbacks when min and max attributes are non-numeric", () => {
    const input = document.createElement("input");
    input.type = "range";
    input.setAttribute("min", "x");
    input.setAttribute("max", "y");
    input.value = "0";
    document.body.append(input);
    const ctrl = createRangeSlider(input);
    expect(input.getAttribute("data-state")).toBe("at-min");
    input.value = "100";
    ctrl.sync();
    expect(input.getAttribute("data-state")).toBe("at-max");
    ctrl.destroy();
    input.remove();
  });

  it("treats value equal to both min and max as at-min", () => {
    const input = document.createElement("input");
    input.type = "range";
    input.min = "5";
    input.max = "5";
    input.value = "5";
    document.body.append(input);
    const ctrl = createRangeSlider(input);
    expect(input.getAttribute("data-state")).toBe("at-min");
    ctrl.destroy();
    input.remove();
  });

  it("remove data-state on destroy", () => {
    const input = document.createElement("input");
    input.type = "range";
    input.min = "0";
    input.max = "10";
    input.value = "5";
    document.body.append(input);
    const ctrl = createRangeSlider(input);
    expect(input.hasAttribute("data-state")).toBe(true);
    ctrl.destroy();
    expect(input.hasAttribute("data-state")).toBe(false);
    input.remove();
  });
});
