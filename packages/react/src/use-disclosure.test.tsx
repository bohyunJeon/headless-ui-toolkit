import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useDisclosure } from "./use-disclosure.js";

describe("useDisclosure", () => {
  it("connects trigger and content", () => {
    const { result } = renderHook(() => useDisclosure());
    const trigger = document.createElement("button");
    const content = document.createElement("div");
    act(() => {
      result.current.triggerRef(trigger);
      result.current.contentRef(content);
    });
    expect(content.getAttribute("data-state")).toBe("closed");
    act(() => {
      result.current.toggle();
    });
    expect(content.getAttribute("data-state")).toBe("open");
    expect(result.current.isOpen()).toBe(true);
  });
});
