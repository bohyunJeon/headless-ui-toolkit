import { createRangeSlider, type RangeSliderController } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * `<input type="range">`에 `data-state`(at-min / at-max / in-range) 동기화를 연결한다.
 *
 * @see {@link createRangeSlider}
 */
export function useRangeSlider() {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const ctrlRef = useRef<RangeSliderController | null>(null);

  useLayoutEffect(() => {
    if (!input) return;
    const ctrl = createRangeSlider(input);
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [input]);

  const inputRef = useCallback((el: HTMLInputElement | null) => {
    setInput(el);
  }, []);

  const sync = useCallback(() => ctrlRef.current?.sync(), []);

  return { inputRef, sync };
}
