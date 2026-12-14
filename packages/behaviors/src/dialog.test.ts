import { describe, expect, it } from "vitest";
import { createDialog } from "./dialog.js";

describe("createDialog (non-dialog element)", () => {
  it("clears hidden when opening so panel is visible (backdrop-only bug)", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    content.hidden = true;
    document.body.appendChild(content);

    const ctrl = createDialog({ content });
    expect(content.hidden).toBe(true);

    ctrl.open();
    expect(content.hidden).toBe(false);

    ctrl.close();
    expect(content.hidden).toBe(true);

    ctrl.destroy();
    content.remove();
  });

  it("traps focus while open and returns focus to trigger on close", () => {
    const trigger = document.createElement("button");
    trigger.textContent = "Open";
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    const first = document.createElement("button");
    first.textContent = "First";
    const second = document.createElement("button");
    second.textContent = "Second";
    content.append(first, second);
    document.body.append(trigger, content);

    trigger.focus();
    const ctrl = createDialog({ content, trigger, closeOnEscape: true });
    ctrl.open();

    expect(ctrl.isOpen()).toBe(true);
    expect(document.activeElement).toBe(first);

    second.focus();
    expect(document.activeElement).toBe(second);

    const tabEv = new KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      cancelable: true,
    });
    second.dispatchEvent(tabEv);
    expect(tabEv.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);

    ctrl.close();
    expect(ctrl.isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);

    ctrl.destroy();
    trigger.remove();
    content.remove();
  });

  it("inserts a full-viewport backdrop and closes when it is clicked", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    document.body.appendChild(content);

    const ctrl = createDialog({ content });
    ctrl.open();

    const backdrop = document.querySelector("[data-part='backdrop']") as HTMLElement | null;
    expect(backdrop).not.toBeNull();
    expect(backdrop?.getAttribute("data-state")).toBe("open");

    backdrop?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    content.remove();
  });

  it("closes on Escape when closeOnEscape is true", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    const inner = document.createElement("button");
    inner.textContent = "Inner";
    content.appendChild(inner);
    document.body.appendChild(content);

    const ctrl = createDialog({ content, closeOnEscape: true });
    ctrl.open();
    expect(ctrl.isOpen()).toBe(true);

    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    content.remove();
  });

  it("validateFormsOnClose: does not close when standalone input is invalid (no form)", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    const input = document.createElement("input");
    input.required = true;
    content.appendChild(input);
    document.body.appendChild(content);

    const ctrl = createDialog({ content, validateFormsOnClose: true });
    ctrl.open();
    ctrl.close();
    expect(ctrl.isOpen()).toBe(true);

    input.value = "x";
    ctrl.close();
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    content.remove();
  });

  it("validateFormsOnClose: does not close when form is invalid", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.name = "x";
    input.required = true;
    form.appendChild(input);
    content.appendChild(form);
    document.body.appendChild(content);

    const ctrl = createDialog({ content, validateFormsOnClose: true });
    ctrl.open();
    expect(ctrl.isOpen()).toBe(true);

    ctrl.close();
    expect(ctrl.isOpen()).toBe(true);

    input.value = "ok";
    ctrl.close();
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    content.remove();
  });

  it("onBeforeClose: synchronous false keeps dialog open", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    document.body.appendChild(content);

    const ctrl = createDialog({
      content,
      onBeforeClose: () => false,
    });
    ctrl.open();
    ctrl.close();
    expect(ctrl.isOpen()).toBe(true);

    ctrl.destroy();
    content.remove();
  });

  it("close({ force: true }) skips validation", () => {
    const content = document.createElement("div");
    content.setAttribute("role", "dialog");
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.required = true;
    form.appendChild(input);
    content.appendChild(form);
    document.body.appendChild(content);

    const ctrl = createDialog({ content, validateFormsOnClose: true });
    ctrl.open();
    ctrl.close({ force: true });
    expect(ctrl.isOpen()).toBe(false);

    ctrl.destroy();
    content.remove();
  });
});
