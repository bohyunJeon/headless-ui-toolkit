/**
 * 브라우저 전용 API 접근을 한곳에 모아 SSR·테스트에서 대체하기 쉽게 합니다.
 * `document`/`window`가 없으면 `undefined`를 반환합니다.
 */

export function isBrowser(): boolean {
  return typeof document !== "undefined" && typeof window !== "undefined";
}

export function getDocument(): Document | undefined {
  return typeof document !== "undefined" ? document : undefined;
}

export function getWindow(): (Window & typeof globalThis) | undefined {
  return typeof window !== "undefined" ? window : undefined;
}

/** 브라우저가 아니면 noop, 아니면 `requestAnimationFrame` */
export function safeRequestAnimationFrame(cb: FrameRequestCallback): number | undefined {
  const w = getWindow();
  if (!w?.requestAnimationFrame) return undefined;
  return w.requestAnimationFrame(cb);
}
