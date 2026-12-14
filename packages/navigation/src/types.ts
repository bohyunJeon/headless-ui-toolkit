import type { RouteTreeNode } from "@headless-ui-toolkit/router";
import type { NavigationPersistenceAdapter } from "./adapters/persistence.js";
import type { StripPathOptions } from "./paths-match.js";
import type { NavigationContext } from "./utils/navigation-context.js";

/**
 * 동적 노출/비활성. boolean 또는 (아이템·앱 컨텍스트) predicate.
 */
export type NavigationVisibilityInput =
  | boolean
  | ((item: NavigationItem, ctx: NavigationContext) => boolean);

/**
 * 라우트 파라미터 등 동적 세그먼트 매칭은 소비 앱에서 이 함수로 연결한다.
 */
export type NavigationPathMatcherFn = (
  currentPath: string,
  candidatePath: string,
  item: NavigationItem,
) => boolean;

export type NavigationPathMatchConfig = {
  ignoreQuery?: boolean;
  ignoreHash?: boolean;
  /**
   * 기본은 `exact` 필드(`true` → exact, 아니면 prefix).
   * 지정 시 아이템 단위로 전략을 덮어쓴다.
   */
  strategy?: "exact" | "prefix" | NavigationPathMatcherFn;
};

export type NavigationItemKind = "item" | "group" | "section" | "divider";

export type NavigationPermissionMode = "all" | "any";

/**
 * `@headless-ui-toolkit/router`의 `RouteTreeNode`와 **동일 트리 모델**을 공유하고,
 * 내비 전용 표현 필드만 덧붙인다.
 */
export type NavigationItem = Omit<RouteTreeNode, "children"> & {
  label: string;
  /**
   * 링크 목적지가 `path`와 다를 때만 지정(드묾). SPA 이동·active 매칭의 기준은 `path`(및 `pathAliases`).
   */
  href?: string;
  children?: NavigationItem[];
  disabled?: NavigationVisibilityInput;
  hidden?: NavigationVisibilityInput;
  /**
   * @deprecated `match.strategy: "exact"` 권장. 호환을 위해 유지.
   */
  exact?: boolean;
  /** 외부 링크 — 라우트 기반 active 매칭에서 제외(기본) */
  external?: boolean;
  /** 프레임워크별 아이콘 슬롯(React 노드, Vue 컴포넌트 등) — 코어는 렌더하지 않음 */
  icon?: unknown;
  badge?: unknown;
  /** 정렬 메타(동일 부모 아래 `order` 오름차순, 미지정은 뒤로) */
  order?: number;
  /** 섹션 헤더·스크린리더용 보조 라벨 */
  groupTitle?: string;
  /**
   * UI/테스트 id 메타. 실제 DOM id는 `get*Props`가 만든다.
   */
  sectionId?: string;
  kind?: NavigationItemKind;
  /** active 매칭 시 `path` 외 동등 후보(리다이렉트·레거시 URL 등) */
  pathAliases?: readonly string[];
  /** 쿼리/해시 무시·전략·커스텀 matcher */
  match?: NavigationPathMatchConfig;
  /**
   * 필요 권한 키. `filterNavigationItems` 등에서 `NavigationContext.permissions`와 결합.
   */
  permissions?: readonly string[];
  permissionMode?: NavigationPermissionMode;
  /**
   * 필요 기능 플래그 키. `NavigationContext.features`와 결합.
   */
  featureFlags?: readonly string[];
  featureMode?: NavigationPermissionMode;
};

/**
 * 앱의 라우터/히스토리를 이 인터페이스로 감싼다.
 * `@headless-ui-toolkit/router`를 쓰면 `createNavigationRouterAdapter`로 연결할 수 있다.
 */
export type NavigationRouterAdapter = {
  getCurrentPath: () => string;
  navigate?: (to: string) => void;
  /**
   * 생략 시 `matchNavigationItemToPath` + 최장 경로 우선 규칙을 쓴다.
   */
  isActive?: (item: NavigationItem, currentPath: string) => boolean;
  /**
   * `isActive` 미지정 시 전역 기본(쿼리/해시 무시·전략 등).
   */
  pathMatchDefaults?: StripPathOptions & {
    strategy?: "exact" | "prefix" | NavigationPathMatcherFn;
  };
};

export type NavigationA11yMode = "nav" | "tree" | "menubar";

