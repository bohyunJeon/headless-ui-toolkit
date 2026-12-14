import { isNavigationItemHidden } from "./item-visibility.js";
import type { NavigationContext } from "./navigation-context.js";
import type { NavigationItem } from "../types.js";

/**
 * 상단 1depth 메뉴에 쓸 루트 항목만(숨김 제외). 하위는 `item.children`로 각 탭에서 처리.
 */
export function getTopLevelNavigationItems(
  roots: readonly NavigationItem[],
  context?: NavigationContext,
): NavigationItem[] {
  return roots.filter((r) => !isNavigationItemHidden(r, context));
}

/**
 * 특정 루트 id 아래 직계 자식(드롭다운·mega menu 패널).
 */
export function getNavigationChildrenOf(
  roots: readonly NavigationItem[],
  parentId: string,
  context?: NavigationContext,
): NavigationItem[] {
  const stack: NavigationItem[] = [...roots];
  while (stack.length) {
    const n = stack.pop()!;
    if (n.id === parentId) {
      return (n.children ?? []).filter((c) => !isNavigationItemHidden(c, context));
    }
    if (n.children?.length) stack.push(...n.children);
  }
  return [];
}
