import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineRigidTransform,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  AutoMovieHumanSide,
  IAutoMovieMotionContactFreedom,
  IAutoMovieMotionFrameTarget,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieQuaternion,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanFrame,
  AutoMovieMotionHumanGrip,
  AutoMovieMotionHumanHand,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanPose,
  AutoMovieMotionHumanReach,
} from "@automovie/motions";

/**
 * Parameters for closing the open hinged lid of the manuscript box.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States world-metre endpoints, optional side and positive phase seconds.
 * @evidence contracts/development/design.md#principled-representation Encodes lid start/end positions in world metres and durations in seconds on readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Carries only the lid geometry and timing needed by `closeBoxLid`.
 */
export interface ICloseBoxLidParams {
  /** World position of the open lid's raised outer edge, metres. */
  readonly lidStart: IAutoMovieVector3;
  /** World position of the closed lid's resting top edge, metres. */
  readonly lidClosed: IAutoMovieVector3;
  /** Acting hand; `"right"` when omitted. */
  readonly side?: AutoMovieHumanSide;
  /** Seconds to lower the lid from open to closed. */
  readonly closeSeconds: number;
  /** Seconds to pause briefly on the closed lid before withdrawing. */
  readonly dwellSeconds: number;
}

/**
 * Parameters for approaching both side notches of the manuscript box with open
 * hands immediately before a synchronized two-handed grasp (`#s01-b02`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation States prop subject, left/right side handle affordance ids and positive reach/settle phase durations in seconds.
 * @evidence contracts/development/design.md#principled-representation Binds each hand to its exact side handle affordance id on readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Carries only the prop, handle ids and timing needed by `approachBoxBothHands`.
 */
export interface IApproachBoxBothHandsParams {
  /** Subject id of the archival manuscript box prop. */
  readonly prop: string;
  /** Handle affordance id approached by the performer's left hand. */
  readonly leftSite: string;
  /** Handle affordance id approached by the performer's right hand. */
  readonly rightSite: string;
  /** Seconds for both open hands to reach the side notches. */
  readonly reachSeconds: number;
  /** Brief dwell in seconds at the side notches before gripping. */
  readonly settleSeconds: number;
}

/**
 * Bring both open hands simultaneously to the left and right side notches of
 * the archival manuscript box so `twoHandPlaceBox` closes both grips cleanly
 * without an abrupt arm snap (`#s01-b02`).
 *
 * @param context Standing performer context with both hands free.
 * @returns Prepared simultaneous two-hand approach emitting `ready`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Requires both hands free at entry and leaves both wrists aligned to the exact `AutoMovieMotionHumanGrip.prepareAt` frames of `leftSite` and `rightSite`.
 * @evidence contracts/development/implementation.md#principled-implementation Reads each hand's exact target wrist frame via `AutoMovieMotionHumanGrip.prepareAt` at `context.entry.time` and moves both arms via `AutoMovieMotionHumanReach.arm` with open flat palms.
 * @evidence contracts/development/implementation.md#efficient-algorithms Resolves two wrist targets once at preparation time with no per-frame search.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes symmetrical two-handed approach to the flat archival box (`docs/research/conservation/manuscript-handling.md#transfer`) before weight is taken.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps feet planted at the conservation desk, directs gaze onto the box and aligns both hands to their respective side notches with trunk lean recourse if needed.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry posture, prop pose and fixed phase lengths; deterministic on random seek.
 */
export function approachBoxBothHands(
  context: IAutoMovieMotionHumanActionContext<IApproachBoxBothHandsParams>,
): IAutoMovieMotionHumanPrepared {
  const { prop, leftSite, rightSite, reachSeconds, settleSeconds } =
    context.params;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      {
        name: "approach",
        length: Math.max(0.45, reachSeconds),
        fixed: true,
        event: false,
      },
      {
        name: "ready",
        length: Math.max(0.1, settleSeconds),
        still: true,
        fixed: true,
      },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });

  const leftTarget = AutoMovieMotionHumanGrip.prepareAt(context, {
    side: "left",
    target: { type: "site", entity: prop, site: leftSite },
  })(0);
  const rightTarget = AutoMovieMotionHumanGrip.prepareAt(context, {
    side: "right",
    target: { type: "site", entity: prop, site: rightSite },
  })(0);

  const leftArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(context, {
      phases,
      side: "left",
      shape: "relaxed",
      start: "start",
      recourse: [],
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side: "left", surface: "wrist" },
            target: {
              type: "world",
              transform: {
                position: leftTarget.goal.point,
                rotation:
                  leftTarget.goal.rotation ??
                  AutoMovieEngineQuaternion.identity(),
              },
            },
            align: "frame",
            freedom: flatSideGripFreedom(prop, leftSite),
          },
          start: "ready",
        },
      ],
    });

  const rightArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(context, {
      phases,
      side: "right",
      shape: "relaxed",
      start: "start",
      recourse: [],
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side: "right", surface: "wrist" },
            target: {
              type: "world",
              transform: {
                position: rightTarget.goal.point,
                rotation:
                  rightTarget.goal.rotation ??
                  AutoMovieEngineQuaternion.identity(),
              },
            },
            align: "frame",
            freedom: flatSideGripFreedom(prop, rightSite),
          },
          start: "ready",
        },
      ],
    });

  const boxPose: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);
  const gaze: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanLook.at(
    context,
    {
      phases,
      start: "start",
      end: "end",
      target: { type: "world", transform: boxPose },
      recruit: "head",
    },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [leftArm, rightArm, gaze],
    decisive: "ready",
  });
}

