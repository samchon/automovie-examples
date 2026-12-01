import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";
import {
  AutoMovieRenderFilm,
  type AutoMovieRenderDrawSubjects,
} from "@automovie/render";

import { films } from "./composition/films";

export const subjects: AutoMovieRenderDrawSubjects =
  AutoMovieRenderFilm.subjects(
    films,
    AutoMovieMotionHumanVerdictInspection.read,
  );
