import { describe, expect, it, vi, beforeEach, afterEach, beforeAll } from "vitest";
import { createFileInput, type FileEntry, type FileValidationError } from "./file-input.js";

beforeAll(() => {
  if (typeof globalThis.DragEvent === "undefined") {
    (globalThis as any).DragEvent = class DragEvent extends MouseEvent {
      readonly dataTransfer: DataTransfer | null;
      constructor(type: string, init?: DragEventInit) {
        super(type, init);
        this.dataTransfer = init?.dataTransfer ?? null;
      }
    };
  }
  if (typeof URL.createObjectURL !== "function") {
    (URL as any).createObjectURL = () => "blob:mock";
  }
  if (typeof URL.revokeObjectURL !== "function") {
    (URL as any).revokeObjectURL = () => {};
  }
});

function makeFile(name: string, size = 100, type = "text/plain"): File {
  const buf = new ArrayBuffer(size);
  return new File([buf], name, { type });
}

function makeDragEvent(
  type: string,
  files: File[] = [],
): DragEvent {
  const event = new DragEvent(type, { bubbles: true, cancelable: true });
  if (files.length > 0) {
    Object.defineProperty(event, "dataTransfer", {
      value: { files },
    });
  }
  return event;
}

describe("createFileInput", () => {
  let dropzone: HTMLDivElement;

  beforeEach(() => {
    dropzone = document.createElement("div");
    document.body.appendChild(dropzone);
  });

  afterEach(() => {
    dropzone.remove();
  });

  it("sets data-state='idle' on init", () => {
    const ctrl = createFileInput({ dropzone });
    expect(dropzone.getAttribute("data-state")).toBe("idle");
    ctrl.destroy();
  });

  it("sets role and tabindex when no trigger", () => {
    const ctrl = createFileInput({ dropzone });
    expect(dropzone.getAttribute("role")).toBe("button");
    expect(dropzone.getAttribute("tabindex")).toBe("0");
    ctrl.destroy();
  });

  it("does not override existing role/tabindex on dropzone", () => {
    dropzone.setAttribute("role", "region");
    dropzone.setAttribute("tabindex", "-1");
    const ctrl = createFileInput({ dropzone });
    expect(dropzone.getAttribute("role")).toBe("region");
    expect(dropzone.getAttribute("tabindex")).toBe("-1");
    ctrl.destroy();
  });

  it("does not set role/tabindex when trigger is provided", () => {
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    const ctrl = createFileInput({ dropzone, trigger: btn });
    expect(dropzone.hasAttribute("role")).toBe(false);
    ctrl.destroy();
    btn.remove();
  });

  // -- addFiles --

  it("addFiles adds entries and fires onFilesChange", () => {
    const log: FileEntry[][] = [];
    const ctrl = createFileInput({
      dropzone,
      multiple: true,
      onFilesChange: (f) => log.push([...f]),
    });
    const f1 = makeFile("a.txt");
    const f2 = makeFile("b.txt");
    ctrl.addFiles([f1, f2]);

    expect(ctrl.getFiles()).toHaveLength(2);
    expect(ctrl.getFiles()[0].file).toBe(f1);
    expect(ctrl.getFiles()[1].file).toBe(f2);
    expect(log).toHaveLength(1);
    expect(log[0]).toHaveLength(2);
    ctrl.destroy();
  });

  it("single mode replaces existing files on addFiles", () => {
    const ctrl = createFileInput({ dropzone, multiple: false });
    ctrl.addFiles([makeFile("a.txt")]);
    expect(ctrl.getFiles()).toHaveLength(1);

    ctrl.addFiles([makeFile("b.txt")]);
    expect(ctrl.getFiles()).toHaveLength(1);
    expect(ctrl.getFiles()[0].file.name).toBe("b.txt");
    ctrl.destroy();
  });

  // -- removeFile / clearFiles --

  it("removeFile removes specific entry", () => {
    const ctrl = createFileInput({ dropzone, multiple: true });
    ctrl.addFiles([makeFile("a.txt"), makeFile("b.txt")]);
    const id = ctrl.getFiles()[0].id;
    ctrl.removeFile(id);
    expect(ctrl.getFiles()).toHaveLength(1);
    expect(ctrl.getFiles()[0].file.name).toBe("b.txt");
    ctrl.destroy();
  });

  it("clearFiles removes all entries", () => {
    const ctrl = createFileInput({ dropzone, multiple: true });
    ctrl.addFiles([makeFile("a.txt"), makeFile("b.txt")]);
    ctrl.clearFiles();
    expect(ctrl.getFiles()).toHaveLength(0);
    ctrl.destroy();
  });

  // -- Validation: accept --

  it("rejects files not matching accept and fires onValidationError", () => {
    const errors: FileValidationError[] = [];
    const ctrl = createFileInput({
      dropzone,
      accept: "image/*,.pdf",
      multiple: true,
      onValidationError: (e) => errors.push(...e),
    });
    const png = makeFile("photo.png", 10, "image/png");
    const txt = makeFile("readme.txt", 10, "text/plain");
    const pdf = makeFile("doc.pdf", 10, "application/pdf");
    ctrl.addFiles([png, txt, pdf]);

    expect(ctrl.getFiles()).toHaveLength(2);
    expect(ctrl.getFiles().map((e) => e.file.name)).toEqual(["photo.png", "doc.pdf"]);
    expect(errors).toHaveLength(1);
    expect(errors[0].reason).toBe("accept");
    expect(errors[0].file).toBe(txt);
    ctrl.destroy();
  });

  // -- Validation: maxFileSize --

  it("rejects files exceeding maxFileSize", () => {
    const errors: FileValidationError[] = [];
    const ctrl = createFileInput({
      dropzone,
      maxFileSize: 50,
      multiple: true,
      onValidationError: (e) => errors.push(...e),
    });
    ctrl.addFiles([makeFile("small.txt", 30), makeFile("big.txt", 100)]);

    expect(ctrl.getFiles()).toHaveLength(1);
    expect(ctrl.getFiles()[0].file.name).toBe("small.txt");
    expect(errors).toHaveLength(1);
    expect(errors[0].reason).toBe("max-size");
    ctrl.destroy();
  });

  // -- Validation: maxFiles --

  it("rejects files exceeding maxFiles", () => {
    const errors: FileValidationError[] = [];
    const ctrl = createFileInput({
      dropzone,
      maxFiles: 2,
      multiple: true,
      onValidationError: (e) => errors.push(...e),
    });
    ctrl.addFiles([makeFile("a.txt"), makeFile("b.txt"), makeFile("c.txt")]);

    expect(ctrl.getFiles()).toHaveLength(2);
    expect(errors).toHaveLength(1);
    expect(errors[0].reason).toBe("max-files");
    ctrl.destroy();
  });

  // -- Drag state --

  it("sets data-state to 'dragging' on dragenter and 'idle' on dragleave", () => {
    const dragLog: boolean[] = [];
    const ctrl = createFileInput({
      dropzone,
      onDragStateChange: (d) => dragLog.push(d),
    });

    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));
    expect(dropzone.getAttribute("data-state")).toBe("dragging");
    expect(dragLog).toEqual([true]);

    dropzone.dispatchEvent(new DragEvent("dragleave", { bubbles: true, cancelable: true }));
    expect(dropzone.getAttribute("data-state")).toBe("idle");
    expect(dragLog).toEqual([true, false]);
    ctrl.destroy();
  });

  it("handles nested dragenter/dragleave without flicker", () => {
    const ctrl = createFileInput({ dropzone });

    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));
    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));
    expect(dropzone.getAttribute("data-state")).toBe("dragging");

    dropzone.dispatchEvent(new DragEvent("dragleave", { bubbles: true, cancelable: true }));
    expect(dropzone.getAttribute("data-state")).toBe("dragging");

    dropzone.dispatchEvent(new DragEvent("dragleave", { bubbles: true, cancelable: true }));
    expect(dropzone.getAttribute("data-state")).toBe("idle");
    ctrl.destroy();
  });

  it("resets drag state on drop", () => {
    const ctrl = createFileInput({ dropzone });
    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));
    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));

    const file = makeFile("a.txt");
    dropzone.dispatchEvent(makeDragEvent("drop", [file]));
    expect(dropzone.getAttribute("data-state")).toBe("idle");
    expect(ctrl.getFiles()).toHaveLength(1);
    ctrl.destroy();
  });

  // -- Preview --

  it("generates previewUrl when preview=true", () => {
    const revokeStub = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const ctrl = createFileInput({ dropzone, preview: true });
    ctrl.addFiles([makeFile("img.png", 10, "image/png")]);

    const entry = ctrl.getFiles()[0];
    expect(entry.previewUrl).toBeTruthy();
    expect(typeof entry.previewUrl).toBe("string");

    ctrl.removeFile(entry.id);
    expect(revokeStub).toHaveBeenCalled();
    revokeStub.mockRestore();
    ctrl.destroy();
  });

  it("does not generate previewUrl when preview=false", () => {
    const ctrl = createFileInput({ dropzone, preview: false });
    ctrl.addFiles([makeFile("img.png", 10, "image/png")]);
    expect(ctrl.getFiles()[0].previewUrl).toBeNull();
    ctrl.destroy();
  });

  it("revokes all preview URLs on clearFiles", () => {
    const revokeStub = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const ctrl = createFileInput({ dropzone, preview: true, multiple: true });
    ctrl.addFiles([makeFile("a.png", 10, "image/png"), makeFile("b.png", 10, "image/png")]);
    ctrl.clearFiles();
    expect(revokeStub).toHaveBeenCalledTimes(2);
    revokeStub.mockRestore();
    ctrl.destroy();
  });

  it("revokes all preview URLs on destroy", () => {
    const revokeStub = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const ctrl = createFileInput({ dropzone, preview: true, multiple: true });
    ctrl.addFiles([makeFile("a.png", 10, "image/png")]);
    ctrl.destroy();
    expect(revokeStub).toHaveBeenCalled();
    revokeStub.mockRestore();
  });

  // -- Destroy cleanup --

  it("removes hidden input on destroy", () => {
    const ctrl = createFileInput({ dropzone });
    const input = dropzone.querySelector("input[type='file']");
    expect(input).not.toBeNull();
    ctrl.destroy();
    expect(dropzone.querySelector("input[type='file']")).toBeNull();
  });

  it("removes drag listeners after destroy", () => {
    const dragLog: boolean[] = [];
    const ctrl = createFileInput({
      dropzone,
      onDragStateChange: (d) => dragLog.push(d),
    });
    ctrl.destroy();

    dropzone.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true }));
    expect(dragLog).toHaveLength(0);
    expect(dropzone.getAttribute("data-state")).toBe("idle");
  });

  // -- Trigger --

  it("opens file dialog on trigger click", () => {
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    const ctrl = createFileInput({ dropzone, trigger: btn });

    const input = dropzone.querySelector("input[type='file']") as HTMLInputElement;
    const clickSpy = vi.spyOn(input, "click");
    btn.click();
    expect(clickSpy).toHaveBeenCalled();
    clickSpy.mockRestore();
    ctrl.destroy();
    btn.remove();
  });

  it("opens file dialog on dropzone click when no trigger", () => {
    const ctrl = createFileInput({ dropzone });
    const input = dropzone.querySelector("input[type='file']") as HTMLInputElement;
    const clickSpy = vi.spyOn(input, "click");
    dropzone.click();
    expect(clickSpy).toHaveBeenCalled();
    clickSpy.mockRestore();
    ctrl.destroy();
  });

  it("opens file dialog on Space/Enter when dropzone acts as button", () => {
    const ctrl = createFileInput({ dropzone });
    const input = dropzone.querySelector("input[type='file']") as HTMLInputElement;
    const clickSpy = vi.spyOn(input, "click");

    dropzone.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(clickSpy).toHaveBeenCalledTimes(1);

    dropzone.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(clickSpy).toHaveBeenCalledTimes(2);

    clickSpy.mockRestore();
    ctrl.destroy();
  });

  // -- Upload --

  it("upload does nothing when upload config is not provided", () => {
    const ctrl = createFileInput({ dropzone });
    ctrl.addFiles([makeFile("a.txt")]);
    ctrl.upload();
    expect(ctrl.getFiles()[0].status).toBe("pending");
    ctrl.destroy();
  });
});
