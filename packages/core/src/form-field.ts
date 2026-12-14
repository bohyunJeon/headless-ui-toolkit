/**
 * 헤드리스 폼 필드용 id·ARIA 연결 헬퍼. 스타일은 제품 CSS, 검증 메시지는 마크업/앱이 담당합니다.
 */

export type FormFieldIds = {
  controlId: string;
  labelId: string;
  descriptionId: string;
  errorId: string;
};

/** 접두어로 `id` 묶음을 만듭니다. 한 화면에 여러 필드일 때 `prefix`를 고유하게 주세요. */
export function createFormFieldIds(prefix: string): FormFieldIds {
  const base = prefix.trim().replace(/\s+/g, "-") || "field";
  return {
    controlId: `${base}-control`,
    labelId: `${base}-label`,
    descriptionId: `${base}-description`,
    errorId: `${base}-error`,
  };
}

/** `aria-describedby`를 `ids`로 덮어씁니다(빈 배열이면 제거). */
export function setAriaDescribedBy(control: HTMLElement, ids: readonly string[]): void {
  const merged = [...new Set(ids.filter(Boolean))];
  if (merged.length === 0) {
    control.removeAttribute("aria-describedby");
  } else {
    control.setAttribute("aria-describedby", merged.join(" "));
  }
}

export function setFieldInvalid(control: HTMLElement, invalid: boolean): void {
  if (invalid) {
    control.setAttribute("aria-invalid", "true");
  } else {
    control.removeAttribute("aria-invalid");
  }
}

/** 기존 `aria-describedby`에 id를 추가·제거합니다(덮어쓰지 않음). */
export function mergeAriaDescribedBy(
  control: HTMLElement,
  merge: { add?: readonly string[]; remove?: readonly string[] },
): void {
  const existing = control.getAttribute("aria-describedby")?.split(/\s+/).filter(Boolean) ?? [];
  const next = new Set(existing);
  merge.remove?.forEach((id) => next.delete(id));
  merge.add?.forEach((id) => next.add(id));
  setAriaDescribedBy(control, [...next]);
}

/**
 * 고유 `id` 문자열을 생성합니다(바닐라·테스트용). React 18은 `useId` 사용을 권장합니다.
 */
export function createIdGenerator(prefix: string): () => string {
  let n = 0;
  const base = prefix.trim().replace(/\s+/g, "-") || "id";
  return () => {
    n += 1;
    return `${base}-${n}`;
  };
}
