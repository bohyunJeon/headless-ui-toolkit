import {
  createInlineDatePicker,
  type InlineDatePickerController,
  type InlineDatePickerOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createInlineDatePicker`에서 `root`·`gridRoot`·시간 입력 요소를 제외한 옵션. */
export type UseInlineDatePickerOptions = Omit<
  InlineDatePickerOptions,
  "root" | "gridRoot" | "timeInput" | "hourInput" | "minuteInput"
>;

/**
 * 인라인 날짜(·시간) 선택기. 컨테이너·그리드 루트 ref와 `withTime`이 바뀔 때 컨트롤러를 다시 붙인다.
 *
 * 시간 입력은 그리드보다 늦게 마운트될 수 있으므로 `timeInputRef` / `hourInputRef` / `minuteInputRef` 콜백 ref를 사용한다.
 *
 * @see {@link createInlineDatePicker}
 */
export function useInlineDatePicker(options: UseInlineDatePickerOptions = {}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [gridRoot, setGridRoot] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<InlineDatePickerController | null>(null);

  const optsRef = useRef(options);
  optsRef.current = options;

  const onValueChangeRef = useRef(options.onValueChange);
  const onCursorChangeRef = useRef(options.onCursorChange);
  onValueChangeRef.current = options.onValueChange;
  onCursorChangeRef.current = options.onCursorChange;

  const pendingTimeInputRef = useRef<HTMLInputElement | null>(null);
  const pendingHourRef = useRef<HTMLInputElement | null>(null);
  const pendingMinuteRef = useRef<HTMLInputElement | null>(null);

  useLayoutEffect(() => {
    if (!root || !gridRoot) return;
    const o = optsRef.current;
    const ctrl = createInlineDatePicker({
      root,
      gridRoot,
      withTime: o.withTime,
      initialValue: o.initialValue,
      minuteStep: o.minuteStep,
      calendar: o.calendar,
      onValueChange: (v: Date | null) => onValueChangeRef.current?.(v),
      onCursorChange: (d: Date) => onCursorChangeRef.current?.(d),
    });
    ctrlRef.current = ctrl;
    if (pendingTimeInputRef.current) ctrl.setTimeInput(pendingTimeInputRef.current);
    else ctrl.setHourMinuteInputs(pendingHourRef.current, pendingMinuteRef.current);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [root, gridRoot, options.withTime, options.minuteStep]);

  const containerRef = useCallback((el: HTMLElement | null) => {
    setRoot(el);
  }, []);

  const gridRef = useCallback((el: HTMLElement | null) => {
    setGridRoot(el);
  }, []);

  const timeInputRef = useCallback((el: HTMLInputElement | null) => {
    pendingTimeInputRef.current = el;
    ctrlRef.current?.setTimeInput(el);
  }, []);

  const hourInputRef = useCallback((el: HTMLInputElement | null) => {
    pendingHourRef.current = el;
    ctrlRef.current?.setHourMinuteInputs(pendingHourRef.current, pendingMinuteRef.current);
  }, []);

  const minuteInputRef = useCallback((el: HTMLInputElement | null) => {
    pendingMinuteRef.current = el;
    ctrlRef.current?.setHourMinuteInputs(pendingHourRef.current, pendingMinuteRef.current);
  }, []);

  const setValue = useCallback((next: Date | null) => {
    ctrlRef.current?.setValue(next);
  }, []);

  const getValue = useCallback((): Date | null => ctrlRef.current?.getValue() ?? null, []);

  const setCursor = useCallback((d: Date) => {
    ctrlRef.current?.setCursor(d);
  }, []);

  const stepMonth = useCallback((delta: number) => {
    ctrlRef.current?.stepMonth(delta);
  }, []);

  const refreshPresentation = useCallback(() => {
    ctrlRef.current?.refreshPresentation();
  }, []);

  return {
    containerRef,
    gridRef,
    timeInputRef,
    hourInputRef,
    minuteInputRef,
    setValue,
    getValue,
    setCursor,
    stepMonth,
    refreshPresentation,
  };
}
