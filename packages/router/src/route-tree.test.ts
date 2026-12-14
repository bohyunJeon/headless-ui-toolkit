import { describe, expect, it } from "vitest";
import { listRoutePaths, walkRouteTree, type RouteTreeNode } from "./route-tree.js";

const sample: RouteTreeNode[] = [
  { id: "a", path: "/a" },
  {
    id: "b",
    path: "/b",
    children: [{ id: "b1", path: "/b/1" }],
  },
];

describe("route-tree", () => {
  it("walkRouteTree visits in DFS order", () => {
    const ids: string[] = [];
    walkRouteTree(sample, (n) => ids.push(n.id));
    expect(ids).toEqual(["a", "b", "b1"]);
  });

  it("listRoutePaths collects path fields", () => {
    expect(listRoutePaths(sample)).toEqual(["/a", "/b", "/b/1"]);
  });
});
