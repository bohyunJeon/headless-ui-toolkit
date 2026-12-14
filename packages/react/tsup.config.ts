import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react", "react/jsx-runtime", "@headless-ui-toolkit/behaviors", "@headless-ui-toolkit/core"],
});
