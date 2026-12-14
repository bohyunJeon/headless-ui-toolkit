import type { NavigationItem } from "../types.js";

function sortKey(order: number | undefined): number {
  return order ?? Number.POSITIVE_INFINITY;
}

/** 직계 자식만 `order` 기준 정렬(불변 복사) */
export function sortNavigationSiblings(items: readonly NavigationItem[]): NavigationItem[] {
  return [...items].sort((a, b) => sortKey(a.order) - sortKey(b.order));
}

/** 트리 전체를 깊이 우선으로 각 레벨 정렬 */
export function sortNavigationTreeDeep(items: readonly NavigationItem[]): NavigationItem[] {
  return sortNavigationSiblings(items).map((node) => {
    if (!node.children?.length) return node;
    return { ...node, children: sortNavigationTreeDeep(node.children) };
  });
}
