import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import {
  createRightHereGymScene,
  RightHereGymScene,
} from "../scenes/right-here/010-gym/RightHereGymScene";

/**
 * Build the deliverable `right-here` (`《여기 있어》`, 66.0 s, 1980 frames @ 30 fps) silent 3D film.
 *
 * @evidence docs/body/screenplay/right-here/010-gym.md Plays the sole screenplay scene file of `docs/body/screenplay/right-here/` across all five acts (`0:52 -> 0:38` turnover/fastbreak, `12.0 s` bench timeout, putback `58–59`, box-out stop, extra pass, clutch steal, and `6.2 -> 0.3 -> 0.0 -> 60–59` final possession).
 * @evidence contracts/development/implementation.md#principled-implementation Binds the film descriptor (`name: "right-here"`, `durationSeconds: RightHereGymScene.DURATION_SECONDS`, `fps: RightHereGymScene.FPS`, `width: 1280`, `height: 720`) directly to `createRightHereGymScene` so runtime, frame rate, and scene production never diverge.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` descriptor factory that defers Three.js and 9-segment performance preparation lazily until `createRightHereGymScene` is invoked.
 * @evidence contracts/development/films.md#scene-order Plays the single screenplay file `docs/body/screenplay/right-here/010-gym.md` chronologically through `createRightHereGymScene`'s 15-shot hard-cut sequence (`r01`–`r15`, `transition: null`) covering Acts 1–5 with no omitted scenes or screen-text titles.
 * @evidence contracts/development/films.md#delivery-profile Configures `width: 1280`, `height: 720`, `fps: 30`, and `durationSeconds: 66.0` (`1980` frames) matching `PROJECT.md`'s delivery profile; because `delivery.audio` sets `required: false` for silent direct 3D delivery, no loudness record applies.
 * @evidence contracts/development/films.md#camera-response Delegates to `createRightHereGymScene`'s steady calibrated daytime gymnasium optics (`ev100: -0.263`, `toneMapping: "none"`) across all 66.0 seconds with no exposure jumps or `change: true` exemptions.
 * @evidence contracts/development/films.md#sound-list Declares no `sound` list and sets `delivery: { audio: { path: null, required: false } }` inside `createRightHereGymScene` because `PROJECT.md` commissions a silent direct 3D Polygon Man film.
 * @evidence contracts/development/films.md#composition-only Assembles the deliverable solely from `createRightHereGymScene`, accepted basketball entities, deterministic per-act seeds, and installed editorial/render operators.
 */
export function createRightHereFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    name: "right-here",
    durationSeconds: RightHereGymScene.DURATION_SECONDS,
    fps: RightHereGymScene.FPS,
    width: 1280,
    height: 720,
    create: createRightHereGymScene,
  };
}

/** Deliverable `right-here` (`《여기 있어》`, 66.0 s, 1980 frames @ 30 fps) silent 3D film. */
export const rightHereFilm: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  createRightHereFilm();
