import { TestValidator } from "@nestia/e2e";

import {
  createDecisivePassageFilm,
  DECISIVE_PASSAGE_SUBJECT,
} from "../../src/composition/scenes/night-margin/decisivePassage";

/**
 * Verify that the decisive moonlight passage film descriptor exposes the
 * expected subject id, 18.0 s duration, and 30 fps delivery grid.
 */
export function test_decisive_passage(): void {
  const film = createDecisivePassageFilm();
  TestValidator.equals("subject id", DECISIVE_PASSAGE_SUBJECT, "decisive-passage");
  TestValidator.equals("duration", film.durationSeconds, 18.0);
  TestValidator.equals("fps", film.fps, 30);
}
