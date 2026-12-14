import { PlaygroundLayout } from "./PlaygroundLayout.js";
import { PlaygroundRouterProvider, usePlaygroundRouter } from "./playground-router-context.js";
import { DemosPage } from "./pages/DemosPage.js";
import { HomePage } from "./pages/HomePage.js";
import { NavigationDemoPage } from "./pages/NavigationDemoPage.js";
import { RouterDemoPage } from "./pages/RouterDemoPage.js";

function normalizePath(pathOnly: string): string {
  const t = pathOnly.trim();
  const noTrail = t.length > 1 && t.endsWith("/") ? t.slice(0, -1) : t;
  return noTrail || "/";
}

function PlaygroundRoutes() {
  const { pathOnly } = usePlaygroundRouter();
  const p = normalizePath(pathOnly);

  if (p === "/" || p === "/playground") return <HomePage />;
  if (p === "/playground/demos") return <DemosPage />;
  if (p === "/playground/router") return <RouterDemoPage />;
  if (p.startsWith("/playground/nav")) return <NavigationDemoPage />;
  return <HomePage />;
}

export function App() {
  return (
    <PlaygroundRouterProvider>
      <PlaygroundLayout>
        <PlaygroundRoutes />
      </PlaygroundLayout>
    </PlaygroundRouterProvider>
  );
}
