# 기능·역할 목록

모노레포에 **들어 있는 기능**을 먼저 한눈에 보여 주고, 이어서 패키지 요약·패키지별 상세 표로 정리합니다. API 시그니처·옵션은 각 패키지 소스·`dist/*.d.ts`의 TSDoc을 정본으로 하세요.

**전제:** UI는 **헤드리스**입니다. 동작·접근성·상태는 라이브러리가 맞추고, **스타일은 제품 CSS**에서 [STYLE_CONTRACT.md](./STYLE_CONTRACT.md) 계약에 따라 입힙니다.

---

## 이 라이브러리를 쓰면 좋은 경우

- **디자인 시스템·제품 UI를 직접 그리되**, 모달·메뉴·탭·콤보 등 **접근성·키보드·포커스**를 매번 처음부터 짓기 싫을 때
- **React 18** 앱에서는 `@headless-ui-toolkit/react` 훅으로 빠르게 붙이고, **Vue·Angular·Svelte** 등에서는 같은 동작을 `behaviors` 팩토리로 DOM에 연결할 때
- **테이블 정렬·페이지네이션**, **`fetch` 래퍼**, **History 기반 라우팅**, **사이드바·LNB·breadcrumb**처럼 제품 셸에 자주 나오는 조각을 **프레임워크에 덜 묶인** 모듈로 쓰고 싶을 때

## 이 라이브러리가 맡기 어려운 것

- **완성된 시각 테마·컴포넌트 라이브러리** — 색·간격·타이포는 전부 소비 앱이 담당합니다.
- **`<table>` 마크업·그리드 UI 자체** — `data` 패키지는 정렬 **모델**만 제공합니다.
- **풀스택 라우팅 프레임워크** — `router`는 History·매칭·쿼리 파싱 수준의 **최소 빌딩 블록**입니다.

---

## 기능 한눈에 보기

아래는 **패키지 경계와 무관하게** “무슨 일을 할 수 있는지”만 묶었습니다. 실제 import 경로는 뒤의 패키지 절을 따르세요.

### 헤드리스 UI 동작 (`behaviors` + `react` 훅)

| 영역 | 포함 기능 |
| --- | --- |
| **오버레이·떠 있는 UI** | 다이얼로그, 디스클로저, 팝오버, 툴팁, 드롭다운 메뉴, 토스트 영역 |
| **선택·입력** | 셀렉트, 콤보박스, 스위치, 버튼 pressed·loading·disabled(`setButtonState`), 숫자 입력 스텝, range 슬라이더 `data-state`, 파일 인풋(드래그앤드롭·파일 선택·미리보기·업로드 진행률) |
| **구조·탐색** | 탭, 아코디언, 트리 뷰, ARIA 툴바(동작만), 명령 팔레트(콤보 + Escape 흐름) |
| **날짜** | 월 단위 캘린더 키보드 커서(`createCalendarMonthBehavior`), 인라인 데이트피커(시간 옵션) |

### 저수준 UI 프리미티브 (`core`)

포커스 트랩·포커스 복귀, 바깥 클릭·Escape 닫기, roving `tabIndex`, 레이어/z-index 스택, Floating UI 연동용 위치 적용, controlled/uncontrolled 헬퍼, HTML5 폼 검증 보고, 필드 id·`aria-describedby`, 페이지네이션 수학, **캘린더 월 그리드 수학**(`buildMonthGrid`, `mapCalendarKey`) 등. 대부분은 `behaviors` 안에서 쓰이며, **폼 검증·캘린더 수학만** 따로 쓰는 경우도 흔합니다.

### 데이터·HTTP

| 항목 | 설명 |
| --- | --- |
| **테이블** | 행·열 정의 기반 정렬 모델(`createTableModel`), 정렬된 행 조회 |
| **페이징** | 총 페이지·현재 페이지 슬라이스·표시할 페이지 번호 창 등(`core`와 동일 API를 `data`에서 re-export) |
| **HTTP** | `fetch` 클라이언트, 인터셉터, 타임아웃, `HttpError`, JSON 파싱 보조 |

### 라우팅·앱 내비게이션

| 항목 | 설명 |
| --- | --- |
| **라우터** | History 구독·이동, 경로 패턴 매칭, 쿼리스트링 파싱, 라우트 트리 순회(`listRoutePaths`, `walkRouteTree`) |
| **내비게이션** | 사이드/LNB용 `createNavigation`, 라우터 어댑터, 활성 항목·펼침·포커스·`data-nav-*` 바인딩 헬퍼, breadcrumb, 검색/명령 팔레트용 평탄화, 로컬 저장 persist, 사이드바 레이아웃·typeahead·포커스 복구 등 보조 동작 |

