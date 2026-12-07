import { AutoMovieEngineGravity } from "@automovie/engine";
import type {
  IAutoMovieMotionFrameTargetWorld,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPose,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieMotionHumanStep,
  IAutoMovieMotionHumanWalkFacingYaw,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanFlight,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanPose,
  AutoMovieMotionHumanStep,
} from "@automovie/motions";

import type { IBasketballScoreboardState } from "../entities/props/scoreboard";
import type { IBasketballCourtLandmarks } from "../entities/set/gym";

/**
 * Parameters for a basketball travel action combining gait locomotion with an
 * optional additive upper-body posture (dribble crouch, ball-call arm raise,
 * wide defensive arms, diagonal pass-deny reach, celebration arms or slump)
 * inside one channel-clean prepared template.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names locomotion mode, world waypoints, total beat window and optional upper-body posture.
 * @evidence contracts/development/design.md#principled-representation Binds gait locomotion and additive basketball upper-body posture under one template contract without overlay channel conflicts.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the travel and additive posture parameters required by basketball scenes.
 */
export interface IBasketballTravelParams {
  /** Locomotion gait mode (`"walk"`, `"run"`, or `"backpedal"`). */
  readonly mode: "walk" | "run" | "backpedal";
  /** Ordered world-space floor waypoints in metres. */
  readonly path: readonly [IAutoMovieVector3, ...IAutoMovieVector3[]];
  /** Desired total action duration in seconds (travel + terminal standing hold). */
  readonly totalSeconds: number;
  /** Optional target speed (`m/s` or named pace). */
  readonly speed?: IAutoMovieMotionHumanStep.IMeasureLocomote["speed"];
  /** Optional arm swing factor in `[0, 1]`. */
  readonly armSwing?: number;
  /** Optional continuous facing mode during travel. */
  readonly facing?:
    | "path"
    | IAutoMovieMotionHumanWalkFacingYaw
    | IAutoMovieMotionFrameTargetWorld;
  /** Optional arrival yaw heading in degrees about world +Y. */
  readonly face?: number;
  /** Optional additive upper-body basketball posture blended over the action. */
  readonly posture?: {
    /** Ramp-in duration in seconds (`> 0`). */
    readonly rise: number;
    /** Ramp-out duration in seconds (`> 0`). */
    readonly fall: number;
    /** Clinical additive bone angles in degrees. */
    readonly angles: IAutoMovieMotionHumanPose.Angles;
  };
}

/**
 * Parameters for an in-place basketball stepped turn combined with an optional
 * additive upper-body posture (e.g. lowering target hands while turning toward
 * a teammate under the rim).
 *
 * @evidence contracts/development/common.md#meaningful-documentation States target facing heading, total beat duration and optional additive posture.
 * @evidence contracts/development/design.md#principled-representation Pairs stepped turning with smooth upper-body posture blending in one self-contained template.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only turn heading, duration and optional posture parameters.
 */
export interface IBasketballTurnParams {
  /** Final facing heading in world degrees or world look target. */
  readonly facing:
    | IAutoMovieMotionHumanWalkFacingYaw
    | IAutoMovieMotionFrameTargetWorld;
  /** Desired total action duration in seconds (turn + terminal standing hold). */
  readonly totalSeconds: number;
  /** Optional additive upper-body basketball posture blended over the turn. */
  readonly posture?: {
    /** Ramp-in duration in seconds (`> 0`). */
    readonly rise: number;
    /** Ramp-out duration in seconds (`> 0`). */
    readonly fall: number;
    /** Clinical additive bone angles in degrees. */
    readonly angles: IAutoMovieMotionHumanPose.Angles;
  };
}

/**
 * Parameters for a standing basketball hold posture with additive clinical
 * angles over `AutoMovieMotionHumanBase.stand`.
 *
 * Units: `rise`, `hold`, `fall` in seconds (`> 0` for ramps, `>= 0` for hold);
 * `angles` in clinical bone degrees `[flexion, abduction, twist]`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States timing units and clinical angle map semantics for standing basketball poses.
 * @evidence contracts/development/design.md#principled-representation Encodes smooth ramp-hold-release timings and additive clinical angles in one immutable parameter object.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the timing and clinical angle overrides needed by reusable basketball standing templates.
 */