export type NavigationOrientation = "horizontal" | "vertical";

/** 비활성 항목에 포커스를 둘지(메뉴바 패턴 등) */
export type NavigationDisabledFocusPolicy = "skip" | "allow";

export type NavigationState = {
  activeId: string | null;
  selectedId: string | null;
  focusedId: string | null;
  expandedIds: ReadonlySet<string>;
};

export type NavigationExpandMode = "single" | "multiple";

/**
 * 스크린리더 라이브 영역 등 — 코어는 문자열만 생성·콜백만 호출.
 */
export type NavigationLiveAnnouncement = {
  message: string;
  politeness?: "polite" | "assertive";
};

export type CreateNavigationOptions = {
  items: NavigationItem[];
  router?: NavigationRouterAdapter;
  /** 초기 펼침 ID(비어 있으면 모두 접힌 상태에서 시작, `syncWithRoute`가 상위를 연다) */
  defaultExpandedIds?: Iterable<string>;
  /**
   * `false`면 트리를 항상 펼친 것으로 간주하고 expand/collapse/toggle은 무시한다.
   * @default true
   */
  collapsible?: boolean;
  /**
   * `multiple`과 동일 의미. 명시적 이름.
   * @default true
   */
  expandMode?: NavigationExpandMode;
  /**
   * `false`면 같은 부모 아래에서는 한 번에 하나의 자식 그룹만 펼친다.
   * @default true
   */
  multiple?: boolean;
  /** @default "nav" */
  a11yMode?: NavigationA11yMode;
  /** 트리·메뉴 키보드 화살표 축. @default "vertical" */
  orientation?: NavigationOrientation;
  /** @default "skip" */
  disabledFocusPolicy?: NavigationDisabledFocusPolicy;
  /**
   * 접근성 id 접두사(`aria-controls`, 패널 id 등). 없으면 내부에서 임의 문자열을 쓴다.
   */
  id?: string;
  /** 상태가 바뀔 때마다 호출(리렌더·동기화용) */
  onStateChange?: (state: NavigationState) => void;
  /** `getRootProps`에 전달할 접근 가능 이름(선택) */
  ariaLabel?: string;
  ariaLabelledBy?: string;
  /**
   * `hidden`/`disabled` predicate에 전달. 변경 시 `setVisibilityContext`로 갱신.
   */
  visibilityContext?: NavigationContext;
  /**
   * 라우트 동기화 시 활성 조상을 자동 펼침.
   * @default true
   */
  autoExpandActiveAncestors?: boolean;
  /**
   * 사용자가 접은 노드 id. `preferManualCollapse`와 함께 쓰면 동기화 시 재펼침하지 않음.
   */
  manualCollapsedIds?: ReadonlySet<string> | readonly string[];
  /**
   * `true`이면 `manualCollapsedIds`에 있는 조상은 `syncWithRoute`가 자동으로 펼치지 않는다.
   * @default false
   */
  preferManualCollapse?: boolean;
  /** 스크린리더 알림 훅(선택) */
  onLiveAnnouncement?: (a: NavigationLiveAnnouncement) => void;
  /**
   * `expandedIds`·`selectedId`를 어댑터에 저장(`mergeNavigationSnapshot` — sidebarCollapsed 등 다른 필드 유지).
   */
  persistence?: {
    adapter: NavigationPersistenceAdapter;
    key: string;
  };
};

export type NavigationSubscription = () => void;

/** 키보드 이벤트 최소 형태(테스트·크로스 환경용) */
export type NavigationKeyEvent = {
  key: string;
  defaultPrevented?: boolean;
  preventDefault(): void;
  stopPropagation?(): void;
};

export type NavigationRootProps = {
  id: string;
  role?: "tree" | "navigation" | "menubar";
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-orientation"?: "horizontal" | "vertical";
  onKeyDown?: (e: NavigationKeyEvent) => void;
  "data-navigation-root": "";
};

export type NavigationItemProps = {
  id: string;
  role?: "none" | "treeitem" | "presentation" | "menuitem" | "separator";
  tabIndex?: number;
  "aria-orientation"?: "horizontal" | "vertical";
  "aria-level"?: number;
  "aria-expanded"?: boolean | "true" | "false";
  "aria-haspopup"?: boolean | "true" | "false" | "menu";
  "aria-disabled"?: boolean | "true" | "false";
  "data-nav-item": string;
  "data-state"?: "active" | "inactive";
  "data-expanded"?: "true" | "false";
  "data-selected"?: "true" | "false";
  "data-focused"?: "true" | "false";
};