---

## 패키지 요약

| 패키지 | 한 줄 역할 | 주로 쓰는 제품 영역 |
| --- | --- | --- |
| `@headless-ui-toolkit/core` | a11y·포커스/닫기/키보드·레이어·Floating 연동·폼 검증·페이지네이션·캘린더 **수학** | 커스텀 컨트롤을 직접 만들 때, 폼/캘린더 유틸만 필요할 때 |
| `@headless-ui-toolkit/behaviors` | DOM에 붙는 **헤드리스 컨트롤러**(Dialog, Tabs, Select …) | 모든 프레임워크에서 “동작만” 사고 싶을 때 |
| `@headless-ui-toolkit/react` | 위 behaviors를 **React 훅**으로 연결 | React 18 앱 |
| `@headless-ui-toolkit/data` | 테이블 **정렬 모델** + 페이징 유틸 re-export | 리스트·테이블 화면 |
| `@headless-ui-toolkit/http` | `fetch` 래퍼·에러 타입 | API 레이어 |
| `@headless-ui-toolkit/router` | History **최소 라우터**·매칭·쿼리 | SPA 셸, 내비와 조합 |
| `@headless-ui-toolkit/navigation` | **프레임워크 비의존** 사이드/트리 내비·breadcrumb·검색·persist | 콘솔·대시보드 LNB, 문서 사이트 목차 |

의존 관계: `navigation` → `router`. `behaviors` → `core`. `react` → `behaviors`(및 간접적으로 `core`).

---

## `@headless-ui-toolkit/core`

| 영역 | 제공 |
| --- | --- |
| **포커스** | `createFocusTrap` — 모달 안 Tab 순환; `createFocusManager`(동일)·`saveActiveElement` — 포커스 복귀 |
| **닫기** | `attachOutsidePointerDown`, `createDismissManager` — Escape + 바깥 클릭(SSR 시 리스너 생략) |
| **키보드·탭** | `createRovingTabIndex` — roving `tabIndex`; `createVerticalListKeyboardNavigation` — 세로 목록 + PageUp/Down |
| **Escape** | `onEscape` — 문서 캡처 단계에서 Escape 처리 |
| **상태(바닐라)** | `resolveControlledState`, `setUncontrolledOrNotify` — controlled / uncontrolled 판별·갱신 |
| **레이어·포털** | `createLayerManager` — `body` 마운트·z-index 스택 |
| **위치(Floating UI)** | `applyFloatingPosition`, `applyFloatingUiResult`, `syncFloatingWithComputePosition` — 앱이 주입한 `computePosition`(`@floating-ui/dom` 등) 결과를 DOM에 반영(코어는 외부 패키지에 비의존) |
| **DOM 어댑터(SSR)** | `isBrowser`, `getDocument`, `getWindow`, `safeRequestAnimationFrame` — `document` 없을 때 안전 |
| **폼(HTML5)** | `reportFormsValidity`, `reportStandaloneFormControlsValidity`, `reportHtmlConstraintValidity` — 컨테이너 루트 기준 `checkValidity` / `reportValidity` |
| **폼(id·ARIA)** | `createFormFieldIds`, `createIdGenerator`, `setAriaDescribedBy`, `mergeAriaDescribedBy`, `setFieldInvalid` |
| **페이지네이션** | `clampPage`, `getTotalPages`, `getPageSlice`, `getVisiblePageWindow` 등 |
| **캘린더(수학)** | `buildMonthGrid` — 월 기준 그리드 셀 배열, `mapCalendarKey` — 키보드 액션 매핑 |

`@headless-ui-toolkit/behaviors`의 Dialog·Tabs·캘린더 동작이 위 프리미티브를 사용합니다.

**서브패스(선택):** `@headless-ui-toolkit/core/a11y`, `…/pagination`, `…/calendar` — 메인 번들 대신 영역만 가져올 때 사용합니다(`package.json`의 `exports`와 동일).

---

## `@headless-ui-toolkit/behaviors`

DOM 루트 요소에 연결하는 **팩토리 함수**와 **컨트롤러**입니다.