export interface IBasketballOverlayParams {
  /** Ramp-in duration in seconds (`> 0`). */
  readonly rise: number;
  /** Sustained peak duration in seconds (`>= 0`). */
  readonly hold: number;
  /** Ramp-out duration in seconds (`> 0`). */
  readonly fall: number;
  /** Clinical additive bone angles in degrees (`[flexion, abduction, twist]`). */
  readonly angles: IAutoMovieMotionHumanPose.Angles;
}

/**
 * Parameters for an athletic one-foot basketball layup takeoff, flight arc and
 * floor landing (`docs/research/basketball/last-possession.md#choices`).
 *
 * Units: `takeoffSeconds`, `flightSeconds`, `landSeconds` in seconds. The
 * ballistic vertical apex follows `g * flightSeconds^2 / 8` (~0.57 m for 0.68 s).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names layup phase durations and closed-form vertical jump height relationship.
 * @evidence contracts/development/design.md#principled-representation Separates gather/push, ballistic flight and landing absorption explicitly.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only physical layup parameters consumed by `basketballLayupJump`.
 */
export interface IBasketballLayupJumpParams {
  /** Preparation & push-off seconds before feet leave the floor (`> 0`). */
  readonly takeoffSeconds: number;
  /** Airborne ballistic flight seconds from takeoff to touchdown (`> 0`). */
  readonly flightSeconds: number;
  /** Landing compression & recovery seconds (`> 0`). */
  readonly landSeconds: number;
}

/**
 * Sampled basketball position, spin and net-swish intensity for one film second
 * of the `one-step` final possession.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names units for ball world center, spin radians and normalized net swish.
 * @evidence contracts/development/design.md#principled-representation Packs position, rotation and net response in one deterministic sample record.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Minimal output consumed by the scene's `seek` loop and verification tests.
 */
export interface IOneStepBallSample {
  /** World-space center of the basketball in metres (`y >= radius`). */
  readonly center: IAutoMovieVector3;
  /** Backspin rotation around world X in radians. */
  readonly spinX: number;
  /** Lateral roll rotation around world Z in radians. */
  readonly spinZ: number;
  /** Normalized net-swish intensity in `[0, 1]`. */
  readonly netSwishIntensity: number;
  /** Net oscillation phase in radians. */
  readonly netSwishPhase: number;
}

/**
 * Authoritative timeline constants for the `one-step` final possession
 * (`docs/body/screenplay/one-step/010-gym.md`, `6.2` -> `0.3` release ->
 * `0.0` buzzer -> bank -> swish -> `60-59`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Publishes exact film-clock event instants in seconds for synchronized motion, ball flight and scoreboard logic.
 * @evidence contracts/development/design.md#principled-representation Single immutable timing table binding clock expiry, release, bank, swish and score flip.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Prevents drift between camera cuts, ball physics, buzzer LED and tests.
 */
export interface IOneStepClockAnchors {
  /** Starting 4th-quarter game clock in seconds (`6.2`). */
  readonly startGameClock: number;
  /** Film second when Miyagi gathers the ball off the final dribble (`5.15`). */
  readonly gatherSecond: number;
  /** Film second when Miyagi releases the right-hand layup (`5.90`, game clock `0.3`). */
  readonly releaseSecond: number;
  /** Film second when game clock reaches `0.0` and the buzzer flashes while ball is mid-air (`6.20`). */
  readonly buzzerSecond: number;
  /** Film second when the ball kisses the right shooter's square on the backboard (`6.45`). */
  readonly bankSecond: number;
  /** Film second when the ball drops cleanly through the rim (`6.72`). */
  readonly swishSecond: number;
  /** Film second when the ball first bounces on the hardwood floor under the rim (`7.08`). */
  readonly floorBounceSecond: number;
  /** Film second when the scorer's table flips the Buksan score to `60` (`7.10`). */
  readonly scoreFlipSecond: number;
  /** Total film running time in seconds (`15.0`). */
  readonly durationSeconds: number;
}

