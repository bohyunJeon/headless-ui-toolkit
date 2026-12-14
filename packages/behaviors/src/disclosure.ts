export type DisclosureController = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  destroy: () => void;
};

export type DisclosureOptions = {
  trigger: HTMLElement;
  content: HTMLElement;
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * 단일 트리거로 패널을 열고 닫는다. `aria-expanded`·`data-state`·`hidden`을 갱신한다.
 */
export function createDisclosure(options: DisclosureOptions): DisclosureController {
  let open = options.initialOpen ?? false;

  options.trigger.setAttribute("aria-expanded", String(open));
  options.content.setAttribute("data-state", open ? "open" : "closed");

  const apply = () => {
    options.trigger.setAttribute("aria-expanded", String(open));
    options.trigger.setAttribute("data-state", open ? "open" : "closed");
    options.content.setAttribute("data-state", open ? "open" : "closed");
    options.content.hidden = !open;
    options.content.setAttribute("aria-hidden", open ? "false" : "true");
  };

  apply();

  const onClick = () => {
    open = !open;
    apply();
    options.onOpenChange?.(open);
  };

  options.trigger.addEventListener("click", onClick);

  return {
    open: () => {
      if (open) return;
      open = true;
      apply();
      options.onOpenChange?.(open);
    },
    close: () => {
      if (!open) return;
      open = false;
      apply();
      options.onOpenChange?.(open);
    },
    toggle: () => {
      open = !open;
      apply();
      options.onOpenChange?.(open);
    },
    isOpen: () => open,
    destroy() {
      options.trigger.removeEventListener("click", onClick);
    },
  };
}
