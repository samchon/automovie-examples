// The checkout's built CLI, the module a production's `vite.config.ts` imports
// as `automovie` (`AutoMovieCliProductionPage.viteConfig`). Run
// `pnpm run build` in the checkout after a CLI change.
module.exports = require("../../packages/cli/lib/index.js");