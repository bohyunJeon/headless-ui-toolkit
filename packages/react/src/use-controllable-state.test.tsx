import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useControllableState } from "./use-controllable-state.js";

function Demo(props: { value?: number; defaultValue?: number; onChange?: (n: number) => void }) {
  const [v, setV, controlled] = useControllableState({
    value: props.value,
    defaultValue: props.defaultValue ?? 0,
    onChange: props.onChange,
  });
  return (
    <div>
      <span data-testid="v">{v}</span>
      <span data-testid="c">{String(controlled)}</span>
      <button type="button" onClick={() => setV(v + 1)}>
        inc
      </button>
    </div>
  );
}

describe("useControllableState", () => {
  afterEach(() => {
    cleanup();
  });

  it("uncontrolled updates internal state", () => {
    render(<Demo defaultValue={1} />);
    expect(screen.getByTestId("c").textContent).toBe("false");
    expect(screen.getByTestId("v").textContent).toBe("1");
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByTestId("v").textContent).toBe("2");
  });

  it("controlled calls onChange only", () => {
    const onChange = vi.fn();
    render(<Demo value={5} defaultValue={0} onChange={onChange} />);
    expect(screen.getByTestId("c").textContent).toBe("true");
    fireEvent.click(screen.getByRole("button"));
    expect(onChange).toHaveBeenCalledWith(6);
  });
});
