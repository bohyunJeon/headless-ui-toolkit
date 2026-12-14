import { matchPattern, parseQuery } from "@headless-ui-toolkit/router";
import { useCallback, useMemo } from "react";
import { usePlaygroundRouter } from "../playground-router-context.js";

export function RouterDemoPage() {
  const { router, fullPath, pathOnly } = usePlaygroundRouter();

  const matchDemo = useMemo(() => matchPattern("/demo/:id", pathOnly), [pathOnly]);
  const queryParsed = useMemo(() => {
    const q = fullPath.indexOf("?");
    return parseQuery(q >= 0 ? fullPath.slice(q) : "");
  }, [fullPath]);

  const push = useCallback((path: string) => router.push(path), [router]);
  const replace = useCallback((path: string) => router.replace(path), [router]);

  return (
    <div>
      <h1 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>Router (createRouter)</h1>
      <p style={{ fontSize: "0.85rem", color: "#555", marginBottom: "0.75rem" }}>
        <code>push</code> / <code>replace</code> · <code>matchPattern(&quot;/demo/:id&quot;, …)</code> ·{" "}
        <code>parseQuery</code>. 브라우저 뒤로가기와도 동기화됩니다.
      </p>
      <p
        style={{
          fontSize: "0.8rem",
          fontFamily: "ui-monospace, monospace",
          wordBreak: "break-all",
        }}
      >
        현재 경로: <code>{fullPath}</code>
      </p>
      <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.35rem" }}>
        <code>/demo/:id</code> 매칭:{" "}
        <code>{matchDemo ? JSON.stringify(matchDemo.params) : "null"}</code>
      </p>
      <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.75rem" }}>
        쿼리: <code>{JSON.stringify(queryParsed)}</code>
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button type="button" onClick={() => push("/demo")}>
          push /demo
        </button>
        <button type="button" onClick={() => push("/demo/42")}>
          push /demo/42
        </button>
        <button type="button" onClick={() => replace("/demo?q=hello")}>
          replace ?q=hello
        </button>
      </div>
    </div>
  );
}
