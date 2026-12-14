# 스타일 계약

헤드리스 컨트롤은 **기본 테마 CSS를 제공하지 않습니다.** 대신 아래 **속성·계약**으로 스타일을 입힙니다.

**다른 문서와 역할 분담**

| 문서 | 용도 |
| --- | --- |
| [FEATURES.md](./FEATURES.md) | 패키지·진입점·React 훅 목록 |
| [CONSUMER_GUIDE.md](./CONSUMER_GUIDE.md) | import·플레이그라운드·트러블슈팅 |
| 본 문서 | DOM에 실리는 **`data-*`·파트 이름** 등 스타일·테스트 훅 |

새 컨트롤에 `data-*`를 추가할 때는 **이 문서·FEATURES·세 플레이그라운드**를 함께 맞춥니다.

## `data-state`


| 상태          | 예시 값                           | 용도                                                                                    |
| ----------- | ------------------------------ | ------------------------------------------------------------------------------------- |
| 열림/닫힘       | `open`, `closed`               | Dialog(콘텐츠·선택적 트리거·자동 백드롭), Disclosure, Popover, Dropdown menu, Select/Combobox 입력·목록 |
| 탭(헤드)       | `active`, `inactive`           | Tabs `role="tab"`                                                                     |
| 탭 패널        | `active`, `hidden`             | Tabs `role="tabpanel"` (선택된 패널만 `active`, 나머지 `hidden`)                               |
| 옵션(콤보)      | `active`, `inactive`           | Combobox·명령 팔레트 `role="option"` 하이라이트                                                 |
| 옵션(셀렉트)     | `selected`, `inactive`         | Select `role="option"` 확정 값                                                           |
| 스위치         | `checked`, `unchecked`         | Switch 루트                                                                             |
| 토글 버튼       | `on`, `off`                    | `setButtonState` pressed                                                              |
| 툴팁 패널       | `open`, `closed`               | `createTooltip` 콘텐츠                                                                   |
| 아코디언 트리거·패널 | `open`, `closed`               | `createAccordion`                                                                     |
| 토스트 조각      | `open`                         | `createToastRegion`가 자식 노드에 설정(제거 시 DOM 삭제)                                           |
| range 슬라이더  | `at-min`, `at-max`, `in-range` | `createRangeSlider` (`<input type="range">`)                                          |
| 파일 인풋 드롭존  | `idle`, `dragging`             | `createFileInput` 드롭존 요소                                                             |

**명령 팔레트:** `createCommandPalette`는 내부적으로 콤보박스와 같습니다. 입력·리스트는 위 표의 **열림/닫힘**(`open` / `closed`), 옵션은 **옵션(콤보)** 행(`active` / `inactive`)을 따릅니다.

`createTreeView`·`createToolbar`·`createNumberInput` 등은 **`data-state`를 쓰지 않고** ARIA·네이티브 컨트롤 상태를 기준으로 둡니다.

## `data-disabled`

`data-disabled` 속성이 있으면 비활성 상태로 스타일링합니다. (값은 비워 두거나 빈 문자열.)

`setButtonState`·`createSwitch`가 설정합니다.

## `data-loading`

`setButtonState`에서 `loading: true`일 때 켜집니다. 제품 CSS에서 스피너·opacity 등에 사용합니다.

## 방향 (`data-orientation` · `aria-orientation`)

이 저장소의 behaviors는 **`data-orientation`을 자동으로 붙이지 않습니다.** 탭 리스트 등에서 레이아웃을 나누려면 마크업에 `aria-orientation`과 함께 `data-orientation="horizontal" | "vertical"`을 직접 맞추면 스타일 선택자로 쓰기 좋습니다.

`createToolbar`는 루트에 `aria-orientation="horizontal"`을 둡니다.

## `data-placement` (Popover · Tooltip)

`createPopover`의 `placement`와 `createTooltip`의 `placement` / `setPlacement`가 **패널(콘텐츠) 요소**에 `data-placement`로 올라갑니다.

값: `top` | `bottom` | `left` | `right`

트리거와 패널을 같은 `position: relative` 앵커 안에 두고, CSS로 `top`/`left`/`right`/`bottom`·margin 등을 나누어 배치합니다. 뷰포트 플립·스크롤 대응은 `@headless-ui-toolkit/core`의 `syncFloatingWithComputePosition` 등으로 좌표를 보정한 뒤, 필요하면 별도 속성·클래스와 조합합니다.