export type NavigationTriggerProps = {
  type?: "button";
  id: string;
  "aria-expanded": boolean | "true" | "false";
  "aria-controls": string;
  "aria-disabled"?: boolean | "true" | "false";
  tabIndex: number;
  disabled?: boolean;
  "data-nav-trigger": string;
};

export type NavigationContentProps = {
  id: string;
  role?: "group";
  "aria-labelledby"?: string;
  hidden?: boolean;
  "data-nav-content": string;
};

export type NavigationLinkProps = {
  id: string;
  href?: string;
  "aria-current"?: "page" | boolean | "true" | "false";
  "aria-disabled"?: boolean | "true" | "false";
  tabIndex: number;
  "data-nav-link": string;
  target?: "_blank";
  rel?: string;
};

/** 섹션/구분선 등 장식 노드용 메타(마크업은 소비자가 구성) */
export type NavigationSectionProps = {
  id: string;
  role?: "presentation" | "separator";
  "aria-orientation"?: "horizontal" | "vertical";
  "data-nav-section": string;
};

export type NavigationDividerProps = {
  id: string;
  role: "separator";
  "aria-orientation"?: "horizontal" | "vertical";
  "data-nav-divider": string;
};

export type NavigationController = {
  getState: () => NavigationState;
  subscribe: (listener: () => void) => NavigationSubscription;
  setFocused: (id: string | null) => void;
  setSelected: (id: string | null) => void;
  setVisibilityContext: (ctx: NavigationContext | undefined) => void;
  /** 사용자 수동 접기(선택). `preferManualCollapse`와 함께 사용 */
  markManuallyCollapsed: (id: string, collapsed: boolean) => void;
  expand: (id: string) => void;
  collapse: (id: string) => void;
  toggle: (id: string) => void;
  isExpanded: (id: string) => boolean;
  isActive: (id: string) => boolean;
  isSelected: (id: string) => boolean;
  isFocused: (id: string) => boolean;
  getItem: (id: string) => NavigationItem | undefined;
  getVisibleItems: () => NavigationItem[];
  getFlattenedItems: () => NavigationItem[];
  moveFocusNext: () => void;
  moveFocusPrev: () => void;
  moveFocusFirst: () => void;
  moveFocusLast: () => void;
  moveFocusParent: () => void;
  moveFocusChild: () => void;
  select: (id: string) => void;
  syncWithRoute: () => void;
  getRootProps: (overrides?: Partial<NavigationRootProps>) => NavigationRootProps;
  getItemProps: (id: string, overrides?: Partial<NavigationItemProps>) => NavigationItemProps;
  getTriggerProps: (id: string, overrides?: Partial<NavigationTriggerProps>) => NavigationTriggerProps;
  getContentProps: (id: string, overrides?: Partial<NavigationContentProps>) => NavigationContentProps;
  getLinkProps: (id: string, overrides?: Partial<NavigationLinkProps>) => NavigationLinkProps;
  getSectionProps: (id: string, overrides?: Partial<NavigationSectionProps>) => NavigationSectionProps;
  getDividerProps: (id: string, overrides?: Partial<NavigationDividerProps>) => NavigationDividerProps;
  /**
   * 라벨·배지 등 바인딩용 메타(프레임워크 래퍼에서 slot props로 전개).
   */
  getItemMetadata: (id: string) => NavigationItemMetadata;
  handleKeyDown: (e: NavigationKeyEvent) => void;
  /**
   * 라이브 리전에 붙일 메시지를 기록하고 `onLiveAnnouncement`가 있으면 호출.
   * 코어는 DOM을 만들지 않는다.
   */
  announceForScreenReader: (
    message: string,
    politeness?: NavigationLiveAnnouncement["politeness"],
  ) => void;
  getLastLiveAnnouncement: () => NavigationLiveAnnouncement | null;
  clearLiveAnnouncement: () => void;
  destroy: () => void;
};

export type NavigationItemMetadata = {
  id: string;
  label: string;
  groupTitle?: string;
  kind: NavigationItemKind;
  icon?: unknown;
  badge?: unknown;
  order?: number;
  sectionId?: string;
  external?: boolean;
  disabled: boolean;
  hidden: boolean;
};
