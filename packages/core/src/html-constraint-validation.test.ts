import { describe, expect, it } from "vitest";
import {
  reportFormsValidity,
  reportHtmlConstraintValidity,
  reportStandaloneFormControlsValidity,
} from "./html-constraint-validation.js";

describe("html-constraint-validation", () => {
  it("reportFormsValidity: invalid form returns false", () => {
    const wrap = document.createElement("div");
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.required = true;
    form.appendChild(input);
    wrap.appendChild(form);
    document.body.appendChild(wrap);

    expect(reportFormsValidity(wrap)).toBe(false);
    input.value = "ok";
    expect(reportFormsValidity(wrap)).toBe(true);

    wrap.remove();
  });

  it("reportStandaloneFormControlsValidity: orphan required input", () => {
    const wrap = document.createElement("div");
    const input = document.createElement("input");
    input.required = true;
    wrap.appendChild(input);
    document.body.appendChild(wrap);

    expect(reportStandaloneFormControlsValidity(wrap)).toBe(false);
    input.value = "x";
    expect(reportStandaloneFormControlsValidity(wrap)).toBe(true);

    wrap.remove();
  });

  it("reportHtmlConstraintValidity runs forms then standalone", () => {
    const wrap = document.createElement("div");
    const input = document.createElement("input");
    input.required = true;
    wrap.appendChild(input);
    document.body.appendChild(wrap);

    expect(reportHtmlConstraintValidity(wrap)).toBe(false);
    input.value = "x";
    expect(reportHtmlConstraintValidity(wrap)).toBe(true);

    wrap.remove();
  });
});
