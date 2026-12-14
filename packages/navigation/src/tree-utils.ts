import type { NavigationItem } from "./types.js";
import type { NavigationContext } from "./utils/navigation-context.js";
import { isNavigationItemHidden, isNavigationItemDisabled } from "./utils/item-visibility.js";

export type ItemMaps = {
  byId: Map<string, NavigationItem>;
  parentId: Map<string, string | null>;
  childrenIds: Map<string, string[]>;
};

/**
 * id → 항목, id → 부모 id, id → 직계 자식 id 목록.
 */
export function buildItemMaps(
  items: readonly NavigationItem[],
  ctx?: NavigationContext,
): ItemMaps {
  const byId = new Map<string, NavigationItem>();
  const parentId = new Map<string, string | null>();
  const childrenIds = new Map<string, string[]>();

  const walk = (nodes: readonly NavigationItem[], parent: string | null) => {
    for (const node of nodes) {
      if (isNavigationItemHidden(node, ctx)) continue;
      byId.set(node.id, node);
      parentId.set(node.id, parent);
      const visibleKids = (node.children ?? []).filter((c) => !isNavigationItemHidden(c, ctx));
      childrenIds.set(
        node.id,
        visibleKids.map((c) => c.id),
      );
      if (node.children?.length) {
        walk(visibleKids, node.id);
      }
    }
  };

  walk(
    items.filter((i) => !isNavigationItemHidden(i, ctx)),
    null,
  );
  return { byId, parentId, childrenIds };
}

export function getAncestors(id: string, parentId: Map<string, string | null>): string[] {
  const chain: string[] = [];
  let cur: string | null = parentId.get(id) ?? null;
  while (cur) {
    chain.push(cur);
    cur = parentId.get(cur) ?? null;
  }
  return chain.reverse();
}

/**
 * `expandedIds`에 따라 화면에 보이는 노드만 DFS 순서로 반환.
 * `collapsible === false`이면 `expandedIds` 없이 전체 트리를 반환한다고 가정한다.
 */
export function getVisibleItemsOrder(
  roots: NavigationItem[],
  expandedIds: ReadonlySet<string>,
  collapsible: boolean,
  ctx?: NavigationContext,
): NavigationItem[] {
  const out: NavigationItem[] = [];

  const visit = (nodes: NavigationItem[]) => {
    for (const node of nodes) {
      if (isNavigationItemHidden(node, ctx)) continue;
      out.push(node);
      const kids = (node.children ?? []).filter((c) => !isNavigationItemHidden(c, ctx));
      if (!kids.length) continue;
      const open = !collapsible || expandedIds.has(node.id);
      if (open) visit(kids);
    }
  };

  visit(roots.filter((r) => !isNavigationItemHidden(r, ctx)));
  return out;
}

/**
 * 포커스 이동용: 보이는 노드 중 정책에 따라 비활성 스킵.
 */
export function getVisibleFocusableIds(
  roots: NavigationItem[],
  expandedIds: ReadonlySet<string>,
  collapsible: boolean,
  ctx?: NavigationContext,
  disabledPolicy: "skip" | "allow" = "skip",
): string[] {
  return getVisibleItemsOrder(roots, expandedIds, collapsible, ctx)
    .filter((i) => i.kind !== "divider" && i.kind !== "section")
    .filter((i) => disabledPolicy === "allow" || !isNavigationItemDisabled(i, ctx))
    .map((i) => i.id);
}

/** 펼침과 무관하게(숨김만 제외) DFS 순서의 전체 항목 */
export function flattenAllItems(roots: NavigationItem[], ctx?: NavigationContext): NavigationItem[] {
  const out: NavigationItem[] = [];
  const walk = (nodes: NavigationItem[]) => {
    for (const n of nodes) {
      if (isNavigationItemHidden(n, ctx)) continue;
      out.push(n);
      if (n.children?.length) {
        walk(n.children.filter((c) => !isNavigationItemHidden(c, ctx)));
      }
    }
  };
  walk(roots.filter((r) => !isNavigationItemHidden(r, ctx)));
  return out;
}

export function hasVisibleChildren(
  item: NavigationItem | undefined,
  ctx?: NavigationContext,
): boolean {
  return Boolean(item?.children?.some((c) => !isNavigationItemHidden(c, ctx)));
}