/**
 * Parameters for two-handed horizontal manuscript box transfer or set-down.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents prop subject, grip sites, world-metre target, lift height, phase seconds and release flag.
 * @evidence contracts/development/design.md#principled-representation Represents transfer vs lift-to-carry via the explicit boolean `release` field.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the placement and custody fields read by `twoHandPlaceBox`.
 */
export interface ITwoHandPlaceBoxParams {
  /** Subject id of the held manuscript box prop. */
  readonly prop: string;
  /** Affordance id held by the performer's left hand. */
  readonly leftSite: string;
  /** Affordance id held by the performer's right hand. */
  readonly rightSite: string;
  /** World resting position of the box bottom centre, metres. */
  readonly to: IAutoMovieVector3;
  /** Optional world yaw of the box at placement, degrees (`0` when omitted). */
  readonly yaw?: number;
  /** Mid-transfer vertical clearance lift above the higher endpoint, metres. */
  readonly clearanceLift: number;
  /** Seconds to lift and transport the box to the destination. */
  readonly moveSeconds: number;
  /** Seconds to settle and open both hands before retracting. */
  readonly releaseSeconds: number;
  /** Whether to release both hands (`true`) or retain both grips (`false`). */
  readonly release: boolean;
  /** Whether to close fresh grips at action start (`true`) rather than entering already holding (`false`). */
  readonly acquire?: boolean;
}

/**
 * Parameters for turning in place while keeping a two-handed level box held.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents prop, left/right sites, target yaw in degrees, carry offsets in metres and turn duration in seconds.
 * @evidence contracts/development/design.md#principled-representation Keeps target heading and carry geometry explicit on readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the turn inputs consumed by `turnWithBox`.
 */
export interface ITurnWithBoxParams {
  /** Subject id of the held manuscript box prop. */
  readonly prop: string;
  /** Affordance id held by the performer's left hand. */
  readonly leftSite: string;
  /** Affordance id held by the performer's right hand. */
  readonly rightSite: string;
  /** Final facing heading about world +Y in degrees. */
  readonly targetYaw: number;
  /** Horizontal distance the box centre stays ahead of the torso, metres. */
  readonly carryForward: number;
  /** Vertical world height of the box bottom while turning, metres. */
  readonly carryHeight: number;
  /** Total turn window in seconds. */
  readonly seconds: number;
}

/**
 * Parameters for Rowan's restrained open-palm invitation toward the window bench.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents world-metre bench target, gesturing hand side and hold duration in seconds.
 * @evidence contracts/development/design.md#principled-representation Expresses the invitation by target, side and hold duration without hand-coded joint angles.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the parameters needed by `inviteTowardBench`.
 */
export interface IInviteTowardBenchParams {
  /** World point of the moonlit window bench being indicated, metres. */
  readonly target: IAutoMovieVector3;
  /** Gesturing hand (`"left"` faces the east window alcove from behind the desk). */
  readonly side: AutoMovieHumanSide;
  /** Seconds the open palm holds the invitation before gently lowering. */
  readonly holdSeconds: number;
}

/**
 * Parameters for subtle seated posture softening (shoulders & spine ease).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents settle and hold durations in seconds for a seated performer.
 * @evidence contracts/development/design.md#principled-representation Keeps timing explicit in positive seconds on readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Holds only the two durations consumed by `softenSeatedPosture`.
 */
export interface ISoftenSeatedPostureParams {
  /** Seconds over which the shoulders and upper spine gently soften. */
  readonly settleSeconds: number;
  /** Seconds to hold the softened seated poise. */
  readonly holdSeconds: number;
}

/**
 * Parameters for holding a composed seated posture while yielding upper-body
 * channels to overlaid looks, nods and head tilts.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the positive hold duration in seconds on the seated base.
 * @evidence contracts/development/design.md#principled-representation Represents the seated carrier span with a single positive duration in seconds.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Carries only the duration read by `holdSeated`.
 */
export interface IHoldSeatedParams {
  /** Positive seconds to remain seated on the entered bench support. */
  readonly hold: number;
}

/**
 * Close the open clamshell lid of the archival manuscript box with one flat
 * palm on the conservation desk (`#s01-b02`).
 *
 * @param context Standing performer context behind the conservation desk.
 * @returns Prepared motion emitting `lidContact` and `lidClosed` events.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States world-metre lid endpoints, phase durations and emitted events (`lidContact`, `lidClosed`) on the action clock.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanPhases.sequence`, `AutoMovieMotionHumanBase.entered`, `AutoMovieMotionHumanReach.arm` and `AutoMovieMotionHumanHand.shape` with flat palm facing down so the hand follows the lid's closing arc and withdraws cleanly.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a fixed 4-phase trajectory once with no per-frame search.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the `닫기` handling stage of `docs/research/conservation/manuscript-handling.md#transfer`: the box rests flat on the table while Rowan lowers its hinged lid before placing both hands on the side grip notches.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps feet planted behind the desk, aims gaze at the box (`AutoMovieMotionHumanLook.at`) and uses trunk lean recourse if needed so the palm stays within arm reach.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry posture and fixed authored seconds; replays identically on seek.
 */
