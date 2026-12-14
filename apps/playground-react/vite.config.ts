import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@headless-ui-toolkit/react": path.resolve(here, "../../packages/react/src/index.ts"),
      "@headless-ui-toolkit/behaviors": path.resolve(here, "../../packages/behaviors/src/index.ts"),
      "@headless-ui-toolkit/core": path.resolve(here, "../../packages/core/src/index.ts"),
      "@headless-ui-toolkit/data": path.resolve(here, "../../packages/data/src/index.ts"),
      "@headless-ui-toolkit/http": path.resolve(here, "../../packages/http/src/index.ts"),
      "@headless-ui-toolkit/router": path.resolve(here, "../../packages/router/src/index.ts"),
      "@headless-ui-toolkit/navigation": path.resolve(here, "../../packages/navigation/src/index.ts"),
    },
  },
  server: {
    port: 5173,
  },
});
