# `@headless-ui-toolkit/*` 사용 가이드

툴킷 API를 코드에서 연결하는 방법입니다. 이 저장소는 개인 자산·포트폴리오용이라 패키지 레지스트리에 배포하지 않으며, 별도 설치 절차는 없습니다. 라이브러리는 **ESM만** 제공하고 **헤드리스 동작**만 담당하며, **스타일은 앱 CSS**에서 입힙니다.

---

## 이 문서에서 다루는 것

| 주제 | 절 |
| --- | --- |
| Node·번들러·React peer 등 **전제** | [1. 전제 조건](#1-전제-조건) |
| **목적별 패키지 선택** | [2. 패키지 선택](#2-패키지-선택) |
| **`exports`·서브패스 import** | [3. import 경로](#3-import-경로) |
| React **`useDialog` 최소 예**·캘린더/데픽·Dialog 조합 | [4. React 예시](#4-react-예시) ~ [5. 캘린더 vs 데이트피커](#5-캘린더-vs-데이트피커) |
| Vue·Angular·**라우트 언마운트 주의** | [6. React가 아닌 스택](#6-react가-아닌-스택) |
| 스타일·Floating UI | [7. 스타일](#7-스타일) ~ [8. Floating UI](#8-floating-ui위치-계산) |
| 런타임 **트러블슈팅** | [9. 문제가 생겼을 때](#9-문제가-생겼을-때) |

**다루지 않는 것:** 패키지별 API 전체 목록·역할 매핑은 [FEATURES.md](./FEATURES.md), DOM `data-*` 계약은 [STYLE_CONTRACT.md](./STYLE_CONTRACT.md), 플레이그라운드 URL 매핑은 [docs/README.md](./README.md)를 봅니다.

---

## 다른 문서와 역할

| 문서 | 소비자에게 쓸 때 |
| --- | --- |
| [FEATURES.md](./FEATURES.md) | 무엇이 있는지·패키지별 진입점·React 훅 대응표 |
| [STYLE_CONTRACT.md](./STYLE_CONTRACT.md) | `data-state`·`data-nav-*`·데이트피커 속성 등 CSS 선택자 |
| [README.md](../README.md) | 모노레포 클론 후 `pnpm build` / 플레이그라운드 명령 |

---

## 소비 흐름 한눈에 보기

1. **환경:** Node LTS, 번들러에서 **ESM `import`**. React 훅 쓰면 **React 18**.
2. **의존성:** 목적에 맞게 `core` / `behaviors` / `react` / `data` / `http` / `router` / `navigation` 조합 — [2절 표](#2-패키지-선택) 참고.
3. **코드:** 패키지 루트 또는 `core` 서브패스 import → 마크업에 ref 연결 → 제품 CSS로 [STYLE_CONTRACT](./STYLE_CONTRACT.md) 맞추기.

---

## 1. 전제 조건

| 항목 | 권장 |
| --- | --- |
| Node.js | 팀 표준 LTS |
| 모듈 형식 | 번들러(Vite, Webpack 5, Rspack 등)에서 **ESM `import`** 사용 |
| TypeScript | 선택. 패키지에 `.d.ts`가 포함되어 있음 |
| React(훅 사용 시) | **18.x** (`@headless-ui-toolkit/react`의 peer) |

---

## 2. 패키지 선택

| 하려는 일 | 패키지 |
| --- | --- |
| React 앱에서 Dialog·Tabs 등 **훅으로 연결** | `@headless-ui-toolkit/react` (내부적으로 `behaviors`·`core` 사용) |
| Vue / Angular / Svelte / 바닐라 DOM에서 **팩토리만** | `@headless-ui-toolkit/behaviors` + `@headless-ui-toolkit/core` |
| 포커스 트랩·폼 HTML5 검증·캘린더 **그리드 수학** 등만 | `@headless-ui-toolkit/core` |
| 테이블 **정렬 모델**(+ 페이징 유틸) | `@headless-ui-toolkit/data` |
| API 호출 **`fetch` 래퍼** | `@headless-ui-toolkit/http` |
| History **라우터·경로 매칭** | `@headless-ui-toolkit/router` |
| **사이드바·LNB·breadcrumb**(스타일 없음, 라우터와 조합) | `@headless-ui-toolkit/navigation` + `@headless-ui-toolkit/router` |
---

## 3. import 경로

- 기본 진입점: `@headless-ui-toolkit/core`, `@headless-ui-toolkit/behaviors`, `@headless-ui-toolkit/react` 등 패키지 루트.
- `@headless-ui-toolkit/core`만 영역 단위로 줄이고 싶을 때(번들 분할):

  - `@headless-ui-toolkit/core/a11y`
  - `@headless-ui-toolkit/core/pagination`
  - `@headless-ui-toolkit/core/calendar`

`package.json`의 `exports`와 동일합니다.

---

## 4. React 예시

### `useDialog` 최소 패턴

`useDialog`는 **콜백 ref**(`contentRef`, `triggerRef`)와 **`open` / `close` / `toggle`** 메서드를 반환합니다. 콘텐츠 노드는 보통 항상 마운트해 두고, 라이브러리가 `data-state`·**`hidden`**(비 `<dialog>` 패널)·`aria-*` 등으로 열림·닫힘을 반영합니다(플레이그라운드와 동일 패턴). 초기 HTML에 `hidden`을 두어도 열릴 때 해제됩니다.

```tsx
import { useDialog } from "@headless-ui-toolkit/react";

export function Example() {
  const { contentRef, triggerRef, toggle } = useDialog({
    closeOnEscape: true,
  });

  return (
    <section>
      <button type="button" ref={triggerRef}>
        다이얼로그 열기
      </button>
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        data-state="closed"
      >
        <p>콘텐츠</p>
        <button type="button" onClick={() => toggle()}>
          닫기
        </button>
      </div>
    </section>
  );
}
```

다른 훅은 `rootRef`만 쓰는 경우, `triggerRef`·`listboxRef` 쌍인 경우 등 패턴이 다릅니다. 전체 시그니처·옵션은 패키지 타입·TSDoc과 `apps/playground-react`를 기준으로 하면 됩니다.

---

## 5. 캘린더 vs 데이트피커

월 키보드 커서만 옮길지, 선택된 **날짜·시간 값**을 라이브러리가 들고 갈지에 따라 API가 갈립니다. 셀 그리드는 둘 다 `buildMonthGrid`(core)로 그릴 수 있습니다.

| 목적 | 추천 API | 비고 |
| --- | --- | --- |
| 월 단위 그리드에서 **키보드로 "커서"만** 옮기고, 선택·값은 앱이 직접 처리 | `useCalendarMonth` / `createCalendarMonthBehavior` | 그리드 루트에 `data-month` / `data-year` / `data-cursor` |
| **선택된 날짜(·시간)** 을 라이브러리가 추적하고, 셀 클릭·Enter/Space로 확정 | `useInlineDatePicker` / `createInlineDatePicker` | 셀에 `data-datepicker-day="YYYY-MM-DD"`(로컬). `formatLocalDateKey` export 사용 가능 |
| 필드 클릭 → **모달** 안에서 고르기 | `useDialog` + `useInlineDatePicker` (또는 `createDialog` + `createInlineDatePicker`) | 플레이그라운드 **Datepicker (dialog)** 섹션과 동일 패턴 |

**시간 포함:** `withTime: true`이면 `type="time"` 입력(권장) 또는 `hourInput`+`minuteInput`을 넘깁니다. React에서는 시간 입력이 그리드보다 늦게 붙을 수 있으므로 `timeInputRef` 등 **콜백 ref**로 `setTimeInput`에 연결합니다.

**Dialog와 같은 DOM 노드에 루트를 두는 경우(React):** `createDialog`의 콘텐츠 요소와 `createInlineDatePicker`의 `root`가 같아야 하면, 한 요소에 두 훅의 ref를 합칩니다.

```tsx
const { contentRef: dialogContentRef, triggerRef, close } = useDialog({ closeOnEscape: true });
const { containerRef: pickerRootRef, gridRef, /* … */ } = useInlineDatePicker({ /* … */ });

const panelRef = useCallback((el: HTMLElement | null) => {
  dialogContentRef(el);
  pickerRootRef(el);
}, [dialogContentRef, pickerRootRef]);

// 패널: ref={panelRef}, 그리드: ref={gridRef}
```

`useDialog`의 `onOpenChange`에서 패널이 열릴 때 `refreshPresentation()`을 한 번 호출하면, 그리드 셀이 다시 그려진 뒤 `aria-selected`를 맞추기 좋습니다(플레이그라운드는 `requestAnimationFrame` + ref로 안정적인 콜백을 유지).

Vue·Angular는 `apps/playground-vue` / `apps/playground-angular`의 **Datepicker (dialog)** 구현을 그대로 참고하면 됩니다.

---

## 6. React가 아닌 스택

`@headless-ui-toolkit/behaviors`의 `createTabs`, `createDialog` 등을 컴포넌트 `mounted` / `useLayoutEffect`에 상응하는 시점에 연결하고, 해제 시 `destroy`·구독 정리 패턴을 따릅니다. Vue·Angular 예시는 각각 `apps/playground-vue`, `apps/playground-angular`에 있습니다.

**SPA 라우트 + `*ngIf` / `v-if` 주의:** 데모 블록이 **처음 마운트될 때** 루트에 없으면 `onMounted` / `ngAfterViewInit`에서 연결한 `createTabs`·`createDialog`가 실행되지 않습니다. 나중에 해당 라우트로 들어와도 자동으로 다시 붙지 않을 수 있어, Tabs가 전부 보이거나 Dialog 백드롭만 남는 등의 증상이 납니다. 플레이그라운드는 데모 루트를 **항상 DOM에 두고** `v-show` 또는 `[hidden]`으로만 숨기는 방식으로 이를 피합니다.

---

## 7. 스타일

기본 테마 CSS는 없습니다. `data-state`, `data-placement`, 내비 `data-nav-*`, 데이트피커용 `data-datepicker`·`data-value` 등은 [STYLE_CONTRACT.md](./STYLE_CONTRACT.md)에 정의되어 있으니 제품 앱에서 선택자를 맞춥니다.

---

## 8. Floating UI(위치 계산)

레이어 위치가 필요한 동작은 앱이 `@floating-ui/dom` 등에서 `computePosition`을 가져와 코어/비헤이비어가 기대하는 형태로 넘깁니다. 라이브러리 코어는 **Floating UI 패키지에 직접 의존하지 않습니다**. 주입 대상 API는 `@headless-ui-toolkit/core`의 `applyFloatingPosition`·`applyFloatingUiResult`·`syncFloatingWithComputePosition`이며, 시그니처는 TSDoc을 참고하세요(현재 플레이그라운드에는 Floating UI 주입 예시가 없습니다).

---

## 9. 문제가 생겼을 때

| 증상 | 확인 |
| --- | --- |
| ESM 관련 오류 | `import`만 사용(CommonJS `require` 없음), 번들러가 ESM 처리 가능한지 |
| 타입만 안 보임 | IDE가 `node_modules`의 `exports.types`를 읽는지, TS `moduleResolution`이 `bundler` 또는 `node16`/`nodenext`인지 |
| `div` + `useDialog`인데 **딤만 보이고 패널이 안 보임** | 예전 버전에서는 콘텐츠에 `hidden`만 두고 라이브러리가 건드리지 않으면 `display: none`이 유지될 수 있었습니다. 최신 `createDialog`는 비 `<dialog>`일 때 `hidden`을 열림·닫힘에 맞춥니다. 여전히 이상하면 `data-state`·`[hidden]`·고정 `z-index` 등 제품 CSS 충돌을 확인하세요([STYLE_CONTRACT.md](./STYLE_CONTRACT.md)). |
| 데이트피커 셀 클릭해도 값이 안 바뀜 | 각 날짜 셀에 **`data-datepicker-day="YYYY-MM-DD"`**(로컬)가 있는지 확인. `formatLocalDateKey`로 생성하는 것을 권장합니다. |
| Dialog 안에서 `aria-selected`가 어긋남 | 셀 목록이 리렌더된 뒤 `refreshPresentation()` 호출(플레이그라운드는 다이얼로그 `onOpenChange` + rAF 등). |
| Tabs 세 패널이 동시에 보이거나 Dialog가 안 닫힘(라우트 전환 후) | 데모 마크업이 `*ngIf`/`v-if`로 **언마운트**됐다가 나중에 보이면, 초기화 시점에 behaviors가 붙지 않았을 수 있음. 루트를 유지하고 `v-show`/`[hidden]`으로 전환하거나, 라우트 진입 시마다 `createTabs` 등을 다시 연결([6절](#6-react가-아닌-스택)). |

---

## 10. 더 읽을 곳

| 문서 | 내용 |
| --- | --- |
| [docs/README.md](./README.md) | 문서 허브·플레이그라운드 대응표 |
| [FEATURES.md](./FEATURES.md) | 기능 한눈에 보기·패키지별 API·훅 목록 |
| [STYLE_CONTRACT.md](./STYLE_CONTRACT.md) | `data-state`·`data-nav-*`·데이트피커 속성 등 스타일 계약 |
| [README.md](../README.md) | 모노레포 요약·개발 명령 |
