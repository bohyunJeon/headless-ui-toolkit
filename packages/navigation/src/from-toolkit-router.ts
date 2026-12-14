import type { Router } from "@headless-ui-toolkit/router";
import type { NavigationRouterAdapter } from "./types.js";

/**
 * `@headless-ui-toolkit/router`의 `Router`를 `NavigationRouterAdapter`로 감싼다.
 * 라우트 **데이터**는 `RouteTreeNode` / `NavigationItem` 트리를 쓰고, 여기서는 경로 읽기·이동만 연결한다.
 */
export function createNavigationRouterAdapter(
  router: Pick<Router, "getPath" | "push">,
): NavigationRouterAdapter {
  return {
    getCurrentPath: () => router.getPath(),
    navigate: (to) => router.push(to),
  };
}
