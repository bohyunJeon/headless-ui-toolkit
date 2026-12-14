import { createCombobox, type ComboboxController, type ComboboxOptions } from "./combobox.js";

export type CommandPaletteOptions = Omit<ComboboxOptions, "input" | "listbox" | "consumeEscape"> & {
  input: HTMLElement;
  listbox: HTMLElement;
  /**
   * Escape 입력 시. `true`를 반환하면 목록 닫기를 하지 않는다.
   * 예: 입력이 있을 때 비우고 다이얼로그는 유지.
   */
  onEscape?: () => boolean;
};

/**
 * 검색 입력 + 목록(콤보) 패턴을 명령 팔레트에 맞게 감싼다. `createCombobox`와 동일한 탐색·확정 동작에,
 * `onEscape`로 Escape 한 단계를 소비할 수 있다. 모달·단축키는 앱에서 `createDialog` 등과 조합한다.
 */
export function createCommandPalette(options: CommandPaletteOptions): ComboboxController {
  const { onEscape, ...rest } = options;
  return createCombobox({
    ...rest,
    input: options.input,
    listbox: options.listbox,
    consumeEscape: () => onEscape?.() === true,
  });
}
