import { describe, expect, it, vi } from "vitest";
import { createTooltip } from "./tooltip.js";

describe("createTooltip", () => {
  it("shows and hides with data-state", () => {
    vi.useFakeTimers();
    const trigger = document.createElement("button");
    trigger.type = "button";
    const content = document.createElement("div");
    document.body.append(trigger, content);

    const ctrl = createTooltip({ trigger, content, openDelayMs: 10, closeDelayMs: 5 });
    expect(content.getAttribute("data-state")).toBe("closed");

    trigger.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(10);
    expect(content.getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-describedby")).toBe(content.id);

    trigger.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(5);
    expect(content.getAttribute("data-state")).toBe("closed");

    ctrl.destroy();
    trigger.remove();
    content.remove();
    vi.useRealTimers();
  });

  it("setPlacement updates data-placement", () => {
    const trigger = document.createElement("button");
    trigger.type = "button";
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createTooltip({ trigger, content, openDelayMs: 0, closeDelayMs: 0 });
    expect(content.getAttribute("data-placement")).toBe("top");
    ctrl.setPlacement("bottom");
    expect(content.getAttribute("data-placement")).toBe("bottom");
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });

  it("programmatic show is immediate and hide clears aria-describedby", () => {
    const trigger = document.createElement("button");
    trigger.type = "button";
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createTooltip({ trigger, content, openDelayMs: 9999, closeDelayMs: 9999 });
    ctrl.show();
    expect(content.getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-describedby")).toBe(content.id);
    ctrl.hide();
    expect(content.getAttribute("data-state")).toBe("closed");
    expect(trigger.hasAttribute("aria-describedby")).toBe(false);
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });

  it("does not hide on focusout when moving focus into the tooltip panel", () => {
    const trigger = document.createElement("button");
    trigger.type = "button";
    const content = document.createElement("div");
    content.tabIndex = 0;
    document.body.append(trigger, content);
    const ctrl = createTooltip({ trigger, content, openDelayMs: 0, closeDelayMs: 0 });
    ctrl.show();
    const ev = new FocusEvent("focusout", { bubbles: true, relatedTarget: content });
    trigger.dispatchEvent(ev);
    expect(content.getAttribute("data-state")).toBe("open");
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });

  it("destroy clears pending open delay", () => {
    vi.useFakeTimers();
    const trigger = document.createElement("button");
    trigger.type = "button";
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createTooltip({ trigger, content, openDelayMs: 100, closeDelayMs: 0 });
    trigger.dispatchEvent(new Event("pointerenter"));
    ctrl.destroy();
    vi.advanceTimersByTime(200);
    expect(content.getAttribute("data-state")).toBe("closed");
    trigger.remove();
    content.remove();
    vi.useRealTimers();
  });
});