| 기능 | 진입점 | 비고 |
| --- | --- | --- |
| **버튼·토글 상태** | `setButtonState` | `data-state`, `aria-pressed`, `data-loading`, `disabled` 등만 세팅 |
| **스위치** | `createSwitch` | `role="switch"`, 클릭·Space/Enter |
| **다이얼로그** | `createDialog` | 포커스 트랩, Escape, (비 `<dialog>` 시) 풀뷰포트 백드롭·패널 `hidden` 동기화(`createDisclosure`와 동일), 닫기 시 `validateFormsOnClose`(내부적으로 core의 `reportHtmlConstraintValidity`). 별칭 export: `reportDialogFormsValidity`·`reportDialogConstraintValidity`(각각 `reportFormsValidity`·`reportHtmlConstraintValidity`와 동일) |
| **탭** | `createTabs` | `role="tablist"`/`tab`/`tabpanel`, roving, 클릭 시 선택 |
| **디스클로저** | `createDisclosure` | 단일 트리거·패널 열림/닫힘 |
| **팝오버** | `createPopover` | 트리거·패널, `placement`→패널 `data-placement`, Escape·바깥 클릭, 선택적 포커스 트랩 |
| **드롭다운 메뉴** | `createDropdownMenu` | `role="menu"` / `menuitem`, roving, Escape·바깥 클릭 |
| **셀렉트** | `createSelect` | `role="combobox"` 버튼 + `listbox`/`option`, 키보드·선택·닫기 |
| **콤보박스** | `createCombobox` | 입력 + `listbox`, `aria-activedescendant`; 필터 후 `syncOptions()` |
| **캘린더(키보드)** | `createCalendarMonthBehavior` | 그리드 루트에 키보드로 커서 날짜 이동, `data-month`/`data-year` 등 |
| **인라인 데이트피커** | `createInlineDatePicker` | `root`+`gridRoot`에 연결. 날짜 셀에 `data-datepicker-day`(로컬 `YYYY-MM-DD`), 클릭·Enter/Space로 확정. `withTime`이면 `timeInput`(`type="time"`) 또는 `hourInput`+`minuteInput`. 컨트롤러: `getValue`/`setValue`, `getCursor`/`setCursor`/`stepMonth`, `setTimeInput`·`setHourMinuteInputs`(늦게 마운트되는 입력), `refreshPresentation`, `destroy`. **`formatLocalDateKey`** re-export로 셀 속성 생성에 사용 |
| **아코디언** | `createAccordion` | 루트 + `data-accordion-item`/`trigger`/`panel`, `single`·`multiple` |
| **토스트** | `createToastRegion` | 라이브 영역 컨테이너에 메시지 푸시·자동 제거 |
| **툴팁** | `createTooltip` | 호버·포커스 지연, `aria-describedby`, `role="tooltip"`, 패널 `data-state`·`data-placement` |
| **명령 팔레트** | `createCommandPalette` | `createCombobox` + Escape 단계 소비(`onEscape`); 모달·단축키는 앱에서 조합 |
| **트리** | `createTreeView` | `role="tree"`·`treeitem`, 세로 roving, `aria-expanded` 시 ←/→, 선택적 `defaultExpanded`로 초기 펼침 |
| **툴바(ARIA)** | `createToolbar` | WAI-ARIA Toolbar **동작만**: `role="toolbar"`, 수평 roving·화살표 키. 고정 상단 바·리본 레이아웃·스타일은 포함하지 않음 |
| **슬라이더(범위)** | `createRangeSlider` | `<input type="range">`에 `data-state` 동기화 |
| **숫자 입력** | `createNumberInput` | `type="number"`에 Arrow/Page/Home/End 스텝 |
| **파일 인풋** | `createFileInput` | 드래그앤드롭·파일 선택·`accept`/`maxFileSize`/`maxFiles` 검증. **미리보기**(`preview: true`)·**업로드 진행률**(`upload` 옵션)은 각각 on/off 가능. 아래 별도 절 참고. 플레이그라운드 데모는 React·Vue에만 있음 |

#### 파일 인풋 상세

`createFileInput`은 **드롭존 요소**에 연결해 드래그앤드롭·파일 대화상자·검증·(옵션) 미리보기·(옵션) 업로드를 담당합니다. 스타일·레이아웃·미리보기 UI는 **앱이 전적으로 결정**합니다.

**옵션 on/off 기능:**

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `preview` | `false` | `true`이면 `URL.createObjectURL(file)` → `FileEntry.previewUrl`에 저장. **URL만 제공하며 렌더링은 앱 마크업이 담당**(썸네일·배경·모달 등 자유). `removeFile`/`clearFiles`/`destroy` 시 `URL.revokeObjectURL` 자동 호출 |
| `upload` | 생략(비활성) | `{ url, method?, headers?, fieldName?, withCredentials? }` 객체를 주면 XHR 업로드 활성. `FileEntry.status`(`pending` → `uploading` → `complete` / `error`)·`progress`(0–100) 갱신 + `onUploadProgress`/`onUploadComplete`/`onUploadError` 콜백. `abortUpload(id)`로 개별 중단 |

