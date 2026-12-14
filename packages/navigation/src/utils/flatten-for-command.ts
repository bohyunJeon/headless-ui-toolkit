import { isNavigationItemHidden } from "./item-visibility.js";
import type { NavigationContext } from "./navigation-context.js";
import type { NavigationItem } from "../types.js";

export type NavigationSearchEntry = {
  item: NavigationItem;
  depth: number;
  /** 루트부터의 id 경로 */
  pathIds: readonly string[];
  /** 소문자 검색용 연결 문자열 */
  searchText: string;
};

function normalizeSearch(s: string): string {
  return s.trim().toLowerCase();
}

function collect(
  nodes: readonly NavigationItem[],
  ctx: NavigationContext | undefined,
  depth: number,
  prefixIds: readonly string[],
  out: NavigationSearchEntry[],
): void {
  for (const node of nodes) {
    if (isNavigationItemHidden(node, ctx)) continue;
    const ids = [...prefixIds, node.id];
    const parts = [node.label, node.groupTitle].filter(Boolean) as string[];
    const searchText = normalizeSearch(parts.join(" "));
    if (node.kind !== "divider") {
      out.push({ item: node, depth, pathIds: ids, searchText });
    }
    if (node.children?.length) {
      collect(node.children, ctx, depth + 1, ids, out);
    }
  }
}

/**
 * 커맨드 팔레트·검색 모달용 평탄화 목록.
 */
export function flattenNavigationForSearch(
  roots: readonly NavigationItem[],
  context?: NavigationContext,
): NavigationSearchEntry[] {
  const out: NavigationSearchEntry[] = [];
  collect(roots, context, 0, [], out);
  return out;
}

/**
 * 부분 문자열 일치(단순 포함). 퍼지/초성 검색은 소비 앱에서 `searchText`로 확장.
 */
export function filterNavigationSearchEntries(
  entries: readonly NavigationSearchEntry[],
  query: string,
): NavigationSearchEntry[] {
  const q = normalizeSearch(query);
  if (!q) return [...entries];
  return entries.filter((e) => e.searchText.includes(q));
}