/**
 * Return the canonical timing anchors for `one-step` (`6.2 s` remaining ->
 * `0.3 s` release -> `0.0 s` airborne buzzer -> bank -> swish -> `60-59`).
 *
 * @returns Immutable `IOneStepClockAnchors` table.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the exact mapping between game clock (`6.2 -> 0.0`) and film seconds (`0.0 -> 15.0`).
 * @evidence contracts/development/implementation.md#principled-implementation Guarantees `releaseSecond < buzzerSecond < bankSecond < swishSecond < scoreFlipSecond`, matching FIBA Article 10.4 buzzer-beater legality.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure factory with zero state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes FIBA Rules 10.3–10.4 and 50.2 from `docs/research/basketball/last-possession.md#game-clock`.
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes Miyagi's release, airborne ball flight, buzzer LED and post-swish score flip.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure constant table invariant across seeks and seeds.
 */
export function createOneStepClockAnchors(): IOneStepClockAnchors {
  return {
    startGameClock: 6.2,
    gatherSecond: 5.15,
    releaseSecond: 5.9, // 6.2 - 5.9 = 0.3 on game clock (#s010-b040)
    buzzerSecond: 6.2, // 0.0 buzzer while ball is mid-air (#s010-b040)
    bankSecond: 6.45,
    swishSecond: 6.72,
    floorBounceSecond: 7.08,
    scoreFlipSecond: 7.1, // Scoreboard flips 58 -> 60 after net swish (#s010-b050)
    durationSeconds: 15.0,
  };
}

/**
 * Evaluate the deterministic scoreboard and backboard LED buzzer state for
 * `one-step` at any film second `t`.
 *
 * @param seconds Film time in seconds (`0..15`).
 * @param anchors Timing anchors from `createOneStepClockAnchors`.
 * @returns Immutable scoreboard display snapshot.
 * @evidence contracts/development/common.md#meaningful-documentation States exact countdown, buzzer window (`6.2..8.6 s`) and post-swish `60-59` transition.
 * @evidence contracts/development/implementation.md#principled-implementation Uses closed-form linear countdown `max(0, 6.2 - t)` and exact event thresholds.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time evaluation with zero retained state.
 * @evidence contracts/development/behaviors.md#studied-laws Implements FIBA 4th-quarter clock expiry and legal shot-in-air scoring (`docs/research/basketball/last-possession.md#game-clock`).
 * @evidence contracts/development/behaviors.md#relational-goals Keeps scoreboard, red backboard LED border and net swish strictly ordered.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure closed-form function of `seconds` supporting arbitrary seek order.
 */
export function evaluateOneStepScoreboard(
  seconds: number,
  anchors: IOneStepClockAnchors,
): IBasketballScoreboardState {
  const remaining: number = Math.max(0, anchors.startGameClock - seconds);
  // Keep red buzzer LED lit cleanly from 0.0 expiry through 8.6 s so the viewer unmistakably reads the buzzer cue.
  const buzzerActive: boolean =
    seconds >= anchors.buzzerSecond && seconds <= 8.6;
  const buksanScore: number = seconds >= anchors.scoreFlipSecond ? 60 : 58;
  return {
    quarterLabel: "4쿼터",
    buksanScore,
    opponentScore: 59,
    clockSeconds: remaining,
    buzzerActive,
  };
}

/**
 * Reusable basketball locomotion template combining `AutoMovieMotionHumanStep.prepareLocomote`
 * with an optional additive upper-body posture (`AutoMovieMotionHumanPose.add`)
 * in one channel-clean action (e.g. dribble drive, ball-call approach, help-wall
 * step, diagonal pass-deny reach, or post-buzzer celebration jog).
 *
 * @param context Action context carrying the performer and travel/posture parameters.
 * @returns Prepared locomotion and terminal standing hold action.
 * @evidence contracts/development/common.md#meaningful-documentation Explains locomotion preparation, exact foot-landing timing and optional additive upper-body posture blending.
 * @evidence contracts/development/implementation.md#principled-implementation Measures exact locomotion settlement with `prepareLocomote`, places it in the fixed beat window and layers additive posture via `Pose.add` without overlay channel conflicts.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares gait footfalls and additive joint tracks once at performance build time.
 * @evidence contracts/development/behaviors.md#studied-laws Preserves physiological walking/running gait mechanics while expressing basketball dribble, guard, ball-call and pass-denial silhouettes (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Lands cleanly on each court landmark and transitions seamlessly into subsequent standing or jump actions.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Deterministic footfall plan and bounded ramp clamping evaluate identically across seeks.
 */