**항상 동작하는 기능:**

- **드래그앤드롭:** `dropzone`에 `data-state="idle"|"dragging"` + `onDragStateChange` 콜백
- **파일 선택:** 숨겨진 `<input type="file">` 내부 생성, `trigger` 클릭(없으면 dropzone 클릭)으로 대화상자 열기
- **검증:** `accept`(MIME 와일드카드 + 확장자)·`maxFileSize`·`maxFiles` — 실패 시 `onValidationError` 콜백, 파일 목록에 추가하지 않음

컨트롤러: `addFiles`, `removeFile`, `clearFiles`, `getFiles`, `openFileDialog`, `upload`, `abortUpload`, `destroy`

플레이그라운드에서는 **Calendar** 섹션만 월 키보드 커서 데모이고, **날짜 클릭**은 앱에서 `setCursor`로 연결합니다. **Datepicker (dialog)** 섹션은 필드 클릭 → `createDialog`/`useDialog` 패널 안에서 `createInlineDatePicker`/`useInlineDatePicker`로 값을 고르는 조합 예시입니다.

**core 심볼 re-export:** 닫기·폼 검증·필드 id·`aria-describedby` 등 일부 유틸은 `@headless-ui-toolkit/core`와 **동일 이름**으로 behaviors에서도 re-export합니다. 폼/HTML5 검증만 쓸 때는 core 직접 import를 권장합니다([README.md](../README.md) 참고).

---

## `@headless-ui-toolkit/react`

| 훅 | 대응 behaviors |
| --- | --- |
| `useTabs` | `createTabs` |
| `useDialog` | `createDialog` |
| `useSwitch` | `createSwitch` |
| `useDisclosure` | `createDisclosure` |
| `usePopover` | `createPopover` |
| `useDropdownMenu` | `createDropdownMenu` |
| `useSelect` | `createSelect` |
| `useCombobox` | `createCombobox` |
| `useControllableState` | (core `resolveControlledState` 계열과 함께) controlled / uncontrolled 단일 훅 |
| `useCalendarMonth` | `createCalendarMonthBehavior` |
| `useInlineDatePicker` | `createInlineDatePicker` |
| `useAccordion` | `createAccordion` |
| `useToastRegion` | `createToastRegion` |
| `useTooltip` | `createTooltip` |
| `useCommandPalette` | `createCommandPalette` |
| `useTreeView` | `createTreeView` |
| `useToolbar` | `createToolbar` |
| `useRangeSlider` | `createRangeSlider` |
| `useNumberInput` | `createNumberInput` |
| `useFileInput` | `createFileInput` |

`createCombobox`에는 Escape 소비용 **`consumeEscape`** 옵션이 있다(명령 팔레트·커스텀 닫기 흐름).

그 외 behaviors(`setButtonState` 등)는 훅 없이 `create*`를 `useLayoutEffect` 등으로 직접 연결하면 됩니다.

---

## `@headless-ui-toolkit/data`

### 테이블 (헤드리스)

마크업(`<table>`, `<tr>`)이나 셀 렌더링은 **포함하지 않습니다.** 행 데이터와 정렬 로직만 다루는 모델입니다. 제품에서 `getSortedRows()` 결과를 map 해 그리면 됩니다.

| API / 타입 | 역할 |
| --- | --- |
| `createTableModel(rows, columns)` | 초기 행 배열 + `ColumnDef[]`로 모델 생성 |
| `ColumnDef<T>` | `id`, `accessor(row) => 값`, 선택적 `compare(a,b)` |
| `setSort(columnId, direction)` | 정렬 열·방향 설정 (`direction`은 `asc` / `desc` / `null`) |
| `getSort()` | 현재 `TableSortState` |
| `getSortedRows()` | 정렬이 반영된 행 배열 (원본 `setRows` 데이터의 복사본을 정렬) |
| `setRows` / `getRows` | 행 데이터 교체·조회 |

정렬 해제는 `setSort(null, null)` 패턴으로 모델 내부에서 처리됩니다 (`columnId`가 `null`이면 정렬 없음).

### 페이징

| 기능 | 설명 |
| --- | --- |
| (re-export) | `clampPage`, `getTotalPages`, `getPageSlice`, `getVisiblePageWindow` 등 — `@headless-ui-toolkit/core`와 동일 API |

테이블 한 페이지에 보여 줄 **슬라이스**는 `getPageSlice` 등으로 잘라 쓰고, **정렬**은 `getSortedRows()` 이후에 적용하는 식으로 조합하는 경우가 많습니다.

---

## `@headless-ui-toolkit/http`

