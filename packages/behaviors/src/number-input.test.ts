import { describe, expect, it } from "vitest";
import { createNumberInput } from "./number-input.js";

function keydown(input: HTMLInputElement, key: string) {
  input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

describe("createNumberInput", () => {
  it("steps with arrow keys", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "10";
    input.step = "1";
    input.value = "5";
    document.body.append(input);

    const ctrl = createNumberInput(input);
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(input.value).toBe("6");

    ctrl.destroy();
    input.remove();
  });

  it("does not change value when disabled or readOnly", () => {
    for (const mode of ["disabled", "readOnly"] as const) {
      const input = document.createElement("input");
      input.type = "number";
      input.value = "5";
      if (mode === "disabled") input.disabled = true;
      else input.readOnly = true;
      document.body.append(input);
      const ctrl = createNumberInput(input);
      input.focus();
      keydown(input, "ArrowUp");
      expect(input.value).toBe("5");
      ctrl.destroy();
      input.remove();
    }
  });

  it("treats empty string as 0 for stepping", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.value = "";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "ArrowUp");
    expect(input.value).toBe("1");
    ctrl.destroy();
    input.remove();
  });

  it("falls back to step 1 when step is zero or invalid", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.step = "0";
    input.value = "0";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "ArrowUp");
    expect(input.value).toBe("1");
    ctrl.destroy();
    input.remove();
  });

  it("PageUp and PageDown use 10x step", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.step = "2";
    input.value = "0";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "PageUp");
    expect(input.value).toBe("20");
    keydown(input, "PageDown");
    expect(input.value).toBe("0");
    ctrl.destroy();
    input.remove();
  });

  it("Home and End jump to min and max when set", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.min = "3";
    input.max = "7";
    input.value = "5";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "Home");
    expect(input.value).toBe("3");
    keydown(input, "End");
    expect(input.value).toBe("7");
    ctrl.destroy();
    input.remove();
  });

  it("clamps to min and max on arrow keys", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "2";
    input.value = "2";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "ArrowUp");
    expect(input.value).toBe("2");
    input.value = "0";
    keydown(input, "ArrowDown");
    expect(input.value).toBe("0");
    ctrl.destroy();
    input.remove();
  });

  it("uses 0 as base when value is non-numeric", () => {
    const input = document.createElement("input");
    input.type = "number";
    input.value = "not-a-number";
    document.body.append(input);
    const ctrl = createNumberInput(input);
    input.focus();
    keydown(input, "ArrowUp");
    expect(input.value).toBe("1");
    ctrl.destroy();
    input.remove();
  });
});