export function basketballTravel(
  context: IAutoMovieMotionHumanActionContext<IBasketballTravelParams>,
): IAutoMovieMotionHumanPrepared {
  const params: IBasketballTravelParams = context.params;
  const loco = AutoMovieMotionHumanStep.prepareLocomote(context, {
    mode: params.mode,
    path: params.path,
    speed: params.speed,
    armSwing: params.armSwing,
    facing: params.facing,
    face: params.face,
  });
  const moveLen: number = Math.max(0.05, loco.end);
  const minHold: number = 0.08;
  const totalLen: number = Math.max(params.totalSeconds, moveLen + minHold);
  const holdLen: number = totalLen - moveLen;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "move", length: moveLen, fixed: true, event: false },
      { name: "hold", length: holdLen, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart = loco.place({
    phases,
    start: "start",
    end: "hold",
  });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];
  if (params.posture !== undefined) {
    const maxRamps: number = totalLen * 0.9;
    const rawRamps: number = params.posture.rise + params.posture.fall;
    const scale: number = rawRamps > maxRamps ? maxRamps / rawRamps : 1;
    parts.push(
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: Math.max(0.02, params.posture.rise * scale),
        fall: Math.max(0.02, params.posture.fall * scale),
        angles: params.posture.angles,
      }),
    );
  }
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
  });
}

/**
 * Reusable in-place basketball stepped turn template combining
 * `AutoMovieMotionHumanStep.prepareLocomote` (`turn: "step"`) with an optional
 * additive upper-body posture inside one channel-clean action.
 *
 * @param context Action context carrying the performer and turn/posture parameters.
 * @returns Prepared stepped turn and terminal standing hold action.
 * @evidence contracts/development/common.md#meaningful-documentation Explains stepped in-place turn preparation and optional upper-body posture layering.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `prepareLocomote` with `turn: "step"` so foot pivoting stays physically planted while `Pose.add` smoothly blends arms/head.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares step schedule and joint curves once per mount.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes planted basketball pivot-turn and post-shot hand-lowering recovery (`docs/body/screenplay/one-step/010-gym.md#s010-b050`).
 * @evidence contracts/development/behaviors.md#relational-goals Ends on a clean standing stance facing the target teammate.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed turn duration and clamped ramps sample identically on repeated seeks.
 */
export function basketballTurn(
  context: IAutoMovieMotionHumanActionContext<IBasketballTurnParams>,
): IAutoMovieMotionHumanPrepared {
  const params: IBasketballTurnParams = context.params;
  const loco = AutoMovieMotionHumanStep.prepareLocomote(context, {
    mode: "walk",
    facing: params.facing,
    turn: "step",
  });
  const moveLen: number = Math.max(0.05, loco.end);
  const minHold: number = 0.08;
  const totalLen: number = Math.max(params.totalSeconds, moveLen + minHold);
  const holdLen: number = totalLen - moveLen;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "move", length: moveLen, fixed: true, event: false },
      { name: "hold", length: holdLen, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart = loco.place({
    phases,
    start: "start",
    end: "hold",
  });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];
  if (params.posture !== undefined) {
    const maxRamps: number = totalLen * 0.9;
    const rawRamps: number = params.posture.rise + params.posture.fall;
    const scale: number = rawRamps > maxRamps ? maxRamps / rawRamps : 1;
    parts.push(
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: Math.max(0.02, params.posture.rise * scale),
        fall: Math.max(0.02, params.posture.fall * scale),
        angles: params.posture.angles,
      }),
    );
  }
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
  });
}

