/**
 * 앱 라우트·사이트맵·내비가 **같이 참조하는** 트리 모델.
 * `createRouter` 등 History 유틸과 분리: 경로 문자열 조작이 아니라 “등록된 경로 트리”의 형태만 정의한다.
 */
export type RouteTreeNode = {
  id: string;
  /**
   * 매칭·기본 링크에 쓰는 경로(앱 pathname 또는 절대 URL).
   * 폴더-only(섹션 헤더) 노드는 생략할 수 있다.
   */
  path?: string;
  children?: RouteTreeNode[];
  /** 권한·기능 플래그 등 — 라우터 코어는 읽지 않음 */
  meta?: Record<string, unknown>;
};

export function walkRouteTree(
  nodes: readonly RouteTreeNode[],
  visit: (node: RouteTreeNode, ancestors: readonly RouteTreeNode[]) => void,
): void {
  const dfs = (ns: readonly RouteTreeNode[], ancestors: readonly RouteTreeNode[]) => {
    for (const node of ns) {
      visit(node, ancestors);
      if (node.children?.length) dfs(node.children, [...ancestors, node]);
    }
  };
  dfs(nodes, []);
}

/** DFS 순서로 `path`가 있는 노드의 경로 문자열 목록 */
export function listRoutePaths(nodes: readonly RouteTreeNode[]): string[] {
  const out: string[] = [];
  walkRouteTree(nodes, (n) => {
    if (n.path) out.push(n.path);
  });
  return out;
}
