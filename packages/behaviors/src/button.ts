export type ButtonState = {
  disabled?: boolean;
  pressed?: boolean;
  loading?: boolean;
};

/** Attach `data-*` / `aria-*` for composite button styling (no default CSS). */
export function setButtonState(root: HTMLElement, state: ButtonState): void {
  if (state.disabled !== undefined) {
    root.toggleAttribute("disabled", state.disabled);
    root.setAttribute("aria-disabled", String(state.disabled));
    if (state.disabled) root.setAttribute("data-disabled", "");
    else root.removeAttribute("data-disabled");
  }
  if (state.pressed !== undefined) {
    root.setAttribute("aria-pressed", String(state.pressed));
    root.setAttribute("data-state", state.pressed ? "on" : "off");
  }
  if (state.loading !== undefined) {
    root.toggleAttribute("data-loading", state.loading);
    root.setAttribute("aria-busy", String(state.loading));
  }
}
