import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type {
  IAutoMovieRenderDrawView,
  IAutoMovieRenderFilm,
  IAutoMovieRenderFilmProduction,
} from "@automovie/render";

import {
  createRightHereGymScene,
  type IRightHereGymScene,
} from "../scenes/rightHere/gym";

/**
 * Create the registered `right-here` (`《여기 있어》`) direct-3D film realizing
 * all seven acts of `docs/body/screenplay/right-here/010-gym.md` (`184.0 s`,
 * `30 fps` = `5,520` frames, `1280×720`, silent direct 3D).
 *
 * @returns Registered `IAutoMovieRenderFilm` consumed by Viewer, capture and render.
 * @evidence docs/body/screenplay/right-here/010-gym.md Plays the complete seven-act gymnasium drama from `1:47` turnover through timeout, putback, stop, extra pass, steal and `60-59` winner.
 * @evidence contracts/development/implementation.md#principled-implementation Mounts `createRightHereGymScene`, wires deterministic seeking across all 5,520 frames, diagnostic views and full GPU teardown.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares shared entities and seven act-scoped schedules once per mount and evaluates `seek` in O(1).
 * @evidence contracts/development/films.md#scene-order Plays all seven acts (`#s010-lost-lead` through `#s010-last-possession`) in exact screenplay order with twenty clean editorial camera cuts.
 * @evidence contracts/development/films.md#delivery-profile Matches PROJECT.md delivery specs (`1280×720`, `30/1 fps`, `184.0 s` = 5,520 exact frames, silent full-range sRGB H.264 MP4).
 * @evidence contracts/development/films.md#camera-response Maintains consistent daytime gymnasium lighting and sRGB camera response across all court and bench shots.
 * @evidence contracts/development/films.md#sound-list Silent direct-3D film per commission and PROJECT.md; no dialogue or audio track is declared.
 * @evidence contracts/development/films.md#composition-only Assembles only `createRightHereGymScene` with fixed seed `"right-here-v1"` and zero ad-hoc geometry or motion code.
 */
export function createRightHereFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    durationSeconds: 184.0,
    fps: 30,
    width: 1280,
    height: 720,
    async create(
      progress?: (message: string) => void,
    ): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      progress?.("Staging Buksan High School gym and 12-actor Polygon Man cast...");
      const mounted: IRightHereGymScene =
        createRightHereGymScene("right-here-v1");

      const makeView =
        (
          name: "overhead" | "bench" | "rimSide",
        ): ((seconds: number) => IAutoMovieRenderDrawView) =>
        (seconds: number): IAutoMovieRenderDrawView => {
          mounted.seek(seconds);
          return mounted.reviewView(name);
        };

      return {
        scene: mounted.scene,
        camera: mounted.camera,
        views: {
          overhead: makeView("overhead"),
          bench: makeView("bench"),
          rimSide: makeView("rimSide"),
        },
        seek: (seconds: number): void => {
          mounted.seek(seconds);
        },
        dispose: (): void => {
          mounted.dispose();
        },
      };
    },
  };
}
