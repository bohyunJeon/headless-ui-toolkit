export type SwitchController = {
  getChecked: () => boolean;
  setChecked: (next: boolean) => void;
  toggle: () => void;
  destroy: () => void;
};

/**
 * 단일 루트 요소에 `role="switch"`·키보드( Space/Enter )·`data-state`를 붙인다. 스타일은 소비 앱 CSS.
 */
export function createSwitch(
  root: HTMLElement,
  options?: {
    checked?: boolean;
    disabled?: boolean;
    onChange?: (checked: boolean) => void;
  },
): SwitchController {
  let checked = options?.checked ?? false;
  let disabled = options?.disabled ?? false;

  root.setAttribute("role", "switch");
  root.setAttribute("tabindex", disabled ? "-1" : "0");

  const apply = () => {
    root.setAttribute("aria-checked", String(checked));
    root.setAttribute("aria-disabled", String(disabled));
    root.setAttribute("data-state", checked ? "checked" : "unchecked");
    if (disabled) root.setAttribute("data-disabled", "");
    else root.removeAttribute("data-disabled");
  };

  apply();

  const onClick = () => {
    if (disabled) return;
    checked = !checked;
    apply();
    options?.onChange?.(checked);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onClick();
    }
  };

  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKeyDown);

  return {
    getChecked: () => checked,
    setChecked(next: boolean) {
      if (disabled) return;
      checked = next;
      apply();
      options?.onChange?.(checked);
    },
    toggle() {
      if (disabled) return;
      checked = !checked;
      apply();
      options?.onChange?.(checked);
    },
    destroy() {
      root.removeEventListener("click", onClick);
      root.removeEventListener("keydown", onKeyDown);
    },
  };
}
