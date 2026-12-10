import type {
  IAutoMovieQuaternion,
  IAutoMovieVector3,
} from "@automovie/interface";

import { BasketballCourtLayout } from "./BasketballCourtLayout";

const GRAVITY: number = 9.81;

/**
 * Sample a closed-form ballistic parabola under standard Earth gravity (`9.81 m/s^2`).
 *
 * @param from World-metre start position at `start`.
 * @param to World-metre end position at `end`.
 * @param start Segment start time in seconds.
 * @param end Segment end time in seconds.
 * @param t Query time in seconds (clamped to `[start, end]`).
 * @returns Ball centre position in world metres at `t`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents world-metre endpoints, second-based `[start, end]` interval clamping, and standard Earth gravity (`GRAVITY = 9.81 m/s^2`).
 * @evidence contracts/development/implementation.md#principled-implementation Solves exact ballistic initial vertical velocity `vy0 = (to.y - from.y + 0.5 * g * dt^2) / dt` with `dt >= 1e-6` guard so `sample(start) === from`, `sample(end) === to`, and vertical acceleration equals `-9.81 m/s^2` throughout.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure `O(1)` closed-form evaluation with zero loops, allocations beyond the returned vector, or mutable state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes free-flight pass, jump-shot, layup-release, and rim-drop arcs referenced in `docs/research/basketball/last-possession.md#choices` and `#game-clock` under physical gravity (`9.81 m/s^2`).
 * @evidence contracts/development/behaviors.md#relational-goals Connects the release point of the thrower or backboard/rim contact to the exact target point at `end`, ensuring exact endpoint continuity without overshooting or penetrating the floor below `to.y`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `(from, to, start, end, t)` that evaluates identically on forward playback, replay, and random seek with no cross-frame state.
 */
export function sampleParabola(
  from: IAutoMovieVector3,
  to: IAutoMovieVector3,
  start: number,
  end: number,
  t: number,
): IAutoMovieVector3 {
  const dt: number = Math.max(1e-6, end - start);
  const tau: number = Math.min(dt, Math.max(0, t - start));
  const u: number = tau / dt;
  const vy0: number = (to.y - from.y + 0.5 * GRAVITY * dt * dt) / dt;
  return {
    x: from.x + (to.x - from.x) * u,
    y: from.y + vy0 * tau - 0.5 * GRAVITY * tau * tau,
    z: from.z + (to.z - from.z) * u,
  };
}

/**
 * Sample vertical basketball centre height during one cyclic dribble phase `[0, 1)`.
 *
 * @param handY Dribbler hand height in world metres.
 * @param phase Continuous bounce count/phase (wrapped modulo `1`).
 * @param radius Ball radius in world metres (defaults to `BasketballCourtLayout.BALL_RADIUS = 0.12 m`).
 * @returns Ball centre height `y` in world metres within `[radius, topY]`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies world-metre `handY`, modulo-1 cyclic `phase`, default `radius = 0.12 m`, and guaranteed floor clearance `y >= radius`.
 * @evidence contracts/development/implementation.md#principled-implementation Partitions each bounce cycle into four continuous piecewise curves (push `0–0.16`, accelerated descent `0.16–0.5`, floor-contact rebound `0.5–0.86`, hand-catch cushion `0.86–1.0`) reaching exact floor touch `y = radius` at `phase = 0.5` and `topY = max(radius + 0.24, handY - radius - 0.09)` at `phase = 0`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` closed-form piecewise polynomial evaluation with zero allocations or mutable state.
 * @evidence contracts/development/behaviors.md#studied-laws Models low waist-height athletic dribbling synchronized to the dribbler's hand (`docs/research/basketball/last-possession.md#youth-drills`, `#choices`, and `docs/body/brief/props/ball.md#continuity`).
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes ball height with the dribbler's live `handY` while guaranteeing non-penetration with the `y = 0` hardwood floor (`y >= radius`).
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure stateless time/phase law returning identical heights on replay and arbitrary seeks.
 */
