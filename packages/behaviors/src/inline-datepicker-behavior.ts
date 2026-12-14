import { isSameDay } from "date-fns";
import {
  createCalendarMonthBehavior,
  type CalendarMonthController,
  type CalendarMonthOptions,
} from "./calendar-behavior.js";

export type InlineDatePickerController = {
  getValue: () => Date | null;
  setValue: (next: Date | null) => void;
  getCursor: () => Date;
  setCursor: (d: Date) => void;
  stepMonth: (delta: number) => void;
  /** `type="time"` 입력을 나중에 마운트할 때 연결한다(React ref 타이밍). */
  setTimeInput: (el: HTMLInputElement | null) => void;
  /** 시·분 입력을 나중에 마운트할 때 연결한다. `timeInput`이 있으면 무시된다. */
  setHourMinuteInputs: (hour: HTMLInputElement | null, minute: HTMLInputElement | null) => void;
  /** `aria-selected`·루트 `data-value` 등을 셀 DOM과 다시 맞춘다. */
  refreshPresentation: () => void;
  destroy: () => void;
};

export type InlineDatePickerOptions = {
  /** 그룹 루트. `data-value`·`data-with-time`·`data-datepicker="inline"`을 둔다. */
  root: HTMLElement;
  /** `createCalendarMonthBehavior`에 넘기는 그리드 루트(`role="grid"`). */
  gridRoot: HTMLElement;
  /** 선택된 순간(및 시간 필드 변경 시) 호출된다. */
  onValueChange?: (value: Date | null) => void;
  /** 키보드로 커서가 움직일 때마다 호출된다. */
  onCursorChange?: (date: Date) => void;
  initialValue?: Date | null;
  /** `true`이면 시·분을 값에 포함한다. 시간 입력은 `timeInput` 또는 `hourInput`+`minuteInput`으로 연결한다. */
  withTime?: boolean;
  /** 단일 `input type="time"`(권장). `setTimeInput`으로 나중에 바인딩할 수 있다. */
  timeInput?: HTMLInputElement | null;
  hourInput?: HTMLInputElement | null;
  minuteInput?: HTMLInputElement | null;
  /** `hourInput`/`minuteInput` 사용 시 분 단위(기본 1). */
  minuteStep?: number;
  /** 그리드에만 붙는 `createCalendarMonthBehavior` 옵션(`root` 제외). `onCursorChange`는 인라인 피커의 `onCursorChange` 뒤에도 호출된다. */
  calendar?: Omit<CalendarMonthOptions, "root">;
};

function formatLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseLocalDateKey(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const date = new Date(y, mo, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo || date.getDate() !== d) return null;
  return date;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function mergeCalendarDateWithTime(baseDay: Date, hours: number, minutes: number): Date {
  const next = new Date(baseDay);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

function readTimeFromTimeInput(el: HTMLInputElement): { hours: number; minutes: number } | null {
  const v = el.value;
  if (!v) return null;
  const parts = v.split(":");
  const h = Number(parts[0]);
  const min = Number(parts[1] ?? 0);
  if (!Number.isFinite(h) || !Number.isFinite(min)) return null;
  return { hours: clamp(h, 0, 23), minutes: clamp(min, 0, 59) };
}

function writeTimeInput(el: HTMLInputElement, d: Date): void {
  const h = d.getHours();
  const m = d.getMinutes();
  el.value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const DAY_ATTR = "data-datepicker-day";

/**
 * 인라인 달력에서 날짜(및 선택적 시간)를 고른다.
 *
 * - 각 날짜 셀에 `data-datepicker-day="YYYY-MM-DD"`(로컬 달력)을 두고, 클릭으로 선택한다.
 * - 그리드에 포커스가 있을 때 **Enter** / **Space**로 현재 커서 날짜를 선택한다.
 * - 월 이동·커서 이동 키보드는 `createCalendarMonthBehavior`와 동일하다.
 *
 * 시간: `withTime`이면 `timeInput`(`type="time"`) 또는 `hourInput`+`minuteInput`에서 시·분을 읽어 선택일에 합친다.
 */
export function createInlineDatePicker(options: InlineDatePickerOptions): InlineDatePickerController {
  let value: Date | null =
    options.initialValue !== undefined && options.initialValue !== null
      ? new Date(options.initialValue)
      : null;

  const withTime = options.withTime === true;
  const minuteStep = options.minuteStep ?? 1;

  let timeInputEl: HTMLInputElement | null = options.timeInput ?? null;
  let hourEl: HTMLInputElement | null = options.hourInput ?? null;
  let minuteEl: HTMLInputElement | null = options.minuteInput ?? null;

  const onValueChangeRef = { current: options.onValueChange };
  onValueChangeRef.current = options.onValueChange;

  const { initialDate: calendarInitial, onCursorChange: calendarOnCursor, ...calendarRest } =
    options.calendar ?? {};

  const calendar: CalendarMonthController = createCalendarMonthBehavior({
    root: options.gridRoot,
    ...calendarRest,
    initialDate: value ?? calendarInitial ?? new Date(),
    onCursorChange: (d) => {
      calendarOnCursor?.(d);
      options.onCursorChange?.(d);
    },
  });

  const applyRootAttrs = () => {
    options.root.setAttribute("data-datepicker", "inline");
    options.root.setAttribute("data-with-time", withTime ? "true" : "false");
    if (value) {
      options.root.setAttribute("data-value", value.toISOString());
    } else {
      options.root.removeAttribute("data-value");
    }
  };

  const readTimeParts = (): { hours: number; minutes: number } => {
    if (!withTime) return { hours: 0, minutes: 0 };
    if (timeInputEl) {
      const t = readTimeFromTimeInput(timeInputEl);
      if (t) return t;
    }
    if (hourEl && minuteEl) {
      const h = Number(hourEl.value);
      let min = Number(minuteEl.value);
      if (!Number.isFinite(h)) return { hours: 0, minutes: 0 };
      if (!Number.isFinite(min)) min = 0;
      const rounded = Math.round(min / minuteStep) * minuteStep;
      return { hours: clamp(h, 0, 23), minutes: clamp(rounded, 0, 59) };
    }
    if (value) return { hours: value.getHours(), minutes: value.getMinutes() };
    const c = calendar.getCursor();
    return { hours: c.getHours(), minutes: c.getMinutes() };
  };

  const writeTimeFields = (d: Date) => {
    if (!withTime) return;
    if (timeInputEl) writeTimeInput(timeInputEl, d);
    if (hourEl) hourEl.value = String(d.getHours());
    if (minuteEl) minuteEl.value = String(d.getMinutes());
  };

  const refreshPresentation = () => {
    applyRootAttrs();
    for (const el of options.gridRoot.querySelectorAll<HTMLElement>(`[${DAY_ATTR}]`)) {
      const key = el.getAttribute(DAY_ATTR);
      const cellDate = key ? parseLocalDateKey(key) : null;
      const selected = value && cellDate && isSameDay(cellDate, value);
      if (selected) el.setAttribute("aria-selected", "true");
      else el.removeAttribute("aria-selected");
    }
  };

  const commitDay = (day: Date) => {
    const { hours, minutes } = readTimeParts();
    const next = withTime ? mergeCalendarDateWithTime(day, hours, minutes) : mergeCalendarDateWithTime(day, 0, 0);
    value = next;
    calendar.setCursor(next);
    onValueChangeRef.current?.(next);
    writeTimeFields(next);
    refreshPresentation();
  };

  const onGridClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement | null;
    if (!t) return;
    const cell = t.closest<HTMLElement>(`[${DAY_ATTR}]`);
    if (!cell || !options.gridRoot.contains(cell)) return;
    const key = cell.getAttribute(DAY_ATTR);
    if (!key) return;
    const day = parseLocalDateKey(key);
    if (!day) return;
    commitDay(day);
  };

  const onGridKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const target = e.target as HTMLElement;
    if (!options.gridRoot.contains(target)) return;
    const cell = target.closest<HTMLElement>(`[${DAY_ATTR}]`);
    if (cell && options.gridRoot.contains(cell)) {
      e.preventDefault();
      const key = cell.getAttribute(DAY_ATTR);
      const day = key ? parseLocalDateKey(key) : null;
      if (day) commitDay(day);
      return;
    }
    if (target === options.gridRoot) {
      e.preventDefault();
      commitDay(calendar.getCursor());
    }
  };

  const onTimeInput = () => {
    if (!withTime || !value) {
      const base = value ?? calendar.getCursor();
      const { hours, minutes } = readTimeParts();
      const next = mergeCalendarDateWithTime(base, hours, minutes);
      value = next;
      onValueChangeRef.current?.(next);
      refreshPresentation();
      return;
    }
    const { hours, minutes } = readTimeParts();
    const next = mergeCalendarDateWithTime(value, hours, minutes);
    value = next;
    onValueChangeRef.current?.(next);
    refreshPresentation();
  };

  let timeListenerCleanup: (() => void) | null = null;

  const bindTimeListeners = () => {
    timeListenerCleanup?.();
    timeListenerCleanup = null;
    const disposers: Array<() => void> = [];
    const add = (el: HTMLInputElement | null, type: "input" | "change") => {
      if (!el) return;
      const fn = () => onTimeInput();
      el.addEventListener(type, fn);
      disposers.push(() => el.removeEventListener(type, fn));
    };
    if (timeInputEl) {
      add(timeInputEl, "input");
    } else {
      add(hourEl, "input");
      add(minuteEl, "input");
    }
    timeListenerCleanup = () => {
      for (const d of disposers) d();
    };
  };

  const setTimeInput = (el: HTMLInputElement | null) => {
    timeInputEl = el;
    if (el) {
      hourEl = null;
      minuteEl = null;
    }
    bindTimeListeners();
    if (value) writeTimeFields(value);
  };

  const setHourMinuteInputs = (hour: HTMLInputElement | null, minute: HTMLInputElement | null) => {
    if (timeInputEl) return;
    hourEl = hour;
    minuteEl = minute;
    bindTimeListeners();
    if (value) writeTimeFields(value);
  };

  options.gridRoot.addEventListener("click", onGridClick);
  options.gridRoot.addEventListener("keydown", onGridKeyDown);

  if (timeInputEl) {
    hourEl = null;
    minuteEl = null;
  }
  bindTimeListeners();

  if (value) {
    calendar.setCursor(value);
    writeTimeFields(value);
  }
  refreshPresentation();

  return {
    getValue: () => (value ? new Date(value) : null),
    setValue(next) {
      value = next ? new Date(next) : null;
      if (value) {
        calendar.setCursor(value);
        writeTimeFields(value);
      }
      onValueChangeRef.current?.(value);
      refreshPresentation();
    },
    getCursor: () => calendar.getCursor(),
    setCursor: (d) => calendar.setCursor(d),
    stepMonth: (delta) => calendar.stepMonth(delta),
    setTimeInput,
    setHourMinuteInputs,
    refreshPresentation,
    destroy() {
      options.gridRoot.removeEventListener("click", onGridClick);
      options.gridRoot.removeEventListener("keydown", onGridKeyDown);
      timeListenerCleanup?.();
      timeListenerCleanup = null;
      calendar.destroy();
    },
  };
}

export { formatLocalDateKey };
