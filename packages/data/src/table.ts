export type SortDirection = "asc" | "desc" | null;

export type ColumnDef<T> = {
  id: string;
  accessor: (row: T) => unknown;
  compare?: (a: unknown, b: unknown) => number;
};

export type TableSortState = {
  columnId: string | null;
  direction: Exclude<SortDirection, null>;
};

export type TableModel<T> = {
  setRows: (rows: T[]) => void;
  getRows: () => T[];
  setSort: (columnId: string | null, direction: SortDirection) => void;
  getSort: () => TableSortState;
  getSortedRows: () => T[];
};

const defaultCompare = (a: unknown, b: unknown) => {
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "string" && typeof b === "string") return a.localeCompare(b);
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
};

/**
 * 헤드리스 테이블 정렬 상태: 열 정의·행 배열을 넣고 `getSortedRows()`로 정렬 결과만 얻는다. 마크업은 포함하지 않는다.
 */
export function createTableModel<T>(rows: T[], columns: ColumnDef<T>[]): TableModel<T> {
  let data = [...rows];
  let sort: TableSortState = { columnId: null, direction: "asc" };

  const columnById = new Map(columns.map((c) => [c.id, c]));

  const getSortedRows = (): T[] => {
    if (!sort.columnId) return data;
    const col = columnById.get(sort.columnId);
    if (!col) return data;
    const cmp = col.compare ?? defaultCompare;
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...data].sort((a, b) => dir * cmp(col.accessor(a), col.accessor(b)));
  };

  return {
    setRows(next: T[]) {
      data = [...next];
    },
    getRows: () => data,
    setSort(columnId: string | null, direction: SortDirection) {
      if (columnId === null || direction === null) {
        sort = { columnId: null, direction: "asc" };
        return;
      }
      sort = { columnId, direction };
    },
    getSort: () => ({ columnId: sort.columnId, direction: sort.direction }),
    getSortedRows,
  };
}
