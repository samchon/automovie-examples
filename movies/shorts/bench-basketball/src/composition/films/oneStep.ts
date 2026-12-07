import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type {
  IAutoMovieRenderDrawView,
  IAutoMovieRenderFilm,
  IAutoMovieRenderFilmProduction,
} from "@automovie/render";

import {
  createOneStepGymScene,
  type IOneStepGymScene,
} from "../scenes/oneStep/gym";

/**
 * Create the registered `one-step` (`《한 발》`) direct-3D film realizing
 * `docs/body/screenplay/one-step/010-gym.md` (`15.0 s`, `30 fps`, `1280×720`,
 * silent direct 3D).
 *
 * @returns Registered `IAutoMovieRenderFilm` consumed by Viewer, capture and render.
 * @evidence docs/body/screenplay/one-step/010-gym.md Plays the complete single-scene gymnasium final possession (`6.2` -> `0.3` release -> `0.0` buzzer -> `60-59` & under-rim recognition).
 * @evidence contracts/development/implementation.md#principled-implementation Mounts the prepared `one-step` scene, wires exact-time seeking, diagnostic views, camera targets and human performance verdicts.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares scene geometry and motion schedules once per mount and evaluates `seek` in constant time.
 * @evidence contracts/development/films.md#scene-order Plays `docs/body/screenplay/one-step/010-gym.md` in exact screenplay beat order (`#s010-b010` through `#s010-b050`) with four clean editorial camera cuts and no omitted beats.
 * @evidence contracts/development/films.md#delivery-profile Uses the PROJECT.md delivery profile (`1280×720`, `30/1 fps`, `15.0 s` = 450 exact frames, silent full-range sRGB H.264 MP4).
 * @evidence contracts/development/films.md#camera-response Uses consistent daytime high-school gymnasium lighting and renderer sRGB display response across all four cuts with no unintended exposure shifts.
 * @evidence contracts/development/films.md#sound-list Silent direct-3D film per commission and PROJECT.md; no dialogue or audio track is declared.
 * @evidence contracts/development/films.md#composition-only Assembles only `createOneStepGymScene` with one fixed seed (`"one-step-v1"`), zero ad-hoc motion or geometry code in the film entry.
 */
export function createOneStepFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    durationSeconds: 15.0,
    fps: 30,
    width: 1280,
    height: 720,
    async create(
      progress?: (message: string) => void,
    ): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      progress?.("Staging Buksan High School gym and Polygon Man cast...");
      const mounted: IOneStepGymScene = createOneStepGymScene("one-step-v1");

      const makeView =
        (
          name: "overhead" | "rimSide" | "scoreboardClose",
        ): ((seconds: number) => IAutoMovieRenderDrawView) =>
        (seconds: number): IAutoMovieRenderDrawView => {
          mounted.seek(seconds);
          return mounted.reviewView(name);
        };

      return {
        scene: mounted.scene,
        camera: mounted.camera,
        humanPerformance: () => mounted.verdictSource,
        views: {
          overhead: makeView("overhead"),
          rimSide: makeView("rimSide"),
          scoreboardClose: makeView("scoreboardClose"),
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
