import type { NavigationItem } from "../types.js";
import { flattenNavigationForSearch, type NavigationSearchEntry } from "./flatten-for-command.js";
import type { NavigationContext } from "./navigation-context.js";

/**
 * 모바일 드로어는 보통 “전체 트리 + 닫기 시 포커스 복귀” 패턴이므로,
 * 코어는 (1) 검색용 평탄 목록 (2) 초기 포커스 후보 탐색을 분리해 둔다.
 *
 * 실제 오버레이·스와이프 제스처·포커스 트랩은 각 프레임워크/Headless UI에 위임.
 */
export function getMobileDrawerSearchSource(
  roots: readonly NavigationItem[],
  context?: NavigationContext,
): NavigationSearchEntry[] {
  return flattenNavigationForSearch(roots, context);
}

export type MobileDrawerNavModel = {
  roots: NavigationItem[];
  /** 드로어 열릴 때 첫 포커스 후보 */
  initialFocusItemId: string | undefined;
};

/**
 * `findFirstAccessibleNavItem`을 쓰려면 filter-navigation에서 import — 순환 방지를 위해
 * 여기서는 얕은 첫 유효 루트만 고른다. 정확한 후보는 `findFirstAccessibleNavItem` 사용 권장.
 */
export function suggestMobileDrawerInitialFocusId(roots: readonly NavigationItem[]): string | undefined {
  const first = roots.find((r) => r.kind !== "divider" && r.kind !== "section");
  return first?.id;
}
