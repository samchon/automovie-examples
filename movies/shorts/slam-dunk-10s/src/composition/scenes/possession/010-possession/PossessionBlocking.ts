import type { IAutoMovieVector3 } from "@automovie/interface";

import type { Players } from "../../../../entities/cast/players/Players";
import { Ball } from "../../../../entities/props/ball/Ball";

/**
 * The possession's blocking and timing: where each player starts and goes,
 * and the delays that pace [the screenplay](../../../../../docs/body/screenplay/possession/010-possession.md).
 * The scene and its tests read the same values.
 *
 * World axes follow `HalfCourt`: `+Z` from the basket toward half court, so a
 * player facing the basket looks along `-Z` with `+X` on his right.
 */
export class PossessionBlocking {
  /**
   * Bounces on the bring-up: about 2.3 a second at the elite bounce period
   * over the 6 m jog, as the earlier staging measured (6 m, 6 bounces).
   */
  public static readonly BRING_UP_BOUNCES: number = 6;

  /** Seconds from the chest pass's release to the catch, for a 4-5 m pass (about 8 m/s). */
  public static readonly PASS_FLIGHT: number = 0.55;

  /**
   * Blue 2's cut ends this many seconds after the release: he catches in
   * stride (`PASS_FLIGHT` after the release), takes his last step and lands
   * the jump stop (FIBA Article 25's two steps).
   */
  public static readonly ARRIVE_AFTER: number =
    PossessionBlocking.PASS_FLIGHT + 0.3;

  /**
   * Seconds from the start of Blue 2's cut to White 1's first step after
   * him. Provisional: a defender facing the ball sees a cut behind him late,
   * and skilled defenders react to a cut's direction only once it shows,
   * without anticipating it ([study](../../../../../docs/research/basketball/possession.md#the-defenders-reaction)).
   */
  public static readonly REACTION: number = 0.6;

  /** White 1 leaves the floor this many seconds after Blue 2's take-off. */
  public static readonly CONTEST_LAG: number = 0.12;

  /** How high White 1's hips rise in his contest, metres. */
  public static readonly CONTEST_APEX: number = 0.45;

  /** Blue 1 starts 0.4 m inside the half-court line on the left, facing the basket. */
  public static readonly HANDLER_START: IAutoMovieVector3 = {
    x: -3.2,
    y: 0,
    z: 12.4,
  };
  public static readonly HANDLER_YAW: number = 180;

  /** The dribble ends at the left elbow extended, outside the arc. */
  public static readonly DRIBBLE_END: IAutoMovieVector3 = {
    x: -2.6,
    y: 0,
    z: 6.4,
  };

  /** The jog the pass in stride rides ends at the left elbow. */
  public static readonly PASS_END: IAutoMovieVector3 = {
    x: -2.2,
    y: 0,
    z: 4.9,
  };

  /** After the pass Blue 1 walks in toward the free-throw line to watch. */
  public static readonly HANDLER_END: IAutoMovieVector3 = {
    x: -1.4,
    y: 0,
    z: 4.6,
  };

  /** Blue 2 waits on the right wing, outside the arc. */
  public static readonly WING_START: IAutoMovieVector3 = {
    x: 5.4,
    y: 0,
    z: 4.8,
  };

  /**
   * The backdoor cut runs behind White 1 to the right block and ends at the
   * jump stop 1.3 m from the ring's centre, from where the earlier staging
   * measured the two-hand dunk's reach.
   */
  public static readonly CUT_VIA: IAutoMovieVector3 = { x: 3.2, y: 0, z: 3.4 };
  public static readonly CUT_END: IAutoMovieVector3 = { x: 0.9, y: 0, z: 1.4 };

  /**
   * Blue 2's heading at the end of the cut, degrees about +Y: within 10
   * degrees of the passer, so the pass comes at his chest from just left of
   * straight on.
   */
  public static readonly CUT_FACE: number = -44;

