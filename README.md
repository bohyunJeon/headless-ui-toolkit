# headless-ui-toolkit

**헤드리스 UI·유틸 라이브러리**입니다. 동작·접근성·상태는 패키지가 제공하고, **스타일은 각 제품 앱의 CSS**에서 입힙니다.

**🔗 데모:** [headless-ui-toolkit-playground.vercel.app](https://headless-ui-toolkit-playground.vercel.app/) — [React](https://headless-ui-toolkit-playground.vercel.app/react/) · [Vue](https://headless-ui-toolkit-playground.vercel.app/vue/) · [Angular](https://headless-ui-toolkit-playground.vercel.app/angular/)

## 패키지

| 패키지 | 역할 |
| --- | --- |
| `@headless-ui-toolkit/core` | a11y·포커스/닫기/키보드 엔진, DOM 어댑터(SSR), 레이어·포지션(Floating UI 연동), controlled 상태 헬퍼, **HTML5 제약 검사**, 폼 id·`aria-*`, 페이지네이션·**캘린더 그리드 수학**(`buildMonthGrid`, `mapCalendarKey`) |
| `@headless-ui-toolkit/behaviors` | DOM 루트에 붙는 헤드리스 **컨트롤러**: Dialog, Tabs, Switch, Disclosure, Popover, Dropdown menu, Select, Combobox, Accordion, Toast, Tooltip, Command palette, Tree, Toolbar, Range slider, Number input, 버튼 상태, **캘린더 월 키보드**(`createCalendarMonthBehavior`), **인라인 데이트피커**(`createInlineDatePicker`, 선택적 시·분) 등 (`core`에 의존) |
| `@headless-ui-toolkit/react` | 위 behaviors에 대응하는 훅(`useDialog`, `useTabs`, `useCalendarMonth`, `useInlineDatePicker`, … 전체 표는 [`docs/FEATURES.md`](docs/FEATURES.md)) |
| `@headless-ui-toolkit/data` | 테이블 정렬 모델(`createTableModel`) + core 페이징 유틸 re-export |
| `@headless-ui-toolkit/http` | `fetch` 래퍼(인터셉터·타임아웃) |
| `@headless-ui-toolkit/router` | History API, `matchPattern`, `parseQuery` |
| `@headless-ui-toolkit/navigation` | 프레임워크 비의존 **사이드/트리 내비**: `createNavigation`(상태·키보드·ARIA props), `router` 어댑터, 필터·breadcrumb·persist 유틸 등(`router` 패키지에 의존) |

**역할 구분:** 범용 DOM·접근성·**폼 제약 검사**는 `core`에 두고, 화면 단위 동작(모달 열고 닫기, 탭 전환 등)은 `behaviors`에 둡니다. `createDialog`의 `validateFormsOnClose`는 내부적으로 core의 `reportHtmlConstraintValidity`를 사용합니다. HTML5 검증 API는 **`@headless-ui-toolkit/core`에서 import하는 것을 권장**하며, 하위 호환을 위해 `@headless-ui-toolkit/behaviors`에서도 동일 이름으로 re-export합니다.

`@headless-ui-toolkit/core`는 필요 시 **`/a11y`**, **`/pagination`**, **`/calendar`** 서브패스로 영역만 가져올 수 있습니다(`package.json`의 `exports`와 동일).

## 사용 방법

이 저장소는 **개인 자산·포트폴리오용**이며 npm 등 패키지 레지스트리에 배포하지 않습니다. 동작은 [배포된 데모](https://headless-ui-toolkit-playground.vercel.app/)에서 바로 보거나, 아래 [라이브러리 개발](#라이브러리-개발이-레포) 절의 명령으로 플레이그라운드를 로컬에서 띄워 확인합니다.

- `@headless-ui-toolkit/react`는 **React 18**을 기준으로 합니다.
- `behaviors`는 `core`에, `navigation`은 `router`에 의존합니다.

import 경로·React 예시·캘린더/데이트피커 패턴은 [`docs/CONSUMER_GUIDE.md`](docs/CONSUMER_GUIDE.md)를 참고하세요.

### 스타일

[`docs/STYLE_CONTRACT.md`](docs/STYLE_CONTRACT.md)의 `data-state`, 데이트피커용 `data-datepicker-*` 등 계약에 맞춰 제품 CSS를 작성합니다.

## 라이브러리 개발(이 레포)

소스 수정·검증·플레이그라운드는 이 저장소 클론 후:

```bash
pnpm install
pnpm build          # 패키지 빌드 (typecheck 전에 behaviors/react dist가 필요할 수 있음)
pnpm typecheck      # TypeScript 검사
pnpm test           # Vitest(jsdom)
```

### UI 확인

| 방식 | 명령 / 방법 |
| --- | --- |
| 단위·DOM 테스트 | `pnpm test` — `packages/**/*.test.ts`, `packages/**/*.test.tsx` |
| React 플레이그라운드 | `pnpm dev:playground-react` → [localhost:5173](http://localhost:5173) — 왼쪽 트리에 `createNavigation` + `createRouter` 연동 |
| Vue 3 플레이그라운드 | `pnpm dev:playground-vue` → [localhost:5174](http://localhost:5174) — 동일 URL 구조, 사이드바는 Vue SFC로 트리 내비 |
| Angular 플레이그라운드 | `pnpm dev:playground-angular` → [localhost:5175](http://localhost:5175) — 링크 메뉴 + `createRouter`, Navigation·breadcrumb는 문서·React/Vue와 동일 경로 |
| 컴포넌트 카탈로그 | 필요 시 Storybook 등 별도 도입 |
| E2E | Playwright / Cypress 등 (별도 의존성) |

React 플레이그라운드는 Vite alias로 `@headless-ui-toolkit/react`·`behaviors`·`core`·`http`·`router`·`navigation`을 소스로 묶습니다. `@headless-ui-toolkit/data`(Table 데모)는 alias가 없어 빌드된 `dist`를 쓰므로 먼저 `pnpm build`가 필요합니다. Vue·Angular는 주로 `@headless-ui-toolkit/behaviors`를 직접 사용하고, 내비·라우터 데모용으로 `navigation`·`router`를 추가로 씁니다.

**URL(세 앱 공통):** `/playground`·`/` 홈, `/playground/demos` 컴포넌트 데모, `/playground/router` Router 실습, `/playground/nav`·`/playground/nav/items`·`/playground/nav/about` Navigation·breadcrumb 예시.

세 앱 모두 Tabs·Dialog·**Disclosure**·Switch·**Calendar**(월 그리드 + 키보드 커서만)·**Datepicker (dialog)**(필드 클릭 → 모달 안 `createInlineDatePicker` / `useInlineDatePicker`)·Button·Table·HTTP 데모와 Dialog **닫기 검증**(`validateFormsOnClose`, `onBeforeClose`, `close({ force: true })`) 예제를 **컴포넌트 데모** 경로에 둡니다(**File Input** 데모는 현재 React·Vue에만 있고 Angular에는 없습니다). Vue·Angular에서는 해당 블록을 **항상 DOM에 두고** `v-show` / `[hidden]`으로만 숨겨, `mounted`·`ngAfterViewInit` 시점에 `createTabs` 등이 한 번 붙도록 해 두었습니다(라우트별 `*ngIf`로 데모를 통째로 제거하면 동일 증상이 날 수 있음 — [CONSUMER_GUIDE.md](docs/CONSUMER_GUIDE.md) 6절).

### 배포(Vercel)

배포 주소: **https://headless-ui-toolkit-playground.vercel.app/**

| 경로 | 내용 |
| --- | --- |
| [`/`](https://headless-ui-toolkit-playground.vercel.app/) | 랜딩 페이지(`apps/playground-landing`) |
| [`/react/`](https://headless-ui-toolkit-playground.vercel.app/react/) | React 플레이그라운드 |
| [`/vue/`](https://headless-ui-toolkit-playground.vercel.app/vue/) | Vue 플레이그라운드 |
| [`/angular/`](https://headless-ui-toolkit-playground.vercel.app/angular/) | Angular 플레이그라운드 |

`pnpm build:vercel`(`scripts/build-playgrounds.sh`)은 라이브러리 패키지를 빌드한 뒤 세 플레이그라운드를 각각 `/react/`·`/vue/`·`/angular/` base로 빌드하고, `apps/playground-landing/index.html`을 루트 랜딩 페이지로 넣어 `dist/playground/`에 합칩니다. `vercel.json`은 이 출력 폴더와 각 앱의 SPA rewrite를 설정합니다.

## 문서

- **[문서 허브](docs/README.md)** — 아래 링크 한눈에 보기
- [기능·역할 목록](docs/FEATURES.md) — 패키지별 API·훅·현재 범위
- [소비자 가이드](docs/CONSUMER_GUIDE.md) — import·캘린더/데이트피커·트러블슈팅
- [스타일 계약](docs/STYLE_CONTRACT.md) — `data-state`, `data-placement`, 파트 이름, 데이트피커 속성

## 라이선스

MIT