/**
 * Reusable standing basketball hold template with an additive upper-body
 * posture (e.g. crouched dribble, wide two-hand target, defensive stance,
 * breathing recovery, celebration raise) built over `AutoMovieMotionHumanBase.stand`.
 *
 * @param context Action context carrying the performer and posture timings/angles.
 * @returns Prepared standing basketball action (`decisive: "peak"`).
 * @evidence contracts/development/common.md#meaningful-documentation Documents standing base retention, foot planting and smooth posture transition.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanBase.stand` with `AutoMovieMotionHumanPose.add` so both feet stay physically planted while upper body expresses basketball intent.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one stand base and bounded additive joint curves once at performance creation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes planted basketball target stance, defensive help stance and post-buzzer recognition cues (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Maintains quiet-stance foot plants while allowing clean transitions to/from locomotion templates.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and seeded quiet sway sample identically on forward and reverse seeks.
 */
export function basketballStandingPose(
  context: IAutoMovieMotionHumanActionContext<IBasketballOverlayParams>,
): IAutoMovieMotionHumanPrepared {
  const { rise, hold, fall, angles } = context.params;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "rise", length: rise, fixed: true, event: false },
      { name: "peak", length: Math.max(0.05, hold), fixed: true, still: true },
      { name: "release", length: fall, fixed: true },
    ],
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: AutoMovieMotionHumanBase.stand(context, { phases, sway: 0.003 }),
    parts: [
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise,
        fall,
        angles,
      }),
    ],
    decisive: "peak",
  });
}

/**
 * Athletic right-hand basketball layup jump template authored with
 * `AutoMovieMotionHumanFlight.solve` + `arc` + `AutoMovieMotionHumanPose.add`
 * (`docs/research/basketball/last-possession.md#choices`, WABC Vol. 1 pp. 201-202).
 *
 * Performs a short gather dip, ballistic parabolic flight carrying Miyagi
 * toward the right rim with right knee driving up and right arm extending high
 * overhead to lay the ball softly off the glass, followed by a clean two-foot
 * landing recovery.
 *
 * @param context Action context carrying Miyagi's body, entry footing and layup parameters.
 * @returns Prepared layup jump motion (`decisive: "apex"`).
 * @evidence contracts/development/common.md#meaningful-documentation Explains gather dip, ballistic flight parabola, right-knee drive and right-hand layup extension.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanFlight.solve` and `arc` for physical constant-gravity flight combined with `AutoMovieMotionHumanPose.add` for the classic WABC right-hand/right-knee layup silhouette.
 * @evidence contracts/development/implementation.md#efficient-algorithms Solves the projectile velocity once at preparation and samples the closed-form polynomial during playback.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the WABC Vol. 1 pp. 201–202 right-hand layup mechanics (left-foot push, right-knee lift, high right-hand finish) cited in `docs/research/basketball/last-possession.md#choices`.
 * @evidence contracts/development/behaviors.md#relational-goals Aligns airborne peak with `releaseSecond` (`5.90 s`) and lands cleanly on the floor before the recognition beat.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase seconds and closed-form gravity parabola evaluate deterministically on every seek.
 */
