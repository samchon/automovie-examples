import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      // The published `@automovie/archetypes` exports `./environments`, but the
      // linked checkout package declares no development `exports`, so its
      // subpath does not resolve here. Point it where the published map does,
      // at the package's own environments entry, until the package resolves
      // it itself.
      "@automovie/archetypes/environments": fileURLToPath(
        new URL(
          "../../../../packages/archetypes/src/environments/index.ts",
          import.meta.url,
        ),
      ),
    },
  },
});
