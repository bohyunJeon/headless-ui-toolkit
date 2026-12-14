export type ToastPushOptions = {
  /** 없으면 내부에서 생성 */
  id?: string;
  message: string;
  /** 0 이하이면 자동 제거 안 함 */
  durationMs?: number;
};

export type ToastRegionController = {
  push: (opts: ToastPushOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
  destroy: () => void;
};

export type ToastRegionOptions = {
  /** @default "polite" */
  politeness?: "polite" | "assertive";
  onDismiss?: (id: string) => void;
};

/**
 * 라이브 영역 컨테이너에 토스트 노드를 쌓는다. 스타일·애니메이션은 제품 CSS에서 `data-state` 등으로 처리한다.
 */
export function createToastRegion(
  container: HTMLElement,
  options: ToastRegionOptions = {},
): ToastRegionController {
  const politeness = options.politeness ?? "polite";
  container.setAttribute("role", politeness === "assertive" ? "alert" : "status");
  container.setAttribute("aria-live", politeness);
  container.setAttribute("aria-relevant", "additions text");

  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const dismiss = (id: string) => {
    const t = timers.get(id);
    if (t !== undefined) {
      clearTimeout(t);
      timers.delete(id);
    }
    const el = Array.from(container.querySelectorAll<HTMLElement>("[data-toast-id]")).find(
      (node) => node.getAttribute("data-toast-id") === id,
    );
    el?.remove();
    options.onDismiss?.(id);
  };

  const push = (opts: ToastPushOptions): string => {
    const id = opts.id ?? `toast-${Math.random().toString(36).slice(2)}`;
    const node = document.createElement("div");
    node.setAttribute("data-toast-id", id);
    node.setAttribute("data-state", "open");
    node.textContent = opts.message;
    container.append(node);

    const duration = opts.durationMs;
    if (duration !== undefined && duration > 0) {
      timers.set(
        id,
        setTimeout(() => dismiss(id), duration),
      );
    }
    return id;
  };

  const clear = () => {
    timers.forEach((t) => clearTimeout(t));
    timers.clear();
    container.replaceChildren();
  };

  return {
    push,
    dismiss,
    clear,
    destroy() {
      clear();
    },
  };
}
