# 기여

**라이브러리 원칙**(헤드리스·플레이그라운드 동기·확장성·ESM·접근성)을 따릅니다.

## 새 동작(behavior) 또는 훅

1. 순수 로직·a11y 유틸이면 `packages/core`에 두고, DOM에 붙는 위젯 동작은 `packages/behaviors`의 팩토리 + 컨트롤러로 만듭니다.
2. React를 쓰는 소비자를 위해 필요 시 `packages/react`에 **얇은 훅**만 추가합니다(핵심은 behaviors에 유지).
3. 공개 타입·옵션에 **TSDoc**을 붙이고, 동작과 어긋나지 않게 합니다.
4. [docs/STYLE_CONTRACT.md](docs/STYLE_CONTRACT.md)에 `data-*`·ARIA 계약을 반영합니다.
5. [docs/FEATURES.md](docs/FEATURES.md) 표에 진입점을 추가합니다.
6. **Vitest**로 회귀를 막을 수 있는 최소 단위(또는 DOM) 테스트를 `packages/**/src/**/*.test.ts`(React 훅은 `*.test.tsx`)에 둡니다.
7. **플레이그라운드 세 곳**(`apps/playground-react`, `playground-vue`, `playground-angular`)에 **동일 시나리오**를 반영합니다. React는 훅, Vue·Angular는 `create*` 직결 패턴이 기본입니다.

## 문서

- README·`docs/*`가 실제 export·플레이그라운드와 어긋나지 않게 유지합니다.
- 새 패턴(예: Dialog + 데이트피커)은 [CONSUMER_GUIDE.md](docs/CONSUMER_GUIDE.md)나 [docs/README.md](docs/README.md)에 한 줄이라도 연결해 두면 소비자가 찾기 쉽습니다.

