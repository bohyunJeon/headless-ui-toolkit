import { createDialog, type DialogCloseOptions, type DialogController } from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createDialog`에 대응. 콘텐츠·트리거 ref를 연결하면 포커스 트랩·Escape·(옵션) 백드롭이 동작한다. */
export type UseDialogOptions = {
  closeOnEscape?: boolean;
  /** `false`면 풀뷰포트 딤 없음. 생략 시 자동 백드롭(비 `<dialog>`만). */
  backdrop?: false;
  closeOnBackdropClick?: boolean;
  onOpenChange?: (open: boolean) => void;
  validateFormsOnClose?: boolean;
  onBeforeClose?: () => boolean | Promise<boolean>;
};

/**
 * 모달/다이얼로그 훅. 마크업은 `role="dialog"` 등 앱에서 부여한다.
 * 비 `<dialog>` 패널은 `createDialog`가 `hidden`을 열림·닫힘과 동기화한다.
 *
 * @see {@link createDialog}
 */
export function useDialog(options: UseDialogOptions = {}) {
  const [content, setContent] = useState<HTMLElement | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<DialogController | null>(null);

  useLayoutEffect(() => {
    if (!content) return;
    const ctrl = createDialog({
      content,
      trigger: trigger ?? undefined,
      closeOnEscape: options.closeOnEscape,
      backdrop: options.backdrop === false ? false : undefined,
      closeOnBackdropClick: options.closeOnBackdropClick,
      onOpenChange: options.onOpenChange,
      validateFormsOnClose: options.validateFormsOnClose,
      onBeforeClose: options.onBeforeClose,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [
    content,
    trigger,
    options.closeOnEscape,
    options.backdrop,
    options.closeOnBackdropClick,
    options.onOpenChange,
    options.validateFormsOnClose,
    options.onBeforeClose,
  ]);

  const contentRef = useCallback((el: HTMLElement | null) => {
    setContent(el);
  }, []);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  return {
    contentRef,
    triggerRef,
    open: useCallback(() => ctrlRef.current?.open(), []),
    close: useCallback((opts?: DialogCloseOptions) => ctrlRef.current?.close(opts), []),
    toggle: useCallback(() => ctrlRef.current?.toggle(), []),
  };
}
