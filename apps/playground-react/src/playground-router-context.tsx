import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { createRouter, type Router } from "@headless-ui-toolkit/router";

export type PlaygroundRouterContextValue = {
  router: Router;
  fullPath: string;
  pathOnly: string;
};

const Ctx = createContext<PlaygroundRouterContextValue | null>(null);

export function PlaygroundRouterProvider({ children }: { children: ReactNode }) {
  const router = useMemo(() => {
    const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
    return createRouter(base ? { basePath: base } : undefined);
  }, []);
  const [fullPath, setFullPath] = useState(() =>
    typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "/",
  );

  useLayoutEffect(() => {
    setFullPath(router.getPath());
    return router.subscribe(() => setFullPath(router.getPath()));
  }, [router]);

  const pathOnly = useMemo(() => {
    const p = fullPath.split("?")[0] ?? "";
    return p || "/";
  }, [fullPath]);

  const value = useMemo(() => ({ router, fullPath, pathOnly }), [router, fullPath, pathOnly]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlaygroundRouter(): PlaygroundRouterContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("PlaygroundRouterProvider가 필요합니다.");
  return v;
}