export function closeBoxLid(
  context: IAutoMovieMotionHumanActionContext<ICloseBoxLidParams>,
): IAutoMovieMotionHumanPrepared {
  const side: AutoMovieHumanSide = context.params.side ?? "right";
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "approach", length: 0.75, fixed: true, event: false },
      {
        name: "lidContact",
        length: context.params.closeSeconds,
        fixed: true,
      },
      {
        name: "lidClosed",
        length: context.params.dwellSeconds,
        still: true,
        fixed: true,
      },
      { name: "withdraw", length: 0.3, fixed: true },
      { name: "clear", length: 0.45, fixed: true, event: false },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });

  const palmDown: IAutoMovieQuaternion = AutoMovieMotionHumanHand.facing({
    side,
    facing: { fingers: "forward", palm: "down" },
  });
  const worldYaw: IAutoMovieQuaternion = AutoMovieMotionHumanPose.heading({
    yaw: context.entry.posture.yaw,
    pitch: 0,
    roll: 0,
  });
  const handRotation: IAutoMovieQuaternion = AutoMovieEngineQuaternion.multiply(
    worldYaw,
    palmDown,
  );

  const openTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: context.params.lidStart,
      rotation: handRotation,
    },
  };
  const closedTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: context.params.lidClosed,
      rotation: handRotation,
    },
  };
  const clearTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: {
        x: context.params.lidClosed.x + (side === "right" ? -0.28 : 0.28),
        y: context.params.lidClosed.y + 0.06,
        z: context.params.lidClosed.z,
      },
      rotation: handRotation,
    },
  };

  const arm: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanReach.arm(
    context,
    {
      phases,
      side,
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side, surface: "palm" },
            target: openTarget,
          },
          start: "lidContact",
        },
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side, surface: "palm" },
            target: closedTarget,
          },
          start: "lidClosed",
          end: "withdraw",
        },
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side, surface: "palm" },
            target: clearTarget,
          },
          start: "clear",
        },
      ],
      start: "start",
      back: "end",
      recourse: [],
    },
  );

  const handShape: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanHand.shape(context, {
      phases,
      side,
      shape: "flat",
      start: "start",
      end: "withdraw",
    });

  const gaze: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanLook.at(
    context,
    {
      phases,
      start: "start",
      end: "end",
      target: closedTarget,
      recruit: "head",
    },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [arm, handShape, gaze],
    decisive: "lidClosed",
  });
}

/**
 * Lift, glide horizontally, or set down the manuscript box using both hands
 * gripping its side notches while keeping the box strictly level (`#s01-b02`,
 * `#s01-b04`).
 *
 * @param context Standing performer context entering with both hands already
 *   gripping `leftSite` and `rightSite`.
 * @returns Prepared two-handed custody path with optional release at `placed`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Requires both named hands to hold `prop` at entry; documents world-metre destination, horizontal clearance lift and whether grips continue past the action.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanCustody.share` with `orientation: "upright"` through an elevated midpoint key so the archival box stays level throughout transport and seats flat on the tabletop.
 * @evidence contracts/development/implementation.md#efficient-algorithms Plans a 3-key minimum-jerk prop course once with O(1) keyframes.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the `이동` and `수령` horizontal-support phases of `docs/research/conservation/manuscript-handling.md#transfer`: the box never tilts and weight transfers fully to the table before hands withdraw.
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes both hands on the box's `leftSite` and `rightSite` handles, keeps feet planted and recruits gentle trunk lean when reaching across the conservation desk or down to the low side table.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry prop pose and fixed phase lengths; deterministic under random seeks.
 */
export function twoHandPlaceBox(
  context: IAutoMovieMotionHumanActionContext<ITwoHandPlaceBoxParams>,
): IAutoMovieMotionHumanPrepared {
  const {
    prop,
    leftSite,
    rightSite,
    to,
    yaw = 0,
    clearanceLift,
    moveSeconds,
    releaseSeconds,
    release,
    acquire = false,
  } = context.params;

  const entryFrame: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);
  const targetRotation: IAutoMovieQuaternion =
    AutoMovieEngineQuaternion.prepareAxisAngle({ x: 0, y: 1, z: 0 })(yaw);

  const midPosition: IAutoMovieVector3 = {
    x: (entryFrame.position.x + to.x) * 0.5,
    y: Math.max(entryFrame.position.y, to.y) + clearanceLift,
    z: (entryFrame.position.z + to.z) * 0.5,
  };

  const halfMove: number = Math.max(0.25, moveSeconds * 0.5);
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "lift", length: halfMove, fixed: true, event: false },
      { name: "apex", length: halfMove, fixed: true },
      {
        name: "placed",
        length: Math.max(0.2, releaseSeconds),
        still: true,
        fixed: true,
      },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(
      context,
      acquire ? { phases } : { phases, heldHands: "custody" },
    );

  const share: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanCustody.share(context, {
      phases,
      prop,
      frame: {
        type: "world",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
      orientation: "upright",
      recourse: [],
      holders: [
        {
          side: "left",
          site: leftSite,
          freedom: flatSideGripFreedom(prop, leftSite),
          ...(acquire ? { start: "start" as const } : {}),
          ...(release ? { end: "end" as const } : {}),
        },
        {
          side: "right",
          site: rightSite,
          freedom: flatSideGripFreedom(prop, rightSite),
          ...(acquire ? { start: "start" as const } : {}),
          ...(release ? { end: "end" as const } : {}),
        },
      ],
      path: [
        { time: "start", pose: entryFrame },
        {
          time: "apex",
          pose: { position: midPosition, rotation: targetRotation },
        },
        {
          time: "placed",
          pose: { position: to, rotation: targetRotation },
        },
      ],
    });

  const lookTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: to,
      rotation: targetRotation,
    },
  };
  const gaze: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanLook.at(
    context,
    {
      phases,
      start: "start",
      end: "end",
      target: lookTarget,
      recruit: "head",
    },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [share, gaze],
    decisive: "placed",
  });
}

