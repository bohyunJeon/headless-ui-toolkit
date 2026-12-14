import { createFocusTrap, onEscape, type EscapeCleanup, reportHtmlConstraintValidity } from "@headless-ui-toolkit/core";

export type DialogCloseOptions = {
  /** `true`이면 검증·`onBeforeClose`를 건너뜁니다 (저장 완료 후 닫기 등). */
  force?: boolean;
};

export type DialogController = {
  open: () => void;
  close: (options?: DialogCloseOptions) => void;
  toggle: () => void;
  isOpen: () => boolean;
  destroy: () => void;
};

const BACKDROP_Z = 2147483646;
const CONTENT_Z = 2147483647;

/** `reportFormsValidity`와 동일. 기존 import 경로용 별칭. */
export { reportFormsValidity as reportDialogFormsValidity } from "@headless-ui-toolkit/core";
/** `reportHtmlConstraintValidity`와 동일. 기존 import 경로용 별칭. */
export { reportHtmlConstraintValidity as reportDialogConstraintValidity } from "@headless-ui-toolkit/core";

function createAutoBackdrop(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("data-part", "backdrop");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = [
    "position:fixed",
    "inset:0",
    `z-index:${BACKDROP_Z}`,
    "background:rgba(0,0,0,0.45)",
    "pointer-events:auto",
  ].join(";");
  return el;
}

export type DialogOptions = {
  /**
   * `HTMLDialogElement` 또는 `role="dialog"` 등을 쓰는 패널 루트.
   * **`<dialog>`가 아닐 때** 열림·닫힘에 맞춰 `content.hidden`을 갱신합니다(`createDisclosure`와 동일).
   * 초기 마크업에 `hidden`이 있어도 열릴 때 해제되므로, 그대로 두면 패널은 숨겨진 채로 백드롭만 보이는 문제를 막습니다.
   */
  content: HTMLElement;
  trigger?: HTMLElement | null;
  closeOnEscape?: boolean;
  /**
   * `false` — 백드롭 없음.
   * `HTMLElement` — 직접 만든 오버레이(콘텐츠와 같은 부모 안에서 형제로 두는 것을 권장).
   * 생략 — 풀뷰포트 딤 레이어를 자동 생성·삽입합니다 (`<dialog>`가 아닐 때만).
   */
  backdrop?: HTMLElement | false;
  /** 백드롭 클릭 시 닫기. 기본 `true`. `backdrop: false`면 무시. */
  closeOnBackdropClick?: boolean;
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * 닫기 직전(ESC·백드롭·`close()`·`toggle`)에 HTML5 제약 검사를 합니다.
   * 콘텐츠 안의 모든 `<form>`에 대해 `checkValidity`/`reportValidity`를 실행한 뒤,
   * `<form>` 밖에 둔 `input`/`select`/`textarea`도 같은 방식으로 검사합니다 (`reportHtmlConstraintValidity`).
   * 실패 시 닫지 않고 브라우저 기본 힌트와 포커스가 갑니다.
   */
  validateFormsOnClose?: boolean;
  /**
   * 닫기를 허용할지 결정합니다. `false`(또는 `Promise<false>`)이면 닫히지 않습니다.
   * `validateFormsOnClose`가 먼저 통과한 뒤 호출됩니다. `<form>` 없이도 여기서 임의 검증을 넣을 수 있습니다.
   */
  onBeforeClose?: () => boolean | Promise<boolean>;
};

