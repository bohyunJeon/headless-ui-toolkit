import { describe, expect, it, vi } from "vitest";
import { createToastRegion } from "./toast.js";

describe("createToastRegion", () => {
  it("pushes and dismisses toasts", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    document.body.append(container);
    const ctrl = createToastRegion(container, { politeness: "polite" });
    const id = ctrl.push({ message: "hello", durationMs: 1000 });
    expect(container.children.length).toBe(1);
    ctrl.dismiss(id);
    expect(container.children.length).toBe(0);
    vi.advanceTimersByTime(2000);
    ctrl.destroy();
    container.remove();
    vi.useRealTimers();
  });

  it("uses role=alert when politeness is assertive", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const ctrl = createToastRegion(container, { politeness: "assertive" });
    expect(container.getAttribute("role")).toBe("alert");
    expect(container.getAttribute("aria-live")).toBe("assertive");
    ctrl.destroy();
    container.remove();
  });

  it("calls onDismiss when dismissed manually or by timer", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    document.body.append(container);
    const onDismiss = vi.fn();
    const ctrl = createToastRegion(container, { onDismiss });
    const id = ctrl.push({ message: "a", durationMs: 100 });
    ctrl.dismiss(id);
    expect(onDismiss).toHaveBeenCalledWith(id);
    const id2 = ctrl.push({ message: "b", durationMs: 100 });
    vi.advanceTimersByTime(100);
    expect(onDismiss).toHaveBeenCalledWith(id2);
    ctrl.destroy();
    container.remove();
    vi.useRealTimers();
  });

  it("clear removes all toasts and pending timers", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    document.body.append(container);
    const ctrl = createToastRegion(container);
    ctrl.push({ message: "a", durationMs: 5000 });
    ctrl.push({ message: "b", durationMs: 5000 });
    expect(container.children.length).toBe(2);
    ctrl.clear();
    expect(container.children.length).toBe(0);
    vi.advanceTimersByTime(6000);
    expect(container.children.length).toBe(0);
    ctrl.destroy();
    container.remove();
    vi.useRealTimers();
  });

  it("does not auto-dismiss when durationMs is omitted or non-positive", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    document.body.append(container);
    const ctrl = createToastRegion(container);
    ctrl.push({ message: "no timer" });
    ctrl.push({ message: "zero", durationMs: 0 });
    vi.advanceTimersByTime(60_000);
    expect(container.children.length).toBe(2);
    ctrl.destroy();
    container.remove();
    vi.useRealTimers();
  });

  it("respects custom id on push", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const ctrl = createToastRegion(container);
    const id = ctrl.push({ id: "my-toast", message: "x" });
    expect(id).toBe("my-toast");
    expect(container.querySelector("[data-toast-id='my-toast']")).toBeTruthy();
    ctrl.destroy();
    container.remove();
  });
});