| 기능 | 설명 |
| --- | --- |
| `createHttpClient` | `fetch` 기반 클라이언트, 요청/응답 인터셉터, 타임아웃 |
| `parseJson` | JSON 파싱 유틸 |
| `HttpError` | HTTP 오류 타입 |

---

## `@headless-ui-toolkit/router`

| 기능 | 설명 |
| --- | --- |
| `createRouter` | History API 구독·이동 |
| `matchPattern` | 경로 패턴 매칭 |
| `parseQuery` | 쿼리스트링 파싱 |
| `listRoutePaths` / `walkRouteTree` / `RouteTreeNode` | 라우트 트리 순회·경로 나열(타입 포함) — `@headless-ui-toolkit/navigation`에서도 re-export |

---

## `@headless-ui-toolkit/navigation`

트리·섹션·링크·트리거 마크업에 **ARIA·키보드·활성 경로**를 맞추는 컨트롤러와, 라우터·검색·모바일 드로어 조합을 위한 순수 유틸입니다. **DOM 레이아웃·CSS는 포함하지 않습니다.** 스타일 훅은 [STYLE_CONTRACT.md](./STYLE_CONTRACT.md)의 `data-nav-*` 절을 참고하세요.

| 영역 | 제공 |
| --- | --- |
| **컨트롤러·바인딩** | `createNavigation` — `NavigationItem[]` + `NavigationRouterAdapter`(보통 `createNavigationRouterAdapter(router)`). `buildRootProps` / `buildItemProps` / `buildTriggerProps` / `buildContentProps` / `buildLinkProps` / `buildSectionProps` / `buildDividerProps`, `extractNavigationItemMetadata` |
| **라우터 연동** | `createNavigationRouterAdapter`, `defaultMatchItemToPath`, `resolveActiveItemId`, `matchNavigationItemToPath`, `matchPathToCurrent`, `scoreNavigationItemMatch` 등 |
| **경로** | `normalizePath`, `pathMatchesHref`, `stripPathForMatch` |
| **트리·가시성** | `buildItemMaps`, `flattenAllItems`, `getAncestors`, `getVisibleFocusableIds`, `getVisibleItemsOrder`, `hasVisibleChildren`, `filterNavigationByVisibility`, `filterNavigationItems`, `findFirstAccessibleNavItem`, `sortNavigationSiblings`, `sortNavigationTreeDeep`, `getNavigationChildrenOf`, `getTopLevelNavigationItems` |
| **breadcrumb** | `buildNavigationBreadcrumb` |
| **검색·명령 팔레트** | `flattenNavigationForSearch`, `filterNavigationSearchEntries` |
| **모바일 드로어 보조** | `getMobileDrawerSearchSource`, `suggestMobileDrawerInitialFocusId` |
| **persist** | `createMemoryNavigationPersistence`, `createLocalStorageNavigationPersistence`, 스냅샷 직렬화·`load`/`save`/`merge`/`parse` 헬퍼 |
| **동작 보조** | `createSidebarLayoutState`, `createNavigationTypeahead`, `createRailHoverExpandIntent`, `captureNavigationFocus` / `shouldRestoreNavigationFocus` |
| **컨텍스트·권한 훅** | `asPermissionSet`, `NavigationContext` 기반 `isNavigationItemDisabled` / `isNavigationItemHidden` / `isNavigationStructuralNode` |
| **라우터 re-export** | `listRoutePaths`, `walkRouteTree`, `RouteTreeNode` |

플레이그라운드: React·Vue·Angular 셸에 `createNavigation` + 라우터 연동, `/playground/nav` 등에서 breadcrumb·트리 내비 예시 — [docs/README.md](./README.md)·루트 [README.md](../README.md)의 URL 표를 참고하세요.

---

## 범위

이 문서의 패키지·행위 표가 현재 공개 범위의 기준입니다. 추가 컴포넌트나 우선순위는 팀 로드맵에 따릅니다.

---

## 확인 방법

| 항목 | 위치 |
| --- | --- |
| 문서 허브 | [README.md](./README.md) — 본 폴더 문서·플레이그라운드 매핑 |
| 단위·DOM 테스트 | 루트에서 `pnpm test` (`packages/**/*.test.ts`, `*.test.tsx`) |
| 브라우저 데모 | `apps/playground-react` · `playground-vue` · `playground-angular` — 루트 `package.json`의 `dev:playground-*` 스크립트 |
| 소비자 가이드 | [CONSUMER_GUIDE.md](./CONSUMER_GUIDE.md) |
| 스타일 계약 | [STYLE_CONTRACT.md](./STYLE_CONTRACT.md) |
