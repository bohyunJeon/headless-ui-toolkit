export type RangeSliderController = {
  sync: () => void;
  destroy: () => void;
};

function parseNum(v: string | null, fallback: number): number {
  if (v === null || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * `<input type="range">`의 값에 맞춰 `data-state`를 `at-min` | `at-max` | `in-range`로 갱신한다. 스타일 계약용.
 */
export function createRangeSlider(input: HTMLInputElement): RangeSliderController {
  const sync = () => {
    const min = parseNum(input.min, 0);
    const max = parseNum(input.max, 100);
    const val = parseNum(input.value, min);
    let state: "at-min" | "at-max" | "in-range" = "in-range";
    if (val <= min) state = "at-min";
    else if (val >= max) state = "at-max";
    input.setAttribute("data-state", state);
  };

  const onInput = () => sync();
  input.addEventListener("input", onInput);
  input.addEventListener("change", onInput);
  sync();

  return {
    sync,
    destroy() {
      input.removeEventListener("input", onInput);
      input.removeEventListener("change", onInput);
      input.removeAttribute("data-state");
    },
  };
}
