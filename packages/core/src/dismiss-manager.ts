import { getDocument } from "./dom-adapter.js";
import { onEscape, type EscapeCleanup } from "./a11y/escape.js";

export type DismissReason = "escape" | "outside";

export type DismissManagerOptions = {
  /** 이 요소들 **안**의 클릭은 바깥 클릭으로 보지 않습니다 */
  rootElements: readonly HTMLElement[];
  onDismiss: (reason: DismissReason, event?: Event) => void;
  /** 기본 `true` */
  escape?: boolean;
  /** 기본 `true` — `pointerdown` 캡처 단계 */
  outsidePointer?: boolean;
};

export type DismissManager = {
  activate: () => void;
  deactivate: () => void;
  destroy: () => void;
};

/**
 * Escape·바깥 포인터를 한 번에 등록/해제합니다. 오버레이·드롭다운 닫기에 사용합니다.
 */
export function createDismissManager(options: DismissManagerOptions): DismissManager {
  let escapeCleanup: EscapeCleanup | null = null;
  let outsideCleanup: (() => void) | null = null;
  let active = false;

  const teardown = () => {
    escapeCleanup?.();
    escapeCleanup = null;
    outsideCleanup?.();
    outsideCleanup = null;
    active = false;
  };

  const activate = () => {
    if (active) return;
    active = true;
    if (options.escape !== false) {
      escapeCleanup = onEscape((e) => options.onDismiss("escape", e));
    }
    if (options.outsidePointer !== false) {
      outsideCleanup = attachOutsidePointerDown(options.rootElements, (e) =>
        options.onDismiss("outside", e),
      );
    }
  };

  const deactivate = () => {
    if (!active) return;
    teardown();
  };

  return {
    activate,
    deactivate,
    destroy: teardown,
  };
}

/**
 * `pointerdown` 캡처 단계에서 `rootElements` 밖을 누르면 `callback`을 호출합니다.
 * SSR 환경에서는 리스너를 붙이지 않고 noop cleanup을 반환합니다.
 */
export function attachOutsidePointerDown(
  rootElements: readonly HTMLElement[],
  callback: (event: PointerEvent) => void,
): () => void {
  const doc = getDocument();
  if (!doc) {
    return () => {};
  }

  const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Node | null;
    if (!target) return;
    for (const el of rootElements) {
      if (el.contains(target)) return;
    }
    callback(event);
  };

  doc.addEventListener("pointerdown", onPointerDown, true);
  return () => {
    doc.removeEventListener("pointerdown", onPointerDown, true);
  };
}
