import { getDocument } from "./dom-adapter.js";

export type LayerManager = {
  /** 모달·팝오버 스택용으로 증가하는 z-index */
  nextZIndex: () => number;
  /** 컨테이너(기본 `document.body`)에 노드를 붙이고, 언마운트 함수를 반환합니다. SSR이면 noop. */
  mount: (node: HTMLElement) => () => void;
};

export type LayerManagerOptions = {
  baseZIndex?: number;
  /** 기본: `document.body` */
  getContainer?: () => HTMLElement | null | undefined;
};

/**
 * 포털·오버레이의 층위(z-index)와 부모 노드를 묶어 관리합니다.
 */
export function createLayerManager(options?: LayerManagerOptions): LayerManager {
  let z = options?.baseZIndex ?? 1000;
  const getContainer =
    options?.getContainer ??
    (() => {
      const doc = getDocument();
      return doc?.body ?? null;
    });

  return {
    nextZIndex() {
      z += 1;
      return z;
    },
    mount(node: HTMLElement) {
      const parent = getContainer();
      if (!parent) {
        return () => {};
      }
      z += 1;
      node.style.zIndex = String(z);
      parent.appendChild(node);
      return () => {
        node.remove();
      };
    },
  };
}
