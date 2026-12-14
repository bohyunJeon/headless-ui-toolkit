export type FileValidationError = {
  file: File;
  reason: "accept" | "max-size" | "max-files";
};

export type FileEntry = {
  id: string;
  file: File;
  previewUrl: string | null;
  status: "pending" | "uploading" | "complete" | "error";
  /** 0–100 */
  progress: number;
  error: string | null;
};

export type FileInputUploadConfig = {
  url: string;
  /** @default "POST" */
  method?: string;
  headers?: Record<string, string>;
  /** FormData 필드 이름. @default "file" */
  fieldName?: string;
  withCredentials?: boolean;
};

export type FileInputOptions = {
  /** 드래그앤드롭 영역 */
  dropzone: HTMLElement;
  /** 파일 선택 대화상자를 여는 버튼. 없으면 dropzone 클릭으로 대체. */
  trigger?: HTMLElement | null;
  /** 허용 파일 타입. e.g. `"image/*,.pdf"` */
  accept?: string;
  /** @default false */
  multiple?: boolean;
  /** 개별 파일 최대 크기(바이트) */
  maxFileSize?: number;
  /** 최대 파일 수 */
  maxFiles?: number;
  /** `true`이면 이미지 파일에 `URL.createObjectURL` 미리보기 URL을 생성한다. @default false */
  preview?: boolean;
  /** 업로드 설정. 생략하거나 `false`이면 업로드 진행률 기능을 끈다. */
  upload?: FileInputUploadConfig | false;
  onFilesChange?: (files: readonly FileEntry[]) => void;
  onDragStateChange?: (dragging: boolean) => void;
  onValidationError?: (errors: readonly FileValidationError[]) => void;
  onUploadProgress?: (entry: FileEntry) => void;
  onUploadComplete?: (entry: FileEntry, response: unknown) => void;
  onUploadError?: (entry: FileEntry, error: Error) => void;
};

export type FileInputController = {
  addFiles: (files: FileList | File[]) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  getFiles: () => readonly FileEntry[];
  openFileDialog: () => void;
  /** `upload` 옵션이 활성일 때 pending 파일을 전송한다. id를 주면 해당 파일만, 생략하면 전체. */
  upload: (id?: string) => void;
  abortUpload: (id: string) => void;
  destroy: () => void;
};

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function parseAccept(accept: string): { mimePatterns: string[]; extensions: string[] } {
  const mimePatterns: string[] = [];
  const extensions: string[] = [];
  for (const token of accept.split(",")) {
    const t = token.trim().toLowerCase();
    if (!t) continue;
    if (t.startsWith(".")) extensions.push(t);
    else mimePatterns.push(t);
  }
  return { mimePatterns, extensions };
}

function matchesAccept(
  file: File,
  parsed: { mimePatterns: string[]; extensions: string[] },
): boolean {
  const { mimePatterns, extensions } = parsed;
  if (mimePatterns.length === 0 && extensions.length === 0) return true;

  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  for (const p of mimePatterns) {
    if (p === type) return true;
    if (p.endsWith("/*") && type.startsWith(p.slice(0, -1))) return true;
  }
  for (const ext of extensions) {
    if (name.endsWith(ext)) return true;
  }
  return false;
}

/**
 * 파일 선택(클릭·드래그앤드롭) + 미리보기 + 업로드 진행률을 제공하는 헤드리스 동작.
 *
 * - **드래그앤드롭:** `dropzone`에 `data-state="idle"|"dragging"` 설정
 * - **파일 선택:** 숨겨진 `<input type="file">`을 내부 생성
 * - **미리보기:** `preview: true`이면 `URL.createObjectURL` 사용
 * - **업로드:** `upload` 옵션이 있으면 XHR로 파일 전송 + 진행률 콜백
 */
