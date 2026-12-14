/**
 * 권한·기능 플래그·앱별 컨텍스트를 내비 필터/ predicate에 넘기는 최소 단위.
 * 실제 권한/FF 엔진은 소비 앱 책임 — 여기서는 집합·레코드만 다룬다.
 */
export type NavigationContext = {
  /** 사용자(또는 세션)이 보유한 권한 키 */
  permissions?: ReadonlySet<string> | readonly string[];
  /** 활성화된 기능 키 */
  features?: ReadonlySet<string> | readonly string[];
  /** predicate·커스텀 matcher 등에 전달할 임의 값(SSO-safe: 직렬화하지 않음) */
  env?: Record<string, unknown>;
};

export function asPermissionSet(
  input: ReadonlySet<string> | readonly string[] | undefined,
): ReadonlySet<string> {
  if (!input) return new Set();
  return input instanceof Set ? input : new Set(input);
}
