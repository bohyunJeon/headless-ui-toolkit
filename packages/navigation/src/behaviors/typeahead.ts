import type { NavigationKeyEvent } from "../types.js";

export type TypeaheadCandidate = { id: string; label: string };

export type CreateNavigationTypeaheadOptions = {
  getCandidates: () => readonly TypeaheadCandidate[];
  onHighlight: (id: string) => void;
  /** 입력 버퍼 초기화 지연(ms). @default 600 */
  resetMs?: number;
  /** 대소문자 구분 없이 접두사 일치 */
  caseInsensitive?: boolean;
};

/**
 * 트리/메뉴 포커스가 있을 때 알파벳·숫자 키로 항목을 빠르게 찾는다.
 * `handleKeyDown`을 `createNavigation`의 키 처리 **앞** 또는 뒤에서 호출할지는 앱 정책에 따른다.
 * (앞: typeahead가 우선 소비; 뒤: 화살표 등 이후 잔여 키만 처리)
 */
export function createNavigationTypeahead(options: CreateNavigationTypeaheadOptions): {
  handleKeyDown: (e: NavigationKeyEvent) => boolean;
  reset: () => void;
} {
  let buffer = "";
  let timer: ReturnType<typeof setTimeout> | null = null;
  const resetMs = options.resetMs ?? 600;
  const ci = options.caseInsensitive !== false;

  const scheduleReset = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      buffer = "";
      timer = null;
    }, resetMs);
  };

  return {
    handleKeyDown: (e: NavigationKeyEvent) => {
      const key = e.key;
      if (key.length === 1 && key >= " " && key !== " ") {
        buffer += ci ? key.toLowerCase() : key;
        const q = ci ? buffer.toLowerCase() : buffer;
        const list = options.getCandidates();
        const hit = list.find((c) => {
          const lab = ci ? c.label.toLowerCase() : c.label;
          return lab.startsWith(q);
        });
        if (hit) {
          e.preventDefault();
          options.onHighlight(hit.id);
          scheduleReset();
          return true;
        }
        buffer = buffer.slice(0, -1);
        return false;
      }
      if (key === "Escape") {
        buffer = "";
        if (timer) clearTimeout(timer);
        timer = null;
        return false;
      }
      return false;
    },
    reset: () => {
      buffer = "";
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}
