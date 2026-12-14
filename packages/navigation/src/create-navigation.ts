import {
  buildContentProps,
  buildDividerProps,
  buildItemProps,
  buildLinkProps,
  buildRootProps,
  buildSectionProps,
  buildTriggerProps,
  extractNavigationItemMetadata,
} from "./bindings.js";
import { getNavigationLinkTarget } from "./item-path.js";
import { loadNavigationSnapshot, mergeNavigationSnapshot } from "./adapters/persistence.js";
import { resolveActiveItemId } from "./router-adapter.js";
import {
  buildItemMaps,
  flattenAllItems,
  getAncestors,
  getVisibleFocusableIds,
  getVisibleItemsOrder,
  hasVisibleChildren,
} from "./tree-utils.js";
import { isNavigationItemDisabled, isNavigationItemHidden } from "./utils/item-visibility.js";
import type { NavigationContext } from "./utils/navigation-context.js";
import type {
  CreateNavigationOptions,
  NavigationController,
  NavigationItem,
  NavigationItemMetadata,
  NavigationKeyEvent,
  NavigationLiveAnnouncement,
  NavigationState,
  NavigationSubscription,
} from "./types.js";

function randomId(): string {
  return `nav-${Math.random().toString(36).slice(2, 10)}`;
}

function cloneState(
  activeId: string | null,
  selectedId: string | null,
  focusedId: string | null,
  expandedIds: Set<string>,
): NavigationState {
  return {
    activeId,
    selectedId,
    focusedId,
    expandedIds: new Set(expandedIds),
  };
}

/**
 * 프레임워크 비의존 내비게이션 엔진: 트리 상태·라우트 active·키보드·ARIA 바인딩 props를 한곳에서 제공한다.
 * DOM은 붙이지 않으며, `get*Props` / `handleKeyDown`을 각 뷰 레이어에 연결하면 된다.
 */
