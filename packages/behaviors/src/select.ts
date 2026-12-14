import {
  attachOutsidePointerDown,
  createRovingTabIndex,
  onEscape,
  type EscapeCleanup,
} from "@headless-ui-toolkit/core";

export type SelectController = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  selectedIndex: () => number;
  setSelectedIndex: (index: number) => void;
  destroy: () => void;
};

export type SelectOptions = {
  trigger: HTMLElement;
  listbox: HTMLElement;
  /** 기본 `[role="option"]` */
  optionSelector?: string;
  initialOpen?: boolean;
  initialSelectedIndex?: number;
  onOpenChange?: (open: boolean) => void;
  onChange?: (index: number, option: HTMLElement) => void;
};

export function createSelect(options: SelectOptions): SelectController {
  const optionSelector = options.optionSelector ?? '[role="option"]';
  let open = options.initialOpen ?? false;
  let selectedIndex = Math.max(0, options.initialSelectedIndex ?? 0);
  let activeOptionIndex = selectedIndex;

  if (!options.listbox.id) {
    options.listbox.id = `listbox-${Math.random().toString(36).slice(2)}`;
  }

  options.trigger.setAttribute("role", "combobox");
  options.trigger.setAttribute("aria-haspopup", "listbox");
  options.trigger.setAttribute("aria-controls", options.listbox.id);
  if (!options.listbox.getAttribute("role")) {
    options.listbox.setAttribute("role", "listbox");
  }

  const roving = createRovingTabIndex(options.listbox, {
    itemSelector: optionSelector,
    orientation: "vertical",
  });

  let escapeCleanup: EscapeCleanup | null = null;
  let outsideCleanup: (() => void) | null = null;

  const getOpts = () =>
    Array.from(options.listbox.querySelectorAll<HTMLElement>(optionSelector));

  const applySelection = () => {
    const opts = getOpts();
    if (opts.length === 0) return;
    selectedIndex = Math.min(selectedIndex, opts.length - 1);
    opts.forEach((el, i) => {
      el.setAttribute("aria-selected", String(i === selectedIndex));
      el.setAttribute("data-state", i === selectedIndex ? "selected" : "inactive");
    });
  };

  const applyOpen = () => {
    options.trigger.setAttribute("aria-expanded", String(open));
    options.trigger.setAttribute("data-state", open ? "open" : "closed");
    options.listbox.setAttribute("data-state", open ? "open" : "closed");
    options.listbox.hidden = !open;
    options.listbox.setAttribute("aria-hidden", open ? "false" : "true");
  };

  const teardownDismissers = () => {
    escapeCleanup?.();
    escapeCleanup = null;
    outsideCleanup?.();
    outsideCleanup = null;
  };

  const commitSelection = () => {
    const opts = getOpts();
    if (opts.length === 0) return;
    const idx = Math.max(0, Math.min(activeOptionIndex, opts.length - 1));
    selectedIndex = idx;
    applySelection();
    const opt = opts[idx];
    if (opt) options.onChange?.(idx, opt);
  };

  const setupDismissers = () => {
    escapeCleanup = onEscape(() => {
      if (!open) return;
      trySetOpen(false);
    });
    outsideCleanup = attachOutsidePointerDown([options.trigger, options.listbox], () => {
      if (!open) return;
      commitSelection();
      trySetOpen(false);
    });
  };

  function trySetOpen(next: boolean) {
    if (open === next) return;
    open = next;
    applyOpen();
    if (open) {
      activeOptionIndex = selectedIndex;
      applySelection();
      setupDismissers();
      roving.syncItems();
      roving.focusIndex(activeOptionIndex);
    } else {
      teardownDismissers();
      options.trigger.focus();
    }
    options.onOpenChange?.(open);
  }

  const onFocusInListbox = (e: FocusEvent) => {
    const t = e.target as HTMLElement;
    const opts = getOpts();
    const idx = opts.indexOf(t);
    if (idx >= 0) activeOptionIndex = idx;
  };

  const onListboxKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitSelection();
      trySetOpen(false);
    } else if (e.key === "Escape") {
      e.preventDefault();
      trySetOpen(false);
    } else if (e.key === "Tab") {
      e.preventDefault();
      commitSelection();
      trySetOpen(false);
    }
  };

  const onOptionClick = (e: MouseEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>(optionSelector);
    if (!t || !options.listbox.contains(t)) return;
    const opts = getOpts();
    const idx = opts.indexOf(t);
    if (idx < 0) return;
    activeOptionIndex = idx;
    commitSelection();
    trySetOpen(false);
  };

  const onTriggerClick = () => {
    trySetOpen(!open);
  };

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) trySetOpen(true);
    }
  };

  options.listbox.addEventListener("focusin", onFocusInListbox);
  options.listbox.addEventListener("keydown", onListboxKeyDown);
  options.listbox.addEventListener("click", onOptionClick);
  options.trigger.addEventListener("click", onTriggerClick);
  options.trigger.addEventListener("keydown", onTriggerKeyDown);

  applySelection();
  applyOpen();
  if (open) {
    setupDismissers();
    roving.syncItems();
    roving.focusIndex(selectedIndex);
  }

  return {
    open: () => trySetOpen(true),
    close: () => trySetOpen(false),
    toggle: () => trySetOpen(!open),
    isOpen: () => open,
    selectedIndex: () => selectedIndex,
    setSelectedIndex(index: number) {
      const opts = getOpts();
      if (opts.length === 0) return;
      selectedIndex = Math.max(0, Math.min(index, opts.length - 1));
      activeOptionIndex = selectedIndex;
      applySelection();
    },
    destroy() {
      teardownDismissers();
      roving.destroy();
      options.listbox.removeEventListener("focusin", onFocusInListbox);
      options.listbox.removeEventListener("keydown", onListboxKeyDown);
      options.listbox.removeEventListener("click", onOptionClick);
      options.trigger.removeEventListener("click", onTriggerClick);
      options.trigger.removeEventListener("keydown", onTriggerKeyDown);
    },
  };
}