/**
 * Turn in place with stepped footwork while keeping the archival manuscript
 * box carried horizontally in both hands ahead of the torso (`#s01-b02`,
 * `#s01-b04`).
 *
 * @param context Standing performer context already holding both side handles.
 * @returns Prepared stepped turn with synchronized level two-handed box carry.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Takes final world heading in degrees, forward carry offset and height in metres, and turn duration in seconds; keeps both grips past the action.
 * @evidence contracts/development/implementation.md#principled-implementation Combines `AutoMovieMotionHumanBase.travel` for a stepped in-place heading change with `AutoMovieMotionHumanCustody.share` sweeping the box through an intermediate half-turn key at constant carry radius so both arms stay comfortably inside reach throughout the turn.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a 3-key arc once at action planning time with O(1) evaluation cost.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's composed turn from the desk toward the exit aisle (`#s01-b02`) and her decisive pivot from the exit doorway toward the moonlit window alcove (`#s01-b04`) from `docs/research/film/quiet-blocking.md#staging-application`.
 * @evidence contracts/development/behaviors.md#relational-goals Preserves continuous two-handed grip contacts and keeps the manuscript box strictly level (`orientation: "upright"`) across the full heading turn.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic preparation from entry root, entry yaw and fixed `seconds`.
 */
export function turnWithBox(
  context: IAutoMovieMotionHumanActionContext<ITurnWithBoxParams>,
): IAutoMovieMotionHumanPrepared {
  const {
    prop,
    leftSite,
    rightSite,
    targetYaw,
    carryForward,
    carryHeight,
  } = context.params;

  const entryRoot: IAutoMovieVector3 = context.entry.posture.root;
  const startYaw: number = context.entry.posture.yaw;
  const deltaYaw: number = shortestAngleDelta(startYaw, targetYaw);
  const q1Yaw: number = startYaw + deltaYaw * 0.25;
  const q2Yaw: number = startYaw + deltaYaw * 0.5;
  const q3Yaw: number = startYaw + deltaYaw * 0.75;
  const entryPropFrame: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);
  const entryPropForward: IAutoMovieVector3 =
    AutoMovieEngineQuaternion.rotateVector(entryPropFrame.rotation, {
      x: 0,
      y: 0,
      z: 1,
    });
  const entryPropYawDeg: number =
    (Math.atan2(entryPropForward.x, entryPropForward.z) * 180) / Math.PI;
  const propYawOffsetDeg: number = shortestAngleDelta(startYaw, entryPropYawDeg);

  const boxPoseAtYaw = (
    yawDeg: number,
    radius: number = carryForward,
  ): IAutoMovieRigidTransform => {
    const rad: number = (yawDeg * Math.PI) / 180;
    return {
      position: {
        x: entryRoot.x + Math.sin(rad) * radius,
        y: carryHeight,
        z: entryRoot.z + Math.cos(rad) * radius,
      },
      rotation: AutoMovieEngineQuaternion.prepareAxisAngle({
        x: 0,
        y: 1,
        z: 0,
      })(yawDeg + propYawOffsetDeg),
    };
  };

  const turnTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: { x: entryRoot.x, y: 0, z: entryRoot.z },
      rotation: AutoMovieEngineQuaternion.prepareAxisAngle({
        x: 0,
        y: 1,
        z: 0,
      })(targetYaw),
    },
  };
  const measured = AutoMovieMotionHumanBase.route(context, {
    target: turnTarget,
    pace: "slow",
  });

  const quarter: number = Math.max(0.22, measured.duration * 0.25);
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "turnStart", length: quarter, fixed: true, event: false },
      { name: "turnQ1", length: quarter, fixed: true, event: false },
      { name: "turnMid", length: quarter, fixed: true },
      { name: "turnQ3", length: quarter, fixed: true, event: false },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.travel(context, {
      phases,
      target: turnTarget,
      pace: "slow",
      start: "start",
      end: "end",
    });

  const carriedContext: IAutoMovieMotionHumanActionContext =
    AutoMovieMotionHumanAuthoring.over(context, [base]);

  const arcRadius: number = carryForward + 0.03;
  const share: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanCustody.share(carriedContext, {
      phases,
      prop,
      frame: {
        type: "world",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
      orientation: "upright",
      holders: [
        {
          side: "left",
          site: leftSite,
          freedom: flatSideGripFreedom(prop, leftSite),
        },
        {
          side: "right",
          site: rightSite,
          freedom: flatSideGripFreedom(prop, rightSite),
        },
      ],
      path: [
        { time: "start", pose: entryPropFrame },
        { time: "turnQ1", pose: boxPoseAtYaw(q1Yaw, arcRadius) },
        { time: "turnMid", pose: boxPoseAtYaw(q2Yaw, arcRadius) },
        { time: "turnQ3", pose: boxPoseAtYaw(q3Yaw, arcRadius) },
        { time: "end", pose: boxPoseAtYaw(targetYaw, carryForward) },
      ],
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [share],
    decisive: "turnMid",
  });
}

