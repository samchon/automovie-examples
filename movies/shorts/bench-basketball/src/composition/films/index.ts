import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { createOneStepFilm } from "./oneStep";
import { createRightHereFilm } from "./rightHere";

/** The films registered under their screenplay film names. */
export const films: Readonly<
  Record<string, IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource>>
> = {
  "one-step": createOneStepFilm(),
  "right-here": createRightHereFilm(),
};
