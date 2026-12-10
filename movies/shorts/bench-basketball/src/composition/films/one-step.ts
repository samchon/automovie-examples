import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import {
  createOneStepGymScene,
  OneStepGymScene,
} from "../scenes/one-step/010-gym/OneStepGymScene";

/**
 * Build the deliverable `one-step` (`《한 발》`, 15.0 s, 450 frames @ 30 fps) silent 3D film.
 *
 * @evidence docs/body/screenplay/one-step/010-gym.md Plays the sole screenplay scene file of `docs/body/screenplay/one-step/` across its full 15.0-second (`6.2 -> 0.3 -> 0.0 -> 60–59`) final-possession arc and under-rim high-five.
 * @evidence contracts/development/implementation.md#principled-implementation Registers the film metadata (`name: "one-step"`, `durationSeconds: OneStepGymScene.DURATION_SECONDS`, `fps: OneStepGymScene.FPS`, `width: 1280`, `height: 720`) bound directly to `createOneStepGymScene` with no duplicated constants or overrides.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` descriptor factory that defers heavy Three.js and motion preparation lazily to `createOneStepGymScene` when mounted by the renderer.
 * @evidence contracts/development/films.md#scene-order Plays the single screenplay file `docs/body/screenplay/one-step/010-gym.md` in chronological order through `createOneStepGymScene`'s 6-shot hard-cut editorial sequence (`s01`–`s06`, `transition: null`), with no omitted scenes or overlaid titles.
 * @evidence contracts/development/films.md#delivery-profile Configures `width: 1280`, `height: 720`, `fps: 30`, and `durationSeconds: 15.0` (`450` frames) matching `PROJECT.md`'s delivery profile; because this is a silent direct 3D film (`audio.required: false`), no loudness record applies.
 * @evidence contracts/development/films.md#camera-response Delegates to `createOneStepGymScene`'s constant calibrated daytime gymnasium optics (`ev100: -0.263`, `toneMapping: "none"`) across all 15.0 seconds with zero exposure jumps or `change: true` exemptions.
 * @evidence contracts/development/films.md#sound-list Declares no `sound` list and sets `delivery: { audio: { path: null, required: false } }` inside `createOneStepGymScene` because `PROJECT.md` commissions a silent direct 3D Polygon Man film.
 * @evidence contracts/development/films.md#composition-only Assembles the deliverable solely from `createOneStepGymScene` (which resolves one deterministic `AutoMovieMotionHumanPerformance` from seed `"one-step-v2"`), accepted entities, and installed editorial/render operators.
 */
export function createOneStepFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    name: "one-step",
    durationSeconds: OneStepGymScene.DURATION_SECONDS,
    fps: OneStepGymScene.FPS,
    width: 1280,
    height: 720,
    create: createOneStepGymScene,
  };
}

/** Deliverable `one-step` (`《한 발》`, 15.0 s, 450 frames @ 30 fps) silent 3D film. */
export const oneStepFilm: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  createOneStepFilm();
