import type {
  IAutoMovieQuaternion,
  IAutoMovieVector3,
} from "@automovie/interface";

/**
 * Shared terrain geometry, beat clock, and sightline constants for the Novalesa
 * mountain path in "Toll".
 *
 * All world coordinates are in canonical metres (+X performer left when facing
 * downhill, +Y up, +Z downhill toward the Susa valley and distant chapel). The
 * uphill approach (`z < -0.6`) and downhill exit (`z > 3.2`) descend along a
 * 5.5° mountain grade while the narrow bend terrace (`z` in `[-0.6, 3.2]`)
 * levels cleanly at `y = 0` so the five brigands' blockade, the knight's
 * right-knee impact, and the purse handover rest on a single level support
 * plane.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Defines canonical metre coordinates, slope bounds, beat intervals in film seconds, and chapel sightline geometry shared by set, motion, and camera modules.
 * @evidence contracts/development/design.md#principled-representation Encapsulates one monotonic elevation profile and smooth tangent transition with finite positive path widths.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the pure geometric queries and beat constants required by entities and scene composition.
 */
export class MountainPathSlope {
  /** Total film running time in seconds (`1800` frames at `30 fps`). */
  public static readonly FILM_DURATION_SECONDS: number = 60;

  /** Delivery frame rate in frames per second. */
  public static readonly FILM_FPS: number = 30;

  /** Delivery raster width in pixels (16:9 HD). */
  public static readonly FILM_WIDTH: number = 1280;

  /** Delivery raster height in pixels (16:9 HD). */
  public static readonly FILM_HEIGHT: number = 720;

  /**
   * Downhill mountain slope angle in radians (`5.5°`, within the `0°–10°`
   * slippery-incline study range of Cham & Redfern 2002 cited in
   * `docs/research/performance/load-carriage.md#slope`).
   */
  public static readonly GRADE_RADIANS: number = (5.5 * Math.PI) / 180;

  /** Tangent of the downhill grade (`dy/dz` magnitude on sloped reaches). */
  public static readonly GRADE_TAN: number = Math.tan(
    MountainPathSlope.GRADE_RADIANS,
  );

  /** Start of the level road terrace along `+Z`, metres (keeps all performer footfalls flush at `y = 0`). */
  public static readonly BEND_START_Z: number = -4.0;

  /** End of the level road terrace along `+Z`, metres (steep downhill descent resumes visibly toward the valley chapel beyond `+4.4 m`). */
  public static readonly BEND_END_Z: number = 4.4;

  /** Beat boundaries on the 60-second film clock, seconds. */
  public static readonly BEATS = {
    descentStart: 0.0,
    inspectStart: 7.0,
    subtitleStart: 9.4,
    subtitleEnd: 14.2,
    brigandsStart: 17.0,
    grappleStart: 27.0,
    kneeImpact: 29.1,
    kneeBuckle: 33.4,
    chapelStart: 36.0,
    handoverStart: 40.5,
    handoverTransfer: 42.8,
    coinsStart: 45.0,
    pathPartStart: 48.0,
    limpStart: 51.0,
    cloakDrapeStart: 55.4,
    cloakDrapeEnd: 58.6,
    filmEnd: 60.0,
  } as const;

  /**
   * Distant stone chapel world anchor downslope along the path sightline
   * (`docs/body/brief/sets/mountain-path.md#chapel`). Positioned so that from
   * the knight's over-the-shoulder viewpoint at `z ≈ 0.0`, the pitched stone
   * roof and cross rise cleanly above the five brigands' shoulders at `z ≈ 2.2`.
   */
  public static readonly CHAPEL_POSITION: Readonly<IAutoMovieVector3> = {
    x: 0.15,
    y: -2.4,
    z: 34.0,
  };

  /**
   * Exact ground elevation `y(z)` in world metres along the path centreline.
   *
   * Uphill of `BEND_START_Z` rises at `GRADE_TAN`; the bend terrace
   * `[BEND_START_Z, BEND_END_Z]` sits flush at `y = 0`; downhill of
   * `BEND_END_Z` descends at `-GRADE_TAN`.
   *
   * @param z World Z coordinate along the mountain path, metres.
   * @returns Ground elevation in world metres.
   * @evidence contracts/development/common.md#meaningful-documentation Maps world Z metres to continuous ground Y metres on the mountain path.
   * @evidence contracts/development/implementation.md#principled-implementation Piecewise linear elevation matches the 5.5° alpine grade while preserving an exact `y = 0` terrace across the bend confrontation.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time closed-form arithmetic with no allocations.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes the continuous downhill grade inside the 0°–10° slope band of `docs/research/performance/load-carriage.md#slope` and `docs/body/brief/sets/mountain-path.md#slope`.
   * @evidence contracts/development/behaviors.md#relational-goals Supplies shared elevation to set geometry, footfall targets, and camera tracking so feet never float or sink.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `z` with no external state.
   */
  public static elevationAt(z: number): number {
    if (z < MountainPathSlope.BEND_START_Z)
      return (MountainPathSlope.BEND_START_Z - z) * MountainPathSlope.GRADE_TAN;
    if (z > MountainPathSlope.BEND_END_Z)
      return -(z - MountainPathSlope.BEND_END_Z) * MountainPathSlope.GRADE_TAN;
    return 0;
  }

