import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type MonthGridCell = {
  date: Date;
  inCurrentMonth: boolean;
};

export function buildMonthGrid(anchor: Date, options?: { weekStartsOn?: WeekStartsOn }): MonthGridCell[] {
  const weekStartsOn = options?.weekStartsOn ?? 0;
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  return days.map((date) => ({
    date,
    inCurrentMonth: isSameMonth(date, anchor),
  }));
}

export type CalendarKeyAction =
  | "prevDay"
  | "nextDay"
  | "prevWeek"
  | "nextWeek"
  | "prevMonth"
  | "nextMonth"
  | "firstOfMonth"
  | "lastOfMonth";

export function mapCalendarKey(e: KeyboardEvent): CalendarKeyAction | null {
  const { key, shiftKey } = e;
  if (key === "ArrowLeft") return shiftKey ? "prevMonth" : "prevDay";
  if (key === "ArrowRight") return shiftKey ? "nextMonth" : "nextDay";
  if (key === "ArrowUp") return shiftKey ? "prevMonth" : "prevWeek";
  if (key === "ArrowDown") return shiftKey ? "nextMonth" : "nextWeek";
  if (key === "Home") return "firstOfMonth";
  if (key === "End") return "lastOfMonth";
  if (key === "PageUp") return "prevMonth";
  if (key === "PageDown") return "nextMonth";
  return null;
}
