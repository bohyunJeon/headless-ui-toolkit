import { describe, expect, it } from "vitest";
import { createDropdownMenu } from "./dropdown-menu.js";

describe("createDropdownMenu", () => {
  it("sets aria attributes and toggles open", () => {
    const trigger = document.createElement("button");
    const menu = document.createElement("div");
    const item = document.createElement("div");
    item.setAttribute("role", "menuitem");
    item.tabIndex = -1;
    menu.append(item);
    document.body.append(trigger, menu);
    const ctrl = createDropdownMenu({ trigger, menu });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    ctrl.open();
    expect(menu.hidden).toBe(false);
    expect(ctrl.isOpen()).toBe(true);
    ctrl.destroy();
    trigger.remove();
    menu.remove();
  });
});
