import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";
import {
  type AutoMovieRenderDrawSubjects,
  AutoMovieRenderFilm,
} from "@automovie/render";

import { films } from "./composition/films";

/** Draw subjects exposed to the AutoMovie Viewer, capture and render CLIs. */
export const subjects: AutoMovieRenderDrawSubjects = AutoMovieRenderFilm.subjects(
  films,
  AutoMovieMotionHumanVerdictInspection.read,
);