  /**
   * Where Blue 2's chest is when he catches in stride: `ARRIVE_AFTER -
   * PASS_FLIGHT` (0.3 s) before the cut ends, as he slows into the jump stop,
   * about 0.6 m back along the cut's last leg (provisional, about 2 m/s).
   */
  public static readonly STRIDE_CATCH: IAutoMovieVector3 = back(
    PossessionBlocking.CUT_END,
    PossessionBlocking.CUT_VIA,
    0.6,
  );

  /** Blue 2 backs away from the basket after landing. */
  public static readonly WING_END: IAutoMovieVector3 = { x: 1.9, y: 0, z: 2.6 };

  /** White 1 denies: a stride off Blue 2 toward the ball, in the passing lane. */
  public static readonly DEFENDER_START: IAutoMovieVector3 = {
    x: 4.5,
    y: 0,
    z: 5.5,
  };

  /**
   * White 1 chases down Blue 2's cut and ends behind him on the court side,
   * out of the passing lane and off the camera's line to Blue 2.
   */
  public static readonly DEFENDER_HELP: IAutoMovieVector3 = {
    x: 1.2,
    y: 0,
    z: 2.7,
  };

  /** White 1 walks out toward the free-throw line after landing. */
  public static readonly DEFENDER_END: IAutoMovieVector3 = {
    x: 1.8,
    y: 0,
    z: 3.9,
  };

  /**
   * Where the pass meets Blue 2: before his chest, toward the passer. The
   * SDK's court pass fixture aims 0.43 m ahead at 0.76 of a 1.756 m
   * receiver's stature, scaled here to Blue 2.
   *
   * @param wing Blue 2.
   * @param at The floor point under his chest at the catch.
   * @returns The pass's aim, world metres.
   */
  public static lead(
    wing: Players.IPlayer,
    at: IAutoMovieVector3,
  ): IAutoMovieVector3 {
    const toward: number = (PossessionBlocking.CUT_FACE * Math.PI) / 180;
    const reach: number = 0.43 * (wing.stature / 1.756);
    return {
      x: at.x + Math.sin(toward) * reach,
      y: 0.76 * wing.stature,
      z: at.z + Math.cos(toward) * reach,
    };
  }

  /**
   * The heading from one floor point toward another.
   *
   * @param from The floor point faced from.
   * @param to The floor point faced.
   * @returns Degrees about +Y; 0 faces +Z.
   */
  public static heading(from: IAutoMovieVector3, to: IAutoMovieVector3): number {
    return (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;
  }

  /**
   * The ball beside a player's right hip and ahead of him, as the SDK's
   * court pass fixture places it for a 1.756 m passer (0.26 m right, 0.42 m
   * ahead, centre 0.96 m up), scaled to the player.
   *
   * @param at The player's floor point.
   * @param yaw The player's heading, degrees about +Y.
   * @param stature The player's stature, metres.
   * @returns The ball model's origin, world metres.
   */
  public static beside(
    at: IAutoMovieVector3,
    yaw: number,
    stature: number,
  ): IAutoMovieVector3 {
    const s: number = stature / 1.756;
    const r: number = (yaw * Math.PI) / 180;
    return {
      x: at.x - Math.cos(r) * 0.26 * s + Math.sin(r) * 0.42 * s,
      y: 0.96 * s - Ball.radius(),
      z: at.z + Math.sin(r) * 0.26 * s + Math.cos(r) * 0.42 * s,
    };
  }
}

/* The floor point `distance` metres from `from` toward `toward`. */
function back(
  from: IAutoMovieVector3,
  toward: IAutoMovieVector3,
  distance: number,
): IAutoMovieVector3 {
  const dx: number = toward.x - from.x;
  const dz: number = toward.z - from.z;
  const n: number = Math.hypot(dx, dz);
  return {
    x: from.x + (dx / n) * distance,
    y: 0,
    z: from.z + (dz / n) * distance,
  };
}
