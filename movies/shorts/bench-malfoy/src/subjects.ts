import { AutoMovieRenderFilm } from "@automovie/render";

import { createNightMarginFilm } from "./composition/films/nightMargin";
import {
  createDecisivePassageFilm,
  DECISIVE_PASSAGE_SUBJECT,
} from "./composition/scenes/night-margin/decisivePassage";
import { NIGHT_MARGIN_SUBJECT } from "./composition/scenes/night-margin/nightMarginScene";

/**
 * Render subjects registered for Viewer, `pnpm run capture`, and `pnpm run render`.
 */
export const subjects = AutoMovieRenderFilm.subjects({
  [NIGHT_MARGIN_SUBJECT]: createNightMarginFilm(),
  [DECISIVE_PASSAGE_SUBJECT]: createDecisivePassageFilm(),
});

export default subjects;