export function sampleDribbleHeight(
  handY: number,
  phase: number,
  radius: number = BasketballCourtLayout.BALL_RADIUS,
): number {
  const topY: number = Math.max(radius + 0.24, handY - radius - 0.09);
  const p: number = ((phase % 1) + 1) % 1;
  if (p < 0.16) {
    const u: number = p / 0.16;
    const smooth: number = u * u * (3 - 2 * u);
    return topY - 0.12 * smooth;
  }
  if (p < 0.5) {
    const u: number = (p - 0.16) / 0.34;
    const startY: number = topY - 0.12;
    return startY + (radius - startY) * (0.35 * u + 0.65 * u * u);
  }
  if (p < 0.86) {
    const u: number = (p - 0.5) / 0.36;
    const endY: number = topY - 0.04;
    return radius + (endY - radius) * (1 - (1 - u) * (1 - u));
  }
  const u: number = (p - 0.86) / 0.14;
  const smooth: number = u * u * (3 - 2 * u);
  return topY - 0.04 + 0.04 * smooth;
}

function sampleFloorBounces(
  floorPoint: IAutoMovieVector3,
  floorTime: number,
  t: number,
  driftX: number,
  driftZ: number,
): IAutoMovieVector3 {
  const r: number = BasketballCourtLayout.BALL_RADIUS;
  const elapsed: number = Math.max(0, t - floorTime);
  const bounce1Dur: number = 0.68;
  const bounce1Apex: number = 0.62;
  const bounce2Dur: number = 0.48;
  const bounce2Apex: number = 0.3;
  const bounce3Dur: number = 0.32;
  const bounce3Apex: number = 0.13;

  const totalDriftTime: number = Math.min(elapsed, 2.2);
  const x: number = floorPoint.x + driftX * totalDriftTime;
  const z: number = floorPoint.z + driftZ * totalDriftTime;

  if (elapsed <= bounce1Dur) {
    const u: number = elapsed / bounce1Dur;
    return { x, y: r + 4 * bounce1Apex * u * (1 - u), z };
  }
  const e2: number = elapsed - bounce1Dur;
  if (e2 <= bounce2Dur) {
    const u: number = e2 / bounce2Dur;
    return { x, y: r + 4 * bounce2Apex * u * (1 - u), z };
  }
  const e3: number = e2 - bounce2Dur;
  if (e3 <= bounce3Dur) {
    const u: number = e3 / bounce3Dur;
    return { x, y: r + 4 * bounce3Apex * u * (1 - u), z };
  }
  return { x, y: r, z };
}

/**
 * Prepare a closed-form time sampler from an ordered sequence of basketball flight segments.
 *
 * @param segments Ordered timeline segments (`held`, `dribble`, `rest`, `parabola`/`flight`, `bankShot`).
 * @returns Deterministic sampler `(t: number) => BasketballBallFlight.IBallSample` in film seconds.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents segment selection by start/release time, fallback rest sample when `segments` is empty, spin angles in radians, and north/south net swish impulse in `[0, 1]`.
 * @evidence contracts/development/implementation.md#principled-implementation Evaluates every segment kind (`held`, `dribble`, `rest`, `parabola`/`flight`, and four-phase `bankShot`: release-to-board, board-to-rim, rim-to-floor, and damped 3-bounce floor roll) with closed-form net swish decay over `[rimTime, rimTime + 0.85]`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Captures the immutable `segments` reference once in `prepareTimeline` and evaluates each query in `O(segments.length)` time with zero hidden caches or persistent mutation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the continuous possession chain (dribble, gather, release at `0.3`, airborne during `0.0` buzzer, backboard kiss, rim passage, net swish, and floor bounce) from `docs/research/basketball/last-possession.md#choices`, `#game-clock`, and `docs/body/brief/props/ball.md#continuity`.
 * @evidence contracts/development/behaviors.md#relational-goals Couples ball custody (`held`/`dribble`) directly to live performer bone callbacks (`handAt`/`centreAt`), transitions cleanly into ballistic flight and hoop swish consequences on the targeted `"north" | "south"` hoop, and preserves floor non-penetration (`y >= BALL_RADIUS`).
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Prepares the segment closure once and samples purely by film time `t` without integrating state across frames, guaranteeing identical results on forward playback, replay, and random seek.
 */
