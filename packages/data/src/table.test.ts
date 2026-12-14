import { describe, expect, it } from "vitest";
import { createTableModel } from "./table.js";

describe("createTableModel", () => {
  it("sorts by column", () => {
    const rows = [
      { id: 1, name: "b" },
      { id: 2, name: "a" },
    ];
    const model = createTableModel(rows, [
      { id: "name", accessor: (r) => r.name },
    ]);
    model.setSort("name", "asc");
    expect(model.getSortedRows().map((r) => r.name)).toEqual(["a", "b"]);
    model.setSort("name", "desc");
    expect(model.getSortedRows().map((r) => r.name)).toEqual(["b", "a"]);
  });
});
