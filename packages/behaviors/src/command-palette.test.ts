import { describe, expect, it, vi } from "vitest";
import { createCommandPalette } from "./command-palette.js";

describe("createCommandPalette", () => {
  it("consumes Escape when onEscape returns true", () => {
    const input = document.createElement("input");
    input.type = "text";
    input.value = "x";
    const listbox = document.createElement("ul");
    listbox.setAttribute("role", "listbox");
    const opt = document.createElement("li");
    opt.setAttribute("role", "option");
    opt.textContent = "A";
    listbox.append(opt);
    document.body.append(input, listbox);

    const onEscape = vi.fn(() => true);
    const ctrl = createCommandPalette({
      input,
      listbox,
      initialOpen: true,
      onEscape,
    });

    const ev = new KeyboardEvent("keydown", { key: "Escape", bubbles: true });
    const spy = vi.spyOn(ev, "preventDefault");
    input.dispatchEvent(ev);

    expect(onEscape).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
    expect(ctrl.isOpen()).toBe(true);

    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("closes on Escape when onEscape returns false", () => {
    const input = document.createElement("input");
    input.type = "text";
    const listbox = document.createElement("ul");
    const opt = document.createElement("li");
    opt.setAttribute("role", "option");
    opt.textContent = "A";
    listbox.append(opt);
    document.body.append(input, listbox);

    const onEscape = vi.fn(() => false);
    const ctrl = createCommandPalette({
      input,
      listbox,
      initialOpen: true,
      onEscape,
    });

    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );

    expect(onEscape).toHaveBeenCalled();
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("closes on Escape without onEscape (combobox parity)", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    const opt = document.createElement("li");
    opt.setAttribute("role", "option");
    listbox.append(opt);
    document.body.append(input, listbox);

    const ctrl = createCommandPalette({ input, listbox, initialOpen: true });
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    input.remove();
    listbox.remove();
  });
});
