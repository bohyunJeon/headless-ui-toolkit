import { getDocument } from "../dom-adapter.js";

export type EscapeCleanup = () => void;

export function onEscape(
  handler: (event: KeyboardEvent) => void,
  options?: { signal?: AbortSignal; capture?: boolean },
): EscapeCleanup {
  const doc = getDocument();
  if (!doc) {
    return () => {};
  }
  const capture = options?.capture ?? true;
  const fn = (e: KeyboardEvent) => {
    if (e.key === "Escape") handler(e);
  };
  doc.addEventListener("keydown", fn, capture);
  const cleanup: EscapeCleanup = () => {
    doc.removeEventListener("keydown", fn, capture);
  };
  options?.signal?.addEventListener("abort", cleanup, { once: true });
  return cleanup;
}
