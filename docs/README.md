# headless-ui-toolkit 문서

모노레포 **공개 문서** 목록입니다. API 세부는 패키지 소스·`dist/*.d.ts`의 TSDoc을 함께 보세요.

| 문서 | 설명 |
| --- | --- |
| [FEATURES.md](./FEATURES.md) | 패키지별 기능·진입점·React 훅 대응표 |
| [STYLE_CONTRACT.md](./STYLE_CONTRACT.md) | `data-state`, `data-placement`, 캘린더·데이트피커 데이터 속성 등 스타일 계약 |
| [CONSUMER_GUIDE.md](./CONSUMER_GUIDE.md) | import·React 예시·캘린더/데이트피커 패턴·트러블슈팅 |

루트 [README.md](../README.md)에는 모노레포 요약·개발 명령(`pnpm build` / `test` / 플레이그라운드)이 있습니다.

## 플레이그라운드와의 대응

| 문서 주제 | 브라우저에서 볼 위치 |
| --- | --- |
| Dialog·닫기 검증 | 세 앱 공통 — **컴포넌트 데모** 경로의 Dialog / 검증 Dialog 섹션 |
| 캘린더 월 키보드만 | **Calendar** — `useCalendarMonth` / `createCalendarMonthBehavior` + `buildMonthGrid` |
| 날짜(·시간) 선택 + 모달 | **Datepicker (dialog)** — 필드 클릭 → `useDialog`/`createDialog` + `useInlineDatePicker`/`createInlineDatePicker` |
| Router (`createRouter`, `matchPattern`) | `/playground/router` |
| Navigation (`createNavigation`, breadcrumb, 라우터 어댑터) | 왼쪽/상단 메뉴 + `/playground/nav`·`/playground/nav/items`·`/playground/nav/about` |

**공통 URL:** `/` 또는 `/playground` 홈, `/playground/demos`에 Tabs·Dialog 등 컴포넌트 데모가 모여 있습니다. Vue·Angular는 데모 영역을 `v-show` / `[hidden]`으로만 전환해, 첫 진입 시에도 `createTabs` 등이 DOM에 붙도록 해 두었습니다([CONSUMER_GUIDE.md](./CONSUMER_GUIDE.md) 6절). **File Input** 데모는 현재 React·Vue에만 있습니다.

React: `pnpm dev:playground-react` → [localhost:5173](http://localhost:5173). Vue·Angular 포트는 각각 5174·5175(Vue `vite.config.ts`, Angular `angular.json` 기준).

## 기여 시

[CONTRIBUTING.md](../CONTRIBUTING.md) — behaviors 추가 시 `STYLE_CONTRACT`·`FEATURES`·세 플레이그라운드 동일 시나리오를 맞출 것.
