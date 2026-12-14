import { describe, expect, it } from "vitest";
import { createDisclosure } from "./disclosure.js";

describe("createDisclosure", () => {
  it("toggles data-state and aria-expanded", () => {
    const trigger = document.createElement("button");
    const content = document.createElement("div");
    document.body.append(trigger, content);
    const ctrl = createDisclosure({ trigger, content });
    expect(content.getAttribute("data-state")).toBe("closed");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    ctrl.toggle();
    expect(content.getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(ctrl.isOpen()).toBe(true);
    ctrl.destroy();
    trigger.remove();
    content.remove();
  });
});