  /**
   * Signed downhill pitch angle in radians (`0` on the level bend, positive
   * `GRADE_RADIANS` on the descending reaches).
   *
   * @param z World Z coordinate along the mountain path, metres.
   * @returns Local downhill pitch angle in radians.
   * @evidence contracts/development/common.md#meaningful-documentation Returns the local downhill slope angle in radians at world Z.
   * @evidence contracts/development/implementation.md#principled-implementation Matches the derivative of `elevationAt(z)` on every segment.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time branch with zero allocations.
   * @evidence contracts/development/behaviors.md#studied-laws Grounds foot contact pitch in the 5.5° incline of `docs/research/performance/load-carriage.md#slope`.
   * @evidence contracts/development/behaviors.md#relational-goals Keeps foot sole normals flush with the rendered sloped road surface.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `z`.
   */
  public static slopeRadiansAt(z: number): number {
    if (z < MountainPathSlope.BEND_START_Z || z > MountainPathSlope.BEND_END_Z)
      return MountainPathSlope.GRADE_RADIANS;
    return 0;
  }

  /**
   * Unit surface normal `(0, cos θ, sin θ)` for a downhill path sloping along
   * `+Z`, aligned with the derivative of `elevationAt(z)`.
   *
   * @param z World Z coordinate along the path, metres.
   * @returns Outward upward unit normal vector.
   * @evidence contracts/development/common.md#meaningful-documentation Computes the unit upward surface normal of the mountain path at world Z.
   * @evidence contracts/development/implementation.md#principled-implementation Orthogonal to the tangent `(0, -sin θ, cos θ)` along `+Z`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time trigonometric evaluation.
   * @evidence contracts/development/behaviors.md#studied-laws Aligns sole support normals with `docs/body/brief/sets/mountain-path.md#slope`.
   * @evidence contracts/development/behaviors.md#relational-goals Matches rendered terrain mesh normals and terrain footfall frames.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `z`.
   */
  public static normalAt(z: number): IAutoMovieVector3 {
    const pitch: number = MountainPathSlope.slopeRadiansAt(z);
    return { x: 0, y: Math.cos(pitch), z: Math.sin(pitch) };
  }

  /**
   * World quaternion orienting a footfall frame whose `+Y` aligns with
   * `normalAt(z)` and whose `+Z` points downhill along the slope with an
   * optional yaw offset in degrees.
   *
   * @param z World Z coordinate along the path, metres.
   * @param yawDeg Optional heading offset about world `+Y`, degrees (`0` faces `+Z`).
   * @returns Unit quaternion for a sloped footfall contact frame.
   * @evidence contracts/development/common.md#meaningful-documentation Produces a unit contact-frame quaternion aligned to the mountain slope and heading yaw.
   * @evidence contracts/development/implementation.md#principled-implementation Composes yaw about `+Y` with local downhill pitch about `+X` so `+Y` maps to `normalAt(z)`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Closed-form quaternion product in constant time.
   * @evidence contracts/development/behaviors.md#studied-laws Supplies slope-fitted foot contact frames for `AutoMovieMotionHumanTerrain.traverse` (`docs/research/performance/load-carriage.md#slope`).
   * @evidence contracts/development/behaviors.md#relational-goals Prevents heel/toe clipping into the sloped mountain road.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `(z, yawDeg)`.
   */
  public static footRotationAt(
    z: number,
    yawDeg: number = 0,
  ): IAutoMovieQuaternion {
    const halfPitch: number = MountainPathSlope.slopeRadiansAt(z) * 0.5;
    const halfYaw: number = ((yawDeg * Math.PI) / 180) * 0.5;
    const cy: number = Math.cos(halfYaw);
    const sy: number = Math.sin(halfYaw);
    const cp: number = Math.cos(halfPitch);
    const sp: number = Math.sin(halfPitch);
    // q = qYaw(Y) * qPitch(X) so +Y tilts toward +Z by slopeRadiansAt(z).
    return {
      x: cy * sp,
      y: sy * cp,
      z: -sy * sp,
      w: cy * cp,
    };
  }

  /**
   * Walkable road half-width in metres at world `z`.
   *
   * Narrow (`~1.0 m` half-width, `2.0 m` total) on the single-traveller uphill
   * and downhill sections, widening slightly at the bend (`~1.55 m` half-width,
   * `3.1 m` total) so five adult brigands can stand individually countable
   * shoulder-to-shoulder blocking both muddy edges (`docs/body/brief/sets/mountain-path.md#slope`).
   *
   * @param z World Z coordinate along the path, metres.
   * @returns Walkable half-width in metres.
   * @evidence contracts/development/common.md#meaningful-documentation Returns the walkable road half-width in metres at world Z.
   * @evidence contracts/development/implementation.md#principled-implementation Uses a smooth Gaussian bump centred on the bend (`z = 1.6 m`) so road edges widen organically without sharp kinks.
   * @evidence contracts/development/implementation.md#efficient-algorithms Single exponential evaluation in constant time.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes the brief's single-person path that widens slightly at the bend (`docs/body/brief/sets/mountain-path.md#slope`).
   * @evidence contracts/development/behaviors.md#relational-goals Gives the five brigands room to stand edge-to-edge and later part to open a clear downhill corridor.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `z`.
   */
  public static halfWidthAt(z: number): number {
    const d: number = (z - 1.6) / 3.2;
    return 1.0 + 0.55 * Math.exp(-d * d);
  }
}