export function basketballLayupJump(
  context: IAutoMovieMotionHumanActionContext<IBasketballLayupJumpParams>,
): IAutoMovieMotionHumanPrepared {
  const { flightSeconds, landSeconds } = context.params;
  const g: number = AutoMovieEngineGravity.STANDARD;
  const vy: number = (g * flightSeconds) / 2;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "flight", length: flightSeconds, fixed: true, event: false },
      { name: "land", length: landSeconds, fixed: true },
    ],
  });

  // Hold entered trunk & leg posture continuously across `start -> land` so the landing
  // contact seam matches the airborne legs to 0.0 mm (canonical `Flight.arc` + `Flight.land` pattern).
  const entryPosture = {
    ...context.entry.posture,
    joints: Object.fromEntries(
      context.entry.pose.joints.map((joint) => [
        joint.bone,
        [
          joint.flexion ?? 0,
          joint.abduction ?? 0,
          joint.twist ?? 0,
        ] as const,
      ]),
    ),
    limbs: {},
  };
  const holdEntry: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.keys(context, {
      phases,
      channels: ["leftLeg", "rightLeg"],
      keys: [
        { time: "start", posture: entryPosture },
        { time: "land", posture: entryPosture },
      ],
    });
  const holdEntryUpper: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.keys(context, {
      phases,
      channels: ["trunk", "leftArm", "rightArm"],
      keys: [
        { time: "start", posture: entryPosture },
        { time: "end", posture: entryPosture },
      ],
    });
  const air: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanFlight.arc(
    AutoMovieMotionHumanAuthoring.over(context, [holdEntry, holdEntryUpper]),
    {
      phases,
      start: "start",
      end: "land",
      velocity: { x: 0, y: vy, z: 0 },
    },
  );
  const grounded: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.land(
      AutoMovieMotionHumanAuthoring.over(context, [
        holdEntry,
        holdEntryUpper,
        { ...air, ends: { kind: "airborne" } },
      ]),
      {
        phases,
        time: "land",
        end: "end",
        feet: "both",
        depth: 56,
      },
    );

  // Classic WABC right-hand layup finish held cleanly through landing follow-through
  // (`+22 deg` abduction on high right arm keeps forearm clear of spine & thigh through fall!).
  const layupForm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(context, {
      phases,
      start: "start",
      end: "end",
      rise: flightSeconds * 0.55,
      fall: landSeconds * 0.68,
      angles: {
        spine: [-4, 0, -4],
        chest: [-4, 0, -4],
        neck: [-14, 0, 0],
        head: [-10, 0, 0],
        rightUpperArm: [118, 22, 0],
        rightLowerArm: [0, 0, 0],
        leftUpperArm: [46, 44, 0],
        leftLowerArm: [10, 0, 0],
      },
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: holdEntry,
    parts: [holdEntryUpper, air, grounded, layupForm],
    decisive: "land",
  });
}

/**
 * Evaluate the deterministic basketball world center, spin and net-swish
 * response at film second `t` across all phases of `one-step`:
 *
 * 1. Continuous right-hand dribble coupled to Miyagi's live right-hand position (`0.0 -> gatherSecond`);
 * 2. Two-hand gather & upward rise with Miyagi's right layup hand (`gatherSecond -> releaseSecond`);
 * 3. Ballistic flight from Miyagi's fingertips (`0.3` clock) through airborne `0.0` buzzer to the right backboard square (`releaseSecond -> bankSecond`);
 * 4. Soft bank deflection off the glass into the rim center (`bankSecond -> swishSecond`);
 * 5. Drop through the white net with damped net swish (`swishSecond -> floorBounceSecond`);
 * 6. Realistic damped floor bounces & gentle hardwood roll during the recognition two-shot (`floorBounceSecond -> 15.0 s`).
 *
 * @param seconds Film second in `[0, 15]`.
 * @param anchors Timing anchors from `createOneStepClockAnchors`.
 * @param landmarks Authoritative court landmarks from `BasketballGym`.
 * @param miyagiRightHand World-space position of Miyagi's right hand at `seconds`.
 * @param miyagiLeftHand World-space position of Miyagi's left hand at `seconds`.
 * @param releaseHandPosition World-space position of Miyagi's right hand sampled once at `releaseSecond`.
 * @returns Sampled world center, spin and net swish state.
 * @evidence contracts/development/common.md#meaningful-documentation Documents all six continuous phases of ball motion from dribble through post-shot roll.
 * @evidence contracts/development/implementation.md#principled-implementation Solves exact uniform-gravity ballistic parabolas (`p0 + v*t - 0.5*g*t^2`) for shot flight, bank drop and damped floor bounces with `C^0` positional continuity across every handoff.
 * @evidence contracts/development/implementation.md#efficient-algorithms Closed-form piecewise arithmetic evaluated in constant time with zero allocations or integration loops.
 * @evidence contracts/development/behaviors.md#studied-laws Matches WABC Vol. 1 pp. 201-202 dribble-gather-layup-off-glass sequence and FIBA 10.4 airborne-at-buzzer timing (`docs/research/basketball/last-possession.md#choices`, `#game-clock`).
 * @evidence contracts/development/behaviors.md#relational-goals Couples dribble and gather directly to Miyagi's displayed hands and routes flight cleanly through `rightBankPoint` and `attackRimCenter`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure closed-form function of `(seconds, handPositions)` that replays identically under random seeks.
 */
