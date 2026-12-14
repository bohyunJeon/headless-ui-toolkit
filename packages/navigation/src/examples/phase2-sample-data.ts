import type { NavigationItem } from "../types.js";

/** 2단계 타입(섹션·구분선·권한 메타·alias·match) 시연용 */
export const PHASE2_SAMPLE_NAV_ITEMS: NavigationItem[] = [
  {
    id: "main",
    label: "메인",
    path: "/app",
    order: 0,
  },
  {
    id: "sec-workspace",
    kind: "section",
    label: "워크스페이스",
    groupTitle: "워크스페이스",
    order: 1,
    children: [
      {
        id: "projects",
        label: "프로젝트",
        path: "/app/projects",
        icon: "folder",
        badge: 3,
        permissions: ["project:read"],
        children: [
          { id: "proj-list", label: "목록", path: "/app/projects", order: 0 },
          {
            id: "proj-detail",
            label: "상세",
            /** 동적 세그먼트는 커스텀 matcher로 연결하는 예시 */
            path: "/app/projects/_placeholder",
            order: 1,
            match: {
              ignoreQuery: true,
              strategy: (cur, _cand, _item) =>
                /^\/app\/projects\/[^/]+$/.test(cur.split("?")[0]!.split("#")[0]!),
            },
          },
        ],
      },
      {
        id: "divider-1",
        kind: "divider",
        label: "",
      },
      {
        id: "billing",
        label: "결제",
        path: "/legacy/billing",
        pathAliases: ["/app/billing"],
        href: "/app/billing",
        featureFlags: ["billing"],
        order: 2,
      },
    ],
  },
];
