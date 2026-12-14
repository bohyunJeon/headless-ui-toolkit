import {
  createCalendarMonthBehavior,
  type CalendarMonthController,
  type CalendarMonthOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createCalendarMonthBehavior`에 넘길 옵션 중 `root`를 제외한 부분. */
export type UseCalendarMonthOptions = Omit<CalendarMonthOptions, "root">;

/**
 * 월 캘린더 그리드 루트에 키보드 내비게이션을 붙인다. 셀 렌더링은 `buildMonthGrid` 등으로 앱에서 수행한다.
 *
 * `initialDate`는 **그리드 루트가 처음 연결될 때만** 적용된다. 커서를 state로 쥔 뒤 매번 넘기지 말 것.
 *
 * @see {@link createCalendarMonthBehavior}
 */
export function useCalendarMonth(options: UseCalendarMonthOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<CalendarMonthController | null>(null);
  /** 인라인 `onCursorChange`여도 effect가 매번 돌지 않도록 최신 콜백만 유지한다. */
  const onCursorChangeRef = useRef(options.onCursorChange);
  onCursorChangeRef.current = options.onCursorChange;

  useLayoutEffect(() => {
    if (!root) return;
    const ctrl = createCalendarMonthBehavior({
      root,
      initialDate: options.initialDate,
      onCursorChange: (d) => onCursorChangeRef.current?.(d),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
    // `root`가 바뀔 때만 컨트롤러를 다시 붙인다. `onCursorChange`·`initialDate`는 ref/클로저로 처리해 무한 업데이트를 막는다.
  }, [root]);

  const rootRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  const setCursor = useCallback((d: Date) => {
    ctrlRef.current?.setCursor(d);
  }, []);

  const stepMonth = useCallback((delta: number) => {
    ctrlRef.current?.stepMonth(delta);
  }, []);

  const getCursor = useCallback((): Date | undefined => ctrlRef.current?.getCursor(), []);

  return {
    /** 그리드 루트(`role="grid"` 등)에 연결하는 콜백 ref */
    rootRef,
    setCursor,
    stepMonth,
    getCursor,
  };
}
