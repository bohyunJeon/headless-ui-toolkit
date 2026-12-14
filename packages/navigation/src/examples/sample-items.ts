import type { NavigationItem } from "../types.js";

/** 플레이그라운드·문서용 예시 트리(LNB/문서 사이드바에 재사용 가능한 형태) */
export const SAMPLE_NAV_ITEMS: NavigationItem[] = [
  {
    id: "home",
    label: "홈",
    path: "/",
  },
  {
    id: "docs",
    label: "문서",
    path: "/docs",
    children: [
      { id: "docs-intro", label: "소개", path: "/docs/intro" },
      {
        id: "docs-guides",
        label: "가이드",
        path: "/docs/guides",
        children: [
          { id: "docs-guides-a11y", label: "접근성", path: "/docs/guides/a11y" },
          {
            id: "docs-guides-router",
            label: "라우팅",
            path: "/docs/guides/router",
            exact: true,
          },
        ],
      },
    ],
  },
  {
    id: "settings",
    label: "설정",
    path: "/settings",
    children: [
      { id: "settings-profile", label: "프로필", path: "/settings/profile" },
      {
        id: "settings-billing",
        label: "결제",
        path: "/settings/billing",
        disabled: true,
      },
    ],
  },
  {
    id: "external",
    label: "외부 사이트",
    path: "https://example.com",
    external: true,
  },
];
