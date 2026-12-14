import type { NavigationItem } from "./types.js";
import type { NavigationContext } from "./utils/navigation-context.js";
import { isNavigationItemDisabled } from "./utils/item-visibility.js";

/** active·prefix 매칭에 쓰는 경로(`path`만 사용. `href`는 링크 전용 오버라이드) */
export function getNavigationMatchPath(item: NavigationItem): string | undefined {
  return item.path;
}

/** 실제 `<a href>` / `navigate()`에 쓸 문자열 */
export function getNavigationLinkTarget(
  item: NavigationItem,
  ctx?: NavigationContext,
): string | undefined {
  const target = item.href ?? item.path;
  if (!target || isNavigationItemDisabled(item, ctx)) return undefined;
  return target;
}

export function hasNavigationLink(item: NavigationItem): boolean {
  return Boolean(item.href ?? item.path);
}
