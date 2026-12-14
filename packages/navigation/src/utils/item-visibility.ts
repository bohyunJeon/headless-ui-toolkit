import type { NavigationContext } from "./navigation-context.js";
import type { NavigationItem, NavigationVisibilityInput } from "../types.js";

function evalVisibility(
  value: NavigationVisibilityInput | undefined,
  item: NavigationItem,
  ctx: NavigationContext | undefined,
  fallback: boolean,
): boolean {
  if (value === undefined) return fallback;
  if (typeof value === "function") return Boolean(value(item, ctx ?? {}));
  return Boolean(value);
}

/** `hidden`이 truthy면 트리·포커스에서 제외 */
export function isNavigationItemHidden(
  item: NavigationItem,
  ctx?: NavigationContext,
): boolean {
  return evalVisibility(item.hidden, item, ctx, false);
}

/** `disabled`가 truthy면 비활성(포커스 스킵 정책은 엔진 옵션) */
export function isNavigationItemDisabled(
  item: NavigationItem,
  ctx?: NavigationContext,
): boolean {
  return evalVisibility(item.disabled, item, ctx, false);
}

/** 링크·트리거 후보로 쓸 수 있는 실질 항목(장식 노드 제외) */
export function isNavigationStructuralNode(item: NavigationItem): boolean {
  const k = item.kind;
  return k !== "divider" && k !== "section";
}
