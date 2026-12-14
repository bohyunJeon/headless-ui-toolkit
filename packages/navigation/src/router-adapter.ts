import {
  matchNavigationItemToPath,
  scoreNavigationItemMatch,
} from "./adapters/path-matcher.js";
import type { EffectivePathMatchOptions } from "./adapters/path-matcher.js";
import { isNavigationItemHidden, isNavigationItemDisabled } from "./utils/item-visibility.js";
import type { NavigationContext } from "./utils/navigation-context.js";
import type { NavigationItem, NavigationRouterAdapter } from "./types.js";

export type ResolveActiveItemOptions = {
  visibilityContext?: NavigationContext;
  pathMatchDefaults?: EffectivePathMatchOptions;
};

/**
 * 단일 항목이 현재 경로와 매칭되는지(최장 후보 선정은 `resolveActiveItemId`에서 수행).
 */
export function defaultMatchItemToPath(
  item: NavigationItem,
  currentPath: string,
  globalDefaults?: EffectivePathMatchOptions,
  ctx?: NavigationContext,
): boolean {
  if (isNavigationItemHidden(item, ctx) || isNavigationItemDisabled(item, ctx)) return false;
  if (item.external) return false;
  return matchNavigationItemToPath(item, currentPath, globalDefaults);
}

function resolveIsActive(
  router: NavigationRouterAdapter | undefined,
  item: NavigationItem,
  currentPathRaw: string,
  ctx?: NavigationContext,
): boolean {
  if (router?.isActive) return router.isActive(item, currentPathRaw);
  const defaults = router?.pathMatchDefaults as EffectivePathMatchOptions | undefined;
  return defaultMatchItemToPath(item, currentPathRaw, defaults, ctx);
}

export type FlatItem = { item: NavigationItem; depth: number };

/**
 * DFS 순서로 펼친 목록(숨김 제외).
 */
export function flattenItems(
  items: readonly NavigationItem[],
  depth = 0,
  ctx?: NavigationContext,
): FlatItem[] {
  const out: FlatItem[] = [];
  for (const item of items) {
    if (isNavigationItemHidden(item, ctx)) continue;
    out.push({ item, depth });
    if (item.children?.length) {
      out.push(
        ...flattenItems(
          item.children.filter((c) => !isNavigationItemHidden(c, ctx)),
          depth + 1,
          ctx,
        ),
      );
    }
  }
  return out;
}

/**
 * 현재 경로에 대해 가장 잘 맞는(매칭 스코어가 최대인) 항목 id. 동점이면 DFS 상 먼저.
 */
export function resolveActiveItemId(
  items: readonly NavigationItem[],
  currentPath: string,
  router: NavigationRouterAdapter | undefined,
  options?: ResolveActiveItemOptions,
): string | null {
  const ctx = options?.visibilityContext;
  const defaults =
    options?.pathMatchDefaults ?? (router?.pathMatchDefaults as EffectivePathMatchOptions | undefined);
  const flat = flattenItems(items, 0, ctx);
  let best: { id: string; score: number; index: number } | null = null;

  for (let index = 0; index < flat.length; index++) {
    const { item } = flat[index]!;
    if (!resolveIsActive(router, item, currentPath, ctx)) continue;
    let score = scoreNavigationItemMatch(item, currentPath, defaults);
    if (score < 0) score = 0;
    if (!best || score > best.score || (score === best.score && index < best.index)) {
      best = { id: item.id, score, index };
    }
  }
  return best ? best.id : null;
}