export function createFileInput(options: FileInputOptions): FileInputController {
  const { dropzone } = options;
  const trigger = options.trigger ?? null;
  const acceptStr = options.accept ?? "";
  const multiple = options.multiple ?? false;
  const maxFileSize = options.maxFileSize ?? Infinity;
  const maxFiles = options.maxFiles ?? Infinity;
  const previewEnabled = options.preview === true;
  const uploadConfig: FileInputUploadConfig | null =
    options.upload ? options.upload : null;

  let entries: FileEntry[] = [];
  let dragCounter = 0;
  const xhrMap = new Map<string, XMLHttpRequest>();

  const parsedAccept = acceptStr ? parseAccept(acceptStr) : null;

  const hiddenInput = document.createElement("input");
  hiddenInput.type = "file";
  hiddenInput.style.cssText = "position:absolute;width:0;height:0;opacity:0;overflow:hidden;pointer-events:none;";
  if (acceptStr) hiddenInput.accept = acceptStr;
  if (multiple) hiddenInput.multiple = true;
  dropzone.appendChild(hiddenInput);

  dropzone.setAttribute("data-state", "idle");

  const usesDropzoneAsButton = !trigger;
  if (usesDropzoneAsButton) {
    if (!dropzone.getAttribute("role")) dropzone.setAttribute("role", "button");
    if (!dropzone.getAttribute("tabindex")) dropzone.setAttribute("tabindex", "0");
  }

  function notify() {
    options.onFilesChange?.(entries.slice());
  }

  function revokePreview(entry: FileEntry) {
    if (entry.previewUrl) {
      URL.revokeObjectURL(entry.previewUrl);
      entry.previewUrl = null;
    }
  }

  function validate(files: File[]): { valid: File[]; errors: FileValidationError[] } {
    const valid: File[] = [];
    const errors: FileValidationError[] = [];
    const currentCount = entries.length;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (parsedAccept && !matchesAccept(f, parsedAccept)) {
        errors.push({ file: f, reason: "accept" });
        continue;
      }
      if (f.size > maxFileSize) {
        errors.push({ file: f, reason: "max-size" });
        continue;
      }
      if (currentCount + valid.length >= maxFiles) {
        errors.push({ file: f, reason: "max-files" });
        continue;
      }
      valid.push(f);
    }
    return { valid, errors };
  }

  function createEntry(file: File): FileEntry {
    return {
      id: uid(),
      file,
      previewUrl: previewEnabled ? URL.createObjectURL(file) : null,
      status: "pending",
      progress: 0,
      error: null,
    };
  }

  function processFiles(fileList: FileList | File[]) {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;

    if (!multiple) {
      for (const e of entries) {
        revokePreview(e);
        const xhr = xhrMap.get(e.id);
        if (xhr) { xhr.abort(); xhrMap.delete(e.id); }
      }
      entries = [];
    }

    const { valid, errors } = validate(arr);
    if (errors.length > 0) options.onValidationError?.(errors);
    if (valid.length === 0) return;

    const newEntries = valid.map(createEntry);
    entries = entries.concat(newEntries);
    notify();
  }

  // -- Drag & drop --

  function setDragging(dragging: boolean) {
    dropzone.setAttribute("data-state", dragging ? "dragging" : "idle");
    options.onDragStateChange?.(dragging);
  }

  const onDragEnter = (e: DragEvent) => {
    e.preventDefault();
    dragCounter++;
    if (dragCounter === 1) setDragging(true);
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const onDragLeave = (e: DragEvent) => {
    e.preventDefault();
    dragCounter--;
    if (dragCounter <= 0) {
      dragCounter = 0;
      setDragging(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    dragCounter = 0;
    setDragging(false);
    if (e.dataTransfer?.files) processFiles(e.dataTransfer.files);
  };

  dropzone.addEventListener("dragenter", onDragEnter);
  dropzone.addEventListener("dragover", onDragOver);
  dropzone.addEventListener("dragleave", onDragLeave);
  dropzone.addEventListener("drop", onDrop);

  // -- File dialog --

  const onInputChange = () => {
    if (hiddenInput.files) processFiles(hiddenInput.files);
    hiddenInput.value = "";
  };
  hiddenInput.addEventListener("change", onInputChange);

  const openFileDialog = () => {
    hiddenInput.click();
  };

  const onClickOpen = (e: Event) => {
    if (e.target === hiddenInput) return;
    openFileDialog();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      openFileDialog();
    }
  };

  if (trigger) {
    trigger.addEventListener("click", onClickOpen);
  } else {
    dropzone.addEventListener("click", onClickOpen);
    dropzone.addEventListener("keydown", onKeyDown);
  }

  // -- Upload (XHR) --

  function uploadEntry(entry: FileEntry) {
    if (!uploadConfig || entry.status !== "pending") return;

    const method = uploadConfig.method ?? "POST";
    const fieldName = uploadConfig.fieldName ?? "file";
    const xhr = new XMLHttpRequest();
    xhrMap.set(entry.id, xhr);

    entry.status = "uploading";
    entry.progress = 0;
    notify();

    xhr.open(method, uploadConfig.url);
    if (uploadConfig.withCredentials) xhr.withCredentials = true;
    if (uploadConfig.headers) {
      for (const [k, v] of Object.entries(uploadConfig.headers)) {
        xhr.setRequestHeader(k, v);
      }
    }

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        entry.progress = Math.round((e.loaded / e.total) * 100);
        options.onUploadProgress?.(entry);
        notify();
      }
    });

    xhr.addEventListener("load", () => {
      xhrMap.delete(entry.id);
      if (xhr.status >= 200 && xhr.status < 300) {
        entry.status = "complete";
        entry.progress = 100;
        let body: unknown;
        try { body = JSON.parse(xhr.responseText); } catch { body = xhr.responseText; }
        options.onUploadComplete?.(entry, body);
      } else {
        entry.status = "error";
        entry.error = `HTTP ${xhr.status}`;
        options.onUploadError?.(entry, new Error(entry.error));
      }
      notify();
    });

    xhr.addEventListener("error", () => {
      xhrMap.delete(entry.id);
      entry.status = "error";
      entry.error = "Network error";
      options.onUploadError?.(entry, new Error(entry.error));
      notify();
    });

    xhr.addEventListener("abort", () => {
      xhrMap.delete(entry.id);
      entry.status = "error";
      entry.error = "Aborted";
      notify();
    });

    const form = new FormData();
    form.append(fieldName, entry.file);
    xhr.send(form);
  }

  // -- Controller --

  return {
    addFiles(files: FileList | File[]) {
      processFiles(files);
    },

    removeFile(id: string) {
      const idx = entries.findIndex((e) => e.id === id);
      if (idx < 0) return;
      const entry = entries[idx];
      revokePreview(entry);
      const xhr = xhrMap.get(id);
      if (xhr) { xhr.abort(); xhrMap.delete(id); }
      entries.splice(idx, 1);
      notify();
    },

    clearFiles() {
      for (const e of entries) {
        revokePreview(e);
        const xhr = xhrMap.get(e.id);
        if (xhr) { xhr.abort(); xhrMap.delete(e.id); }
      }
      entries = [];
      notify();
    },

    getFiles() {
      return entries.slice();
    },

    openFileDialog,

    upload(id?: string) {
      if (!uploadConfig) return;
      if (id != null) {
        const entry = entries.find((e) => e.id === id);
        if (entry) uploadEntry(entry);
      } else {
        for (const entry of entries) {
          if (entry.status === "pending") uploadEntry(entry);
        }
      }
    },

    abortUpload(id: string) {
      const xhr = xhrMap.get(id);
      if (xhr) xhr.abort();
    },

    destroy() {
      dropzone.removeEventListener("dragenter", onDragEnter);
      dropzone.removeEventListener("dragover", onDragOver);
      dropzone.removeEventListener("dragleave", onDragLeave);
      dropzone.removeEventListener("drop", onDrop);
      hiddenInput.removeEventListener("change", onInputChange);

      if (trigger) {
        trigger.removeEventListener("click", onClickOpen);
      } else {
        dropzone.removeEventListener("click", onClickOpen);
        dropzone.removeEventListener("keydown", onKeyDown);
      }

      for (const e of entries) revokePreview(e);
      for (const xhr of xhrMap.values()) xhr.abort();
      xhrMap.clear();

      if (hiddenInput.parentNode) hiddenInput.parentNode.removeChild(hiddenInput);
    },
  };
}