## 사이드·트리 내비 (`@headless-ui-toolkit/navigation`)

`createNavigation`과 `buildRootProps` / `buildItemProps` / `buildTriggerProps` / `buildContentProps` / `buildLinkProps` / `buildSectionProps` / `buildDividerProps`가 DOM에 넣는 훅입니다. **값으로 쓰는 문자열은 항상 항목의 논리 `id`**(소비자가 트리 데이터에 부여한 id)입니다.

| 속성 | 붙는 노드 | 값 | 설명 |
| --- | --- | --- | --- |
| `data-navigation-root` | 루트(`<nav>` 등) | (빈 문자열) | 내비 인스턴스 구역 표시 |
| `data-nav-item` | 항목 래퍼·구조 노드 | 항목 id | 행·그룹 래퍼 식별 |
| `data-state` | 항목 래퍼 | `active` / `inactive` | **현재 경로(라우터)와 맞는 항목**이면 `active`. Tabs의 탭 `active`와 **이름만 같고 의미는 다름** |
| `data-selected` | 항목 래퍼 | `true` / `false` | 키보드·내부 상태의 **탐색 선택**(`selectedId`) |
| `data-focused` | 항목 래퍼 | `true` / `false` | **포커스**가 온 항목(`focusedId`) |
| `data-expanded` | 자식이 있는 항목 래퍼 | `true` / `false` | 접기 가능한 트리/서브메뉴가 펼쳐졌는지(`aria-expanded`와 대응) |
| `data-nav-trigger` | 자식 펼침 버튼 | 항목 id | `aria-controls`로 패널과 연결 |
| `data-nav-content` | 자식 패널(`role="group"`) | 항목 id | `hidden`으로 열림/닫힘 |
| `data-nav-link` | 링크(`<a>` 등) | 항목 id | 활성 경로일 때 `aria-current="page"`가 붙을 수 있음 |
| `data-nav-section` | 섹션(제목 행) | 항목 id | `role="presentation"` 등 |
| `data-nav-divider` | 구분선 | 항목 id | `role="separator"` |

`divider` 항목은 래퍼에 `data-nav-item`과 `data-state="inactive"` 등이 붙습니다. ARIA(`role`, `aria-level`, `tabIndex` 등)는 `a11yMode`(`tree` / `menubar` / 기본 `navigation`)에 따라 달라지므로, 스타일은 위 **`data-*` 위주**로 잡는 것이 안전합니다.

## 캘린더 그리드 루트 (`createCalendarMonthBehavior`)


| 속성            | 설명             |
| ------------- | -------------- |
| `data-month`  | 1–12 (표시 중인 달) |
| `data-year`   | 연도             |
| `data-cursor` | 커서 날짜 ISO 문자열  |


스타일보다 **상태 표시·테스트 훅**에 가깝게 쓸 수 있습니다.

## 인라인 데이트피커 (`createInlineDatePicker`)


| 위치    | 속성                         | 설명                                                     |
| ----- | -------------------------- | ------------------------------------------------------ |
| 그룹 루트 | `data-datepicker="inline"` | 위젯 식별                                                  |
| 그룹 루트 | `data-with-time`           | `true` / `false` — 시·분 포함 여부                           |
| 그룹 루트 | `data-value`               | 선택 시 UTC ISO 문자열, 미선택 시 속성 제거                          |
| 날짜 셀  | `data-datepicker-day`      | 로컬 달력 기준 `YYYY-MM-DD`(앱에서 `formatLocalDateKey` 등으로 부여) |
| 날짜 셀  | `aria-selected`            | 선택된 날과 같은 셀에 `true`(그 외 제거)                            |


그리드 루트의 `data-month` / `data-year` / `data-cursor`는 내부 `createCalendarMonthBehavior`와 동일합니다.

**레이아웃:** `createInlineDatePicker`의 `root`는 페이지에 고정된 블록이든 `createDialog`의 패널 노드든 상관 없습니다. 다이얼로그 트리거(예: `readonly` 텍스트 필드)에 `aria-haspopup="dialog"`·`aria-labelledby` 등은 **앱 마크업**에서 맞춥니다.

