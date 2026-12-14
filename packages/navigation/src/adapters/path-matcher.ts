import { normalizePath, pathMatchesHref } from "../paths.js";
import { stripPathForMatch, type StripPathOptions } from "../paths-match.js";
import { getNavigationMatchPath } from "../item-path.js";
import type { NavigationItem, NavigationPathMatcherFn } from "../types.js";

export type { NavigationPathMatcherFn };

export type EffectivePathMatchOptions = StripPathOptions & {
  strategy?: "exact" | "prefix" | NavigationPathMatcherFn;
};

function normalizeForMatch(path: string, strip?: StripPathOptions): string {
  return normalizePath(stripPathForMatch(path, strip));
}

function resolveStrategy(
  item: NavigationItem,
  global?: EffectivePathMatchOptions,
): "exact" | "prefix" | NavigationPathMatcherFn {
  if (item.match?.strategy !== undefined) return item.match.strategy;
  if (global?.strategy !== undefined) return global.strategy;
  return item.exact ? "exact" : "prefix";
}

function resolveStripOptions(
  item: NavigationItem,
  global?: EffectivePathMatchOptions,
): StripPathOptions {
  return {
    ignoreQuery: global?.ignoreQuery ?? item.match?.ignoreQuery,
    ignoreHash: global?.ignoreHash ?? item.match?.ignoreHash,
  };
}

/**
 * 단일 후보 경로가 현재 경로와 매칭되는지.
 */
export function matchPathToCurrent(
  currentPathRaw: string,
  candidatePath: string,
  item: NavigationItem,
  options?: EffectivePathMatchOptions,
): boolean {
  const strip: StripPathOptions = {
    ignoreQuery: options?.ignoreQuery,
    ignoreHash: options?.ignoreHash,
  };
  const current = normalizeForMatch(currentPathRaw, strip);
  const candidate = normalizeForMatch(candidatePath, strip);
  const strategy = options?.strategy ?? "prefix";

  if (strategy === "exact") return current === candidate;
  if (strategy === "prefix") return pathMatchesHref(current, candidate, false);
  return strategy(current, candidate, item);
}

/**
 * 아이템의 `path`·`pathAliases`에 대해 현재 경로와 매칭 여부.
 */
export function matchNavigationItemToPath(
  item: NavigationItem,
  currentPathRaw: string,
  globalDefaults?: EffectivePathMatchOptions,
): boolean {
  if (item.external) return false;
  const primary = getNavigationMatchPath(item);
  const aliases = item.pathAliases ?? [];
  const paths = primary ? [primary, ...aliases] : [...aliases];
  if (!paths.length) return false;

  const strip = resolveStripOptions(item, globalDefaults);
  const strategy = resolveStrategy(item, globalDefaults);

  for (const p of paths) {
    if (matchPathToCurrent(currentPathRaw, p, item, { ...strip, strategy })) return true;
  }
  return false;
}

/**
 * 활성 후보 스코어링: 매칭된 경로 중 정규화 길이 최댓값. 없으면 `-1`.
 */
export function scoreNavigationItemMatch(
  item: NavigationItem,
  currentPathRaw: string,
  globalDefaults?: EffectivePathMatchOptions,
): number {
  if (item.external) return -1;
  const primary = getNavigationMatchPath(item);
  const aliases = item.pathAliases ?? [];
  const paths = primary ? [primary, ...aliases] : [...aliases];
  if (!paths.length) return -1;

  const strip = resolveStripOptions(item, globalDefaults);
  const strategy = resolveStrategy(item, globalDefaults);
  let best = -1;
  for (const p of paths) {
    if (matchPathToCurrent(currentPathRaw, p, item, { ...strip, strategy })) {
      const len = normalizeForMatch(p, strip).length;
      if (len > best) best = len;
    }
  }
  return best;
}