export function createDialog(options: DialogOptions): DialogController {
  const { content, trigger } = options;
  const closeOnEscape = options.closeOnEscape !== false;
  const closeOnBackdropClick = options.closeOnBackdropClick !== false;
  const validateFormsOnClose = options.validateFormsOnClose === true;
  let open = options.initialOpen ?? false;

  const trap = createFocusTrap(content, { returnFocus: true });
  let escapeCleanup: EscapeCleanup | null = null;

  const isDialogEl = typeof HTMLDialogElement !== "undefined" && content instanceof HTMLDialogElement;

  let autoBackdropEl: HTMLElement | null = null;
  let savedContentZIndex = "";
  let savedContentPosition = "";
  let contentStackingTouched = false;

  const onBackdropClick = (e: MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    trySetOpen(false);
  };

  function resolveBackdrop(): HTMLElement | null {
    if (isDialogEl || options.backdrop === false) return null;
    if (options.backdrop instanceof HTMLElement) return options.backdrop;
    if (!autoBackdropEl) autoBackdropEl = createAutoBackdrop();
    return autoBackdropEl;
  }

  function isOwnedBackdrop(): boolean {
    return !isDialogEl && options.backdrop !== false && !(options.backdrop instanceof HTMLElement);
  }

  function attachOwnedBackdropIfNeeded() {
    if (!isOwnedBackdrop()) return;
    const b = resolveBackdrop();
    if (!b || b.parentNode) return;
    const parent = content.parentNode;
    if (parent) parent.insertBefore(b, content);
  }

  function applyContentStacking(active: boolean) {
    const b = resolveBackdrop();
    if (!b) {
      if (contentStackingTouched) {
        content.style.zIndex = savedContentZIndex;
        content.style.position = savedContentPosition;
        contentStackingTouched = false;
      }
      return;
    }
    if (active) {
      if (!contentStackingTouched) {
        savedContentZIndex = content.style.zIndex;
        savedContentPosition = content.style.position;
        contentStackingTouched = true;
      }
      content.style.zIndex = String(CONTENT_Z);
      if (typeof getComputedStyle !== "undefined") {
        const pos = getComputedStyle(content).position;
        if (pos === "static") content.style.position = "fixed";
      } else if (!content.style.position) {
        content.style.position = "fixed";
      }
    } else if (contentStackingTouched) {
      content.style.zIndex = savedContentZIndex;
      content.style.position = savedContentPosition;
      contentStackingTouched = false;
    }
  }

  function syncBackdropDom() {
    const b = resolveBackdrop();
    if (!b) {
      applyContentStacking(false);
      return;
    }
    attachOwnedBackdropIfNeeded();
    b.setAttribute("data-state", open ? "open" : "closed");
    b.style.display = open ? "" : "none";
    b.setAttribute("aria-hidden", "true");
    b.removeEventListener("click", onBackdropClick);
    if (closeOnBackdropClick && open) b.addEventListener("click", onBackdropClick);
    applyContentStacking(open);
  }

  const applyDom = () => {
    content.setAttribute("data-state", open ? "open" : "closed");
    if (!isDialogEl) {
      content.hidden = !open;
      content.setAttribute("aria-hidden", open ? "false" : "true");
      if (!content.getAttribute("role")) content.setAttribute("role", "dialog");
    }
    trigger?.setAttribute("aria-expanded", String(open));
    trigger?.setAttribute("data-state", open ? "open" : "closed");
    if (!isDialogEl) syncBackdropDom();
    else applyContentStacking(false);
  };

  const syncFocus = () => {
    if (open) {
      if (isDialogEl) {
        (content as HTMLDialogElement).showModal();
        escapeCleanup?.();
        escapeCleanup = closeOnEscape
          ? onEscape(() => {
              trySetOpen(false);
            })
          : null;
      } else {
        attachOwnedBackdropIfNeeded();
        trap.activate();
        escapeCleanup?.();
        escapeCleanup = closeOnEscape
          ? onEscape(() => {
              trySetOpen(false);
            })
          : null;
      }
    } else {
      escapeCleanup?.();
      escapeCleanup = null;
      if (isDialogEl) {
        (content as HTMLDialogElement).close();
      } else {
        trap.deactivate();
      }
    }
  };

  function canClose(): boolean | Promise<boolean> {
    if (validateFormsOnClose && !reportHtmlConstraintValidity(content)) {
      return false;
    }
    const hook = options.onBeforeClose;
    if (!hook) return true;
    return hook();
  }

  function applyOpenState(next: boolean) {
    if (open === next) return;
    open = next;
    applyDom();
    syncFocus();
    options.onOpenChange?.(open);
  }

  function trySetOpen(next: boolean, forceClose = false) {
    if (next) {
      applyOpenState(true);
      return;
    }
    if (forceClose) {
      applyOpenState(false);
      return;
    }
    const result = canClose();
    if (result instanceof Promise) {
      void result.then((ok) => {
        if (ok) applyOpenState(false);
      });
    } else if (result) {
      applyOpenState(false);
    }
  }

  applyDom();
  if (open) syncFocus();

  const onTriggerClick = () => {
    trySetOpen(!open);
  };

  trigger?.addEventListener("click", onTriggerClick);

  return {
    open: () => trySetOpen(true),
    close: (closeOpts?: DialogCloseOptions) => trySetOpen(false, closeOpts?.force === true),
    toggle: () => (open ? trySetOpen(false) : trySetOpen(true)),
    isOpen: () => open,
    destroy() {
      trigger?.removeEventListener("click", onTriggerClick);
      escapeCleanup?.();
      const b = resolveBackdrop();
      if (b) b.removeEventListener("click", onBackdropClick);
      if (open && !isDialogEl) trap.deactivate();
      if (contentStackingTouched) {
        content.style.zIndex = savedContentZIndex;
        content.style.position = savedContentPosition;
        contentStackingTouched = false;
      }
      if (isOwnedBackdrop() && autoBackdropEl?.parentNode) {
        autoBackdropEl.parentNode.removeChild(autoBackdropEl);
      }
      autoBackdropEl = null;
    },
  };
}
