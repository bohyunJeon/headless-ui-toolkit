export type StripPathOptions = {
  /** 쿼리(`?`) 이후 제거 */
  ignoreQuery?: boolean;
  /** 해시(`#`) 이후 제거 */
  ignoreHash?: boolean;
};

/**
 * pathname 비교 전 경로 정규화. URL 전체 문자열에도 사용 가능(파싱 없이 문자열 절단).
 * SSR·테스트에서 동일 규칙을 쓰기 위해 DOM에 의존하지 않는다.
 */
export function stripPathForMatch(path: string, options?: StripPathOptions): string {
  let s = path.trim();
  if (options?.ignoreHash) {
    const hash = s.indexOf("#");
    if (hash >= 0) s = s.slice(0, hash);
  }
  if (options?.ignoreQuery) {
    const q = s.indexOf("?");
    if (q >= 0) s = s.slice(0, q);
  }
  return s;
}
