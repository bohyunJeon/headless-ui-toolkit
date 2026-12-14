import { describe, expect, it } from "vitest";
import { createMemoryNavigationPersistence } from "./adapters/persistence.js";
import { createNavigation } from "./create-navigation.js";
import { normalizePath, pathMatchesHref } from "./paths.js";
import { resolveActiveItemId } from "./router-adapter.js";
import { flattenAllItems, getVisibleItemsOrder } from "./tree-utils.js";
import type { NavigationItem } from "./types.js";

const tree: NavigationItem[] = [
  { id: "a", label: "A", path: "/a" },
  {
    id: "b",
    label: "B",
    path: "/b",
    children: [
      { id: "b1", label: "B1", path: "/b/1" },
      { id: "b2", label: "B2", path: "/b/2/deep", exact: true },
    ],
  },
];

describe("paths", () => {
  it("normalizes trailing slashes", () => {
    expect(normalizePath("/docs/")).toBe("/docs");
    expect(normalizePath("/")).toBe("/");
  });

  it("prefix vs exact", () => {
    expect(pathMatchesHref("/b/1/x", "/b", false)).toBe(true);
    expect(pathMatchesHref("/b/1/x", "/b/1", false)).toBe(true);
    expect(pathMatchesHref("/b/2/deep", "/b/2", false)).toBe(true);
    expect(pathMatchesHref("/b/2/deep", "/b/2", true)).toBe(false);
    expect(pathMatchesHref("/b/2/deep", "/b/2/deep", true)).toBe(true);
  });
});

describe("resolveActiveItemId", () => {
  it("picks longest matching path", () => {
    const id = resolveActiveItemId(tree, "/b/2/deep/extra", undefined);
    expect(id).toBe("b");
    const idExact = resolveActiveItemId(tree, "/b/2/deep", undefined);
    expect(idExact).toBe("b2");
  });
});

describe("tree-utils", () => {
  it("flattens all non-hidden items", () => {
    expect(flattenAllItems(tree).map((i) => i.id)).toEqual(["a", "b", "b1", "b2"]);
  });

  it("respects expandedIds for visible order", () => {
    const visible = getVisibleItemsOrder(tree, new Set(["b"]), true).map((i) => i.id);
    expect(visible).toEqual(["a", "b", "b1", "b2"]);
    const collapsed = getVisibleItemsOrder(tree, new Set(), true).map((i) => i.id);
    expect(collapsed).toEqual(["a", "b"]);
  });
});

describe("createNavigation", () => {
  it("syncWithRoute expands ancestors and sets active", () => {
    let path = "/b/1";
    const nav = createNavigation({
      items: tree,
      router: {
        getCurrentPath: () => path,
      },
    });
    expect(nav.getState().activeId).toBe("b1");
    expect(nav.isExpanded("b")).toBe(true);

    path = "/a";
    nav.syncWithRoute();
    expect(nav.getState().activeId).toBe("a");
  });

  it("moveFocusNext skips disabled", () => {
    const items: NavigationItem[] = [
      { id: "x", label: "X" },
      { id: "y", label: "Y", disabled: true },
      { id: "z", label: "Z" },
    ];
    const nav = createNavigation({ items, collapsible: false });
    nav.moveFocusFirst();
    expect(nav.getState().focusedId).toBe("x");
    nav.moveFocusNext();
    expect(nav.getState().focusedId).toBe("z");
  });

  it("getLinkProps sets aria-current when active", () => {
    const nav = createNavigation({
      items: [{ id: "p", label: "P", path: "/p" }],
      router: { getCurrentPath: () => "/p" },
    });
    const link = nav.getLinkProps("p");
    expect(link["aria-current"]).toBe("page");
  });

  it("hydrates expanded and selected from persistence adapter", () => {
    const adapter = createMemoryNavigationPersistence();
    const key = "nav-test";
    const first = createNavigation({
      items: tree,
      persistence: { adapter, key },
      collapsible: true,
    });
    first.expand("b");
    first.setSelected("b1");

    const second = createNavigation({
      items: tree,
      persistence: { adapter, key },
      collapsible: true,
    });
    expect(second.isExpanded("b")).toBe(true);
    expect(second.getState().selectedId).toBe("b1");
  });

  it("matches active on path but uses href for link when both set", () => {
    const nav = createNavigation({
      items: [
        {
          id: "x",
          label: "X",
          path: "/app/foo",
          href: "/legacy/foo",
        },
      ],
      router: { getCurrentPath: () => "/app/foo/bar" },
    });
    expect(nav.getState().activeId).toBe("x");
    expect(nav.getLinkProps("x").href).toBe("/legacy/foo");
  });
});
