import { getNavigationLinkTarget, hasNavigationLink } from "./item-path.js";
import {
  isNavigationItemDisabled,
  isNavigationItemHidden,
  isNavigationStructuralNode,
} from "./utils/item-visibility.js";
import type { NavigationContext } from "./utils/navigation-context.js";
import type {
  NavigationA11yMode,
  NavigationContentProps,
  NavigationDividerProps,
  NavigationItem,
  NavigationItemMetadata,
  NavigationItemProps,
  NavigationKeyEvent,
  NavigationLinkProps,
  NavigationOrientation,
  NavigationRootProps,
  NavigationSectionProps,
  NavigationState,
  NavigationTriggerProps,
} from "./types.js";

export type BindingsConfig = {
  instanceId: string;
  a11yMode: NavigationA11yMode;
  orientation: NavigationOrientation;
  collapsible: boolean;
  onKeyDown: (e: NavigationKeyEvent) => void;
  /** 루트 `<nav>`에 쓸 접근 가능 이름(선택) */
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

function panelId(instanceId: string, itemId: string): string {
  return `${instanceId}-panel-${itemId}`;
}

function triggerId(instanceId: string, itemId: string): string {
  return `${instanceId}-trigger-${itemId}`;
}

function linkId(instanceId: string, itemId: string): string {
  return `${instanceId}-link-${itemId}`;
}

function sectionDomId(instanceId: string, itemId: string): string {
  return `${instanceId}-section-${itemId}`;
}

function dividerDomId(instanceId: string, itemId: string): string {
  return `${instanceId}-divider-${itemId}`;
}

/**
 * React/Vue/Svelte 래퍼: `getItemMetadata`와 함께 slot/children 바인딩에 사용.
 * 코어는 렌더하지 않고 메타만 통일해 노출한다.
 */
export function extractNavigationItemMetadata(
  item: NavigationItem,
  ctx?: NavigationContext,
): NavigationItemMetadata {
  const kind = item.kind ?? "item";
  return {
    id: item.id,
    label: item.label,
    groupTitle: item.groupTitle,
    kind,
    icon: item.icon,
    badge: item.badge,
    order: item.order,
    sectionId: item.sectionId,
    external: item.external,
    disabled: isNavigationItemDisabled(item, ctx),
    hidden: isNavigationItemHidden(item, ctx),
  };
}

export function buildSectionProps(input: {
  item: NavigationItem;
  instanceId: string;
  orientation?: NavigationOrientation;
}): NavigationSectionProps {
  const { item, instanceId } = input;
  return {
    id: sectionDomId(instanceId, item.id),
    role: "presentation",
    "aria-orientation": input.orientation === "horizontal" ? "horizontal" : "vertical",
    "data-nav-section": item.id,
  };
}

export function buildDividerProps(input: {
  item: NavigationItem;
  instanceId: string;
  orientation?: NavigationOrientation;
}): NavigationDividerProps {
  const { item, instanceId } = input;
  return {
    id: dividerDomId(instanceId, item.id),
    role: "separator",
    "aria-orientation": input.orientation === "horizontal" ? "horizontal" : "vertical",
    "data-nav-divider": item.id,
  };
}

export function primaryFocusable(
  item: NavigationItem,
  a11yMode: NavigationA11yMode,
  ctx?: NavigationContext,
): "link" | "trigger" | "item" {
  if (item.kind === "divider" || item.kind === "section") return "item";
  if (a11yMode === "tree") return "item";
  const hasChildren = Boolean(
    item.children?.some((c) => !isNavigationItemHidden(c, ctx)),
  );
  if (hasNavigationLink(item) && isNavigationStructuralNode(item)) return "link";
  if (hasChildren) return "trigger";
  return "item";
}

export function buildRootProps(cfg: BindingsConfig): NavigationRootProps {
  const base: NavigationRootProps = {
    id: cfg.instanceId,
    onKeyDown: cfg.onKeyDown,
    "data-navigation-root": "",
    "aria-orientation": cfg.orientation,
  };
  if (cfg.a11yMode === "tree") {
    base.role = "tree";
  } else if (cfg.a11yMode === "menubar") {
    base.role = "menubar";
  } else {
    base.role = "navigation";
  }
  if (cfg.ariaLabel) base["aria-label"] = cfg.ariaLabel;
  if (cfg.ariaLabelledBy) base["aria-labelledby"] = cfg.ariaLabelledBy;
  return base;
}

function itemDepth(id: string, parentId: Map<string, string | null>): number {
  let d = 1;
  let cur = parentId.get(id) ?? null;
  while (cur) {
    d += 1;
    cur = parentId.get(cur) ?? null;
  }
  return d;
}

export function buildItemProps(input: {
  item: NavigationItem;
  state: NavigationState;
  a11yMode: NavigationA11yMode;
  orientation: NavigationOrientation;
  instanceId: string;
  parentId: Map<string, string | null>;
  hasChildren: boolean;
  expanded: boolean;
  collapsible: boolean;
  visibilityContext?: NavigationContext;
}): NavigationItemProps {
  const { item, state, a11yMode, hasChildren, expanded, collapsible, visibilityContext } = input;
  const active = state.activeId === item.id;
  const selected = state.selectedId === item.id;
  const focused = state.focusedId === item.id;

  if (item.kind === "divider") {
    return {
      id: dividerDomId(input.instanceId, item.id),
      role: "separator",
      "data-nav-item": item.id,
      "aria-orientation": input.orientation === "horizontal" ? "horizontal" : "vertical",
      "data-state": "inactive",
      "data-selected": "false",
      "data-focused": focused ? "true" : "false",
    };
  }

  if (item.kind === "section") {
    return {
      id: `${input.instanceId}-item-${item.id}`,
      role: "presentation",
      "data-nav-item": item.id,
      "data-state": active ? "active" : "inactive",
      "data-selected": selected ? "true" : "false",
      "data-focused": focused ? "true" : "false",
    };
  }

  const props: NavigationItemProps = {
    id: `${input.instanceId}-item-${item.id}`,
    "data-nav-item": item.id,
    "data-state": active ? "active" : "inactive",
    "data-selected": selected ? "true" : "false",
    "data-focused": focused ? "true" : "false",
  };

  if (isNavigationItemDisabled(item, visibilityContext)) {
    props["aria-disabled"] = true;
  }

  if (a11yMode === "tree") {
    props.role = props.role ?? "treeitem";
    props["aria-level"] = itemDepth(item.id, input.parentId);
    props.tabIndex = state.focusedId === item.id ? 0 : -1;
    if (hasChildren) {
      props["aria-expanded"] = !collapsible ? true : expanded;
    }
  } else if (a11yMode === "menubar") {
    props.role = "menuitem";
    props.tabIndex = state.focusedId === item.id ? 0 : -1;
    if (hasChildren) {
      props["aria-expanded"] = !collapsible ? true : expanded;
      props["aria-haspopup"] = "menu";
    }
  } else {
    props.role = props.role ?? "none";
    if (hasChildren) {
      props["aria-expanded"] = !collapsible ? true : expanded;
    }
    const focus = primaryFocusable(item, a11yMode, visibilityContext);
    if (focus === "item") {
      props.tabIndex = state.focusedId === item.id ? 0 : -1;
    }
  }

  if (hasChildren) {
    props["data-expanded"] = expanded ? "true" : "false";
  }

  return props;
}

export function buildTriggerProps(input: {
  item: NavigationItem;
  state: NavigationState;
  instanceId: string;
  hasChildren: boolean;
  expanded: boolean;
  collapsible: boolean;
  a11yMode: NavigationA11yMode;
  visibilityContext?: NavigationContext;
}): NavigationTriggerProps {
  const { item, state, instanceId, hasChildren, expanded, collapsible, a11yMode, visibilityContext } =
    input;
  const focus = primaryFocusable(item, a11yMode, visibilityContext);
  const tabIndex =
    a11yMode !== "tree" && state.focusedId === item.id && focus === "trigger" ? 0 : -1;
  const dis = isNavigationItemDisabled(item, visibilityContext);

  return {
    type: "button",
    id: triggerId(instanceId, item.id),
    "aria-expanded": !hasChildren ? false : !collapsible ? true : expanded,
    "aria-controls": panelId(instanceId, item.id),
    tabIndex,
    disabled: Boolean(dis) || !hasChildren,
    "data-nav-trigger": item.id,
    ...(dis ? { "aria-disabled": true as const } : {}),
  };
}

export function buildContentProps(input: {
  item: NavigationItem;
  instanceId: string;
  hasChildren: boolean;
  expanded: boolean;
  collapsible: boolean;
}): NavigationContentProps {
  const { item, instanceId, hasChildren, expanded, collapsible } = input;
  const open = hasChildren && (!collapsible || expanded);
  return {
    id: panelId(instanceId, item.id),
    role: "group",
    "aria-labelledby": triggerId(instanceId, item.id),
    hidden: !open,
    "data-nav-content": item.id,
  };
}

export function buildLinkProps(input: {
  item: NavigationItem;
  state: NavigationState;
  instanceId: string;
  a11yMode: NavigationA11yMode;
  visibilityContext?: NavigationContext;
}): NavigationLinkProps {
  const { item, state, instanceId, a11yMode, visibilityContext } = input;
  const focus = primaryFocusable(item, a11yMode, visibilityContext);
  const tabIndex =
    a11yMode !== "tree" && state.focusedId === item.id && focus === "link" ? 0 : -1;
  const active = state.activeId === item.id;

  const target = getNavigationLinkTarget(item, visibilityContext);

  const props: NavigationLinkProps = {
    id: linkId(instanceId, item.id),
    tabIndex,
    "data-nav-link": item.id,
    ...(isNavigationItemDisabled(item, visibilityContext)
      ? { "aria-disabled": true as const }
      : {}),
  };

  if (target !== undefined) {
    props.href = target;
  }

  if (item.external && target && !isNavigationItemDisabled(item, visibilityContext)) {
    props.target = "_blank";
    props.rel = "noopener noreferrer";
  }

  if (target && !isNavigationItemDisabled(item, visibilityContext) && active) {
    props["aria-current"] = "page";
  }

  return props;
}