## 파일 인풋 (`createFileInput`)

| 위치 | 속성 | 값 | 설명 |
| --- | --- | --- | --- |
| 드롭존 | `data-state` | `idle` / `dragging` | 파일이 드래그되어 영역 위에 있을 때 `dragging` |
| 드롭존 | `role` | `button` | **`trigger`가 없을 때만** 자동 설정(기존 `role`이 있으면 유지) |
| 드롭존 | `tabindex` | `0` | **`trigger`가 없을 때만** 자동 설정(기존 값 유지) |

`createFileInput`은 드롭존 안에 숨겨진 `<input type="file">`을 내부 생성합니다(`accept`·`multiple` 반영). `destroy` 시 제거됩니다.

**미리보기(`preview: true`):** `FileEntry.previewUrl`에 Object URL을 담을 뿐, **DOM에 이미지·썸네일을 삽입하지 않습니다.** 렌더링 위치·크기·방식은 전적으로 제품 마크업·CSS가 결정합니다. URL 수명(revoke)은 라이브러리가 관리합니다.

**업로드(`upload` 옵션):** `FileEntry.status`(`pending` → `uploading` → `complete` / `error`)와 `FileEntry.progress`(0–100)로 상태를 추적합니다. 진행률 바·상태 뱃지 등의 렌더링은 앱이 담당합니다.

## 아코디언 마크업 훅

기본 선택자(옵션으로 바꿀 수 있음):

- `[data-accordion-item]` — 항목 래퍼
- `[data-accordion-trigger]` — 트리거
- `[data-accordion-panel]` — 패널

트리거·패널에는 위 `data-state`(`open`/`closed`)가 동기화됩니다.

## 토스트 식별

`createToastRegion`이 쌓는 노드에 `data-toast-id="<id>"`가 붙습니다. 애니메이션·닫기 버튼 타깃 등에 활용할 수 있습니다.

## 합성 파트 이름 (문서·마크업)

- **Trigger** — 열기/토글을 담당하는 요소
- **Content** — 본문/패널/다이얼로그
- **Backdrop (`data-part="backdrop"`)** — `createDialog`가 `<dialog>`가 아닐 때 기본으로 풀뷰포트 딤 노드를 넣습니다. `data-state`는 `open`/`closed`로 콘텐츠와 맞춥니다. 색·불투명도는 인라인 `background`로 최소만 주고, 제품 CSS로 덮어써도 됩니다. 딤을 쓰지 않으려면 `backdrop: false`를 넘깁니다.
- **Dialog 패널 (`<dialog>`가 아닐 때)** — `createDisclosure`와 같이 **`hidden` 프로퍼티**가 열림·닫힘과 동기화됩니다. `data-state`만으로 보이기/숨기기를 제어하는 CSS와 병행해도 되고, 닫힌 상태에서는 `hidden`으로 비표시가 보장됩니다. 네이티브 `<dialog>`는 `showModal()`/`close()`로만 제어되며 `hidden`을 건드리지 않습니다.

프로젝트에서는 Tailwind, CSS Modules, styled-components 등으로 위 파트에 클래스를 붙이면 됩니다.

## 포인터(클릭 가능 영역)

마우스 환경에서 **선택 가능한 옵션**(`role="option"`), **메뉴 항목**(`role="menuitem"`), 셀렉트·콤보 **입력/트리거** 등은 보통 `cursor: pointer`로 두는 것이 자연스럽습니다. 라이브러리는 기본 CSS를 넣지 않으므로, 제품 CSS에서 위 역할에 맞게 지정하면 됩니다.

## CSS 변수 (선택)

팀 디자인 토큰과 맞출 때 예시:

- `--ui-radius`
- `--ui-focus-ring`
- `--color-surface`

라이브러리는 값을 강제하지 않습니다.

## 드롭다운 메뉴·기타 `hidden`

`createDropdownMenu`는 트리거·메뉴에 위 표의 **`data-state`**(`open` / `closed`)를 맞추고, 메뉴에는 **`hidden`**·`aria-hidden`으로 표시 여부를 동기화합니다. 메뉴 배경 클릭 영역 등은 제품 마크업·CSS로 두면 됩니다.