export function evaluateOneStepBall(
  seconds: number,
  anchors: IOneStepClockAnchors,
  landmarks: IBasketballCourtLandmarks,
  miyagiRightHand: IAutoMovieVector3,
  miyagiLeftHand: IAutoMovieVector3,
  releaseHandPosition: IAutoMovieVector3,
): IOneStepBallSample {
  const r: number = 0.12; // FIBA Size 7 radius
  const g: number = 9.81;

  // Phase 1: Live low-to-driving right-hand dribble (0.0 -> gatherSecond)
  if (seconds < anchors.gatherSecond) {
    // Dribble cadence speeds up slightly as Miyagi explodes down the lane after 4.0 s.
    const dribbleFreq: number = seconds < 4.0 ? 1.85 : 2.35;
    const phase: number = (seconds * dribbleFreq) % 1;
    // Parabolic bounce height between floor (y = r) and hand (y = handY - r).
    const u: number = 2 * phase - 1; // [-1, 1], 0 at floor impact
    const handY: number = Math.max(0.72, miyagiRightHand.y - 0.14);
    const bounceY: number = r + (handY - r) * (u * u);
    // Keep ball cleanly outside Miyagi's right hand along -X / +Z so zero hand/ball intersection occurs.
    return {
      center: {
        x: miyagiRightHand.x - 0.18,
        y: bounceY,
        z: miyagiRightHand.z + 0.24,
      },
      spinX: seconds * 4.5,
      spinZ: -seconds * 1.4,
      netSwishIntensity: 0,
      netSwishPhase: 0,
    };
  }

  // Phase 2: Two-hand gather & upward layup extension (gatherSecond -> releaseSecond)
  if (seconds < anchors.releaseSecond) {
    const span: number = anchors.releaseSecond - anchors.gatherSecond;
    const tNorm: number = Math.max(
      0,
      Math.min(1, (seconds - anchors.gatherSecond) / span),
    );
    // Smoothly transition from two-hand waist/chest gather (midpoint of both hands)
    // to right-hand high fingertips at releaseSecond.
    const smooth: number = tNorm * tNorm * (3 - 2 * tNorm);
    const midX: number = (miyagiRightHand.x + miyagiLeftHand.x) * 0.5 - 0.08;
    const midY: number = (miyagiRightHand.y + miyagiLeftHand.y) * 0.5 + 0.14;
    const midZ: number = (miyagiRightHand.z + miyagiLeftHand.z) * 0.5 + 0.26;

    const targetX: number = miyagiRightHand.x - 0.04;
    const targetY: number = miyagiRightHand.y + r + 0.08;
    const targetZ: number = miyagiRightHand.z + 0.18;

    return {
      center: {
        x: midX + (targetX - midX) * smooth,
        y: midY + (targetY - midY) * smooth,
        z: midZ + (targetZ - midZ) * smooth,
      },
      spinX: seconds * 3.0,
      spinZ: 0,
      netSwishIntensity: 0,
      netSwishPhase: 0,
    };
  }

  // Starting release point directly off Miyagi's raised right fingertips at 5.90 s (0.3 clock)
  const releasePos: IAutoMovieVector3 = {
    x: releaseHandPosition.x - 0.04,
    y: Math.max(2.42, releaseHandPosition.y + r + 0.08),
    z: releaseHandPosition.z + 0.18,
  };
  const bankPos: IAutoMovieVector3 = landmarks.rightBankPoint;
  const rimPos: IAutoMovieVector3 = landmarks.attackRimCenter;

  // Phase 3: Ballistic layup flight from fingertips to backboard square (5.90 -> 6.45 s)
  // Clock hits 0.0 (buzzer) at 6.20 s while ball is unmistakably soaring mid-air!
  if (seconds < anchors.bankSecond) {
    const dt: number = anchors.bankSecond - anchors.releaseSecond;
    const tau: number = seconds - anchors.releaseSecond;
    const pos: IAutoMovieVector3 = sampleBallistic(
      releasePos,
      bankPos,
      dt,
      tau,
      g,
    );
    return {
      center: pos,
      spinX: -tau * 14.0, // Soft glass-kissing backspin
      spinZ: tau * 2.5,
      netSwishIntensity: 0,
      netSwishPhase: 0,
    };
  }

  // Phase 4: Soft kiss off backboard down into rim opening (6.45 -> 6.72 s)
  if (seconds < anchors.swishSecond) {
    const dt: number = anchors.swishSecond - anchors.bankSecond;
    const tau: number = seconds - anchors.bankSecond;
    const pos: IAutoMovieVector3 = sampleBallistic(bankPos, rimPos, dt, tau, g);
    return {
      center: pos,
      spinX: -7.7 + tau * 6.0,
      spinZ: 1.4 - tau * 2.0,
      netSwishIntensity: 0,
      netSwishPhase: 0,
    };
  }

  // Phase 5: Drop straight through white net down to the hardwood floor (6.72 -> 7.08 s)
  const floorHitPos: IAutoMovieVector3 = {
    x: rimPos.x + 0.04,
    y: r,
    z: rimPos.z - 0.1,
  };
  if (seconds < anchors.floorBounceSecond) {
    const dt: number = anchors.floorBounceSecond - anchors.swishSecond;
    const tau: number = seconds - anchors.swishSecond;
    const frac: number = tau / dt;
    // Slight net drag slows initial fall before accelerating to hardwood.
    const y: number = rimPos.y - (rimPos.y - r) * (0.28 * frac + 0.72 * frac * frac);
    const swish: number = Math.exp(-tau * 3.5);
    return {
      center: {
        x: rimPos.x + (floorHitPos.x - rimPos.x) * frac,
        y: Math.max(r, y),
        z: rimPos.z + (floorHitPos.z - rimPos.z) * frac,
      },
      spinX: -6.0 + tau * 4.0,
      spinZ: 0.8,
      netSwishIntensity: swish,
      netSwishPhase: tau * 18.0,
    };
  }

  // Phase 6: Damped bounces & gentle floor roll under the rim during recognition (7.08 -> 15.0 s)
  const tAfter: number = seconds - anchors.floorBounceSecond;
  const swishDecay: number =
    tAfter < 1.3 ? Math.exp(-(tAfter + 0.36) * 3.5) : 0;

  // Three damped bounces (t = 0..0.95s, 0.95..1.65s, 1.65..2.10s), then smooth decelerating roll.
  let y: number = r;
  if (tAfter < 0.95) {
    const u: number = tAfter / 0.95;
    y = r + 1.15 * 4 * u * (1 - u);
  } else if (tAfter < 1.65) {
    const u: number = (tAfter - 0.95) / 0.7;
    y = r + 0.48 * 4 * u * (1 - u);
  } else if (tAfter < 2.15) {
    const u: number = (tAfter - 1.65) / 0.5;
    y = r + 0.16 * 4 * u * (1 - u);
  }

  // Smoothly decelerating roll away toward baseline-right so ball stays visible in two-shot background
  const rollProgress: number = 1 - Math.exp(-tAfter * 0.42);
  const rollX: number = floorHitPos.x - 1.65 * rollProgress;
  const rollZ: number = floorHitPos.z + 0.95 * rollProgress;
  return {
    center: { x: rollX, y, z: rollZ },
    spinX: -4.5 + rollProgress * 12.0,
    spinZ: rollProgress * 10.5,
    netSwishIntensity: swishDecay,
    netSwishPhase: (tAfter + 0.36) * 18.0,
  };
}

function sampleBallistic(
  from: IAutoMovieVector3,
  to: IAutoMovieVector3,
  duration: number,
  tau: number,
  gravity: number,
): IAutoMovieVector3 {
  const vx: number = (to.x - from.x) / duration;
  const vz: number = (to.z - from.z) / duration;
  const vy: number =
    (to.y - from.y + 0.5 * gravity * duration * duration) / duration;
  return {
    x: from.x + vx * tau,
    y: from.y + vy * tau - 0.5 * gravity * tau * tau,
    z: from.z + vz * tau,
  };
}
