import { addDays, addMonths, addWeeks, endOfMonth, startOfMonth } from "date-fns";
import { mapCalendarKey } from "@headless-ui-toolkit/core";

export type CalendarMonthController = {
  getCursor: () => Date;
  setCursor: (d: Date) => void;
  /** Move the cursor by `delta` months (e.g. -1 / +1). Updates `data-month` / `data-year` on the root. */
  stepMonth: (delta: number) => void;
  destroy: () => void;
};

export type CalendarMonthOptions = {
  /** Focusable grid root (e.g. `role="grid"`) */
  root: HTMLElement;
  initialDate?: Date;
  onCursorChange?: (date: Date) => void;
};

/**
 * Calendar month behavior: keyboard navigation on the grid root, plus `stepMonth` for pointer controls.
 * Updates `data-month` / `data-year` / `data-cursor` on the root.
 * Render cells with `buildMonthGrid` from `@headless-ui-toolkit/core` using `startOfMonth(cursor)`.
 */
export function createCalendarMonthBehavior(options: CalendarMonthOptions): CalendarMonthController {
  let cursor = options.initialDate ? new Date(options.initialDate) : new Date();

  const apply = () => {
    const monthStart = startOfMonth(cursor);
    options.root.setAttribute("data-month", String(monthStart.getMonth() + 1));
    options.root.setAttribute("data-year", String(monthStart.getFullYear()));
    options.root.setAttribute("data-cursor", cursor.toISOString());
    options.onCursorChange?.(cursor);
  };

  apply();

  const onKeyDown = (e: KeyboardEvent) => {
    const action = mapCalendarKey(e);
    if (!action) return;
    e.preventDefault();
    switch (action) {
      case "prevDay":
        cursor = addDays(cursor, -1);
        break;
      case "nextDay":
        cursor = addDays(cursor, 1);
        break;
      case "prevWeek":
        cursor = addWeeks(cursor, -1);
        break;
      case "nextWeek":
        cursor = addWeeks(cursor, 1);
        break;
      case "prevMonth":
        cursor = addMonths(cursor, -1);
        break;
      case "nextMonth":
        cursor = addMonths(cursor, 1);
        break;
      case "firstOfMonth":
        cursor = startOfMonth(cursor);
        break;
      case "lastOfMonth":
        cursor = endOfMonth(cursor);
        break;
      default:
        break;
    }
    apply();
  };

  options.root.addEventListener("keydown", onKeyDown);

  return {
    getCursor: () => cursor,
    setCursor(d: Date) {
      cursor = new Date(d);
      apply();
    },
    stepMonth(delta: number) {
      cursor = addMonths(cursor, delta);
      apply();
    },
    destroy() {
      options.root.removeEventListener("keydown", onKeyDown);
    },
  };
}
