export function clampPage(page: number, totalPages: number): number {
  if (totalPages <= 0) return 0;
  return Math.max(0, Math.min(totalPages - 1, page));
}

export function getTotalPages(totalItems: number, pageSize: number): number {
  if (pageSize <= 0) return 0;
  return Math.ceil(totalItems / pageSize);
}

export function getPageSlice<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = page * pageSize;
  return items.slice(start, start + pageSize);
}

export type PageWindow = {
  startPage: number;
  endPage: number;
};

export function getVisiblePageWindow(
  currentPage: number,
  totalPages: number,
  maxButtons: number,
): PageWindow {
  if (totalPages <= 0) return { startPage: 0, endPage: 0 };
  const half = Math.floor(maxButtons / 2);
  let start = Math.max(0, currentPage - half);
  let end = Math.min(totalPages - 1, start + maxButtons - 1);
  start = Math.max(0, end - maxButtons + 1);
  return { startPage: start, endPage: end };
}
