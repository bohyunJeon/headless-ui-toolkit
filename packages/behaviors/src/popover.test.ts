import { describe, expect, it } from "vitest";
import { createPopover } from "./popover.js";

describe("createPopover", () => {
  it("toggles aria-expanded and data-state", () => {
    const trigger = document.createElement("button");
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createPopover({ trigger, content });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(content.getAttribute("data-state")).toBe("closed");
    expect(content.getAttribute("data-placement")).toBe("bottom");
    ctrl.open();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(content.getAttribute("data-state")).toBe("open");
    expect(ctrl.isOpen()).toBe(true);
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });

  it("sets data-placement on the panel from options", () => {
    const trigger = document.createElement("button");
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createPopover({ trigger, content, placement: "left" });
    expect(content.getAttribute("data-placement")).toBe("left");
    ctrl.open();
    expect(content.getAttribute("data-placement")).toBe("left");
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });
});
