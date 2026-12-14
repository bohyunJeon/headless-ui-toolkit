import type { NavigationItem } from "@headless-ui-toolkit/navigation";

/** History `pathname` 기준 — `createRouter`와 동일 */
export const PLAYGROUND_NAV_ITEMS: NavigationItem[] = [
  { id: "pg-home", label: "홈", path: "/playground", pathAliases: ["/"] },
  { id: "pg-demos", label: "컴포넌트 데모", path: "/playground/demos" },
  { id: "pg-router", label: "Router", path: "/playground/router" },
  {
    id: "pg-nav-group",
    label: "Navigation",
    children: [
      { id: "pg-nav-overview", label: "개요", path: "/playground/nav", exact: true },
      { id: "pg-nav-items", label: "항목 예시", path: "/playground/nav/items" },
      { id: "pg-nav-about", label: "라이브러리 노트", path: "/playground/nav/about" },
    ],
  },
];
