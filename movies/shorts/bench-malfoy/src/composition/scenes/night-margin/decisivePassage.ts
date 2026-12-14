import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { createNightMarginFilm } from "../../films/nightMargin";
import {
  NIGHT_MARGIN_FPS,
  prepareNightMarginScene,
} from "./nightMarginScene";

/** Registered subject id for the Beat 4–6 decisive moonlight passage (18 s). */
export const DECISIVE_PASSAGE_SUBJECT = "decisive-passage" as const;

const PASSAGE_START_SECONDS = 34.0;
const PASSAGE_DURATION_SECONDS = 18.0;

/**
 * Focused 18.0 s slice covering Beat 5 (box glance, double-pat, expectant gaze)
 * and Beat 6 (Rowan's melting smile + nod, moonlight crossing, side-by-side hold).
 */
export function createDecisivePassageFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  const fullFilm = createNightMarginFilm();
  return {
    durationSeconds: PASSAGE_DURATION_SECONDS,
    fps: NIGHT_MARGIN_FPS,
    width: 1280,
    height: 720,
    async create(progress) {
      const prod = await fullFilm.create(progress);
      const prepared = prepareNightMarginScene();
      const baseSeek = prod.seek;
      const baseSeekShot = prod.seekShot;
      return {
        ...prod,
        playback: undefined,
        humanPerformance: () => ({
          performance: prepared.performance,
          paths: {
            draco: "actor.draco",
            rowan: "actor.rowan",
          },
          start: prepared.preRollSeconds + PASSAGE_START_SECONDS,
          end:
            prepared.preRollSeconds +
            PASSAGE_START_SECONDS +
            PASSAGE_DURATION_SECONDS,
        }),
        seek(seconds: number): void {
          baseSeek(PASSAGE_START_SECONDS + seconds);
        },
        ...(baseSeekShot !== undefined
          ? {
              seekShot(
                shot: string,
                localSeconds: number,
                filmSeconds: number,
              ): void {
                baseSeekShot(
                  shot,
                  localSeconds,
                  PASSAGE_START_SECONDS + filmSeconds,
                );
              },
            }
          : {}),
      };
    },
  };
}
