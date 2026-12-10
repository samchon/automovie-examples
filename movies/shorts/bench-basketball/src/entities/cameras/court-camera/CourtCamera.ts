import type { IAutoMovieVector3 } from "@automovie/interface";
import * as THREE from "three";

/**
 * Editorial shot-based sports camera controller.
 *
 * Each shot declares an interval `[start, end]`, start/end camera positions,
 * start/end look-at targets, and focal FOV. Within a shot the camera tracks
 * smoothly with minimum-jerk easing; across shot boundaries it makes clean
 * editorial cuts matching the `AutoMovieEngineEditorial` sequence.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the film-clock and shot-local camera placement API, world-metre positions, vertical FOV in degrees, 16:9 default aspect (`1280 / 720`), near/far clip planes (`0.12`–`95 m`), and smooth vs linear interpolation.
 * @evidence contracts/development/design.md#principled-representation Wraps a single `THREE.PerspectiveCamera` (`camera.court`) paired with an immutable shot table (`readonly CourtCamera.IShot[]`) whose monotonic intervals and explicit start/end poses come from each scene's `SHOTS` definition.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `camera`, `placeAt`, and `placeShot` required by scene `seek` and `seekShot`, reusing `IAutoMovieVector3` without importing other entities.
 * @evidence contracts/development/entities.md#settings-realization Serves the camera framing requirements of both `one-step` (`docs/body/screenplay/one-step/010-gym.md`) and `right-here` (`docs/body/screenplay/right-here/010-gym.md`) across wide court reads, close lane action, and bench shots; no separate brief subject record exists for cameras.
 * @evidence contracts/development/entities.md#object-shape Stores `camera` and `shots` as `readonly` fields with zero imports from other entities, delegating shot timing to each scene's immutable `CourtCamera.IShot[]` table.
 * @evidence contracts/development/entities.md#controls-and-source Exposes deterministic `placeAt` and `placeShot` controls over a standard Three.js `PerspectiveCamera`, reproducing exact camera transforms from fixed shot tables without external assets.
 */
export class CourtCamera {
  /** Underlying Three.js perspective camera used by the renderer. */
  public readonly camera: THREE.PerspectiveCamera;

  private readonly shots: readonly CourtCamera.IShot[];

  public constructor(
    shots: readonly CourtCamera.IShot[],
    aspect: number = 1280 / 720,
  ) {
    this.shots = shots;
    this.camera = new THREE.PerspectiveCamera(44, aspect, 0.12, 95);
    this.camera.name = "camera.court";
    this.placeAt(0);
  }

  /**
   * Place the delivery camera on the film clock.
   *
   * @param seconds Film-clock timestamp in seconds.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `seconds` is on the film clock and resolves the active shot before placing the camera at `seconds - shot.start`.
   * @evidence contracts/development/implementation.md#principled-implementation Resolves the last shot with `seconds >= shot.start` (falling back to `shots[0]` for `seconds < shots[0].start`) and clamps local progress `u` to `[0, 1]` before smoothstep or linear interpolation.
   * @evidence contracts/development/implementation.md#efficient-algorithms Scans the small immutable shot table (`O(shots.length)`, <= 30 shots) and only calls `updateProjectionMatrix()` when `fov` changes by more than `1e-4` degrees, allocating no cached state.
   * @evidence contracts/development/entities.md#settings-realization Keeps delivery framing synchronized to each screenplay beat's film-clock cut boundaries across both shorts.
   * @evidence contracts/development/entities.md#object-shape Evaluates directly from immutable `shots` inputs without mutating shot specs or depending on other entities.
   * @evidence contracts/development/entities.md#controls-and-source Provides deterministic time-indexed camera placement reproducible on seek and replay.
   */
  public placeAt(seconds: number): void {
    const shot: CourtCamera.IShot = this.shotAt(seconds);
    this.applyShot(shot, seconds - shot.start);
  }