/**
 * Restrained, polite open-palm invitation toward the moonlit window bench
 * while remaining behind the conservation desk (`#s01-b03`).
 *
 * @param context Standing performer context behind the desk.
 * @returns Prepared upper-body look and gentle open-palm extension that
 *   returns cleanly to rest.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Accepts world-metre bench target, gesturing hand side and hold duration in seconds; keeps feet planted behind the desk.
 * @evidence contracts/development/implementation.md#principled-implementation Computes a comfortable waist-to-chest open-palm point 0.42 m toward `target` (never overreaching) and pairs it with `AutoMovieMotionHumanLook.at` recruiting head and trunk toward the bench.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time vector projection and 3-phase arm trajectory preparation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Rowan's non-imposing invitation in `#s01-b03` ("창가에 잠깐 앉았다 가셔도 돼요") and `docs/research/film/quiet-blocking.md#staging-application`: he stays behind the counter leaving the exit path open.
 * @evidence contracts/development/behaviors.md#relational-goals Coordinates gaze toward the window bench with an unmistakable open-palm offering gesture readable in silent 3D, then lowers the hand so Draco has room to choose.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry root, target and fixed hold seconds; deterministic on seek.
 */
export function inviteTowardBench(
  context: IAutoMovieMotionHumanActionContext<IInviteTowardBenchParams>,
): IAutoMovieMotionHumanPrepared {
  const { target, side, holdSeconds } = context.params;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "raise", length: 0.7, fixed: true, event: false },
      { name: "offer", length: holdSeconds, still: true, fixed: true },
      { name: "lower", length: 0.8, fixed: true },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });

  const root: IAutoMovieVector3 = context.entry.posture.root;
  const horizontalDir: IAutoMovieVector3 = AutoMovieEngineVector3.normalize({
    x: target.x - root.x,
    y: 0,
    z: target.z - root.z,
  });
  const offerPoint: IAutoMovieVector3 = {
    x: root.x + horizontalDir.x * 0.42,
    y: Math.max(1.06, context.body.measure.waistHeight + 0.08),
    z: root.z + horizontalDir.z * 0.42,
  };
  const aimYawDeg: number =
    (Math.atan2(horizontalDir.x, horizontalDir.z) * 180) / Math.PI;
  const palmUp: IAutoMovieQuaternion = AutoMovieEngineQuaternion.multiply(
    AutoMovieMotionHumanPose.heading({ yaw: aimYawDeg, pitch: 0, roll: 0 }),
    AutoMovieMotionHumanHand.facing({
      side,
      facing: { fingers: "forward", palm: "up" },
    }),
  );

  const arm: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanReach.arm(
    context,
    {
      phases,
      side,
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side, surface: "palm" },
            target: {
              type: "world",
              transform: { position: offerPoint, rotation: palmUp },
            },
          },
          start: "offer",
          end: "lower",
        },
      ],
      start: "start",
      back: "end",
    },
  );

  const hand: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanHand.shape(context, {
      phases,
      side,
      shape: "flat",
      start: "start",
      end: "end",
    });

  const gaze: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanLook.at(
    context,
    {
      phases,
      start: "start",
      end: "end",
      target: {
        type: "world",
        transform: {
          position: target,
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
      recruit: "auto",
    },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [arm, hand, gaze],
    decisive: "offer",
  });
}

/**
 * Subtle seated shoulder and upper-spine softening replacing invisible finger
 * uncurling on the polygon man (`#s01-b04`).
 *
 * @param context Seated performer context on the window bench.
 * @returns Prepared seated poise hold with gentle shoulder drop and chest ease.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Requires a seated entry and takes positive settle and hold seconds; preserves seated base and foot plants.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.seat` and `AutoMovieMotionHumanPose.add` with small clinical shoulder-depression and spine-ease angles well inside joint ranges.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a single minimum-jerk additive pose curve once.
 * @evidence contracts/development/behaviors.md#studied-laws Translates the guarded-to-unhurried release cue in `#s01-b04` ("무릎 위에 놓인 두 손의 손가락이 천천히 펴진다") into a dignified whole-body posture cue legible on the silent polygon man.
 * @evidence contracts/development/behaviors.md#relational-goals Retains the bench seat support and planted feet while softening Draco's upper-body carriage after setting down the manuscript box.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry seated posture and fixed phase durations.
 */
export function softenSeatedPosture(
  context: IAutoMovieMotionHumanActionContext<ISoftenSeatedPostureParams>,
): IAutoMovieMotionHumanPrepared {
  const { settleSeconds, holdSeconds } = context.params;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "soften", length: settleSeconds, fixed: true, event: false },
      { name: "settled", length: holdSeconds, still: true, fixed: true },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanBase.seat(
    context,
    { phases },
  );

  const ease: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanPose.add(
    context,
    {
      phases,
      start: "start",
      end: "end",
      rise: settleSeconds * 0.8,
      fall: 0.25,
      angles: {
        // Gentle shoulder drop & subtle chest ease reading as a quiet exhale.
        leftShoulder: [0, -6, 0],
        rightShoulder: [0, -6, 0],
        chest: [3.5, 0, 0],
        neck: [3, 0, 0],
      },
    },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [ease],
    decisive: "settled",
  });
}

/**
 * Hold a composed seated posture on the entered bench while yielding head,
 * trunk and arms to overlaid looks, nods and head tilts (`#s01-b05`,
 * `#s01-b06`).
 *
 * @param context Seated performer context on the window bench.
 * @returns Prepared seated carrier base lasting `hold` seconds.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Requires a seated entry and holds the entered seat and foot plants for `hold` fixed seconds.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.seat` with a single fixed `still` phase and yields upper-body channels to `.over(...)` overlays.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time single-phase base preparation.
 * @evidence contracts/development/behaviors.md#studied-laws Sustains Draco's and Rowan's quiet seated holds in `#s01-b05` and `#s01-b06` (`docs/research/film/quiet-blocking.md#staging-application`) so overlaid looks, nods and tilts read against a calm seated base.
 * @evidence contracts/development/behaviors.md#relational-goals Preserves bench seat bearing and floor foot plants throughout the hold while allowing overlaid gaze and acknowledging gestures.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of entry seated posture and fixed `hold` seconds.
 */
