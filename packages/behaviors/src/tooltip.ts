import type { PopoverPlacement } from "./popover.js";

export type TooltipController = {
  show: () => void;
  hide: () => void;
  /** 패널 `data-placement` 갱신. 실제 좌표·오프셋은 제품 CSS(또는 `STYLE_CONTRACT`)로 나눈다. */
  setPlacement: (placement: PopoverPlacement) => void;
  destroy: () => void;
};

export type TooltipOptions = {
  trigger: HTMLElement;
  content: HTMLElement;
  /** @default 400 */
  openDelayMs?: number;
  /** @default 100 */
  closeDelayMs?: number;
  /**
   * 패널에 `data-placement`로 반영된다. `top` | `bottom` | `left` | `right`.
   * 앵커·오프셋·플립은 헤드리스 원칙에 맞게 제품 CSS 또는 `@headless-ui-toolkit/core` 포지셔닝 유틸로 처리한다.
   */
  placement?: PopoverPlacement;
};

/**
 * 호버·포커스 시 지연 후 표시되는 툴팁. `aria-describedby`·`role="tooltip"`·`data-state`를 맞춘다.
 */
export function createTooltip(options: TooltipOptions): TooltipController {
  const openDelayMs = options.openDelayMs ?? 400;
  const closeDelayMs = options.closeDelayMs ?? 100;
  let placement: PopoverPlacement = options.placement ?? "top";

  if (!options.content.id) {
    options.content.id = `tooltip-${Math.random().toString(36).slice(2)}`;
  }
  options.content.setAttribute("role", "tooltip");

  const applyPlacement = () => {
    options.content.setAttribute("data-placement", placement);
  };
  applyPlacement();

  let open = false;
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;

  const clearOpenTimer = () => {
    if (openTimer !== null) {
      clearTimeout(openTimer);
      openTimer = null;
    }
  };

  const clearCloseTimer = () => {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const apply = () => {
    options.content.hidden = !open;
    options.content.setAttribute("data-state", open ? "open" : "closed");
    options.content.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      options.trigger.setAttribute("aria-describedby", options.content.id);
    } else {
      options.trigger.removeAttribute("aria-describedby");
    }
  };

  apply();

  const show = () => {
    clearCloseTimer();
    clearOpenTimer();
    if (open) return;
    openTimer = setTimeout(() => {
      openTimer = null;
      open = true;
      apply();
    }, openDelayMs);
  };

  const hide = () => {
    clearOpenTimer();
    clearCloseTimer();
    if (!open && openTimer === null) return;
    closeTimer = setTimeout(() => {
      closeTimer = null;
      open = false;
      apply();
    }, closeDelayMs);
  };

  const hideImmediate = () => {
    clearOpenTimer();
    clearCloseTimer();
    open = false;
    apply();
  };

  const onPointerEnter = () => show();
  const onPointerLeave = () => hide();
  const onFocusIn = () => show();
  const onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && (options.trigger.contains(next) || options.content.contains(next))) return;
    hideImmediate();
  };

  options.trigger.addEventListener("pointerenter", onPointerEnter);
  options.trigger.addEventListener("pointerleave", onPointerLeave);
  options.trigger.addEventListener("focusin", onFocusIn);
  options.trigger.addEventListener("focusout", onFocusOut);

  return {
    show: () => {
      clearCloseTimer();
      clearOpenTimer();
      open = true;
      apply();
    },
    hide: hideImmediate,
    setPlacement(next: PopoverPlacement) {
      placement = next;
      applyPlacement();
    },
    destroy() {
      clearOpenTimer();
      clearCloseTimer();
      options.trigger.removeEventListener("pointerenter", onPointerEnter);
      options.trigger.removeEventListener("pointerleave", onPointerLeave);
      options.trigger.removeEventListener("focusin", onFocusIn);
      options.trigger.removeEventListener("focusout", onFocusOut);
      options.trigger.removeAttribute("aria-describedby");
    },
  };
}
