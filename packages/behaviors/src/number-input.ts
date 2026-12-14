export type NumberInputController = {
  destroy: () => void;
};

function parseNum(v: string | null, fallback: number | null): number | null {
  if (v === null || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * `type="number"` 입력에 Arrow/Page/Home/End 스텝을 붙인다. 네이티브 스핀과 중복될 수 있어
 * 필요할 때만 사용한다.
 */
export function createNumberInput(input: HTMLInputElement): NumberInputController {
  const getStep = () => {
    const s = parseNum(input.step, 1);
    return s && s > 0 ? s : 1;
  };

  const getMin = () => parseNum(input.min, null);
  const getMax = () => parseNum(input.max, null);

  const clamp = (n: number) => {
    const min = getMin();
    const max = getMax();
    let x = n;
    if (min !== null) x = Math.max(min, x);
    if (max !== null) x = Math.min(max, x);
    return x;
  };

  const parseValue = () => {
    const v = Number(input.value);
    return Number.isFinite(v) ? v : 0;
  };

  const setValue = (n: number) => {
    input.value = String(clamp(n));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (input.disabled || input.readOnly) return;
    const step = getStep();
    const pageMult = 10;
    const cur = parseValue();

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setValue(cur + step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setValue(cur - step);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      setValue(cur + step * pageMult);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      setValue(cur - step * pageMult);
    } else if (e.key === "Home") {
      const min = getMin();
      if (min !== null) {
        e.preventDefault();
        setValue(min);
      }
    } else if (e.key === "End") {
      const max = getMax();
      if (max !== null) {
        e.preventDefault();
        setValue(max);
      }
    }
  };

  input.addEventListener("keydown", onKeyDown);

  return {
    destroy() {
      input.removeEventListener("keydown", onKeyDown);
    },
  };
}