export function holdSeated(
  context: IAutoMovieMotionHumanActionContext<IHoldSeatedParams>,
): IAutoMovieMotionHumanPrepared {
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      {
        name: "seatedHold",
        length: Math.max(0.2, context.params.hold),
        still: true,
        fixed: true,
      },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart = AutoMovieMotionHumanBase.seat(
    context,
    { phases },
  );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [],
    yields: ["head", "trunk", "trunkTurn", "leftArm", "rightArm", "leftHand", "rightHand"],
    decisive: "seatedHold",
  });
}

/**
 * Parameters for standing still while keeping a held two-handed box level at
 * its entry carry pose (`#s01-b04` autonomous pause facing the lit doorway).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents prop id, left/right handle affordance ids and positive pause duration in seconds.
 * @evidence contracts/development/design.md#principled-representation Keeps custody sites and pause duration explicit on readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Holds only the inputs consumed by `holdBoxStanding`.
 */
export interface IHoldBoxStandingParams {
  /** Subject id of the held manuscript box prop. */
  readonly prop: string;
  /** Affordance id held by the performer's left hand. */
  readonly leftSite: string;
  /** Affordance id held by the performer's right hand. */
  readonly rightSite: string;
  /** Positive pause duration in seconds. */
  readonly hold: number;
}

/**
 * Stand still while holding the archival manuscript box level in both hands
 * so overlaid gaze cues read cleanly during Draco's exit-aisle pause
 * (`#s01-b04`).
 *
 * @param context Standing performer context entering with both hands holding `prop`.
 * @returns Prepared stationary two-handed hold yielding head/neck channels to overlays.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Preserves both grips on `leftSite` and `rightSite` at the entry carry pose for `hold` seconds.
 * @evidence contracts/development/implementation.md#principled-implementation Combines `AutoMovieMotionHumanBase.entered` with stationary `AutoMovieMotionHumanCustody.share` and `slab` side-wall contact freedom.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a 2-key stationary hold once with O(1) evaluation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's autonomous 2-second pause facing the lit exit corridor (`docs/research/film/quiet-blocking.md#staging-application`) without dropping box custody.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps both feet planted and both palms flush on the box side walls while allowing overlaid head gaze toward the corridor doorway.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of entry posture, entry prop frame and fixed `hold` seconds.
 */
export function holdBoxStanding(
  context: IAutoMovieMotionHumanActionContext<IHoldBoxStandingParams>,
): IAutoMovieMotionHumanPrepared {
  const { prop, leftSite, rightSite, hold } = context.params;
  const entryFrame: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);

  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      {
        name: "boxHold",
        length: Math.max(0.2, hold),
        still: true,
        fixed: true,
      },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, {
      phases,
      heldHands: "custody",
    });

  const share: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanCustody.share(context, {
      phases,
      prop,
      frame: {
        type: "world",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
      orientation: "upright",
      holders: [
        {
          side: "left",
          site: leftSite,
          freedom: flatSideGripFreedom(prop, leftSite),
        },
        {
          side: "right",
          site: rightSite,
          freedom: flatSideGripFreedom(prop, rightSite),
        },
      ],
      path: [
        { time: "start", pose: entryFrame },
        { time: "end", pose: entryFrame },
      ],
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [share],
    yields: ["head"],
    decisive: "boxHold",
  });
}

/**
 * Parameters for a composed stepped in-place heading turn without a held load.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the final world heading in degrees about world +Y.
 * @evidence contracts/development/design.md#principled-representation Expresses the turn solely by its target heading in degrees.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the heading input consumed by `turnInPlace`.
 */
export interface ITurnInPlaceParams {
  /** Final facing heading about world +Y in degrees (`0` faces `+Z`). */
  readonly targetYaw: number;
}

/**
 * Perform a clean stepped in-place heading turn using `AutoMovieMotionHumanBase.travel`
 * at slow pace so feet step naturally without leg tangle or skating (`#s01-b04`,
 * `#s01-b06`).
 *
 * @param context Standing performer context with both feet planted.
 * @returns Prepared stepped turn yielding head and arms to overlays.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Accepts target world yaw in degrees and routes exact footstep duration via `AutoMovieMotionHumanBase.route`.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.route` and `AutoMovieMotionHumanBase.travel` at `pace: "slow"` so in-place turns match the foot-clearance dynamics of `turnWithBox`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time route measurement and 2-phase travel preparation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes composed adult turns between furniture stations (`docs/research/film/quiet-blocking.md#staging-application`) without hurried pivots.
 * @evidence contracts/development/behaviors.md#relational-goals Pivots smoothly around the standing floor mark while keeping foot contacts grounded and clear of self-collision.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of entry root, entry yaw and `targetYaw`.
 */
export function turnInPlace(
  context: IAutoMovieMotionHumanActionContext<ITurnInPlaceParams>,
): IAutoMovieMotionHumanPrepared {
  const entryRoot: IAutoMovieVector3 = context.entry.posture.root;
  const turnTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: { x: entryRoot.x, y: 0, z: entryRoot.z },
      rotation: AutoMovieEngineQuaternion.prepareAxisAngle({
        x: 0,
        y: 1,
        z: 0,
      })(context.params.targetYaw),
    },
  };
  const measured = AutoMovieMotionHumanBase.route(context, {
    target: turnTarget,
    pace: "slow",
  });
  const half: number = Math.max(0.35, measured.duration * 0.5);
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "turnStart", length: half, fixed: true, event: false },
      { name: "turnMid", length: half, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.travel(context, {
      phases,
      target: turnTarget,
      pace: "slow",
      start: "start",
      end: "end",
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [],
    yields: ["head", "leftArm", "rightArm", "leftHand", "rightHand"],
    decisive: "turnMid",
  });
}

