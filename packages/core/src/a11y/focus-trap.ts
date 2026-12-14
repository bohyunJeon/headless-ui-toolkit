import { getDocument } from "../dom-adapter.js";

function getActiveElement(): Element | null {
  return getDocument()?.activeElement ?? null;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1,
  );
}

export type FocusTrap = {
  activate: () => void;
  deactivate: () => void;
};

export function createFocusTrap(
  container: HTMLElement,
  options?: {
    initialFocus?: HTMLElement | null;
    returnFocus?: boolean;
  },
): FocusTrap {
  let active = false;
  const returnFocus = options?.returnFocus !== false;
  let previousActive: HTMLElement | null = null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const focusable = getFocusable(container);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (getActiveElement() === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (getActiveElement() === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return {
    activate() {
      if (active) return;
      previousActive = getActiveElement() as HTMLElement | null;
      active = true;
      container.addEventListener("keydown", onKeyDown);
      const focusable = getFocusable(container);
      const target = options?.initialFocus ?? focusable[0] ?? container;
      target?.focus();
    },
    deactivate() {
      if (!active) return;
      active = false;
      container.removeEventListener("keydown", onKeyDown);
      if (returnFocus) {
        previousActive?.focus();
      }
    },
  };
}
