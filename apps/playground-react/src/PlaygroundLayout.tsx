import {
  createNavigation,
  createNavigationRouterAdapter,
  type NavigationController,
  type NavigationItem,
} from "@headless-ui-toolkit/navigation";
import { useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { PLAYGROUND_NAV_ITEMS } from "./playground-nav-items.js";
import { usePlaygroundRouter } from "./playground-router-context.js";

function NavEntry({ item, nav }: { item: NavigationItem; nav: NavigationController }) {
  const kids = item.children?.filter((c) => !c.hidden) ?? [];
  if (kids.length) {
    return (
      <>
        <div {...nav.getItemProps(item.id)} style={{ marginBottom: 6 }}>
          <button
            type="button"
            {...nav.getTriggerProps(item.id)}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "6px 8px",
              border: "1px solid #ddd",
              borderRadius: 6,
              background: "#fafafa",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
          >
            {item.label}
          </button>
        </div>
        <div {...nav.getContentProps(item.id)}>
          <ul style={{ listStyle: "none", paddingLeft: 10, margin: "0 0 8px 0" }}>
            {kids.map((c) => (
              <li key={c.id} style={{ marginBottom: 4 }}>
                <NavEntry item={c} nav={nav} />
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }
  if (!item.path) return null;
  const link = nav.getLinkProps(item.id);
  return (
    <div {...nav.getItemProps(item.id)}>
      <a
        {...link}
        onClick={(e) => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            nav.select(item.id);
          }
        }}
        style={{
          display: "block",
          padding: "6px 8px",
          borderRadius: 6,
          textDecoration: "none",
          color: "#0b57d0",
          fontSize: "0.85rem",
          border: "1px solid transparent",
        }}
      >
        {item.label}
      </a>
    </div>
  );
}

export function PlaygroundLayout({ children }: { children: ReactNode }) {
  const { router, pathOnly } = usePlaygroundRouter();
  const [, setNavTick] = useState(0);

  const nav = useMemo(() => {
    return createNavigation({
      items: PLAYGROUND_NAV_ITEMS,
      router: {
        ...createNavigationRouterAdapter(router),
        pathMatchDefaults: { ignoreQuery: true },
      },
      a11yMode: "tree",
      id: "pg-shell-nav",
      ariaLabel: "플레이그라운드 페이지",
      defaultExpandedIds: ["pg-nav-group"],
      collapsible: true,
      multiple: true,
    });
  }, [router]);

  useEffect(() => nav.subscribe(() => setNavTick((n) => n + 1)), [nav]);

  useLayoutEffect(() => {
    nav.syncWithRoute();
  }, [nav, pathOnly]);

  useEffect(() => () => nav.destroy(), [nav]);

  const rootProps = nav.getRootProps();

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          borderRight: "1px solid #e0e0e0",
          padding: "1rem 0.75rem",
          background: "#f8f9fa",
        }}
      >
        <p style={{ fontSize: "0.75rem", color: "#666", margin: "0 0 0.75rem 0.25rem" }}>메뉴</p>
        <nav {...rootProps} style={{ outline: "none" }}>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PLAYGROUND_NAV_ITEMS.map((item) => (
              <li key={item.id} style={{ marginBottom: 8 }}>
                <NavEntry item={item} nav={nav} />
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: "1.5rem", maxWidth: 720 }}>{children}</main>
    </div>
  );
}
