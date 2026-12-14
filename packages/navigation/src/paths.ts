/** 경로 비교용 정규화(선행 슬래시 유지, 끝 슬래시 제거, 루트는 `/`) */
export function normalizePath(path: string): string {
  const t = path.trim();
  if (t === "" || t === "/") return "/";
  const withLead = t.startsWith("/") ? t : `/${t}`;
  const noTrail = withLead.replace(/\/+$/, "");
  return noTrail === "" ? "/" : noTrail;
}

/**
 * `exact`이면 완전 일치, 아니면 prefix 일치(자식 경로는 `/` 경계로 구분).
 */
export function pathMatchesHref(
  currentPath: string,
  href: string,
  exact: boolean | undefined,
): boolean {
  const c = normalizePath(currentPath);
  const h = normalizePath(href);
  if (exact) return c === h;
  if (c === h) return true;
  if (h === "/") return true;
  return c.startsWith(`${h}/`);
}
