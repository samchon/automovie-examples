import {
  AutoMovieRenderFilm,
  type AutoMovieRenderDrawSubjects,
} from "@automovie/render";

import {
  createNarrowBridgeFilm,
  NARROW_BRIDGE_FILM_ID,
} from "./composition/films/narrowBridgeFilm";

/**
 * Registered render and capture subjects for `bench-knight` (`narrow-bridge`).
 *
 * Exposes the complete 54-second deliverable Direct 3D armored-combat short
 * film (`narrow-bridge`) for capture, check, viewer, and delivery render.
 */
export const subjects: AutoMovieRenderDrawSubjects =
  AutoMovieRenderFilm.subjects({
    [NARROW_BRIDGE_FILM_ID]: createNarrowBridgeFilm(),
  });
