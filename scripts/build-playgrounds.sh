#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist/playground"

echo "==> Building library packages …"
pnpm --filter './packages/*' run build

echo "==> Building playground-react …"
cd "$ROOT/apps/playground-react"
pnpm exec vite build --base=/react/

echo "==> Building playground-vue …"
cd "$ROOT/apps/playground-vue"
pnpm exec vite build --base=/vue/

echo "==> Building playground-angular …"
cd "$ROOT/apps/playground-angular"
pnpm exec ng build --base-href=/angular/

echo "==> Assembling combined output …"
cd "$ROOT"
rm -rf "$DIST"
mkdir -p "$DIST/react" "$DIST/vue" "$DIST/angular"

cp apps/playground-landing/index.html "$DIST/"

cp -r apps/playground-react/dist/* "$DIST/react/"
cp -r apps/playground-vue/dist/*   "$DIST/vue/"

ANGULAR_OUT="apps/playground-angular/dist/playground-angular/browser"
if [ -d "$ANGULAR_OUT" ]; then
  cp -r "$ANGULAR_OUT"/* "$DIST/angular/"
else
  cp -r apps/playground-angular/dist/playground-angular/* "$DIST/angular/"
fi

echo "==> Done! Output in dist/playground/"
