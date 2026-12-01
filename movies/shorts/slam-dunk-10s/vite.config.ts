import { defineConfig } from "vite";

// https://vite.dev/config/
// The workspace links the SDK packages as TypeScript sources from the
// surrounding AutoMovie checkout. Pre-bundle them for a fast inspector start,
// and again on every start, because linked source changes without touching
// the lockfile.
export default defineConfig({
  optimizeDeps: {
    include: [
      "@automovie/engine",
      "@automovie/motions",
      "@automovie/render",
      "@automovie/viewer",
    ],
    force: true,
  },
});