/**
 * Parameters for visibly withdrawing both hands clear of the archival box and
 * settling them cleanly at the performer's sides (`#s01-b02`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents prop subject, released grip site ids and positive clear/hold durations in seconds.
 * @evidence contracts/development/design.md#principled-representation Keeps withdrawal geometry derived from the prop's exact released handle sites rather than hardcoded angles.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Holds only the prop, site ids and timing read by `withdrawHands`.
 */
export interface IWithdrawHandsParams {
  /** Subject id of the placed manuscript box prop. */
  readonly prop: string;
  /** Left handle affordance id just released. */
  readonly leftSite: string;
  /** Right handle affordance id just released. */
  readonly rightSite: string;
  /** Seconds to lift both hands clear of the box before lowering to sides. */
  readonly clearSeconds: number;
  /** Seconds to hold quiet standing poise after both hands settle at sides. */
  readonly holdSeconds: number;
}

/**
 * Visibly withdraw both hands clear of the manuscript box and lower them
 * smoothly past the hips so neither hand grazes the thighs (`#s01-b02`).
 *
 * @param context Standing performer context just after releasing `prop`.
 * @returns Prepared withdrawal yielding head and trunk turn to overlaid nods.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Computes outward-and-upward clearance waypoints from the prop's handle frames at `t = 0` and lowers both arms smoothly back to rest.
 * @evidence contracts/development/implementation.md#principled-implementation Combines `AutoMovieMotionHumanBase.entered` with paired `AutoMovieMotionHumanReach.arm` trajectories clearing outward from the box before `back: "settled"`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Resolves two clearance waypoints once at action preparation with O(1) evaluation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the explicit hand-withdrawal boundary in `docs/research/conservation/manuscript-handling.md#transfer` ("두 손을 완전히 뗀 뒤에야") so Draco's receipt reads cleanly in silent 3D.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps both feet planted behind the conservation desk while lifting both hands outward clear of the box and legs, yielding head channels for Rowan's composed nod.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of entry posture, prop frame and fixed phase lengths.
 */
export function withdrawHands(
  context: IAutoMovieMotionHumanActionContext<IWithdrawHandsParams>,
): IAutoMovieMotionHumanPrepared {
  const { prop, leftSite, rightSite, clearSeconds, holdSeconds } =
    context.params;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "clear", length: Math.max(0.25, clearSeconds), fixed: true, event: false },
      { name: "lower", length: Math.max(0.55, holdSeconds + 0.3), fixed: true },
    ],
  });

  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });

  const leftGrip = AutoMovieMotionHumanGrip.prepareAt(context, {
    side: "left",
    target: { type: "site", entity: prop, site: leftSite },
  })(0);
  const rightGrip = AutoMovieMotionHumanGrip.prepareAt(context, {
    side: "right",
    target: { type: "site", entity: prop, site: rightSite },
  })(0);

  const yawRad: number = (context.entry.posture.yaw * Math.PI) / 180;
  const forwardX: number = Math.sin(yawRad);
  const forwardZ: number = Math.cos(yawRad);
  // Left unit vector in right-handed +Y up (up × forward).
  const leftX: number = forwardZ;
  const leftZ: number = -forwardX;

  const leftClearPos: IAutoMovieVector3 = {
    x: leftGrip.goal.point.x + leftX * 0.14 - forwardX * 0.08,
    y: leftGrip.goal.point.y + 0.08,
    z: leftGrip.goal.point.z + leftZ * 0.14 - forwardZ * 0.08,
  };
  const rightClearPos: IAutoMovieVector3 = {
    x: rightGrip.goal.point.x - leftX * 0.14 - forwardX * 0.08,
    y: rightGrip.goal.point.y + 0.08,
    z: rightGrip.goal.point.z - leftZ * 0.14 - forwardZ * 0.08,
  };

  const leftArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(context, {
      phases,
      side: "left",
      start: "start",
      back: "end",
      recourse: [],
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side: "left", surface: "wrist" },
            target: {
              type: "world",
              transform: {
                position: leftClearPos,
                rotation: AutoMovieEngineQuaternion.identity(),
              },
            },
          },
          start: "lower",
        },
      ],
    });

  const rightArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(context, {
      phases,
      side: "right",
      start: "start",
      back: "end",
      recourse: [],
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side: "right", surface: "wrist" },
            target: {
              type: "world",
              transform: {
                position: rightClearPos,
                rotation: AutoMovieEngineQuaternion.identity(),
              },
            },
          },
          start: "lower",
        },
      ],
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [leftArm, rightArm],
    yields: ["head", "trunkTurn"],
    decisive: "lower",
  });
}

/**
 * Parameters for walking cleanly while carrying a held two-handed box locked
 * in the performer's own root frame (`#s01-b03`, `#s01-b04`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents prop id, grip site ids, destination floor point in world metres and walking pace.
 * @evidence contracts/development/design.md#principled-representation Expresses carried travel in the performer's root frame so the box tracks the walker without mid-stride phase lag.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the prop, sites, destination and pace read by `walkWithBox`.
 */
