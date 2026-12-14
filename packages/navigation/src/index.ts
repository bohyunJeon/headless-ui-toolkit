/**
 * @headless-ui-toolkit/navigation — 모듈 배치
 *
 * - 루트: `create-navigation`, `types`, `paths`, 라우터 연동 진입
 * - `utils/`: 순수 필터·정렬·breadcrumb·검색 평탄화
 * - `adapters/`: 경로 매칭 고도화, persistence KV
 * - `behaviors/`: 사이드바 레이아웃·typeahead·포커스 복구(프레임워크 비의존 훅)
 *
 * React/Vue/Svelte: `get*Props`·`getItemMetadata`를 얇은 훅/컴포넌트로 감싸고,
 * DOM 이벤트(hover rail 등)는 behaviors + 로컬 어댑터에서만 처리한다.
 */
export type { RouteTreeNode } from "@headless-ui-toolkit/router";
export { listRoutePaths, walkRouteTree } from "@headless-ui-toolkit/router";
export { SAMPLE_NAV_ITEMS } from "./examples/sample-items.js";
export { PHASE2_SAMPLE_NAV_ITEMS } from "./examples/phase2-sample-data.js";
export { createNavigationRouterAdapter } from "./from-toolkit-router.js";
export { createNavigation } from "./create-navigation.js";
export {
  buildContentProps,
  buildDividerProps,
  buildItemProps,
  buildLinkProps,
  buildRootProps,
  buildSectionProps,
  buildTriggerProps,
  extractNavigationItemMetadata,
  primaryFocusable,
} from "./bindings.js";
export {
  getNavigationLinkTarget,
  getNavigationMatchPath,
  hasNavigationLink,
} from "./item-path.js";
export { normalizePath, pathMatchesHref } from "./paths.js";
export { stripPathForMatch, type StripPathOptions } from "./paths-match.js";
export {
  defaultMatchItemToPath,
  flattenItems,
  resolveActiveItemId,
  type FlatItem,
  type ResolveActiveItemOptions,
} from "./router-adapter.js";
export {
  matchNavigationItemToPath,
  matchPathToCurrent,
  scoreNavigationItemMatch,
  type EffectivePathMatchOptions,
} from "./adapters/path-matcher.js";
export {
  createMemoryNavigationPersistence,
  defaultNavigationPersistenceKey,
  loadNavigationSnapshot,
  mergeNavigationSnapshot,
  parseNavigationSnapshot,
  saveNavigationSnapshot,
  serializeNavigationSnapshot,
  type NavigationPersistenceAdapter,
  type NavigationPersistedSnapshot,
} from "./adapters/persistence.js";
export { createLocalStorageNavigationPersistence } from "./adapters/persistence-local-storage.js";
export {
  buildItemMaps,
  flattenAllItems,
  getAncestors,
  getVisibleFocusableIds,
  getVisibleItemsOrder,
  hasVisibleChildren,
  type ItemMaps,
} from "./tree-utils.js";
export {
  filterNavigationByVisibility,
  filterNavigationItems,
  findFirstAccessibleNavItem,
  type FilterNavigationItemsOptions,
} from "./utils/filter-navigation.js";
export { sortNavigationSiblings, sortNavigationTreeDeep } from "./utils/sort-navigation.js";
export { buildNavigationBreadcrumb, type BuildBreadcrumbOptions } from "./utils/breadcrumb.js";
export {
  filterNavigationSearchEntries,
  flattenNavigationForSearch,
  type NavigationSearchEntry,
} from "./utils/flatten-for-command.js";
export { getNavigationChildrenOf, getTopLevelNavigationItems } from "./utils/top-nav-helpers.js";
export {
  getMobileDrawerSearchSource,
  suggestMobileDrawerInitialFocusId,
  type MobileDrawerNavModel,
} from "./utils/mobile-drawer-helpers.js";
export { asPermissionSet, type NavigationContext } from "./utils/navigation-context.js";
export {
  isNavigationItemDisabled,
  isNavigationItemHidden,
  isNavigationStructuralNode,
} from "./utils/item-visibility.js";
export {
  createSidebarLayoutState,
  type CreateSidebarLayoutStateOptions,
  type SidebarLayoutState,
} from "./behaviors/sidebar-state.js";
export { createNavigationTypeahead, type TypeaheadCandidate } from "./behaviors/typeahead.js";
export { createRailHoverExpandIntent } from "./behaviors/rail-hover-intent.js";
export {
  captureNavigationFocus,
  shouldRestoreNavigationFocus,
  type NavigationFocusRestoreHandle,
  type RestoreNavigationFocusOptions,
} from "./behaviors/focus-restore.js";
export type {
  CreateNavigationOptions,
  NavigationA11yMode,
  NavigationContentProps,
  NavigationController,
  NavigationDisabledFocusPolicy,
  NavigationDividerProps,
  NavigationExpandMode,
  NavigationItem,
  NavigationItemMetadata,
  NavigationItemProps,
  NavigationKeyEvent,
  NavigationLinkProps,
  NavigationLiveAnnouncement,
  NavigationOrientation,
  NavigationPathMatchConfig,
  NavigationPathMatcherFn,
  NavigationPermissionMode,
  NavigationRootProps,
  NavigationRouterAdapter,
  NavigationSectionProps,
  NavigationState,
  NavigationSubscription,
  NavigationTriggerProps,
  NavigationVisibilityInput,
} from "./types.js";
