import { describe, expect, it } from "vitest";
import { createSelect } from "./select.js";

describe("createSelect", () => {
  it("opens and sets combobox attributes", () => {
    const trigger = document.createElement("button");
    const listbox = document.createElement("ul");
    const o1 = document.createElement("li");
    const o2 = document.createElement("li");
    o1.setAttribute("role", "option");
    o2.setAttribute("role", "option");
    o1.textContent = "A";
    o2.textContent = "B";
    listbox.append(o1, o2);
    document.body.append(trigger, listbox);
    const ctrl = createSelect({ trigger, listbox });
    expect(trigger.getAttribute("role")).toBe("combobox");
    ctrl.open();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(listbox.hidden).toBe(false);
    ctrl.destroy();
    trigger.remove();
    listbox.remove();
  });
});
