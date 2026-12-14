import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { oneStepFilm } from "./oneStepFilm";
import { rightHereFilm } from "./rightHereFilm";

/** The films registered under their screenplay film names (`one-step`, `right-here`). */
export const films: Readonly<
  Record<string, IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource>>
> = {
  "one-step": oneStepFilm,
  "right-here": rightHereFilm,
};
