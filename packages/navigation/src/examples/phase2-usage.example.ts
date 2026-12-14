/**
 * 실행 예가 아니라 “붙이는 순서” 참고용 스케치.
 * 실제 앱에서는 라우터·스토어와 연결한다.
 */
import { createNavigation } from "../create-navigation.js";
import {
  createMemoryNavigationPersistence,
  defaultNavigationPersistenceKey,
  mergeNavigationSnapshot,
} from "../adapters/persistence.js";
import { resolveActiveItemId } from "../router-adapter.js";
import { matchNavigationItemToPath } from "../adapters/path-matcher.js";
import { buildNavigationBreadcrumb } from "../utils/breadcrumb.js";
import {
  filterNavigationItems,
  findFirstAccessibleNavItem,
} from "../utils/filter-navigation.js";
import { sortNavigationTreeDeep } from "../utils/sort-navigation.js";
import { flattenNavigationForSearch, filterNavigationSearchEntries } from "../utils/flatten-for-command.js";
import { createSidebarLayoutState } from "../behaviors/sidebar-state.js";
import { PHASE2_SAMPLE_NAV_ITEMS } from "./phase2-sample-data.js";

export function demoPhase2Pipeline() {
  const ctx = { permissions: new Set(["project:read"]), features: new Set(["billing"]) };

  const filtered = filterNavigationItems(PHASE2_SAMPLE_NAV_ITEMS, {
    context: ctx,
    applyPermissions: true,
    applyFeatureFlags: true,
    removeEmptyParents: true,
  });

  const sorted = sortNavigationTreeDeep(filtered);

  const path = "/app/projects/acme?utm=1#pane";
  const activeId = resolveActiveItemId(sorted, path, {
    getCurrentPath: () => path,
    pathMatchDefaults: { ignoreQuery: true, ignoreHash: true },
  });

  const crumbs = buildNavigationBreadcrumb(sorted, activeId, { context: ctx });

  const search = filterNavigationSearchEntries(flattenNavigationForSearch(sorted, ctx), "프로");

  const adapter = createMemoryNavigationPersistence();
  const key = defaultNavigationPersistenceKey("sidebar-main");
  mergeNavigationSnapshot(adapter, key, {
    expandedIds: ["projects"],
    selectedId: activeId,
    sidebarCollapsed: false,
  });

  const sidebar = createSidebarLayoutState({
    persistence: { adapter, key },
  });
  sidebar.hydrateFromPersistence();

  const nav = createNavigation({
    items: sorted,
    router: {
      getCurrentPath: () => path,
      pathMatchDefaults: { ignoreQuery: true, ignoreHash: true },
    },
    visibilityContext: ctx,
    expandMode: "multiple",
  });

  const first = findFirstAccessibleNavItem(sorted, ctx);

  return {
    filteredIds: filtered.map((i) => i.id),
    activeId,
    crumbLabels: crumbs.map((c) => c.label),
    searchIds: search.map((e) => e.item.id),
    sidebarCollapsed: sidebar.getState().collapsed,
    navActive: nav.getState().activeId,
    firstAccessibleId: first?.id,
  };
}

export function demoMatcherOnItem() {
  const billing = PHASE2_SAMPLE_NAV_ITEMS[1]?.children?.find((c) => c.id === "billing");
  if (!billing) return false;
  return matchNavigationItemToPath(billing, "/app/billing", { ignoreQuery: true });
}