export function createNavigation(options: CreateNavigationOptions): NavigationController {
  const instanceId = options.id ?? randomId();
  const collapsible = options.collapsible !== false;
  const multiple =
    options.expandMode === "single"
      ? false
      : options.expandMode === "multiple"
        ? true
        : options.multiple !== false;
  const a11yMode = options.a11yMode ?? "nav";
  const orientation = options.orientation ?? "vertical";
  const disabledFocusPolicy = options.disabledFocusPolicy ?? "skip";
  const autoExpandActiveAncestors = options.autoExpandActiveAncestors !== false;
  const preferManualCollapse = Boolean(options.preferManualCollapse);

  const items = options.items;
  const router = options.router;

  let visibilityContext: NavigationContext | undefined = options.visibilityContext;

  let maps = buildItemMaps(items, visibilityContext);
  let activeId: string | null = null;
  let selectedId: string | null = null;
  let focusedId: string | null = null;
  const expandedIds = new Set<string>();
  const manualCollapsedIds = new Set<string>(options.manualCollapsedIds ?? []);

  let lastAnnouncement: NavigationLiveAnnouncement | null = null;

  const listeners = new Set<() => void>();

  function persistNavigationState() {
    const p = options.persistence;
    if (!p) return;
    mergeNavigationSnapshot(p.adapter, p.key, {
      expandedIds: [...expandedIds],
      selectedId,
    });
  }

  const notify = () => {
    for (const l of listeners) l();
    options.onStateChange?.(getState());
  };

  const roots = () => items.filter((i) => !isNavigationItemHidden(i, visibilityContext));

  function reindex() {
    maps = buildItemMaps(items, visibilityContext);
  }

  function getState(): NavigationState {
    return cloneState(activeId, selectedId, focusedId, expandedIds);
  }

  const subscribe = (listener: () => void): NavigationSubscription => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  function rootSiblingIds(): string[] {
    return roots().map((r) => r.id);
  }

  function isExpanded(id: string): boolean {
    const item = maps.byId.get(id);
    if (!item || !hasVisibleChildren(item, visibilityContext)) return false;
    if (!collapsible) return true;
    return expandedIds.has(id);
  }

  function expand(id: string) {
    const item = maps.byId.get(id);
    if (!item || !hasVisibleChildren(item, visibilityContext) || !collapsible) return;
    manualCollapsedIds.delete(id);
    if (!multiple) {
      const parent = maps.parentId.get(id) ?? null;
      if (parent !== null) {
        const sibs = maps.childrenIds.get(parent) ?? [];
        for (const sid of sibs) {
          if (sid !== id) expandedIds.delete(sid);
        }
      } else {
        for (const rid of rootSiblingIds()) {
          if (rid !== id) expandedIds.delete(rid);
        }
      }
    }
    expandedIds.add(id);
    notify();
    persistNavigationState();
  }

  function collapse(id: string) {
    if (!collapsible) return;
    expandedIds.delete(id);
    if (preferManualCollapse) manualCollapsedIds.add(id);
    notify();
    persistNavigationState();
  }

  function toggle(id: string) {
    if (!collapsible) return;
    if (expandedIds.has(id)) collapse(id);
    else expand(id);
  }

  function setFocused(id: string | null) {
    if (id !== null) {
      const item = maps.byId.get(id);
      if (!item || isNavigationItemHidden(item, visibilityContext)) return;
      if (disabledFocusPolicy === "skip" && isNavigationItemDisabled(item, visibilityContext)) {
        return;
      }
    }
    focusedId = id;
    notify();
  }

  function setSelected(id: string | null) {
    if (id !== null) {
      const item = maps.byId.get(id);
      if (!item || isNavigationItemHidden(item, visibilityContext)) return;
    }
    selectedId = id;
    notify();
    persistNavigationState();
  }

  function setVisibilityContext(ctx: NavigationContext | undefined) {
    visibilityContext = ctx;
    reindex();
    if (router) syncWithRoute();
    else notify();
  }

  function markManuallyCollapsed(id: string, collapsed: boolean) {
    if (collapsed) manualCollapsedIds.add(id);
    else manualCollapsedIds.delete(id);
    notify();
  }

  function visibleFocusableIds(): string[] {
    return getVisibleFocusableIds(
      roots(),
      expandedIds,
      collapsible,
      visibilityContext,
      disabledFocusPolicy,
    );
  }

  function moveFocusToIndex(nextIndex: number) {
    const ids = visibleFocusableIds();
    if (!ids.length) return;
    const idx = Math.max(0, Math.min(ids.length - 1, nextIndex));
    setFocused(ids[idx]!);
  }

  function moveFocusNext() {
    const ids = visibleFocusableIds();
    if (!ids.length) return;
    const cur = focusedId ? ids.indexOf(focusedId) : -1;
    if (cur < 0) {
      moveFocusToIndex(0);
      return;
    }
    if (cur < ids.length - 1) moveFocusToIndex(cur + 1);
  }

  function moveFocusPrev() {
    const ids = visibleFocusableIds();
    if (!ids.length) return;
    const cur = focusedId ? ids.indexOf(focusedId) : ids.length;
    if (cur > 0) moveFocusToIndex(cur - 1);
  }

  function moveFocusFirst() {
    moveFocusToIndex(0);
  }

  function moveFocusLast() {
    const ids = visibleFocusableIds();
    moveFocusToIndex(ids.length - 1);
  }

  function moveFocusParent() {
    if (!focusedId) return;
    const p = maps.parentId.get(focusedId);
    if (p) setFocused(p);
  }

  function moveFocusChild() {
    if (!focusedId) return;
    const item = maps.byId.get(focusedId);
    if (!item || !hasVisibleChildren(item, visibilityContext)) return;
    if (collapsible && !expandedIds.has(focusedId)) expand(focusedId);
    const kids = maps.childrenIds.get(focusedId) ?? [];
    const first = kids.find((cid) => {
      const c = maps.byId.get(cid);
      return (
        c &&
        !isNavigationItemHidden(c, visibilityContext) &&
        (disabledFocusPolicy === "allow" || !isNavigationItemDisabled(c, visibilityContext))
      );
    });
    if (first) setFocused(first);
  }

  function select(id: string) {
    const item = maps.byId.get(id);
    if (!item || isNavigationItemHidden(item, visibilityContext) || isNavigationItemDisabled(item, visibilityContext))
      return;
    selectedId = id;
    const to = getNavigationLinkTarget(item, visibilityContext);
    if (to && !item.external && router?.navigate) {
      router.navigate(to);
    }
    notify();
    persistNavigationState();
  }

  function expandAncestorsOf(id: string | null) {
    if (!id || !collapsible || !autoExpandActiveAncestors) return;
    for (const a of getAncestors(id, maps.parentId)) {
      if (preferManualCollapse && manualCollapsedIds.has(a)) continue;
      expandedIds.add(a);
    }
  }

  function syncWithRoute() {
    if (!router) return;
    const path = router.getCurrentPath();
    activeId = resolveActiveItemId(items, path, router, {
      visibilityContext,
      pathMatchDefaults: router.pathMatchDefaults,
    });
    expandAncestorsOf(activeId);
    notify();
    persistNavigationState();
  }

  function applyDefaultExpanded() {
    if (options.defaultExpandedIds) {
      for (const id of options.defaultExpandedIds) {
        if (maps.byId.has(id)) expandedIds.add(id);
      }
    }
  }

  function applyPersistedState() {
    const p = options.persistence;
    if (!p) return;
    const snap = loadNavigationSnapshot(p.adapter, p.key);
    if (snap?.expandedIds?.length) {
      for (const id of snap.expandedIds) {
        if (maps.byId.has(id)) expandedIds.add(id);
      }
    }
    if (
      snap?.selectedId !== undefined &&
      snap.selectedId !== null &&
      maps.byId.has(snap.selectedId)
    ) {
      selectedId = snap.selectedId;
    }
  }

  function snapshot(): NavigationState {
    return getState();
  }

  function handleKeyDown(e: NavigationKeyEvent) {
    if (e.defaultPrevented) return;
    const key = e.key;
    const ids = visibleFocusableIds();
    if (!ids.length) return;

    const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

    if (focusedId === null) {
      if (key === nextKey || key === "Home") {
        e.preventDefault();
        moveFocusToIndex(0);
        return;
      }
      if (key === prevKey || key === "End") {
        e.preventDefault();
        moveFocusToIndex(ids.length - 1);
        return;
      }
    }

    const current = focusedId;

    switch (key) {
      case "ArrowDown":
      case "ArrowUp":
      case "ArrowLeft":
      case "ArrowRight": {
        if (orientation === "vertical" && (key === "ArrowDown" || key === "ArrowUp")) {
          e.preventDefault();
          if (key === "ArrowDown") moveFocusNext();
          else moveFocusPrev();
          break;
        }
        if (orientation === "vertical" && (key === "ArrowRight" || key === "ArrowLeft")) {
          if (!current) break;
          e.preventDefault();
          const item = maps.byId.get(current);
          const branch = hasVisibleChildren(item, visibilityContext);
          if (key === "ArrowRight") {
            if (branch && collapsible && !expandedIds.has(current)) {
              expand(current);
              break;
            }
            if (branch && (!collapsible || expandedIds.has(current))) {
              moveFocusChild();
            }
            break;
          }
          if (key === "ArrowLeft") {
            if (collapsible && expandedIds.has(current)) {
              collapse(current);
              break;
            }
            moveFocusParent();
          }
          break;
        }
        if (orientation === "horizontal" && (key === "ArrowLeft" || key === "ArrowRight")) {
          e.preventDefault();
          if (key === "ArrowRight") moveFocusNext();
          else moveFocusPrev();
          break;
        }
        if (orientation === "horizontal" && (key === "ArrowDown" || key === "ArrowUp")) {
          if (!current) break;
          e.preventDefault();
          const item = maps.byId.get(current);
          const branch = hasVisibleChildren(item, visibilityContext);
          if (key === "ArrowDown") {
            if (branch && collapsible && !expandedIds.has(current)) {
              expand(current);
              break;
            }
            if (branch && (!collapsible || expandedIds.has(current))) {
              moveFocusChild();
            }
            break;
          }
          if (key === "ArrowUp") {
            if (collapsible && expandedIds.has(current)) {
              collapse(current);
              break;
            }
            moveFocusParent();
          }
          break;
        }
        break;
      }
      case "Home": {
        e.preventDefault();
        moveFocusFirst();
        break;
      }
      case "End": {
        e.preventDefault();
        moveFocusLast();
        break;
      }
      case "Enter":
      case " ": {
        if (!current) break;
        e.preventDefault();
        const item = maps.byId.get(current);
        if (!item) break;
        if (hasVisibleChildren(item, visibilityContext) && collapsible) {
          toggle(current);
        } else {
          select(current);
        }
        break;
      }
      default:
        break;
    }
  }

  const bindingCfg = {
    instanceId,
    a11yMode,
    orientation,
    collapsible,
    onKeyDown: handleKeyDown,
    ariaLabel: options.ariaLabel,
    ariaLabelledBy: options.ariaLabelledBy,
  };

  function mergeOverrides<T extends Record<string, unknown>>(
    base: T,
    overrides?: Partial<T>,
  ): T {
    return { ...base, ...overrides } as T;
  }

  function getItemOrThrow(id: string): NavigationItem {
    const item = maps.byId.get(id);
    if (!item) {
      throw new Error(`createNavigation: unknown item id "${id}"`);
    }
    return item;
  }

  function announceForScreenReader(
    message: string,
    politeness?: NavigationLiveAnnouncement["politeness"],
  ) {
    lastAnnouncement = { message, politeness };
    options.onLiveAnnouncement?.(lastAnnouncement);
    notify();
  }

  const api: NavigationController = {
    getState,
    subscribe,
    setFocused,
    setSelected,
    setVisibilityContext,
    markManuallyCollapsed,
    expand,
    collapse,
    toggle,
    isExpanded: (id: string) => isExpanded(id),
    isActive: (id: string) => activeId === id,
    isSelected: (id: string) => selectedId === id,
    isFocused: (id: string) => focusedId === id,
    getItem: (id: string) => maps.byId.get(id),
    getVisibleItems: () =>
      getVisibleItemsOrder(roots(), expandedIds, collapsible, visibilityContext),
    getFlattenedItems: () => flattenAllItems(roots(), visibilityContext),
    moveFocusNext,
    moveFocusPrev,
    moveFocusFirst,
    moveFocusLast,
    moveFocusParent,
    moveFocusChild,
    select,
    syncWithRoute,
    getRootProps: (overrides) => mergeOverrides(buildRootProps(bindingCfg), overrides),
    getItemProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      const st = snapshot();
      const hasChildren = hasVisibleChildren(item, visibilityContext);
      const expanded = isExpanded(id);
      return mergeOverrides(
        buildItemProps({
          item,
          state: st,
          a11yMode,
          orientation,
          instanceId,
          parentId: maps.parentId,
          hasChildren,
          expanded,
          collapsible,
          visibilityContext,
        }),
        overrides,
      );
    },
    getTriggerProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      const st = snapshot();
      const hasChildren = hasVisibleChildren(item, visibilityContext);
      const expanded = isExpanded(id);
      return mergeOverrides(
        buildTriggerProps({
          item,
          state: st,
          instanceId,
          hasChildren,
          expanded,
          collapsible,
          a11yMode,
          visibilityContext,
        }),
        overrides,
      );
    },
    getContentProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      const hasChildren = hasVisibleChildren(item, visibilityContext);
      const expanded = isExpanded(id);
      return mergeOverrides(
        buildContentProps({
          item,
          instanceId,
          hasChildren,
          expanded,
          collapsible,
        }),
        overrides,
      );
    },
    getLinkProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      const st = snapshot();
      return mergeOverrides(
        buildLinkProps({ item, state: st, instanceId, a11yMode, visibilityContext }),
        overrides,
      );
    },
    getSectionProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      return mergeOverrides(
        buildSectionProps({ item, instanceId, orientation }),
        overrides,
      );
    },
    getDividerProps: (id, overrides) => {
      const item = getItemOrThrow(id);
      return mergeOverrides(
        buildDividerProps({ item, instanceId, orientation }),
        overrides,
      );
    },
    getItemMetadata: (id: string): NavigationItemMetadata => {
      const item = getItemOrThrow(id);
      return extractNavigationItemMetadata(item, visibilityContext);
    },
    handleKeyDown,
    announceForScreenReader,
    getLastLiveAnnouncement: () => lastAnnouncement,
    clearLiveAnnouncement: () => {
      lastAnnouncement = null;
    },
    destroy: () => {
      listeners.clear();
    },
  };

  applyDefaultExpanded();
  reindex();
  applyPersistedState();
  if (router) {
    syncWithRoute();
  } else {
    persistNavigationState();
  }

  return api;
}
