/**
 * [Floating UI](https://floating-ui.com/) 등 **외부** `computePosition` 결과를 DOM에 반영할 때 사용합니다.
 * 이 패키지는 `@floating-ui/dom`에 의존하지 않습니다 — 앱에서 `computePosition`을 호출한 뒤 결과만 넘기면 됩니다.
 */

export type FloatingPositionStyle = {
  x: number;
  y: number;
  strategy?: "absolute" | "fixed";
};

/** `computePosition` 결과와 호환되는 최소 형태 */
export type FloatingUiCompatibleResult = FloatingPositionStyle & {
  placement?: string;
};

export function applyFloatingPosition(element: HTMLElement, pos: FloatingPositionStyle): void {
  const strategy = pos.strategy ?? "fixed";
  element.style.position = strategy;
  element.style.left = `${pos.x}px`;
  element.style.top = `${pos.y}px`;
  element.style.right = "auto";
  element.style.bottom = "auto";
  element.style.transform = "";
}

/** Floating UI가 반환하는 객체를 그대로 넘겨도 됩니다. */
export function applyFloatingUiResult(element: HTMLElement, result: FloatingUiCompatibleResult): void {
  applyFloatingPosition(element, result);
}

export type ComputePositionFn = (
  reference: Element,
  floating: HTMLElement,
  options?: unknown,
) => Promise<FloatingUiCompatibleResult>;

/**
 * 앱에서 주입한 `computePosition`(예: `@floating-ui/dom`의 `computePosition`)으로 위치를 맞춘 뒤 스타일을 적용합니다.
 */
export async function syncFloatingWithComputePosition(
  reference: Element,
  floating: HTMLElement,
  computePosition: ComputePositionFn,
  options?: unknown,
): Promise<FloatingUiCompatibleResult> {
  const result = await computePosition(reference, floating, options);
  applyFloatingUiResult(floating, result);
  return result;
}