export function prepareTimeline(
  segments: readonly BasketballBallFlight.Segment[],
): (t: number) => BasketballBallFlight.IBallSample {
  return (t: number): BasketballBallFlight.IBallSample => {
    if (segments.length === 0) {
      return {
        position: { x: 0, y: BasketballCourtLayout.BALL_RADIUS, z: 0 },
        spinX: 0,
        spinY: 0,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    let active: BasketballBallFlight.Segment = segments[0]!;
    for (const seg of segments) {
      const segStart: number =
        seg.kind === "bankShot" ? seg.releaseTime : seg.start;
      if (t >= segStart) active = seg;
    }

    if (active.kind === "held") {
      return {
        position: active.centreAt(t),
        spinX: t * 1.2,
        spinY: t * 0.4,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }

    if (active.kind === "dribble") {
      const span: number = Math.max(1e-6, active.end - active.start);
      const u: number = Math.min(1, Math.max(0, (t - active.start) / span));
      const hand: IAutoMovieVector3 = active.handAt(t);
      const off: IAutoMovieVector3 = active.offset ?? { x: 0, y: 0, z: 0 };
      const phase: number = u * active.bounces;
      const y: number = sampleDribbleHeight(hand.y, phase);
      return {
        position: { x: hand.x + off.x, y, z: hand.z + off.z },
        spinX: phase * Math.PI * 2.2,
        spinY: phase * 0.5,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }

    if (active.kind === "rest") {
      return {
        position: active.position,
        spinX: 0,
        spinY: 0,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }

    if (active.kind === "parabola" || active.kind === "flight") {
      const pos: IAutoMovieVector3 = sampleParabola(
        active.from,
        active.to,
        active.start,
        active.end,
        t,
      );
      const rate: number = active.spinRate ?? 10;
      return {
        position: pos,
        spinX: (t - active.start) * rate,
        spinY: (t - active.start) * 1.5,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }

    const netDropTime: number = active.rimTime + 0.16;
    let position: IAutoMovieVector3;
    if (t <= active.boardTime) {
      position = sampleParabola(
        active.releasePoint,
        active.boardPoint,
        active.releaseTime,
        active.boardTime,
        t,
      );
    } else if (t <= active.rimTime) {
      position = sampleParabola(
        active.boardPoint,
        active.rimPoint,
        active.boardTime,
        active.rimTime,
        t,
      );
    } else if (t <= active.floorTime) {
      position = sampleParabola(
        active.rimPoint,
        active.floorPoint,
        active.rimTime,
        active.floorTime,
        t,
      );
    } else {
      const driftZ: number = active.hoop === "north" ? -0.35 : 0.35;
      position = sampleFloorBounces(
        active.floorPoint,
        active.floorTime,
        t,
        0.22,
        driftZ,
      );
    }

    let swish: number = 0;
    if (t >= active.rimTime && t <= active.rimTime + 0.85) {
      const e: number = t - active.rimTime;
      const env: number = Math.exp(-3.4 * e);
      swish = Math.max(
        0,
        Math.min(1, env * Math.sin((Math.PI * Math.min(e, 0.35)) / 0.35)),
      );
      if (e > netDropTime - active.rimTime) {
        swish = Math.max(swish, 0.45 * Math.exp(-4.5 * (e - 0.16)));
      }
    }

    return {
      position,
      spinX: (t - active.releaseTime) * -13.5,
      spinY: (t - active.releaseTime) * 1.1,
      northNetSwish: active.hoop === "north" ? swish : 0,
      southNetSwish: active.hoop === "south" ? swish : 0,
    };
  };
}

/**
 * Closed-form basketball trajectories, dribble bounce synchronization,
 * backboard kiss, rim passage, net swish impulse and hardwood floor bounces.
 */
export const BasketballBallFlight = {
  GRAVITY,
  sampleParabola,
  sampleDribbleHeight,
  prepareTimeline,
} as const;

export namespace BasketballBallFlight {
  /**
   * Sampled basketball pose and hoop net swish excitation at a film timestamp.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents world-metre `position`, Euler spin angles (`spinX`, `spinY` in radians), and normalized `[0, 1]` net swish excitations (`northNetSwish`, `southNetSwish`).
   * @evidence contracts/development/design.md#principled-representation Pairs ball kinematics with hoop swish consequences as required `readonly` fields established by `prepareTimeline`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the five outputs consumed by `Ball.place` and `Gym.setNetSwish`, reusing `IAutoMovieVector3` from `@automovie/interface`.
   */
  export interface IBallSample {
    readonly position: IAutoMovieVector3;
    readonly rotation?: IAutoMovieQuaternion;
    readonly spinX: number;
    readonly spinY: number;
    readonly northNetSwish: number;
    readonly southNetSwish: number;
  }

  /**
   * Ballistic free-flight pass or shot arc between two world points.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the `"parabola" | "flight"` discriminator, `[start, end]` seconds, world-metre `from`/`to`, and optional `spinRate` (default `10 rad/s`).
   * @evidence contracts/development/design.md#principled-representation Discriminated union variant whose required endpoints and time bounds make impossible combinations unrepresentable; ballistic gravity is applied by `sampleParabola`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the flight endpoints, interval, and spin rate read by `prepareTimeline`.
   */
  export interface IParabolaSegment {
    readonly kind: "parabola" | "flight";
    readonly start: number;
    readonly end: number;
    readonly from: IAutoMovieVector3;
    readonly to: IAutoMovieVector3;
    readonly spinRate?: number;
  }

  /**
   * Stationary ball rest segment at a fixed world position.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the `"rest"` discriminator, `[start, end]` film seconds, and fixed world-metre `position`.
   * @evidence contracts/development/design.md#principled-representation Discriminated union variant representing a stationary ball without unneeded velocity or hand callback fields.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `kind`, `start`, `end`, and `position` required by `prepareTimeline`.
   */
  export interface IRestSegment {
    readonly kind: "rest";
    readonly start: number;
    readonly end: number;
    readonly position: IAutoMovieVector3;
  }

  /**
   * Continuous dribble segment synchronized to a player's live hand position.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the `"dribble"` discriminator, `[start, end]` film seconds, `handAt` world-metre sampler, total `bounces` count, and optional horizontal `offset` (default `{0, 0, 0}`).
   * @evidence contracts/development/design.md#principled-representation Separates dribble parameters into a dedicated union variant so bounce count and hand coupling exist only when dribbling.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the parameters consumed by `prepareTimeline` and `sampleDribbleHeight`.
   */
  export interface IDribbleSegment {
    readonly kind: "dribble";
    readonly start: number;
    readonly end: number;
    /**
     * Sample the dribbler's hand world position (metres) at film time `t`.
     *
     * @evidence contracts/development/common.md#meaningful-documentation Declares the time-indexed world-metre hand callback contract supplied by scenes from `performance.bones(...)`.
     * @evidence contracts/development/implementation.md#principled-implementation Decouples `BasketballBallFlight` from skeleton internals while allowing `prepareTimeline` to keep the ball aligned beneath the dribbler's actual hand height.
     * @evidence contracts/development/implementation.md#efficient-algorithms Invoked once per sampled frame only when the active segment is `"dribble"`, retaining no state.
     * @evidence contracts/development/behaviors.md#studied-laws Grounds live dribble tracking in the dribbler's hand motion (`docs/research/basketball/last-possession.md#choices`).
     * @evidence contracts/development/behaviors.md#relational-goals Maintains horizontal and vertical hand-to-ball coupling throughout active dribbling intervals.
     * @evidence contracts/development/behaviors.md#deterministic-evaluation Time-indexed callback evaluated deterministically from the scene's prepared human performance.
     */
    readonly handAt: (t: number) => IAutoMovieVector3;
    readonly bounces: number;
    readonly offset?: IAutoMovieVector3;
  }

  /**
   * Ball-in-hand custody segment (gather, catch, hold, or pre-release lift).
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the `"held"` discriminator, `[start, end]` film seconds, and `centreAt` world-metre ball-centre callback.
   * @evidence contracts/development/design.md#principled-representation Dedicated discriminated union variant for carried/gathered ball intervals with no conflicting bounce or flight parameters.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the interval bounds and `centreAt` callback consumed by `prepareTimeline`.
   */
  export interface IHeldSegment {
    readonly kind: "held";
    readonly start: number;
    readonly end: number;
    /**
     * Sample the held ball centre in world metres at film time `t`.
     *
     * @evidence contracts/development/common.md#meaningful-documentation Declares the time-indexed world-metre ball-centre callback used during holds, gathers, and shot rises.
     * @evidence contracts/development/implementation.md#principled-implementation Lets each scene bind ball custody directly to live two-hand or single-hand resolved bones without coupling flight laws to rig classes.
     * @evidence contracts/development/implementation.md#efficient-algorithms Called once per frame only while the active segment is `"held"`, keeping no mutable state.
     * @evidence contracts/development/behaviors.md#studied-laws Tracks the two-hand gather and right-hand layup extension described in `docs/research/basketball/last-possession.md#choices`.
     * @evidence contracts/development/behaviors.md#relational-goals Preserves hand-to-ball contact and custody continuity up to the exact release instant.
     * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure time-indexed lookup into the scene's prepared human performance.
     */
    readonly centreAt: (t: number) => IAutoMovieVector3;
  }

  /**
   * Multi-phase scored bank-shot segment from release through backboard kiss, rim swish, and floor bounces.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the `"bankShot"` discriminator, target `hoop` (`"north" | "south"`), ordered timestamps (`releaseTime`, `boardTime`, `rimTime`, `floorTime`, `end`) in seconds, and corresponding world-metre contact points.
   * @evidence contracts/development/design.md#principled-representation Explicitly encodes all four contact landmarks and target hoop as required `readonly` fields so backboard kiss, rim passage, net swish, and floor bounce timing cannot be partially specified.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the landmarks read by `prepareTimeline` for scored bank shots.
   */
  export interface IBankShotSegment {
    readonly kind: "bankShot";
    readonly hoop: "north" | "south";
    readonly releaseTime: number;
    readonly releasePoint: IAutoMovieVector3;
    readonly boardTime: number;
    readonly boardPoint: IAutoMovieVector3;
    readonly rimTime: number;
    readonly rimPoint: IAutoMovieVector3;
    readonly floorTime: number;
    readonly floorPoint: IAutoMovieVector3;
    readonly end: number;
  }

  /**
   * Discriminated union of all supported basketball timeline segments.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Lists the five mutually exclusive segment kinds (`parabola`/`flight`, `rest`, `dribble`, `held`, `bankShot`) accepted by `prepareTimeline`.
   * @evidence contracts/development/design.md#principled-representation Closed discriminated union on `kind` preventing invalid combinations of flight, dribble, hold, and bank-shot fields.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Covers exactly the five ball states used across `one-step` and `right-here` with no unused variants.
   */
  export type Segment =
    | IParabolaSegment
    | IRestSegment
    | IDribbleSegment
    | IHeldSegment
    | IBankShotSegment;
}
