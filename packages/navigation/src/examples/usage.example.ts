/**
 * 사용 예시(실행용이 아니라 import·복붙 참고용).
 *
 * ```ts
 * import { createRouter } from "@headless-ui-toolkit/router";
 * import {
 *   createNavigation,
 *   createNavigationRouterAdapter,
 *   SAMPLE_NAV_ITEMS,
 * } from "@headless-ui-toolkit/navigation";
 *
 * const r = createRouter();
 * const nav = createNavigation({
 *   items: SAMPLE_NAV_ITEMS,
 *   router: createNavigationRouterAdapter(r),
 * });
 * r.subscribe(() => nav.syncWithRoute());
 * ```
 */
import { createNavigation } from "../create-navigation.js";
import type { NavigationController, NavigationRouterAdapter } from "../types.js";
import { SAMPLE_NAV_ITEMS } from "./sample-items.js";

export function demoNavigationWithMemoryRouter(
  currentPath: () => string,
): NavigationController {
  const router: NavigationRouterAdapter = {
    getCurrentPath: currentPath,
    navigate: (to: string) => {
      // 앱에서는 history.pushState, router.push 등으로 교체
      void to;
    },
  };

  return createNavigation({
    items: SAMPLE_NAV_ITEMS,
    router,
    ariaLabel: "사이트",
    defaultExpandedIds: ["docs"],
    a11yMode: "nav",
  });
}
