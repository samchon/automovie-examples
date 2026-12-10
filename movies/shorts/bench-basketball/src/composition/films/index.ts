import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { oneStepFilm } from "./one-step";
import { rightHereFilm } from "./right-here";

/** Registered deliverable films for `bench-basketball`. */
export const films: Readonly<
  Record<string, IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource>>
> = {
  "one-step": oneStepFilm,
  "right-here": rightHereFilm,
};
