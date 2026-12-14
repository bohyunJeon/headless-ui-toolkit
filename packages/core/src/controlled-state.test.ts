import { describe, expect, it, vi } from "vitest";
import { resolveControlledState, setUncontrolledOrNotify } from "./controlled-state.js";

describe("controlled-state", () => {
  it("resolveControlledState", () => {
    expect(resolveControlledState(undefined, 1)).toEqual({ value: 1, isControlled: false });
    expect(resolveControlledState(2, 1)).toEqual({ value: 2, isControlled: true });
  });

  it("setUncontrolledOrNotify", () => {
    const set = vi.fn();
    const on = vi.fn();
    setUncontrolledOrNotify(5, false, set, on);
    expect(set).toHaveBeenCalledWith(5);
    expect(on).toHaveBeenCalledWith(5);
    set.mockClear();
    on.mockClear();
    setUncontrolledOrNotify(6, true, set, on);
    expect(set).not.toHaveBeenCalled();
    expect(on).toHaveBeenCalledWith(6);
  });
});