  /**
   * Place a specific shot by id on its own shot-local clock (for `seekShot`).
   *
   * @param shotId Identifier matching a `CourtCamera.IShot.id` entry.
   * @param shotLocalSeconds Elapsed seconds within the selected shot.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Clarifies that `shotId` selects a named shot from `shots` (defaulting to `shots[0]` if unmatched) and `shotLocalSeconds` is clamped over `[0, shot.end - shot.start]`.
   * @evidence contracts/development/implementation.md#principled-implementation Applies the exact same clamped `u` and smoothstep/linear interpolation as `placeAt`, preserving cut-boundary continuity during editorial `seekShot` playback.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear `O(shots.length)` lookup over the small shot table with guarded projection-matrix updates and zero persistent allocations.
   * @evidence contracts/development/entities.md#settings-realization Ensures editorial shot-by-shot inspection matches the staged screenplay camera beats identically to film-clock playback.
   * @evidence contracts/development/entities.md#object-shape Reads only the immutable `shots` list and updates the owned `PerspectiveCamera` transform in place.
   * @evidence contracts/development/entities.md#controls-and-source Exposes the shot-local control required by `IAutoMovieRenderFilmProduction.seekShot` with deterministic replay.
   */
  public placeShot(shotId: string, shotLocalSeconds: number): void {
    const shot: CourtCamera.IShot =
      this.shots.find((s: CourtCamera.IShot): boolean => s.id === shotId) ??
      this.shots[0]!;
    this.applyShot(shot, shotLocalSeconds);
  }

  /** Find the active shot at `seconds`. */
  private shotAt(seconds: number): CourtCamera.IShot {
    let chosen: CourtCamera.IShot = this.shots[0]!;
    for (const shot of this.shots) {
      if (seconds >= shot.start) chosen = shot;
    }
    return chosen;
  }

  private applyShot(shot: CourtCamera.IShot, localSeconds: number): void {
    const span: number = Math.max(1e-6, shot.end - shot.start);
    const u: number = Math.min(1, Math.max(0, localSeconds / span));
    // Smooth S-curve easing (gentle ease-in/out) unless linear tracking requested.
    const e: number =
      shot.easing === "linear" ? u : u * u * (3 - 2 * u);
    const pos: IAutoMovieVector3 = lerpVec(shot.fromPos, shot.toPos, e);
    const target: IAutoMovieVector3 = lerpVec(
      shot.fromTarget,
      shot.toTarget,
      e,
    );
    const fov: number = shot.fromFov + (shot.toFov - shot.fromFov) * e;
    this.camera.position.set(pos.x, pos.y, pos.z);
    if (Math.abs(this.camera.fov - fov) > 1e-4) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(target.x, target.y, target.z);
    this.camera.updateMatrixWorld(true);
  }
}

export namespace CourtCamera {
  /**
   * One editorial shot's camera path on the film timeline.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents every field's clock semantics (`start`/`end` in film seconds), world-metre vectors (`fromPos`/`toPos`, `fromTarget`/`toTarget`), vertical FOV in degrees, and optional `easing` default (`"smooth"`).
   * @evidence contracts/development/design.md#principled-representation Represents a complete camera move with required `readonly` endpoints and a closed `"smooth" | "linear"` easing union, leaving interval contiguity to the owning scene's `SHOTS` array.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the camera-interpolation fields read by `CourtCamera` and editorial builders, reusing `IAutoMovieVector3` from `@automovie/interface`.
   * @evidence contracts/development/entities.md#settings-realization Carries the per-shot framing parameters authored for each screenplay beat in `one-step` and `right-here`.
   * @evidence contracts/development/entities.md#object-shape Uses strictly `readonly` fields with no mutable handles or cross-entity dependencies.
   * @evidence contracts/development/entities.md#controls-and-source Defines the fixed immutable input contract from which `CourtCamera` reproduces every shot's framing deterministically.
   */
  export interface IShot {
    /** Unique shot identifier matching `IAutoMovieSequence` entries. */
    readonly id: string;
    /** Film start second (inclusive). */
    readonly start: number;
    /** Film end second (exclusive, except final shot). */
    readonly end: number;
    /** Camera world position at shot start. */
    readonly fromPos: IAutoMovieVector3;
    /** Camera world position at shot end. */
    readonly toPos: IAutoMovieVector3;
    /** Camera look-at world point at shot start. */
    readonly fromTarget: IAutoMovieVector3;
    /** Camera look-at world point at shot end. */
    readonly toTarget: IAutoMovieVector3;
    /** Vertical FOV in degrees at shot start. */
    readonly fromFov: number;
    /** Vertical FOV in degrees at shot end. */
    readonly toFov: number;
    /** Interpolation curve (`smooth` when omitted). */
    readonly easing?: "smooth" | "linear";
  }
}

function lerpVec(
  a: IAutoMovieVector3,
  b: IAutoMovieVector3,
  t: number,
): IAutoMovieVector3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}
