import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "a11y/index": "src/a11y/index.ts",
    pagination: "src/pagination.ts",
    calendar: "src/calendar.ts",
  },
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["date-fns"],
});
