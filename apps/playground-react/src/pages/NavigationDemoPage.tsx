import { buildNavigationBreadcrumb } from "@headless-ui-toolkit/navigation";
import { useMemo } from "react";
import { PLAYGROUND_NAV_ITEMS } from "../playground-nav-items.js";
import { usePlaygroundRouter } from "../playground-router-context.js";

export function NavigationDemoPage() {
  const { pathOnly, router } = usePlaygroundRouter();

  const activeId = useMemo(() => {
    const flat: typeof PLAYGROUND_NAV_ITEMS = [];
    const walk = (nodes: typeof PLAYGROUND_NAV_ITEMS) => {
      for (const n of nodes) {
        flat.push(n);
        if (n.children?.length) walk(n.children);
      }
    };
    walk(PLAYGROUND_NAV_ITEMS);
    for (const item of flat) {
      if (!item.path) continue;
      const p = item.path;
      if (item.exact ? pathOnly === p : pathOnly === p || pathOnly.startsWith(`${p}/`)) {
        return item.id;
      }
    }
    return null;
  }, [pathOnly]);

  const crumbs = useMemo(
    () => buildNavigationBreadcrumb(PLAYGROUND_NAV_ITEMS, activeId, { excludeDecorative: true }),
    [activeId],
  );

  const body =
    pathOnly === "/playground/nav/items" ? (
      <p>이 경로는 사이드바의 <strong>항목 예시</strong>와 동일한 URL로, 활성 상태가 트리에 반영됩니다.</p>
    ) : pathOnly === "/playground/nav/about" ? (
      <p>
        <code>@headless-ui-toolkit/navigation</code>은 DOM·스타일 없이 상태·ARIA props만 제공합니다. 스타일은 이
        플레이그라운드 CSS를 참고하세요.
      </p>
    ) : (
      <p>
        Navigation 패키지 데모 페이지입니다. 하위 항목으로 이동해 보세요. 브레드크럼은{" "}
        <code>buildNavigationBreadcrumb</code>으로 계산했습니다.
      </p>
    );

  return (
    <div>
      <h1 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>Navigation</h1>
      <p style={{ fontSize: "0.85rem", color: "#555", marginBottom: "0.75rem" }}>
        현재 <code>pathname</code>: <code>{pathOnly}</code>
      </p>
      <nav aria-label="breadcrumb" style={{ fontSize: "0.85rem", marginBottom: "1rem" }}>
        {crumbs.length ? (
          <ol style={{ display: "flex", flexWrap: "wrap", gap: 8, listStyle: "none", padding: 0, margin: 0 }}>
            {crumbs.map((c, i) => (
              <li key={c.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {i > 0 ? <span aria-hidden="true">/</span> : null}
                {c.path ? (
                  <a
                    href={c.path}
                    onClick={(e) => {
                      e.preventDefault();
                      router.push(c.path!);
                    }}
                  >
                    {c.label}
                  </a>
                ) : (
                  <span>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <span style={{ color: "#888" }}>(브레드크럼 없음)</span>
        )}
      </nav>
      {body}
    </div>
  );
}