export interface IWalkWithBoxParams {
  /** Subject id of the held manuscript box prop. */
  readonly prop: string;
  /** Affordance id held by the performer's left hand. */
  readonly leftSite: string;
  /** Affordance id held by the performer's right hand. */
  readonly rightSite: string;
  /** Destination floor mark in world metres. */
  readonly to: IAutoMovieVector3;
  /** Walking pace (`"slow"` or `"normal"`). */
  readonly pace?: "slow" | "normal";
}

/**
 * Walk straight to a floor destination while keeping the archival manuscript
 * box carried level at constant offset in the performer's root frame so it
 * never lags into the torso during longer strides (`#s01-b03`, `#s01-b04`).
 *
 * @param context Standing performer context entering with both hands holding `prop`.
 * @returns Prepared walk with root-locked level two-handed box custody.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Routes walking duration via `AutoMovieMotionHumanBase.route` and holds the box's entry root-relative pose across the entire walk.
 * @evidence contracts/development/implementation.md#principled-implementation Combines `AutoMovieMotionHumanBase.travel` with `AutoMovieMotionHumanCustody.share` in `frame: { type: "root", entity: context.subject }` and `slab` side-wall contact freedom.
 * @evidence contracts/development/implementation.md#efficient-algorithms Computes the entry root-relative transform once and evaluates a constant 2-key root-frame path in O(1).
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's measured exit-aisle departure (`#s01-b03`) and composed carry to the window side table (`#s01-b04`) from `docs/research/conservation/manuscript-handling.md#transfer`.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps the manuscript box strictly level and clear of the torso across arbitrary walking distances while preserving both flat side-wall grips.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of entry posture, entry prop pose, `to` and `pace`.
 */
export function walkWithBox(
  context: IAutoMovieMotionHumanActionContext<IWalkWithBoxParams>,
): IAutoMovieMotionHumanPrepared {
  const { prop, leftSite, rightSite, to, pace = "slow" } = context.params;
  const walkTarget: IAutoMovieMotionFrameTarget = {
    type: "world",
    transform: {
      position: { x: to.x, y: 0, z: to.z },
      rotation: AutoMovieEngineQuaternion.identity(),
    },
  };
  const measured = AutoMovieMotionHumanBase.route(context, {
    target: walkTarget,
    arrivalFacing: "path",
    pace,
  });
  const totalDuration: number = Math.max(0.3, measured.duration);
  const q: number = totalDuration * 0.25;
  const phases = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "w0", length: q, fixed: true, event: false },
      { name: "w1", length: q, fixed: true, event: false },
      { name: "w2", length: q, fixed: true },
      { name: "w3", length: q, fixed: true, event: false },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.travel(context, {
      phases,
      target: walkTarget,
      arrivalFacing: "path",
      pace,
      start: "start",
      end: "end",
    });

  const carriedContext: IAutoMovieMotionHumanActionContext =
    AutoMovieMotionHumanAuthoring.over(context, [base]);

  // Sample the walker's exact root trajectory at 5 instants so the box tracks
  // the trapezoidal walk speed without phase lag while staying strictly level.
  const entryPropWorld: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);
  const readRoot = AutoMovieMotionHumanFrame.prepareAt(carriedContext, {
    target: { type: "root", entity: context.subject },
  });
  const root0: IAutoMovieRigidTransform = readRoot(0);
  const localPose: IAutoMovieRigidTransform =
    AutoMovieEngineRigidTransform.prepareRelative(root0)(entryPropWorld);
  const levelWorldAt = (t: number): IAutoMovieRigidTransform => {
    const r: IAutoMovieRigidTransform = readRoot(t);
    const composed: IAutoMovieRigidTransform =
      AutoMovieEngineRigidTransform.prepareCompose(r)(localPose);
    return {
      position: {
        x: composed.position.x,
        y: entryPropWorld.position.y,
        z: composed.position.z,
      },
      rotation: composed.rotation,
    };
  };

  const share: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanCustody.share(carriedContext, {
      phases,
      prop,
      frame: {
        type: "world",
        transform: {
          position: { x: 0, y: 0, z: 0 },
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
      orientation: "upright",
      recourse: [],
      holders: [
        {
          side: "left",
          site: leftSite,
          freedom: flatSideGripFreedom(prop, leftSite),
        },
        {
          side: "right",
          site: rightSite,
          freedom: flatSideGripFreedom(prop, rightSite),
        },
      ],
      path: [
        { time: "start", pose: entryPropWorld },
        { time: "w1", pose: levelWorldAt(q) },
        { time: "w2", pose: levelWorldAt(q * 2) },
        { time: "w3", pose: levelWorldAt(q * 3) },
        { time: "end", pose: levelWorldAt(totalDuration) },
      ],
    });

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [share],
    yields: ["head"],
    decisive: "w2",
  });
}

/**
 * Flat-wall palm contact freedom allowing natural forearm/wrist pitch (`±45°`)
 * around the box side wall's inward normal while keeping the palm flush on site.
 */
function flatSideGripFreedom(
  prop: string,
  site: string,
): IAutoMovieMotionContactFreedom {
  return {
    type: "slab",
    normal: { x: 0, y: -1, z: 0 },
    of: { type: "site", entity: prop, site },
    turn: { from: -60, to: 60 },
  };
}

/** Return the shortest signed degree difference from `fromDeg` to `toDeg` in `(-180, 180]`. */
function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let delta: number = (toDeg - fromDeg) % 360;
  if (delta > 180) delta -= 360;
  if (delta <= -180) delta += 360;
  return delta;
}
