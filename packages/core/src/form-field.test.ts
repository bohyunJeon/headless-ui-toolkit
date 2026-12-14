import { describe, expect, it } from "vitest";
import {
  createFormFieldIds,
  createIdGenerator,
  mergeAriaDescribedBy,
  setAriaDescribedBy,
  setFieldInvalid,
} from "./form-field.js";

describe("form-field", () => {
  it("createFormFieldIds returns stable suffixes", () => {
    const ids = createFormFieldIds("email");
    expect(ids.controlId).toBe("email-control");
    expect(ids.errorId).toBe("email-error");
  });

  it("setAriaDescribedBy and setFieldInvalid", () => {
    const input = document.createElement("input");
    setAriaDescribedBy(input, ["a", "b"]);
    expect(input.getAttribute("aria-describedby")).toBe("a b");
    setFieldInvalid(input, true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    setFieldInvalid(input, false);
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("mergeAriaDescribedBy", () => {
    const input = document.createElement("input");
    setAriaDescribedBy(input, ["a", "b"]);
    mergeAriaDescribedBy(input, { remove: ["a"], add: ["c"] });
    expect(input.getAttribute("aria-describedby")?.split(/\s+/).sort().join(" ")).toBe("b c");
  });

  it("createIdGenerator", () => {
    const next = createIdGenerator("x");
    expect(next()).toBe("x-1");
    expect(next()).toBe("x-2");
  });
});
