import { attachOutsidePointerDown, onEscape, type EscapeCleanup } from "@headless-ui-toolkit/core";

export type ComboboxController = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  activeIndex: () => number;
  setActiveIndex: (index: number) => void;
  /** 옵션 DOM이 바뀐 뒤 id·포커스 링을 다시 맞출 때 */
  syncOptions: () => void;
  destroy: () => void;
};

export type ComboboxOptions = {
  input: HTMLElement;
  listbox: HTMLElement;
  optionSelector?: string;
  initialOpen?: boolean;
  initialActiveIndex?: number;
  onOpenChange?: (open: boolean) => void;
  /** Enter·Tab(열림 시)·클릭·외부 클릭(확정) 시. 목록이 닫혀 있고 옵션이 하나뿐이면 Enter만으로도 확정합니다. */
  onChange?: (index: number, option: HTMLElement) => void;
  /**
   * Escape 시 호출. `true`이면 목록 닫기를 하지 않는다(`preventDefault`만 적용).
   * 명령 팔레트 등에서 입력만 비울 때 사용한다.
   */
  consumeEscape?: () => boolean;
};

export function createCombobox(options: ComboboxOptions): ComboboxController {
  const optionSelector = options.optionSelector ?? '[role="option"]';
  let open = options.initialOpen ?? false;
  let activeIndex = Math.max(0, options.initialActiveIndex ?? 0);

  if (!options.listbox.id) {
    options.listbox.id = `listbox-${Math.random().toString(36).slice(2)}`;
  }

  options.input.setAttribute("role", "combobox");
  options.input.setAttribute("aria-autocomplete", "list");
  options.input.setAttribute("aria-haspopup", "listbox");
  options.input.setAttribute("aria-controls", options.listbox.id);
  if (!options.listbox.getAttribute("role")) {
    options.listbox.setAttribute("role", "listbox");
  }

  let escapeCleanup: EscapeCleanup | null = null;
  let outsideCleanup: (() => void) | null = null;

  const getOpts = () =>
    Array.from(options.listbox.querySelectorAll<HTMLElement>(optionSelector));

  const ensureOptionIds = () => {
    const opts = getOpts();
    opts.forEach((el, i) => {
      if (!el.id) el.id = `cb-opt-${i}-${Math.random().toString(36).slice(2)}`;
    });
    return opts;
  };

  const applyActive = () => {
    const opts = ensureOptionIds();
    if (opts.length === 0) {
      options.input.removeAttribute("aria-activedescendant");
      return;
    }
    activeIndex = Math.min(activeIndex, opts.length - 1);
    const cur = opts[activeIndex];
    if (cur?.id) {
      options.input.setAttribute("aria-activedescendant", cur.id);
    }
    opts.forEach((el, i) => {
      el.setAttribute("data-state", i === activeIndex ? "active" : "inactive");
    });
    if (open && cur && typeof cur.scrollIntoView === "function") {
      cur.scrollIntoView({ block: "nearest" });
    }
  };

  const applyOpen = () => {
    options.input.setAttribute("aria-expanded", String(open));
    options.input.setAttribute("data-state", open ? "open" : "closed");
    options.listbox.setAttribute("data-state", open ? "open" : "closed");
    options.listbox.hidden = !open;
    options.listbox.setAttribute("aria-hidden", open ? "false" : "true");
    if (!open) {
      options.input.removeAttribute("aria-activedescendant");
    }
  };

  const teardownDismissers = () => {
    escapeCleanup?.();
    escapeCleanup = null;
    outsideCleanup?.();
    outsideCleanup = null;
  };

  const commit = () => {
    const opts = getOpts();
    if (opts.length === 0) return;
    const idx = Math.max(0, Math.min(activeIndex, opts.length - 1));
    activeIndex = idx;
    const opt = opts[idx];
    if (opt) options.onChange?.(idx, opt);
  };

  const setupDismissers = () => {
    escapeCleanup = onEscape(
      (e) => {
        if (!open) return;
        if (options.consumeEscape?.()) {
          e.preventDefault();
          return;
        }
        trySetOpen(false);
      },
      { capture: false },
    );
    outsideCleanup = attachOutsidePointerDown([options.input, options.listbox], () => {
      if (!open) return;
      commit();
      trySetOpen(false);
    });
  };

  function trySetOpen(next: boolean) {
    if (open === next) return;
    open = next;
    applyOpen();
    if (open) {
      setupDismissers();
      applyActive();
    } else {
      teardownDismissers();
      options.input.focus();
    }
    options.onOpenChange?.(open);
  }

  const onInputKeyDown = (e: KeyboardEvent) => {
    const opts = getOpts();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        trySetOpen(true);
        applyActive();
      } else if (opts.length > 0) {
        activeIndex = Math.min(activeIndex + 1, opts.length - 1);
        applyActive();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        trySetOpen(true);
        applyActive();
      } else if (opts.length > 0) {
        activeIndex = Math.max(activeIndex - 1, 0);
        applyActive();
      }
    } else if (e.key === "Home" && open && opts.length > 0) {
      e.preventDefault();
      activeIndex = 0;
      applyActive();
    } else if (e.key === "End" && open && opts.length > 0) {
      e.preventDefault();
      activeIndex = opts.length - 1;
      applyActive();
    } else if (e.key === "Enter" || e.code === "NumpadEnter") {
      if (open && opts.length > 0) {
        e.preventDefault();
        commit();
        trySetOpen(false);
      } else if (!open && opts.length === 1) {
        e.preventDefault();
        activeIndex = 0;
        commit();
        trySetOpen(false);
      }
    } else if (e.key === "Escape") {
      if (options.consumeEscape?.()) {
        e.preventDefault();
        return;
      }
      if (open) {
        e.preventDefault();
        trySetOpen(false);
      }
    } else if (e.key === "Tab" && open) {
      e.preventDefault();
      commit();
      trySetOpen(false);
    }
  };

  const onListboxClick = (e: MouseEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>(optionSelector);
    if (!t || !options.listbox.contains(t)) return;
    const opts = ensureOptionIds();
    const idx = opts.indexOf(t);
    if (idx < 0) return;
    activeIndex = idx;
    commit();
    trySetOpen(false);
  };

  options.input.addEventListener("keydown", onInputKeyDown);
  options.listbox.addEventListener("click", onListboxClick);

  applyOpen();
  if (open) {
    setupDismissers();
    applyActive();
  }

  return {
    open: () => trySetOpen(true),
    close: () => trySetOpen(false),
    toggle: () => trySetOpen(!open),
    isOpen: () => open,
    activeIndex: () => activeIndex,
    setActiveIndex(index: number) {
      const opts = getOpts();
      if (opts.length === 0) return;
      activeIndex = Math.max(0, Math.min(index, opts.length - 1));
      applyActive();
    },
    syncOptions() {
      ensureOptionIds();
      applyActive();
    },
    destroy() {
      teardownDismissers();
      options.input.removeEventListener("keydown", onInputKeyDown);
      options.listbox.removeEventListener("click", onListboxClick);
    },
  };
}
