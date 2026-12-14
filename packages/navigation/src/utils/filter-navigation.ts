import type { NavigationPermissionMode, NavigationItem } from "../types.js";
import {
  isNavigationItemHidden,
  isNavigationItemDisabled,
} from "./item-visibility.js";
import type { NavigationContext } from "./navigation-context.js";
import { asPermissionSet } from "./navigation-context.js";

export type FilterNavigationItemsOptions = {
  context?: NavigationContext;
  /** 권한 메타가 있는 항목을 컨텍스트와 교차 필터 */
  applyPermissions?: boolean;
  /** 기능 플래그 메타가 있는 항목을 컨텍스트와 교차 필터 */
  applyFeatureFlags?: boolean;
  /**
   * 필터 후 자식이 비면 부모 제거(재귀).
   * @default false
   */
  removeEmptyParents?: boolean;
};

function satisfiesKeys(
  required: readonly string[] | undefined,
  granted: ReadonlySet<string>,
  mode: NavigationPermissionMode | undefined,
): boolean {
  if (!required?.length) return true;
  const m: NavigationPermissionMode = mode ?? "all";
  if (m === "all") return required.every((k) => granted.has(k));
  return required.some((k) => granted.has(k));
}

function filterNode(
  item: NavigationItem,
  options: FilterNavigationItemsOptions,
): NavigationItem | null {
  const ctx = options.context;

  if (isNavigationItemHidden(item, ctx)) return null;

  if (options.applyPermissions && item.permissions?.length) {
    const granted = asPermissionSet(ctx?.permissions);
    if (!satisfiesKeys(item.permissions, granted, item.permissionMode)) return null;
  }

  if (options.applyFeatureFlags && item.featureFlags?.length) {
    const feats = asPermissionSet(ctx?.features);
    if (!satisfiesKeys(item.featureFlags, feats, item.featureMode)) return null;
  }

  const hadChildren = Boolean(item.children?.length);
  if (!hadChildren) return { ...item };

  const nextChildren = item.children!
    .map((c) => filterNode(c, options))
    .filter((c): c is NavigationItem => c !== null);

  if (options.removeEmptyParents && nextChildren.length === 0) {
    const hasPath = Boolean(item.path ?? item.href);
    if (!hasPath) return null;
    return { ...item, children: undefined };
  }

  return { ...item, children: nextChildren };
}

/**
 * predicate·권한·기능 플래그 메타를 반영한 불변 복사본.
 * (순수 함수 — 엔진 상태와 무관)
 */
export function filterNavigationItems(
  items: readonly NavigationItem[],
  options: FilterNavigationItemsOptions = {},
): NavigationItem[] {
  return items
    .map((i) => filterNode(i, options))
    .filter((i): i is NavigationItem => i !== null);
}

/**
 * `hidden`/`disabled` predicate만 적용한 복사본(권한·FF 없음).
 */
export function filterNavigationByVisibility(
  items: readonly NavigationItem[],
  context?: NavigationContext,
): NavigationItem[] {
  return filterNavigationItems(items, { context, applyPermissions: false, applyFeatureFlags: false });
}

/**
 * DFS로 첫 “접근 가능” 항목(숨김·비활성 아님, 구조적 장식 제외).
 */
export function findFirstAccessibleNavItem(
  items: readonly NavigationItem[],
  context?: NavigationContext,
): NavigationItem | undefined {
  for (const item of items) {
    if (isNavigationItemHidden(item, context)) continue;
    if (item.kind === "divider" || item.kind === "section") {
      if (item.children?.length) {
        const inner = findFirstAccessibleNavItem(item.children, context);
        if (inner) return inner;
      }
      continue;
    }
    if (!isNavigationItemDisabled(item, context)) return item;
    if (item.children?.length) {
      const inner = findFirstAccessibleNavItem(item.children, context);
      if (inner) return inner;
    }
  }
  return undefined;
}
