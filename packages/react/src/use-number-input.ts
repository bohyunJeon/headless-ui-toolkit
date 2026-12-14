import { createNumberInput, type NumberInputController } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * `type="number"`에 Arrow/Page/Home/End 스텝 키를 연결한다.
 *
 * @see {@link createNumberInput}
 */
export function useNumberInput() {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const ctrlRef = useRef<NumberInputController | null>(null);

  useLayoutEffect(() => {
    if (!input) return;
    const ctrl = createNumberInput(input);
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [input]);

  const inputRef = useCallback((el: HTMLInputElement | null) => {
    setInput(el);
  }, []);

  return { inputRef };
}
