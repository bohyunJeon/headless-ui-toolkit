# playground-angular

`@headless-ui-toolkit/behaviors`(및 필요 시 `core`·`data`·`http`·`router`)를 **Angular 19**에서 쓰는 데모 앱입니다. 헤드리스 컨트롤러는 `ngAfterViewInit` 등에서 `create*`로 연결합니다.

## 모노레포에서 실행

루트([README.md](../../README.md))에서:

```bash
pnpm install
pnpm build          # 워크스페이스 패키지 dist (권장)
pnpm dev:playground-angular
```

브라우저: **http://localhost:5175** (`angular.json`의 `port`).

## 이 디렉터리만에서 `ng serve` 할 때

```bash
pnpm install   # 모노레포 루트에서 이미 했다면 생략 가능
ng serve
```

의존성은 워크스페이스의 `@headless-ui-toolkit/*`를 가리키므로, 툴킷 소스를 바꾼 뒤에는 루트에서 `pnpm build`로 패키지를 다시 빌드하는 것이 안전합니다.

## 문서

- [docs/README.md](../../docs/README.md) — 전체 문서·플레이그라운드 대응
- [docs/FEATURES.md](../../docs/FEATURES.md) — API 목록

---

아래는 Angular CLI 기본 생성 README에서 이어붙인 참고입니다.

## Code scaffolding

```bash
ng generate component component-name
```

## Build

```bash
ng build
```

## Unit tests

```bash
ng test
```

더 많은 CLI 설명은 [Angular CLI 문서](https://angular.dev/tools/cli)를 참고하세요.
