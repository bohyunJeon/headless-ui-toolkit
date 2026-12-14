import { describe, expect, it } from "vitest";
import { matchNavigationItemToPath, scoreNavigationItemMatch } from "./adapters/path-matcher.js";
import {
  createMemoryNavigationPersistence,
  loadNavigationSnapshot,
  mergeNavigationSnapshot,
} from "./adapters/persistence.js";
import { resolveActiveItemId } from "./router-adapter.js";
import { buildNavigationBreadcrumb } from "./utils/breadcrumb.js";
import {
  filterNavigationItems,
  findFirstAccessibleNavItem,
} from "./utils/filter-navigation.js";
import { flattenNavigationForSearch, filterNavigationSearchEntries } from "./utils/flatten-for-command.js";
import type { NavigationItem } from "./types.js";

const permTree: NavigationItem[] = [
  {
    id: "g",
    label: "G",
    children: [
      { id: "a", label: "A", path: "/a", permissions: ["x"] },
      { id: "b", label: "B", path: "/b" },
    ],
  },
];

describe("filterNavigationItems", () => {
  it("drops items missing permissions and optionally prunes empty parents", () => {
    const ctx = { permissions: new Set<string>() };
    const kept = filterNavigationItems(permTree, {
      context: ctx,
      applyPermissions: true,
      removeEmptyParents: false,
    });
    expect(kept[0]!.children?.map((c) => c.id)).toEqual(["b"]);

    const pruned = filterNavigationItems(permTree, {
      context: ctx,
      applyPermissions: true,
      removeEmptyParents: true,
    });
    expect(pruned.map((n) => n.id)).toEqual(["g"]);
    expect(pruned[0]!.children?.map((c) => c.id)).toEqual(["b"]);
  });
});

describe("matchNavigationItemToPath", () => {
  it("respects ignoreQuery and pathAliases", () => {
    const item: NavigationItem = {
      id: "x",
      label: "X",
      path: "/old",
      pathAliases: ["/new"],
    };
    expect(matchNavigationItemToPath(item, "/new?x=1", { ignoreQuery: true })).toBe(true);
    expect(matchNavigationItemToPath(item, "/other", { ignoreQuery: true })).toBe(false);
  });

  it("scores longer paths higher", () => {
    const items: NavigationItem[] = [
      { id: "p", label: "P", path: "/app" },
      { id: "c", label: "C", path: "/app/projects" },
    ];
    const cur = "/app/projects/1";
    const sP = scoreNavigationItemMatch(items[0]!, cur, {});
    const sC = scoreNavigationItemMatch(items[1]!, cur, {});
    expect(sC).toBeGreaterThan(sP);
    expect(resolveActiveItemId(items, cur, undefined, {})).toBe("c");
  });
});

describe("breadcrumb", () => {
  const tree: NavigationItem[] = [
    {
      id: "root",
      label: "R",
      path: "/r",
      children: [{ id: "leaf", label: "L", path: "/r/l" }],
    },
  ];

  it("builds ancestor chain", () => {
    const bc = buildNavigationBreadcrumb(tree, "leaf");
    expect(bc.map((i) => i.id)).toEqual(["root", "leaf"]);
  });
});

describe("flattenNavigationForSearch", () => {
  it("supports filterNavigationSearchEntries", () => {
    const items: NavigationItem[] = [{ id: "z", label: "Zebra", path: "/z" }];
    const flat = flattenNavigationForSearch(items);
    expect(filterNavigationSearchEntries(flat, "zeb").length).toBe(1);
  });
});

describe("persistence", () => {
  it("mergeNavigationSnapshot preserves fields", () => {
    const a = createMemoryNavigationPersistence();
    mergeNavigationSnapshot(a, "k", { expandedIds: ["a"] });
    mergeNavigationSnapshot(a, "k", { selectedId: "b" });
    const snap = loadNavigationSnapshot(a, "k");
    expect(snap?.expandedIds).toEqual(["a"]);
    expect(snap?.selectedId).toBe("b");
  });
});

describe("findFirstAccessibleNavItem", () => {
  it("skips disabled branch head but still searches descendants", () => {
    const items: NavigationItem[] = [
      {
        id: "d",
        label: "D",
        disabled: true,
        children: [{ id: "c", label: "C", path: "/c" }],
      },
    ];
    const hit = findFirstAccessibleNavItem(items);
    expect(hit?.id).toBe("c");
  });
});
