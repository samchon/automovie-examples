import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { toll } from "./toll";

/** The films registered under their screenplay film names. */
export const films: Readonly<
  Record<string, IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource>>
> = { toll };
