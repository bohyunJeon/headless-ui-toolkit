import { buildItemMaps, getAncestors } from "../tree-utils.js";
import { isNavigationItemHidden } from "./item-visibility.js";
import type { NavigationContext } from "./navigation-context.js";
import type { NavigationItem } from "../types.js";

export type BuildBreadcrumbOptions = {
  context?: NavigationContext;
  /** 구분선·섹션 헤더를 경로에서 제외 */
  excludeDecorative?: boolean;
};

/**
 * 활성 항목 id 기준 조상 → 자신 순서의 경로(탑 내비·페이지 헤더용).
 */
export function buildNavigationBreadcrumb(
  roots: readonly NavigationItem[],
  activeId: string | null,
  options?: BuildBreadcrumbOptions,
): NavigationItem[] {
  if (!activeId) return [];
  const ctx = options?.context;
  const maps = buildItemMaps(roots, ctx);
  const self = maps.byId.get(activeId);
  if (!self) return [];

  const ancestorIds = getAncestors(activeId, maps.parentId);
  const ids = [...ancestorIds, activeId];
  const chain: NavigationItem[] = [];
  for (const id of ids) {
    const node = maps.byId.get(id);
    if (!node) continue;
    if (options?.excludeDecorative !== false && (node.kind === "divider" || node.kind === "section")) {
      continue;
    }
    if (isNavigationItemHidden(node, ctx)) continue;
    chain.push(node);
  }
  return chain;
}
