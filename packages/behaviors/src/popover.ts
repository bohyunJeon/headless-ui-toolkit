import {
  attachOutsidePointerDown,
  createFocusTrap,
  onEscape,
  type EscapeCleanup,
} from "@headless-ui-toolkit/core";

export type PopoverPlacement = "top" | "bottom" | "left" | "right";

export type PopoverController = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  destroy: () => void;
};

export type PopoverOptions = {
  trigger: HTMLElement;
  content: HTMLElement;
  initialOpen?: boolean;
  /** 기본 `true` */
  closeOnEscape?: boolean;
  /** 기본 `true` */
  closeOnOutsideClick?: boolean;
  /** 기본 `false` — Dialog보다 가벼운 패널에선 보통 끕니다. */
  trapFocus?: boolean;
  /**
   * 트리거 기준 패널 방향. 패널에 `data-placement`로 반영됩니다.
   * 실제 좌표·오프셋은 소비자 CSS(또는 별도 포지셔닝)로 잡습니다.
   * @default "bottom"
   */
  placement?: PopoverPlacement;
  onOpenChange?: (open: boolean) => void;
};

/** 트리거·패널. Escape·바깥 클릭, 선택적 포커스 트랩. `placement` → 패널 `data-placement`. */
export function createPopover(options: PopoverOptions): PopoverController {
  let open = options.initialOpen ?? false;
  const placement: PopoverPlacement = options.placement ?? "bottom";
  const closeOnEscape = options.closeOnEscape !== false;
  const closeOnOutsideClick = options.closeOnOutsideClick !== false;
  const trap =
    options.trapFocus === true
      ? createFocusTrap(options.content, { returnFocus: true })
      : null;

  let escapeCleanup: EscapeCleanup | null = null;
  let outsideCleanup: (() => void) | null = null;

  const apply = () => {
    options.trigger.setAttribute("aria-expanded", String(open));
    options.trigger.setAttribute("data-state", open ? "open" : "closed");
    options.content.setAttribute("data-state", open ? "open" : "closed");
    options.content.setAttribute("data-placement", placement);
    options.content.hidden = !open;
    options.content.setAttribute("aria-hidden", open ? "false" : "true");
  };

  const teardownDismissers = () => {
    escapeCleanup?.();
    escapeCleanup = null;
    outsideCleanup?.();
    outsideCleanup = null;
    trap?.deactivate();
  };

  const setupDismissers = () => {
    if (closeOnEscape) {
      escapeCleanup = onEscape(() => {
        trySetOpen(false);
      });
    }
    if (closeOnOutsideClick) {
      outsideCleanup = attachOutsidePointerDown([options.trigger, options.content], () => {
        trySetOpen(false);
      });
    }
    if (trap) trap.activate();
  };

  function trySetOpen(next: boolean) {
    if (open === next) return;
    open = next;
    apply();
    if (open) {
      setupDismissers();
    } else {
      teardownDismissers();
    }
    options.onOpenChange?.(open);
  }

  const onTriggerClick = () => {
    trySetOpen(!open);
  };

  options.trigger.addEventListener("click", onTriggerClick);

  apply();
  if (open) {
    setupDismissers();
  }

  return {
    open: () => trySetOpen(true),
    close: () => trySetOpen(false),
    toggle: () => trySetOpen(!open),
    isOpen: () => open,
    destroy() {
      teardownDismissers();
      options.trigger.removeEventListener("click", onTriggerClick);
    },
  };
}
