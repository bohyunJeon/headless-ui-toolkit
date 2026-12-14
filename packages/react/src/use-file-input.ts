import {
  createFileInput,
  type FileInputController,
  type FileInputOptions,
} from "@headless-ui-toolkit/behaviors";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** `createFileInput`에 넘길 옵션 중 `dropzone`·`trigger`를 제외한 부분. */
export type UseFileInputOptions = Omit<FileInputOptions, "dropzone" | "trigger">;

/**
 * 파일 선택·드래그앤드롭·미리보기·업로드 진행률 훅.
 * 마크업과 스타일은 앱에서 부여한다. `dropzone`의 `data-state`(`idle` / `dragging`)로 드래그 피드백을 줄 수 있다.
 *
 * @see {@link createFileInput}
 */
export function useFileInput(options: UseFileInputOptions = {}) {
  const [dropzone, setDropzone] = useState<HTMLElement | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const ctrlRef = useRef<FileInputController | null>(null);

  const optRef = useRef(options);
  optRef.current = options;

  useLayoutEffect(() => {
    if (!dropzone) return;
    const ctrl = createFileInput({
      dropzone,
      trigger: trigger ?? undefined,
      accept: optRef.current.accept,
      multiple: optRef.current.multiple,
      maxFileSize: optRef.current.maxFileSize,
      maxFiles: optRef.current.maxFiles,
      preview: optRef.current.preview,
      upload: optRef.current.upload,
      onFilesChange: (f) => optRef.current.onFilesChange?.(f),
      onDragStateChange: (d) => optRef.current.onDragStateChange?.(d),
      onValidationError: (e) => optRef.current.onValidationError?.(e),
      onUploadProgress: (e) => optRef.current.onUploadProgress?.(e),
      onUploadComplete: (e, r) => optRef.current.onUploadComplete?.(e, r),
      onUploadError: (e, err) => optRef.current.onUploadError?.(e, err),
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [
    dropzone,
    trigger,
    options.accept,
    options.multiple,
    options.maxFileSize,
    options.maxFiles,
    options.preview,
    options.upload,
  ]);

  const dropzoneRef = useCallback((el: HTMLElement | null) => {
    setDropzone(el);
  }, []);

  const triggerRef = useCallback((el: HTMLElement | null) => {
    setTrigger(el);
  }, []);

  return {
    dropzoneRef,
    triggerRef,
    addFiles: useCallback((files: FileList | File[]) => ctrlRef.current?.addFiles(files), []),
    removeFile: useCallback((id: string) => ctrlRef.current?.removeFile(id), []),
    clearFiles: useCallback(() => ctrlRef.current?.clearFiles(), []),
    getFiles: useCallback(() => ctrlRef.current?.getFiles() ?? [], []),
    openFileDialog: useCallback(() => ctrlRef.current?.openFileDialog(), []),
    upload: useCallback((id?: string) => ctrlRef.current?.upload(id), []),
    abortUpload: useCallback((id: string) => ctrlRef.current?.abortUpload(id), []),
  };
}
