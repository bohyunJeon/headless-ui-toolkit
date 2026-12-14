import { describe, expect, it, vi } from "vitest";
import { createCombobox } from "./combobox.js";

function keydown(input: HTMLElement, init: KeyboardEventInit) {
  input.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
}

describe("createCombobox", () => {
  it("sets combobox on input and toggles listbox", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    const o1 = document.createElement("li");
    o1.setAttribute("role", "option");
    o1.textContent = "One";
    listbox.append(o1);
    document.body.append(input, listbox);
    const ctrl = createCombobox({ input, listbox });
    expect(input.getAttribute("role")).toBe("combobox");
    ctrl.open();
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(listbox.hidden).toBe(false);
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("commits selection with Enter when the list is open", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    for (const t of ["One", "Two"]) {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.textContent = t;
      listbox.append(li);
    }
    document.body.append(input, listbox);
    const onChange = vi.fn();
    const ctrl = createCombobox({ input, listbox, onChange });
    ctrl.open();
    keydown(input, { key: "ArrowDown" });
    keydown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1].textContent).toBe("Two");
    expect(ctrl.isOpen()).toBe(false);
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("commits the sole option with Enter when the list is still closed", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    const o1 = document.createElement("li");
    o1.setAttribute("role", "option");
    o1.textContent = "Only";
    listbox.append(o1);
    document.body.append(input, listbox);
    const onChange = vi.fn();
    const ctrl = createCombobox({ input, listbox, onChange });
    expect(ctrl.isOpen()).toBe(false);
    keydown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1].textContent).toBe("Only");
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("closes on Escape when open", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    const opt = document.createElement("li");
    opt.setAttribute("role", "option");
    listbox.append(opt);
    document.body.append(input, listbox);
    const ctrl = createCombobox({ input, listbox, initialOpen: true });
    keydown(input, { key: "Escape" });
    expect(ctrl.isOpen()).toBe(false);
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("does not commit Enter when closed and multiple options exist", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    for (const t of ["A", "B"]) {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.textContent = t;
      listbox.append(li);
    }
    document.body.append(input, listbox);
    const onChange = vi.fn();
    const ctrl = createCombobox({ input, listbox, onChange });
    expect(ctrl.isOpen()).toBe(false);
    keydown(input, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });

  it("syncOptions refreshes activedescendant after options change", () => {
    const input = document.createElement("input");
    const listbox = document.createElement("ul");
    document.body.append(input, listbox);
    const ctrl = createCombobox({ input, listbox });
    ctrl.open();
    const o1 = document.createElement("li");
    o1.setAttribute("role", "option");
    o1.textContent = "One";
    const o2 = document.createElement("li");
    o2.setAttribute("role", "option");
    o2.textContent = "Two";
    listbox.append(o1, o2);
    ctrl.syncOptions();
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId!)?.textContent).toBe("One");
    ctrl.setActiveIndex(1);
    expect(input.getAttribute("aria-activedescendant")).toBe(o2.id);
    ctrl.destroy();
    input.remove();
    listbox.remove();
  });
});
