export type AccordionItemPair = { trigger: HTMLElement; content: HTMLElement };

export type AccordionController = {
  open: (index: number) => void;
  close: (index: number) => void;
  toggle: (index: number) => void;
  isOpen: (index: number) => boolean;
  /** 현재 열린 인덱스 집합 (복사본) */
  getOpenIndices: () => Set<number>;
  destroy: () => void;
};

export type AccordionOptions = {
  /** `[data-accordion-item]` 등 각 항목 래퍼를 포함하는 루트 */
  root: HTMLElement;
  /** @default '[data-accordion-item]' */
  itemSelector?: string;
  /** @default '[data-accordion-trigger]' */
  triggerSelector?: string;
  /** @default '[data-accordion-panel]' */
  panelSelector?: string;
  /** @default "single" */
  type?: "single" | "multiple";
  /** 초기에 열어 둘 인덱스. `single`이면 배열의 첫 번째만 적용된다. */
  defaultOpenIndices?: number[];
  onOpenChange?: (openIndices: ReadonlySet<number>) => void;
};

function ensureId(el: HTMLElement, prefix: string): string {
  if (el.id) return el.id;
  el.id = `${prefix}-${Math.random().toString(36).slice(2)}`;
  return el.id;
}

function collectPairs(
  root: HTMLElement,
  itemSelector: string,
  triggerSelector: string,
  panelSelector: string,
): AccordionItemPair[] {
  return Array.from(root.querySelectorAll<HTMLElement>(itemSelector)).map((item, idx) => {
    const trigger = item.querySelector<HTMLElement>(triggerSelector);
    const content = item.querySelector<HTMLElement>(panelSelector);
    if (!trigger || !content) {
      throw new Error(`createAccordion: item ${idx} missing trigger or panel`);
    }
    return { trigger, content };
  });
}

/**
 * WAI-ARIA 아코디언(여러 디스클로저): `single`이면 한 번에 하나만 열림.
 * 트리거는 `button` 권장, 패널은 `role="region"`·`aria-labelledby`를 맞춘다.
 */
export function createAccordion(options: AccordionOptions): AccordionController {
  const itemSelector = options.itemSelector ?? "[data-accordion-item]";
  const triggerSelector = options.triggerSelector ?? "[data-accordion-trigger]";
  const panelSelector = options.panelSelector ?? "[data-accordion-panel]";
  const type = options.type ?? "single";

  const items = collectPairs(options.root, itemSelector, triggerSelector, panelSelector);
  const n = items.length;
  const open: boolean[] = Array.from({ length: n }, () => false);

  const applyDefault = () => {
    const defs = options.defaultOpenIndices ?? [];
    if (defs.length === 0) return;
    if (type === "single") {
      const i = defs.find((x) => x >= 0 && x < n);
      if (i !== undefined) open[i] = true;
    } else {
      defs.forEach((i) => {
        if (i >= 0 && i < n) open[i] = true;
      });
    }
  };
  applyDefault();

  const notify = () => {
    const set = new Set<number>();
    open.forEach((v, i) => {
      if (v) set.add(i);
    });
    options.onOpenChange?.(set);
  };

  const applyItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    const isOpen = open[index];
    const tid = ensureId(item.trigger, "acc-tr");
    const cid = ensureId(item.content, "acc-panel");

    if (item.trigger.tagName !== "BUTTON" && !item.trigger.getAttribute("role")) {
      item.trigger.setAttribute("role", "button");
    }
    item.trigger.setAttribute("aria-expanded", String(isOpen));
    item.trigger.setAttribute("aria-controls", cid);
    item.trigger.setAttribute("data-state", isOpen ? "open" : "closed");

    if (!item.content.getAttribute("role")) {
      item.content.setAttribute("role", "region");
    }
    item.content.setAttribute("aria-labelledby", tid);
    item.content.setAttribute("data-state", isOpen ? "open" : "closed");
    item.content.hidden = !isOpen;
    item.content.setAttribute("aria-hidden", isOpen ? "false" : "true");
  };

  const applyAll = () => {
    for (let i = 0; i < n; i++) applyItem(i);
  };

  applyAll();

  const onClick = (index: number) => () => {
    const next = !open[index];
    if (type === "single" && next) {
      for (let i = 0; i < n; i++) open[i] = i === index;
    } else {
      open[index] = next;
    }
    applyAll();
    notify();
  };

  const listeners: Array<{ el: HTMLElement; fn: () => void }> = [];
  items.forEach((item, i) => {
    const fn = onClick(i);
    item.trigger.addEventListener("click", fn);
    listeners.push({ el: item.trigger, fn });
  });

  return {
    open(index: number) {
      if (index < 0 || index >= n) return;
      if (type === "single") {
        for (let i = 0; i < n; i++) open[i] = i === index;
      } else {
        open[index] = true;
      }
      applyAll();
      notify();
    },
    close(index: number) {
      if (index < 0 || index >= n) return;
      open[index] = false;
      applyAll();
      notify();
    },
    toggle(index: number) {
      if (index < 0 || index >= n) return;
      const next = !open[index];
      if (type === "single" && next) {
        for (let i = 0; i < n; i++) open[i] = i === index;
      } else {
        open[index] = next;
      }
      applyAll();
      notify();
    },
    isOpen: (index: number) => Boolean(open[index]),
    getOpenIndices: () => {
      const set = new Set<number>();
      open.forEach((v, i) => {
        if (v) set.add(i);
      });
      return set;
    },
    destroy() {
      listeners.forEach(({ el, fn }) => el.removeEventListener("click", fn));
    },
  };
}
