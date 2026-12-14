/**
 * HTML5 Constraint Validation API를 루트 요소 기준으로 적용합니다.
 * 다이얼로그뿐 아니라 섹션·드로어·모달·페이지 블록 등 임의 컨테이너에 사용할 수 있습니다.
 */

/** `root`가 `<form>`이면 그 폼만, 아니면 하위 모든 `<form>`을 DOM 순서대로 검사합니다. */
export function reportFormsValidity(root: HTMLElement): boolean {
  const forms: HTMLFormElement[] =
    root instanceof HTMLFormElement ? [root] : Array.from(root.querySelectorAll("form"));
  for (const form of forms) {
    if (!form.checkValidity()) {
      form.reportValidity();
      return false;
    }
  }
  return true;
}

/**
 * `root` 안에서 `<form>`에 속하지 않은 `input` / `select` / `textarea`만 검사합니다.
 * (`<form>` 안 컨트롤은 `reportFormsValidity`에서 처리 — 중복 방지.)
 */
export function reportStandaloneFormControlsValidity(root: HTMLElement): boolean {
  const controls = root.querySelectorAll("input, select, textarea");
  for (const el of controls) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) {
      continue;
    }
    if (el.closest("form")) continue;
    if (!el.willValidate) continue;
    if (!el.checkValidity()) {
      el.reportValidity();
      return false;
    }
  }
  return true;
}

/** 폼 검사 후, 폼 밖에 둔 컨트롤까지 순서대로 HTML5 제약 검사. */
export function reportHtmlConstraintValidity(root: HTMLElement): boolean {
  if (!reportFormsValidity(root)) return false;
  if (!reportStandaloneFormControlsValidity(root)) return false;
  return true;
}
