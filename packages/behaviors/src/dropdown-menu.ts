import {
  attachOutsidePointerDown,
  createRovingTabIndex,
  onEscape,
  type EscapeCleanup,
} from "@headless-ui-toolkit/core";

export type DropdownMenuController = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  destroy: () => void;
};

export type DropdownMenuOptions = {
  trigger: HTMLElement;
  menu: HTMLElement;
  /** 기본 `[role="menuitem"]` */
  itemSelector?: string;
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 메뉴 항목이 선택(클릭·Enter·Space)되었을 때 */
  onSelect?: (item: HTMLElement) => void;
};

export function createDropdownMenu(options: DropdownMenuOptions): DropdownMenuController {
  const itemSelector = options.itemSelector ?? '[role="menuitem"]';
  let open = options.initialOpen ?? false;

  if (!options.menu.id) {
    options.menu.id = `menu-${Math.random().toString(36).slice(2)}`;
  }

  options.trigger.setAttribute("aria-haspopup", "menu");
  options.trigger.setAttribute("aria-expanded", "false");
  options.trigger.setAttribute("aria-controls", options.menu.id);
  if (!options.menu.getAttribute("role")) {
    options.menu.setAttribute("role", "menu");
  }

  const roving = createRovingTabIndex(options.menu, {
    itemSelector,
    orientation: "vertical",
  });

  let escapeCleanup: EscapeCleanup | null = null;
  let outsideCleanup: (() => void) | null = null;

  const apply = () => {
    options.trigger.setAttribute("aria-expanded", String(open));
    options.trigger.setAttribute("data-state", open ? "open" : "closed");
    options.menu.setAttribute("data-state", open ? "open" : "closed");
    options.menu.hidden = !open;
    options.menu.setAttribute("aria-hidden", open ? "false" : "true");
  };

  const teardownDismissers = () => {
    escapeCleanup?.();
    escapeCleanup = null;
    outsideCleanup?.();
    outsideCleanup = null;
  };

  const setupDismissers = () => {
    escapeCleanup = onEscape(() => {
      trySetOpen(false);
    });
    outsideCleanup = attachOutsidePointerDown([options.trigger, options.menu], () => {
      trySetOpen(false);
    });
  };

  function trySetOpen(next: boolean) {
    if (open === next) return;
    open = next;
    apply();
    if (open) {
      setupDismissers();
      roving.syncItems();
      roving.focusIndex(0);
    } else {
      teardownDismissers();
      options.trigger.focus();
    }
    options.onOpenChange?.(open);
  }

  const onTriggerClick = (e: MouseEvent) => {
    e.preventDefault();
    trySetOpen(!open);
  };

  const onMenuClick = (e: MouseEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>(itemSelector);
    if (!t || !options.menu.contains(t)) return;
    options.onSelect?.(t);
    trySetOpen(false);
  };

  const onMenuKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Tab") {
      trySetOpen(false);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      const active = document.activeElement as HTMLElement | null;
      if (active && options.menu.contains(active) && active.matches(itemSelector)) {
        e.preventDefault();
        options.onSelect?.(active);
        trySetOpen(false);
      }
    }
  };

  options.trigger.addEventListener("click", onTriggerClick);
  options.menu.addEventListener("click", onMenuClick);
  options.menu.addEventListener("keydown", onMenuKeyDown);

  apply();
  if (open) {
    setupDismissers();
    roving.syncItems();
    roving.focusIndex(0);
  }

  return {
    open: () => trySetOpen(true),
    close: () => trySetOpen(false),
    toggle: () => trySetOpen(!open),
    isOpen: () => open,
    destroy() {
      teardownDismissers();
      roving.destroy();
      options.trigger.removeEventListener("click", onTriggerClick);
      options.menu.removeEventListener("click", onMenuClick);
      options.menu.removeEventListener("keydown", onMenuKeyDown);
    },
  };
}
