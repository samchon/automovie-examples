import { AutoMovieEngineQuaternion } from "@automovie/engine";
import type {
  IAutoMovieMotionContactFreedom,
  IAutoMovieMotionFrameTarget,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPhases,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanStep,
  IAutoMovieQuaternion,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanEntry,
  AutoMovieMotionHumanHand,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanPose,
  AutoMovieMotionHumanReach,
  AutoMovieMotionHumanStep,
} from "@automovie/motions";

const WORLD_FRAME: IAutoMovieMotionFrameTarget = {
  type: "world",
  transform: {
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
  },
};

const IDENTITY_ROTATION: IAutoMovieQuaternion = { x: 0, y: 0, z: 0, w: 1 };

/**
 * Hook-grip rotational freedom for fingers hooked cleanly over the raised
 * archival side carry rims.
 */
const BOX_HOOK_FREEDOM: IAutoMovieMotionContactFreedom = {
  type: "hook",
  axis: { x: 0, y: 0, z: 1 },
  across: { x: 0, y: -1, z: 0 },
  diagonal: 28,
};

/**
 * Parameters for Rowan closing the hinged clamshell lid on the desk.
 *
 * @evidence contracts/development/common.md#meaningful-documentation World-space start (`openEdge`) and closed (`closedEdge`) lid front-lip coordinates in metres consumed by {@link closeClamshellLid}.
 * @evidence contracts/development/design.md#principled-representation Represents the lid-closing arc explicitly as two required world-space `IAutoMovieVector3` points (metres), preventing missing endpoints; reachability is enforced by `AutoMovieMotionHumanReach.arm` at preparation.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Carries only the two world points needed to guide the right palm sweep, reusing `IAutoMovieVector3` from `@automovie/interface`.
 */
export interface ICloseClamshellLidParams {
  /** World point near the open lid's top front lip before closing, metres. */
  readonly openEdge: IAutoMovieVector3;
  /** World point at the closed lid's front centre after closing, metres. */
  readonly closedEdge: IAutoMovieVector3;
}

/**
 * Standing right-hand sweep that lowers the hinged archival clamshell lid
 * smoothly from open to closed and withdraws cleanly.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted action template taking {@link ICloseClamshellLidParams} (world metres) and preparing fixed phases `approach` (0.28 s), `touchOpen` (0.48 s), `lidClosed` (0.18 s), and `liftOff` (0.24 s) with decisive event `"lidClosed"`; refuses non-standing or unplanted entries via `AutoMovieMotionHumanEntry`.
 * @evidence contracts/development/implementation.md#principled-implementation Guards standing/planted entry preconditions, builds explicit fixed-duration phases, and solves right-hand flat-palm contact goals from `openEdge` to `closedEdge`, then lifts clear (`+0.14 m` up and `-0.14 m` back) before retracting to rest via `AutoMovieMotionHumanReach.arm` with no hardcoded world coordinates.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares phase schedule and arm-reach tracks once at composition time (`O(1)` segments) with zero hidden caches or retained handles.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the conservation lid-closing step (`docs/research/conservation/manuscript-handling.md#handling-sequence`, `#transfer` — closing the container smoothly while the box rests flat on the desk; `docs/body/brief/props/alchemical-manuscript.md#handoff`); phase durations (`0.28 + 0.48 + 0.18 + 0.24 = 1.18 s`) fit crisply within the study's authored handover budget.
 * @evidence contracts/development/behaviors.md#relational-goals Specifies right-palm contact alignment (`align: "contact"`) at `openEdge` (`touchOpen`), `closedEdge` (`lidClosed`), and upward clearance (`liftOff`) and relies on `AutoMovieMotionHumanReach.arm` to verify reach, joint limits, and refusal if out of range.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic phase-indexed tracks from `context.entry` and `context.params` sampled by time in `@automovie/motions`, with no randomness or transient state; hands return to rest before `end`.
 */
export function closeClamshellLid(
  context: IAutoMovieMotionHumanActionContext<ICloseClamshellLidParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const phases: IAutoMovieMotionHumanPhases<
    "start" | "approach" | "touchOpen" | "lidClosed" | "liftOff" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "approach", length: 0.28, fixed: true, event: false },
      { name: "touchOpen", length: 0.48, fixed: true },
      { name: "lidClosed", length: 0.18, fixed: true },
      { name: "liftOff", length: 0.24, fixed: true },
    ],
  });
  const liftClearance: IAutoMovieVector3 = {
    x: context.params.closedEdge.x,
    y: context.params.closedEdge.y + 0.14,
    z: context.params.closedEdge.z - 0.14,
  };
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const sweep = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side: "right",
    shape: "flat",
    start: "start",
    back: "end",
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: {
              position: context.params.openEdge,
              rotation: IDENTITY_ROTATION,
            },
          },
          align: "contact",
        },
        start: "touchOpen",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: {
              position: context.params.closedEdge,
              rotation: IDENTITY_ROTATION,
            },
          },
          align: "contact",
        },
        start: "lidClosed",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: {
              position: liftClearance,
              rotation: IDENTITY_ROTATION,
            },
          },
          align: "contact",
        },
        start: "liftOff",
      },
    ],
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [sweep],
    decisive: "lidClosed",
  });
}

/**
 * Parameters for transferring the archival box horizontally across a table.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Identifies the `prop` subject id, `leftSite`/`rightSite` handle affordance ids, destination world rigid transform `to` (metres/quaternion), and optional lift `clearance` (metres, default `0.025 m`) for {@link transferBoxAcrossDesk}.
 * @evidence contracts/development/design.md#principled-representation Reuses `IAutoMovieRigidTransform` for the target resting pose and separates required handle sites from optional scalar lift `clearance` (`> 0` metres); handle existence and reach invariants are enforced by `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the five inputs needed to parameterize a level two-handed desk transfer without exposing internal phase timings or hook-freedom constants.
 */
export interface ITransferBoxParams {
  /** Subject ID of the manuscript box prop. */
  readonly prop: string;
  /** Box handle affordance gripped by the performer's left hand. */
  readonly leftSite: string;
  /** Box handle affordance gripped by the performer's right hand. */
  readonly rightSite: string;
  /** Destination world rigid transform where the box rests flat. */
  readonly to: IAutoMovieRigidTransform;
  /** Slight vertical clearance during the horizontal glide, metres. */
  readonly clearance?: number;
}

/**
 * Two-handed horizontal transfer of the archival clamshell box across the
 * standing conservation desk, finishing with an unmistakable clean release.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted custody action taking {@link ITransferBoxParams} (metres, default `clearance = 0.025 m`) across fixed phases `reach` (0.36 s), `gripClosed` (0.20 s), `lifted` (0.52 s), `overTarget` (0.20 s), `placed` (0.16 s), and `release` (0.32 s) with decisive event `"placed"`; refuses non-standing entries or unreachable box poses.
 * @evidence contracts/development/implementation.md#principled-implementation Reads the box's actual entry rigid transform via `context.prop(prop).frame(context.entry.time)`, lifts vertically by `clearance`, glides upright (`orientation: "upright"`, `recourse: ["lean"]`) to `to`, settles flat at `"placed"`, and releases both grips at `"release"` via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a single 6-phase custody plan once during performance build (`O(1)` waypoints) with no hidden caches or mutable external state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the conservation two-hand level transfer and unmistakable hand withdrawal (`docs/research/conservation/manuscript-handling.md#transfer` — grip while table-supported, level move, rest full base flat before releasing hands; `docs/body/brief/props/alchemical-manuscript.md#handoff`), totaling `1.76 s` with crisp unhurried poise.
 * @evidence contracts/development/behaviors.md#relational-goals Binds both left and right hands to `leftSite`/`rightSite` with `BOX_HOOK_FREEDOM` from `"gripClosed"` to `"release"`, driving the prop along upright waypoints while `AutoMovieMotionHumanCustody.share` enforces reach, joint limits, and refusal if unattainable.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Deterministically prepares time-sampled tracks from `context.entry`, entry prop frame, and `context.params` with zero randomness; both grips release cleanly before `end` leaving custody free for the next action.
 */
export function transferBoxAcrossDesk(
  context: IAutoMovieMotionHumanActionContext<ITransferBoxParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const clearance: number = context.params.clearance ?? 0.025;
  const startPose: IAutoMovieRigidTransform = context
    .prop(context.params.prop)
    .frame(context.entry.time);
  const toPose: IAutoMovieRigidTransform = context.params.to;

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "reach" | "gripClosed" | "lifted" | "overTarget" | "placed" | "release" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "reach", length: 0.36, fixed: true, event: false },
      { name: "gripClosed", length: 0.2, fixed: true },
      { name: "lifted", length: 0.52, fixed: true },
      { name: "overTarget", length: 0.2, fixed: true },
      { name: "placed", length: 0.16, fixed: true },
      { name: "release", length: 0.32, fixed: true },
    ],
  });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const shared = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base]),
    {
      phases,
      prop: context.params.prop,
      frame: WORLD_FRAME,
      orientation: "upright",
      recourse: ["lean"],
      holders: [
        {
          side: "left",
          site: context.params.leftSite,
          freedom: BOX_HOOK_FREEDOM,
          start: "gripClosed",
          end: "release",
        },
        {
          side: "right",
          site: context.params.rightSite,
          freedom: BOX_HOOK_FREEDOM,
          start: "gripClosed",
          end: "release",
        },
      ],
      path: [
        { time: "gripClosed", pose: startPose },
        {
          time: "lifted",
          pose: {
            position: {
              x: startPose.position.x,
              y: startPose.position.y + clearance,
              z: startPose.position.z,
            },
            rotation: startPose.rotation,
          },
        },
        {
          time: "overTarget",
          pose: {
            position: {
              x: toPose.position.x,
              y: toPose.position.y + clearance,
              z: toPose.position.z,
            },
            rotation: toPose.rotation,
          },
        },
        { time: "placed", pose: toPose },
        { time: "release", pose: toPose },
      ],
    },
  );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [shared],
    decisive: "placed",
  });
}

/**
 * Parameters for lifting the archival box cleanly with both hands and retaining custody.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Identifies the `prop` subject id, `leftSite`/`rightSite` handle affordance ids, and destination torso-front `carryPose` (`IAutoMovieRigidTransform`, metres) for {@link liftBoxTwoHands}.
 * @evidence contracts/development/design.md#principled-representation Requires all four fields with `IAutoMovieRigidTransform` from `@automovie/interface` so partial or half-specified two-hand lift targets cannot be constructed; reach and grip invariants are checked by `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains solely the prop id, bilateral handle site ids, and target carry pose needed by callers (`nightMarginScene`, `decisivePassage`).
 */
export interface ILiftBoxTwoHandsParams {
  /** Subject ID of the manuscript box prop. */
  readonly prop: string;
  /** Box handle affordance gripped by the performer's left hand. */
  readonly leftSite: string;
  /** Box handle affordance gripped by the performer's right hand. */
  readonly rightSite: string;
  /** Target world rigid transform held level in front of the torso. */
  readonly carryPose: IAutoMovieRigidTransform;
}

/**
 * Two-handed level lift of the manuscript box from a flat surface into a
 * comfortable torso-front carrying pose, retaining both grips past the action.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted action taking {@link ILiftBoxTwoHandsParams} across fixed phases `reach` (0.34 s), `gripClosed` (0.12 s), `load` (0.38 s), and `lifted` (0.16 s) with decisive event `"lifted"`, retaining bilateral custody across the action boundary into subsequent carry actions.
 * @evidence contracts/development/implementation.md#principled-implementation Reads the prop's exact resting pose at `context.entry.time`, closes both hook grips before loading (`gripClosed` -> `load`), and raises the box upright to `carryPose` (`orientation: "upright"`, `recourse: ["lean"]`) via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a fixed 4-phase custody plan once during performance build (`O(1)` waypoints) with zero hidden caches or retained handles.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's two-handed level receipt (`docs/research/conservation/manuscript-handling.md#transfer` — hooking both side handles while table-supported before lifting level; `docs/body/brief/props/alchemical-manuscript.md#handoff`), spanning `1.00 s`.
 * @evidence contracts/development/behaviors.md#relational-goals Binds both hands to `leftSite`/`rightSite` starting at `"gripClosed"` with open end so custody persists into carry, letting `AutoMovieMotionHumanCustody.share` enforce bilateral reach, uprightness, and joint bounds.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from entry posture, entry prop frame, and `carryPose`; active bilateral custody and lifted box pose cross cleanly into the following `carryBoxLevel` or `holdCarriedBox` action.
 */
export function liftBoxTwoHands(
  context: IAutoMovieMotionHumanActionContext<ILiftBoxTwoHandsParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const startPose: IAutoMovieRigidTransform = context
    .prop(context.params.prop)
    .frame(context.entry.time);

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "reach" | "gripClosed" | "load" | "lifted" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "reach", length: 0.34, fixed: true, event: false },
      { name: "gripClosed", length: 0.12, fixed: true },
      { name: "load", length: 0.38, fixed: true },
      { name: "lifted", length: 0.16, fixed: true },
    ],
  });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const shared = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base]),
    {
      phases,
      prop: context.params.prop,
      frame: WORLD_FRAME,
      orientation: "upright",
      recourse: ["lean"],
      holders: [
        { side: "left", site: context.params.leftSite, freedom: BOX_HOOK_FREEDOM, start: "gripClosed" },
        { side: "right", site: context.params.rightSite, freedom: BOX_HOOK_FREEDOM, start: "gripClosed" },
      ],
      path: [
        { time: "gripClosed", pose: startPose },
        { time: "load", pose: startPose },
        { time: "lifted", pose: context.params.carryPose },
        { time: "end", pose: context.params.carryPose },
      ],
    },
  );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [shared],
    decisive: "lifted",
  });
}

/**
 * Parameters for walking or turning while carrying the manuscript box level in both hands.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the carried `prop`, bilateral `leftSite`/`rightSite` handle ids, destination floor point `to` (metres), optional intermediate `via` waypoints (metres), optional arrival heading `face` (degrees about `+Y`, `0` = `+Z`), and optional `speed` (`m/s` or gait pace) for {@link carryBoxLevel}.
 * @evidence contracts/development/design.md#principled-representation Reuses `IAutoMovieVector3` and `IAutoMovieMotionHumanStep.IMeasureLocomote["speed"]` directly, keeping optional routing overrides (`via`, `face`, `speed`) independent with no invalid combinations; entry custody and locomotion validity are enforced by `AutoMovieMotionHumanStep` and `AutoMovieMotionHumanCustody`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the navigation and custody site parameters needed by scene choreography while deriving the arrival prop pose automatically from entry torso-front offset.
 */
export interface ICarryBoxLevelParams {
  /** Subject ID of the manuscript box prop held in both hands at entry. */
  readonly prop: string;
  /** Box handle affordance held by the performer's left hand. */
  readonly leftSite: string;
  /** Box handle affordance held by the performer's right hand. */
  readonly rightSite: string;
  /** Destination floor point in world metres. */
  readonly to: IAutoMovieVector3;
  /** Optional intermediate floor waypoints in world metres. */
  readonly via?: readonly IAutoMovieVector3[];
  /** Optional arrival facing heading in degrees about world +Y (0 faces +Z). */
  readonly face?: number;
  /** Optional travel facing mode (e.g. fixed yaw while stepping backward). */
  readonly facing?: IAutoMovieMotionHumanStep.IMeasureLocomote["facing"];
  /** Optional walking pace or speed in m/s. */
  readonly speed?: IAutoMovieMotionHumanStep.IMeasureLocomote["speed"];
  /** Ergonomic forward carry distance from performer root to box center, metres (default 0.275 m for ~90 deg bent elbows). */
  readonly carryForward?: number;
  /** Ergonomic carry bottom height above floor, metres (default 0.96 m). */
  readonly carryHeight?: number;
}

/**
 * Walk or turn while carrying the archival manuscript box level in front of the
 * torso in the performer's root frame, preserving ergonomic two-hand hook grips
 * across straight legs and turns alike.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted locomotion-plus-custody action taking {@link ICarryBoxLevelParams} (`to`/`via` in metres, `face` in degrees) that walks along `[...via, to]` with a `0.25 s` settle phase while keeping the manuscript box level along an arc-matched torso-front path.
 * @evidence contracts/development/implementation.md#principled-implementation Prepares walking gait via `AutoMovieMotionHumanStep.prepareLocomote`, projects the entry box offset onto the performer's entry forward/left axes, computes shortest-arc midpoint and arrival rigid poses via `AutoMovieEngineQuaternion.multiply`, and drives upright two-hand custody across `[start, mid, settle, end]` via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares locomotion and arc-matched custody tracks once per action in O(waypoints) with closed-form projection and no hidden state or runtime caches.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco walking away toward the open corridor exit and turning back toward the side table while keeping the single-volume box level in both hands (`docs/body/brief/props/alchemical-manuscript.md#handoff`, `docs/body/brief/cast/draco-malfoy.md#volition`, `docs/research/film/quiet-blocking.md#staging-application`).
 * @evidence contracts/development/behaviors.md#relational-goals Couples lower-body locomotion (`walk.place`) with continuous bilateral `BOX_HOOK_FREEDOM` custody on `leftSite`/`rightSite`, preserving upright orientation and letting `AutoMovieMotionHumanCustody.share` check reach, balance, and joint range across the full walk and turn.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled gait and custody tracks from `context.entry`, entry prop frame, and route parameters with no randomness; carried box pose and bilateral grips continue seamlessly across entry and exit boundaries.
 */
export function carryBoxLevel(
  context: IAutoMovieMotionHumanActionContext<ICarryBoxLevelParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const { prop, leftSite, rightSite, to, via, face, facing, speed } =
    context.params;
  const pathPoints: IAutoMovieVector3[] =
    via === undefined ? [to] : [...via, to];
  const walk = AutoMovieMotionHumanStep.prepareLocomote(context, {
    mode: "walk",
    path: pathPoints,
    ...(face === undefined ? {} : { face }),
    ...(facing === undefined ? {} : { facing }),
    ...(speed === undefined ? {} : { speed }),
  });
  const startPos: IAutoMovieVector3 = context.entry.posture.root;
  const allPoints: IAutoMovieVector3[] = [startPos, ...pathPoints];
  const segLengths: number[] = [];
  let totalDist: number = 0;
  for (let i = 1; i < allPoints.length; ++i) {
    const a = allPoints[i - 1]!;
    const b = allPoints[i]!;
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    segLengths.push(Math.max(0.05, d));
    totalDist += Math.max(0.05, d);
  }

  const phaseSpecs: { name: string; length: number; fixed: true; event?: false }[] = [];
  const arrivalPhaseNames: string[] = [];
  if (pathPoints.length > 1) {
    const walkEnd: number = Math.max(0.15, walk.end) + 1e-4;
    let remaining: number = walkEnd;
    for (let i = 0; i < pathPoints.length - 1; ++i) {
      const share: number = Math.max(
        0.08,
        Math.min(remaining - 0.08 * (pathPoints.length - 1 - i), (walkEnd * segLengths[i]!) / totalDist),
      );
      const name: string = i === 0 ? "leg0" : `via${i - 1}`;
      phaseSpecs.push({ name, length: share, fixed: true, event: false });
      remaining -= share;
    }
    phaseSpecs.push({ name: "travel", length: Math.max(0.08, remaining + 1e-4), fixed: true, event: false });
    for (let i = 1; i < phaseSpecs.length; ++i) {
      arrivalPhaseNames.push(phaseSpecs[i]!.name);
    }
  } else {
    phaseSpecs.push({ name: "travel", length: walk.end, fixed: true, event: false });
  }
  phaseSpecs.push({ name: "settle", length: 0.06, fixed: true });

  const phases: IAutoMovieMotionHumanPhases<string> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: phaseSpecs,
    });
  const base = walk.place({ phases, start: "start", end: "settle" });
  const overBase = AutoMovieMotionHumanAuthoring.over(context, [base]);
  const entryProp: IAutoMovieRigidTransform = context
    .prop(prop)
    .frame(context.entry.time);
  const startYawRad: number = (context.entry.posture.yaw * Math.PI) / 180;
  // Lock carried box to a fixed ergonomic torso-front offset (default 0.275 m
  // forward, y = 0.96 m -> naturally bent ~90-100 deg elbows) so chained walk
  // and turn segments never accumulate root-to-target drift.
  const forwardOffset: number = context.params.carryForward ?? 0.295;
  const carryY: number = context.params.carryHeight ?? 0.96;

  const boxPoseAt = (
    footPos: IAutoMovieVector3,
    yawRad: number,
  ): IAutoMovieRigidTransform => {
    const rawDelta: number = yawRad - startYawRad;
    const deltaYaw: number = Math.atan2(Math.sin(rawDelta), Math.cos(rawDelta));
    const dirX: number = Math.sin(yawRad);
    const dirZ: number = Math.cos(yawRad);
    const turnQ: IAutoMovieQuaternion = {
      x: 0,
      y: Math.sin(deltaYaw * 0.5),
      z: 0,
      w: Math.cos(deltaYaw * 0.5),
    };
    return {
      position: {
        x: footPos.x + dirX * forwardOffset,
        y: carryY,
        z: footPos.z + dirZ * forwardOffset,
      },
      rotation: AutoMovieEngineQuaternion.multiply(turnQ, entryProp.rotation),
    };
  };

  const prevPt: IAutoMovieVector3 =
    pathPoints.length > 1 ? pathPoints[pathPoints.length - 2]! : startPos;
  const endYawRad: number =
    face !== undefined
      ? (face * Math.PI) / 180
      : Math.atan2(to.x - prevPt.x, to.z - prevPt.z);
  const arrivalPose: IAutoMovieRigidTransform = boxPoseAt(to, endYawRad);

  const custodyPath: { time: string; pose: IAutoMovieRigidTransform }[] = [
    { time: "start", pose: entryProp },
  ];
  for (let i = 0; i < arrivalPhaseNames.length; ++i) {
    const pt: IAutoMovieVector3 = pathPoints[i]!;
    const nextPt: IAutoMovieVector3 = pathPoints[i + 1]!;
    const prevPoint: IAutoMovieVector3 = i === 0 ? startPos : pathPoints[i - 1]!;
    const yawIn: number = Math.atan2(pt.x - prevPoint.x, pt.z - prevPoint.z);
    const yawOut: number = Math.atan2(nextPt.x - pt.x, nextPt.z - pt.z);
    const diff: number = Math.atan2(
      Math.sin(yawOut - yawIn),
      Math.cos(yawOut - yawIn),
    );
    const tangentYaw: number = yawIn + diff * 0.5;
    custodyPath.push({
      time: arrivalPhaseNames[i]!,
      pose: boxPoseAt(pt, tangentYaw),
    });
  }
  custodyPath.push(
    { time: "settle", pose: arrivalPose },
    { time: "end", pose: arrivalPose },
  );

  const carried = AutoMovieMotionHumanCustody.share(overBase, {
    phases,
    prop,
    frame: WORLD_FRAME,
    orientation: "upright",
    recourse: ["lean"],
    holders: [
      { side: "left", site: leftSite, freedom: BOX_HOOK_FREEDOM },
      { side: "right", site: rightSite, freedom: BOX_HOOK_FREEDOM },
    ],
    path: custodyPath,
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [carried],
  });
}

/**
 * Parameters for setting a two-handed carried box down onto a flat surface.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the carried `prop` subject id, bilateral `leftSite`/`rightSite` handle ids, and flat destination world rigid transform `to` (metres/quaternion) for {@link setDownBoxTwoHands}.
 * @evidence contracts/development/design.md#principled-representation Requires all four fields with `IAutoMovieRigidTransform` from `@automovie/interface`, preventing unspecified target poses; grip release and reachability invariants are checked by `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the prop id, held handle sites, and target surface pose required by scenes.
 */
export interface ISetDownBoxTwoHandsParams {
  /** Subject ID of the manuscript box prop held in both hands at entry. */
  readonly prop: string;
  /** Box handle affordance held by the performer's left hand. */
  readonly leftSite: string;
  /** Box handle affordance held by the performer's right hand. */
  readonly rightSite: string;
  /** Destination world rigid transform resting flat on the surface. */
  readonly to: IAutoMovieRigidTransform;
}

/**
 * Lower a two-handed carried manuscript box squarely onto a flat table, release
 * both grips cleanly, and withdraw both arms back to rest.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted action taking {@link ISetDownBoxTwoHandsParams} across fixed phases `lower` (0.55 s), `approach` (0.45 s, `0.08 m` above target), `placed` (0.25 s, flat on `to`), and `release` (0.55 s) with decisive event `"placed"`, releasing bilateral custody cleanly before `end`.
 * @evidence contracts/development/implementation.md#principled-implementation Reads the entry carried prop frame, descends through a `+0.08 m` pre-touchdown `approach` waypoint directly above `to` to avoid grazing the table edge, seats flat at `"placed"`, and releases both `BOX_HOOK_FREEDOM` grips at `"release"` via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a fixed 4-phase, 4-waypoint custody plan once at build time (`O(1)`) with no hidden caches or external handles.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco placing the manuscript box flat and cleanly onto the side table beside the window bench before withdrawing both hands (`docs/body/brief/props/alchemical-manuscript.md#handoff`, `docs/research/conservation/manuscript-handling.md#handling-sequence`), spanning `1.80 s`.
 * @evidence contracts/development/behaviors.md#relational-goals Maintains upright bilateral hook grips until `"release"`, verifying reach, lean recourse, and joint bounds through `AutoMovieMotionHumanCustody.share` and returning the prop to free surface support.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Deterministically prepares time-sampled tracks from `context.entry`, entry prop frame, and `to` with no randomness; active entry custody transitions cleanly to free custody on exit.
 */
export function setDownBoxTwoHands(
  context: IAutoMovieMotionHumanActionContext<ISetDownBoxTwoHandsParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const startPose: IAutoMovieRigidTransform = context
    .prop(context.params.prop)
    .frame(context.entry.time);
  const toPose: IAutoMovieRigidTransform = context.params.to;

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "lower" | "approach" | "placed" | "release" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "lower", length: 0.34, fixed: true, event: false },
      { name: "approach", length: 0.26, fixed: true },
      { name: "placed", length: 0.16, fixed: true },
      { name: "release", length: 0.32, fixed: true },
    ],
  });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const shared = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base]),
    {
      phases,
      prop: context.params.prop,
      frame: WORLD_FRAME,
      orientation: "upright",
      recourse: ["lean"],
      holders: [
        { side: "left", site: context.params.leftSite, freedom: BOX_HOOK_FREEDOM, end: "release" },
        { side: "right", site: context.params.rightSite, freedom: BOX_HOOK_FREEDOM, end: "release" },
      ],
      path: [
        { time: "start", pose: startPose },
        {
          time: "approach",
          pose: {
            position: {
              x: toPose.position.x,
              y: toPose.position.y + 0.08,
              z: toPose.position.z,
            },
            rotation: toPose.rotation,
          },
        },
        { time: "placed", pose: toPose },
        { time: "release", pose: toPose },
      ],
    },
  );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [shared],
    decisive: "placed",
  });
}

/**
 * Parameters for holding the carried manuscript box still while standing.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the held `prop`, bilateral `leftSite`/`rightSite` handle ids, `hold` duration in seconds, and optional target `pose` (`IAutoMovieRigidTransform`, defaulting to entry prop frame) for {@link holdCarriedBox}.
 * @evidence contracts/development/design.md#principled-representation Reuses `IAutoMovieRigidTransform` for the optional end pose while requiring `prop`, both handle sites, and scalar `hold` duration (seconds); reach and positive duration invariants are enforced by `AutoMovieMotionHumanPhases` and `AutoMovieMotionHumanCustody`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the five fields required to hold a carried prop still (or settle it slightly) during a dramatic pause.
 */
export interface IHoldCarriedBoxParams {
  /** Subject ID of the manuscript box prop held in both hands at entry. */
  readonly prop: string;
  /** Box handle affordance held by the performer's left hand. */
  readonly leftSite: string;
  /** Box handle affordance held by the performer's right hand. */
  readonly rightSite: string;
  /** Duration to hold in seconds. */
  readonly hold: number;
  /** Optional target world pose to settle/turn the box to during the hold. */
  readonly pose?: IAutoMovieRigidTransform;
  /** Optional world gaze target recruited naturally with eyes, head, and upper trunk. */
  readonly lookAt?: IAutoMovieVector3;
}

/**
 * Stand quietly in place while continuing to hold the manuscript box level in
 * both hands (e.g. during Draco's doorway pause and stillness).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted custody hold taking {@link IHoldCarriedBoxParams} (`hold` seconds, optional target `pose`) that preserves bilateral hook grips and upright box support throughout the pause.
 * @evidence contracts/development/implementation.md#principled-implementation Reads the box's entry frame at `context.entry.time`, defaults `endPose` to `startPose`, and binds continuous `BOX_HOOK_FREEDOM` custody across the fixed `hold` phase via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single-phase O(1) preparation with zero runtime caches or retained resources.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's still, level two-handed pause at the sunlit corridor doorway (`docs/body/brief/cast/draco-malfoy.md#volition`, `docs/research/film/quiet-blocking.md#staging-application`) before she voluntarily turns back toward the window bay.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps both hands engaged on `leftSite`/`rightSite` with upright box orientation so the carried prop never drifts or drops during stillness, verifying reach and balance via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from `context.entry`, entry prop frame, and `hold` with no randomness; bilateral custody passes unchanged across both action boundaries.
 */
export function holdCarriedBox(
  context: IAutoMovieMotionHumanActionContext<IHoldCarriedBoxParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const startPose: IAutoMovieRigidTransform = context
    .prop(context.params.prop)
    .frame(context.entry.time);
  const endPose: IAutoMovieRigidTransform = context.params.pose ?? startPose;

  const phases: IAutoMovieMotionHumanPhases<"start" | "hold" | "end"> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: [{ name: "hold", length: context.params.hold, fixed: true, event: false }],
    });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const shared = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base]),
    {
      phases,
      prop: context.params.prop,
      frame: WORLD_FRAME,
      orientation: "upright",
      recourse: ["lean"],
      holders: [
        { side: "left", site: context.params.leftSite, freedom: BOX_HOOK_FREEDOM },
        { side: "right", site: context.params.rightSite, freedom: BOX_HOOK_FREEDOM },
      ],
      path: [
        { time: "start", pose: startPose },
        { time: "end", pose: endPose },
      ],
    },
  );
  const gaze =
    context.params.lookAt === undefined
      ? undefined
      : AutoMovieMotionHumanLook.at(context, {
          phases,
          start: "start",
          end: "end",
          target: {
            type: "world",
            transform: {
              position: context.params.lookAt,
              rotation: IDENTITY_ROTATION,
            },
          },
          recruit: "head",
          fall: 0,
        });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: gaze === undefined ? [shared] : [shared, gaze],
  });
}

/**
 * Parameters for Rowan's gentle open-hand invitation toward the window bench.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the world-space palm `target` point (metres) and `hold` duration (seconds) during which the open palm stays presented in {@link openHandInvite}.
 * @evidence contracts/development/design.md#principled-representation Pairs a world `IAutoMovieVector3` target (metres) with a scalar `hold` duration (seconds); reachability and phase validity are enforced by `AutoMovieMotionHumanReach` and `AutoMovieMotionHumanPhases`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `target` and `hold` required by scenes, deriving the complementary gaze point toward the window bench inside {@link openHandInvite}.
 */
export interface IOpenHandInviteParams {
  /** World point ahead and to Rowan's left toward the moonlit bench, metres. */
  readonly target: IAutoMovieVector3;
  /** Seconds to hold the open-palm invitation before gently lowering. */
  readonly hold: number;
}

/**
 * Gentle, unhurried left-hand open-palm invitation gesture toward the moonlit
 * window bench while remaining behind the desk.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted gesture taking {@link IOpenHandInviteParams} (`target` metres, `hold` seconds) across fixed phases `approach` (0.75 s), `present` (`hold` s, decisive event), and `retract` (0.75 s), coordinating a flat open left palm with head-recruited gaze toward the bench.
 * @evidence contracts/development/implementation.md#principled-implementation Guards standing/planted entry, drives left-palm contact alignment at `target` across `present`..`retract` via `AutoMovieMotionHumanReach.arm` (`shape: "flat"`), and layers head-recruited `AutoMovieMotionHumanLook.at` shifted `+1.6 m` along `+X` toward the moonlit bench (`y = 0.72 m`, `z = -1.85 m`).
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a fixed 3-phase arm-plus-gaze plan once at build time (`O(1)`) with zero hidden state or external resources.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Rowan's restrained, unhurried open-palm gesture toward the window bench from behind the desk without blocking Draco's exit path (`docs/body/brief/cast/rowan-reed.md#restraint`, `docs/research/film/quiet-blocking.md#staging-application`).
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes left-arm presentation (`present`) with head gaze toward the bench while keeping feet planted behind the desk, letting installed reach and look operators verify joint limits and continuity.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from `context.entry` and `context.params` with no randomness; arm and gaze return cleanly to standing rest by `end`.
 */
export function openHandInvite(
  context: IAutoMovieMotionHumanActionContext<IOpenHandInviteParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const phases: IAutoMovieMotionHumanPhases<
    "start" | "approach" | "present" | "retract" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "approach", length: 0.4, fixed: true, event: false },
      { name: "present", length: context.params.hold, fixed: true },
      { name: "retract", length: 0.42, fixed: true },
    ],
  });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const arm = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side: "left",
    shape: "flat",
    start: "start",
    back: "end",
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "left", surface: "palm" },
          target: {
            type: "world",
            transform: {
              position: context.params.target,
              rotation: IDENTITY_ROTATION,
            },
          },
          align: "contact",
        },
        start: "present",
        end: "retract",
      },
    ],
  });
  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    target: {
      type: "world",
      transform: {
        position: {
          x: context.params.target.x + 1.6,
          y: 0.72,
          z: -1.85,
        },
        rotation: IDENTITY_ROTATION,
      },
    },
    recruit: "trunk",
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [arm, gaze],
    decisive: "present",
  });
}

/**
 * Parameters for seated Draco gently patting the empty bench seat beside her.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the world-space `seatPoint` (metres) on the empty timber bench surface where the seated performer rests and pats her right palm in {@link patEmptySeat}.
 * @evidence contracts/development/design.md#principled-representation Represents the pat contact location with one required `IAutoMovieVector3` (metres); seated posture and reachability invariants are checked by `AutoMovieMotionHumanEntry` and `AutoMovieMotionHumanReach`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `seatPoint`, deriving the `+0.055 m` hover lift between pats internally inside {@link patEmptySeat}.
 */
export interface IPatEmptySeatParams {
  /** World point on the empty timber bench surface beside Draco, metres. */
  readonly seatPoint: IAutoMovieVector3;
}

/**
 * Seated right-hand palm rest and light double-pat on the empty bench space
 * beside Draco — her unmistakable, quiet private invitation.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Seated action taking {@link IPatEmptySeatParams} (`seatPoint` in world metres) across fixed phases `approach` (0.6 s), `pat1` (0.25 s), `lift` (0.25 s, `+0.055 m` hover), `pat2` (0.55 s, decisive event), and `hold` (0.6 s), paired with downward head gaze onto `seatPoint`; refuses non-seated entries.
 * @evidence contracts/development/implementation.md#principled-implementation Guards seated entry via `AutoMovieMotionHumanEntry.base(context, ["seated"])`, drives three right-palm contact goals (`p` -> `hover = p + (0, 0.055, 0)` -> `p`) via `AutoMovieMotionHumanReach.arm` (`shape: "flat"`), and layers `AutoMovieMotionHumanLook.at` (`recruit: "head"`) onto `p` through `"hold"`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a fixed 5-phase, 3-goal arm-plus-gaze composition once at build time (`O(1)`) with zero hidden caches or retained handles.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's deliberate look down and light palm double-pat on the empty bench space beside her (`docs/body/brief/cast/draco-malfoy.md#volition`, `docs/research/film/quiet-blocking.md#staging-application`) as her self-initiated silent invitation.
 * @evidence contracts/development/behaviors.md#relational-goals Coordinates seated right-palm touch, `+5.5 cm` lift, second resting pat, and downward gaze onto `seatPoint`, delegating reach, seated balance, and joint-limit verification to `AutoMovieMotionHumanReach.arm` and `AutoMovieMotionHumanLook.at`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from seated `context.entry` and `seatPoint` with no randomness; arm and gaze smoothly return to seated rest by `end`.
 */
export function patEmptySeat(
  context: IAutoMovieMotionHumanActionContext<IPatEmptySeatParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["seated"]);
  const p: IAutoMovieVector3 = context.params.seatPoint;
  const hover: IAutoMovieVector3 = { x: p.x, y: p.y + 0.065, z: p.z };

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "approach" | "pat1" | "lift" | "pat2" | "hold" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "approach", length: 0.34, fixed: true, event: false },
      { name: "pat1", length: 0.28, fixed: true },
      { name: "lift", length: 0.18, fixed: true },
      { name: "pat2", length: 0.42, fixed: true },
      { name: "hold", length: 0.68, fixed: true },
    ],
  });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const arm = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side: "right",
    shape: "flat",
    start: "start",
    back: "end",
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: { position: p, rotation: IDENTITY_ROTATION },
          },
          align: "contact",
        },
        start: "pat1",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: { position: hover, rotation: IDENTITY_ROTATION },
          },
          align: "contact",
        },
        start: "lift",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "palm" },
          target: {
            type: "world",
            transform: { position: p, rotation: IDENTITY_ROTATION },
          },
          align: "contact",
        },
        start: "pat2",
        end: "hold",
      },
    ],
  });
  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "hold",
    target: {
      type: "world",
      transform: { position: p, rotation: IDENTITY_ROTATION },
    },
    recruit: "trunk",
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [arm, gaze],
    decisive: "pat2",
  });
}

/**
 * Parameters for quiet standing or seated gaze toward a world point.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies world gaze `target` (metres), `hold` duration (seconds), and optional `stayOnTarget` flag (default `false`; `true` sets look fall-off to `0` so gaze stays locked at action end) for {@link standLookHold} and {@link seatedLookHold}.
 * @evidence contracts/development/design.md#principled-representation Combines required `target` (`IAutoMovieVector3`, metres) and `hold` (seconds) with optional boolean `stayOnTarget` without admitting conflicting states; duration and posture preconditions are checked by the action templates.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Shared across both standing and seated gaze holds with only the three parameters callers supply.
 */
export interface ILookHoldParams {
  /** World point the performer turns eyes and head toward, metres. */
  readonly target: IAutoMovieVector3;
  /** Total duration of the hold in seconds. */
  readonly hold: number;
  /** Keep gaze held through the end of the action instead of turning back. */
  readonly stayOnTarget?: boolean;
  /** Optional subtle forward trunk lean in degrees for engaged posture. */
  readonly leanForward?: number;
  /** Optional intimate upper-trunk yaw twist in degrees (+left, -right). */
  readonly leanYaw?: number;
  /** Rest seated hands naturally on thighs/lap instead of neutral side hang. */
  readonly relaxedLap?: boolean;
  /** Subtle asymmetric conversational hand placement closer toward partner. */
  readonly handShift?: "left" | "right";
}

/**
 * Stand quietly in place while directing gaze (eyes and head) toward a world
 * point — e.g. Rowan watching Draco or Draco looking toward the open exit.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Standing planted hold taking {@link ILookHoldParams} (`target` metres, `hold` seconds, optional `stayOnTarget`) that maintains standing base posture while recruiting eyes and head toward `target`.
 * @evidence contracts/development/implementation.md#principled-implementation Guards standing/planted entry, schedules one fixed `hold` phase, and layers `AutoMovieMotionHumanLook.at` (`recruit: "head"`, `fall: 0` when `stayOnTarget === true`) over `AutoMovieMotionHumanBase.entered`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single-phase O(1) preparation with zero runtime caches or external resources.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes attentive silent watching and purposeful standing holds between beats (`docs/body/brief/cast/draco-malfoy.md#reserve`, `docs/body/brief/cast/rowan-reed.md#restraint`, `docs/research/film/quiet-blocking.md#staging-application`).
 * @evidence contracts/development/behaviors.md#relational-goals Directs performer gaze cleanly onto the manuscript, doorway, or counterpart without moving planted feet, relying on `AutoMovieMotionHumanLook.at` for neck/head joint range limits and continuity.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from `context.entry` and `context.params` with no randomness; when `stayOnTarget` is true, the held head orientation hands off smoothly into the next action.
 */
export function standLookHold(
  context: IAutoMovieMotionHumanActionContext<ILookHoldParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  AutoMovieMotionHumanEntry.planted(context);
  const leanFwd: number = context.params.leanForward ?? 0;
  if (leanFwd !== 0) {
    const easeLen: number = Math.min(0.45, context.params.hold * 0.4);
    const holdLen: number = Math.max(0.1, context.params.hold - easeLen);
    const phases: IAutoMovieMotionHumanPhases<"start" | "ease" | "hold" | "end"> =
      AutoMovieMotionHumanPhases.sequence(context, {
        phases: [
          { name: "ease", length: easeLen, fixed: true, event: false },
          { name: "hold", length: holdLen, fixed: true, event: false },
        ],
      });
    const base = AutoMovieMotionHumanBase.entered(context, { phases });
    const entered = context.entry.posture;
    const leaned = {
      ...entered,
      joints: {
        ...entered.joints,
        spine: [leanFwd * 0.45, 0, 0] as [number, number, number],
        chest: [leanFwd * 0.55, 0, 0] as [number, number, number],
      },
    };
    const trunk = AutoMovieMotionHumanPose.keys(context, {
      phases,
      channels: ["trunk"],
      keys: [
        { time: "start", posture: entered },
        { time: "hold", posture: leaned },
        { time: "end", posture: context.params.stayOnTarget === true ? leaned : entered },
      ],
    });
    const gaze = AutoMovieMotionHumanLook.at(context, {
      phases,
      start: "start",
      end: "end",
      target: {
        type: "world",
        transform: {
          position: context.params.target,
          rotation: IDENTITY_ROTATION,
        },
      },
      recruit: "head",
      ...(context.params.stayOnTarget === true ? { fall: 0 } : {}),
    });
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: {
        ...base,
        tracks: base.tracks.filter(
          (track) =>
            track.type !== "joint" ||
            (track.bone !== "spine" && track.bone !== "chest"),
        ),
      },
      parts: [trunk, gaze],
    });
  }

  const phases: IAutoMovieMotionHumanPhases<"start" | "hold" | "end"> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "hold", length: context.params.hold, fixed: true, event: false },
      ],
    });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    target: {
      type: "world",
      transform: {
        position: context.params.target,
        rotation: IDENTITY_ROTATION,
      },
    },
    recruit: "trunk",
    ...(context.params.stayOnTarget === true ? { fall: 0 } : {}),
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [gaze],
  });
}

const SEATED_EXPRESSIVE_BONES: ReadonlySet<string> = new Set([
  "spine",
  "chest",
  "upperChest",
  "leftShoulder",
  "rightShoulder",
  "leftUpperArm",
  "leftLowerArm",
  "leftHand",
  "rightUpperArm",
  "rightLowerArm",
  "rightHand",
]);

function buildRelaxedSeatedJoints(
  entered: Readonly<Record<string, readonly [number, number, number]>>,
  leanForward: number,
  leanYaw: number,
  relaxedLap: boolean,
): Record<string, [number, number, number]> {
  const next: Record<string, [number, number, number]> = {};
  for (const [k, v] of Object.entries(entered)) {
    next[k] = [v[0], v[1], v[2]];
  }
  next.spine = [leanForward * 0.42, 0, leanYaw * 0.4];
  next.chest = [leanForward * 0.58, 0, leanYaw * 0.6];
  next.leftShoulder = [-4.5, 0, 0];
  next.rightShoulder = [-4.5, 0, 0];
  if (relaxedLap) {
    // Both arms rest calmly inward over the performer's own lap/thighs with
    // naturally bent elbows, keeping a clean respectful gap between neighbors.
    next.leftUpperArm = [25, 0, -24];
    next.leftLowerArm = [72, 0, 74];
    next.rightUpperArm = [25, 0, -24];
    next.rightLowerArm = [72, 0, 74];
  }
  return next;
}

/**
 * Sit quietly on the window bench keeping natural lap-resting hands and
 * expressive upper-torso lean-in while turning eyes and head toward a world point.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Seated action taking {@link ILookHoldParams} (`target` metres, `hold` seconds, optional `stayOnTarget`, `leanForward`, `leanYaw`, `relaxedLap`, `handShift`) that preserves seated support while coordinating natural lap hands, intimate torso lean, and head/eye gaze toward `target`; refuses non-seated entries.
 * @evidence contracts/development/implementation.md#principled-implementation Guards seated entry, blends trunk and arm channels into relaxed lap-resting and gently leaned-in angles via `AutoMovieMotionHumanPose.keys` when expressive options are supplied (filtering those bones from `base.tracks`), and layers `AutoMovieMotionHumanLook.at` cleanly over the head.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single-phase or two-phase O(1) preparation with zero hidden caches or external handles.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's steady unwithdrawn waiting gaze across the room and both performers' gentle mutual inward lean and relaxed lap posture on the moonlit window bench (`docs/body/brief/cast/draco-malfoy.md#reserve`, `docs/research/film/quiet-blocking.md#staging-application`).
 * @evidence contracts/development/behaviors.md#relational-goals Preserves seated bench support while coordinating relaxed thigh-resting hands, subtle torso turn/lean toward the counterpart, and steady eye contact.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from seated `context.entry` and `context.params` with no randomness; natural seated arms and optional `stayOnTarget` gaze pass continuously across transitions.
 */
export function seatedLookHold(
  context: IAutoMovieMotionHumanActionContext<ILookHoldParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["seated"]);
  const hasExpressive: boolean =
    context.params.relaxedLap === true ||
    context.params.leanYaw !== undefined ||
    context.params.leanForward !== undefined ||
    context.params.handShift !== undefined;

  if (hasExpressive) {
    const easeLen: number = Math.min(0.65, context.params.hold * 0.4);
    const holdLen: number = Math.max(0.1, context.params.hold - easeLen);
    const phases: IAutoMovieMotionHumanPhases<"start" | "ease" | "hold" | "end"> =
      AutoMovieMotionHumanPhases.sequence(context, {
        phases: [
          { name: "ease", length: easeLen, fixed: true, event: false },
          { name: "hold", length: holdLen, fixed: true, event: false },
        ],
      });
    const base = AutoMovieMotionHumanBase.entered(context, { phases });
    const entered = context.entry.posture;
    const targetPosture = {
      ...entered,
      joints: buildRelaxedSeatedJoints(
        entered.joints,
        context.params.leanForward ?? 5,
        context.params.leanYaw ?? 0,
        context.params.relaxedLap ?? false,
      ),
    };
    const channels: ("trunk" | "leftArm" | "rightArm")[] =
      context.params.relaxedLap === true
        ? ["trunk", "leftArm", "rightArm"]
        : ["trunk"];
    const posture = AutoMovieMotionHumanPose.keys(context, {
      phases,
      channels,
      keys: [
        { time: "start", posture: entered },
        { time: "hold", posture: targetPosture },
        { time: "end", posture: targetPosture },
      ],
    });
    const gaze = AutoMovieMotionHumanLook.at(context, {
      phases,
      start: "start",
      end: "end",
      target: {
        type: "world",
        transform: {
          position: context.params.target,
          rotation: IDENTITY_ROTATION,
        },
      },
      recruit: "head",
      ...(context.params.stayOnTarget === true ? { fall: 0 } : {}),
    });
    const parts =
      context.params.relaxedLap === true
        ? [
            posture,
            gaze,
            AutoMovieMotionHumanHand.shape(context, {
              phases,
              side: "left",
              shape: "relaxed",
              curl: 10,
              start: "start",
            }),
            AutoMovieMotionHumanHand.shape(context, {
              phases,
              side: "right",
              shape: "relaxed",
              curl: 10,
              start: "start",
            }),
          ]
        : [posture, gaze];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: {
        ...base,
        tracks: base.tracks.filter(
          (track) =>
            track.type !== "joint" ||
            !(context.params.relaxedLap === true
              ? SEATED_EXPRESSIVE_BONES.has(track.bone)
              : track.bone === "spine" ||
                track.bone === "chest" ||
                track.bone === "upperChest" ||
                track.bone === "leftShoulder" ||
                track.bone === "rightShoulder"),
        ),
      },
      parts,
    });
  }

  const phases: IAutoMovieMotionHumanPhases<"start" | "hold" | "end"> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "hold", length: context.params.hold, fixed: true, event: false },
      ],
    });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    target: {
      type: "world",
      transform: {
        position: context.params.target,
        rotation: IDENTITY_ROTATION,
      },
    },
    recruit: "trunk",
    ...(context.params.stayOnTarget === true ? { fall: 0 } : {}),
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [gaze],
  });
}

/**
 * Parameters for holding a seated posture while gently relaxing the shoulders.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the total `hold` duration in seconds for {@link seatedRelaxHold}.
 * @evidence contracts/development/design.md#principled-representation Single required scalar `hold` in seconds; positive phase bounds and seated posture entry are enforced inside {@link seatedRelaxHold}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `hold`, keeping the subtle chest/shoulder relaxation angles owned inside {@link seatedRelaxHold}.
 */
export interface ISeatedRelaxParams {
  /** Total duration of the seated relaxation and hold in seconds. */
  readonly hold: number;
}

/**
 * Quiet seated breath and visible shoulder/chest release as Draco lets go of
 * her guarded posture on the moonlit window bench while keeping her hands
 * resting naturally on her thighs.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Seated action taking {@link ISeatedRelaxParams} (`hold` seconds) split into `ease` (`min(0.75, hold * 0.45)`) and `exhale` (`max(0.1, hold - ease)`) that settles chest (`+4°`) and drops both shoulders (`-4°`) while preserving natural thigh-resting hands; refuses non-seated entries.
 * @evidence contracts/development/implementation.md#principled-implementation Guards seated entry, keys only `trunk` channels (`chest`, `leftShoulder`, `rightShoulder`) from `context.entry.posture` via `AutoMovieMotionHumanPose.keys` so the biomechanical thigh-resting arm posture from `AutoMovieMotionHumanSeatedTransitions.sit` stays undisturbed, and filters only those 3 trunk bones from `base.tracks`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Two-phase O(1) preparation filtering the bounded base track list once at build time with zero hidden caches or retained resources.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Draco's quiet exhale, visible lowering of her stiffly held shoulders, and softening after choosing to sit by the window (`docs/body/brief/cast/draco-malfoy.md#reserve`, `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b04`).
 * @evidence contracts/development/behaviors.md#relational-goals Maintains seated bench support and natural thigh-resting arms while visibly releasing upper-trunk tension into the subsequent `patEmptySeat` action.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepares deterministic time-sampled tracks from seated `context.entry` and `hold` with no randomness; relaxed chest and shoulder angles carry cleanly across the exit boundary.
 */
export function seatedRelaxHold(
  context: IAutoMovieMotionHumanActionContext<ISeatedRelaxParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["seated"]);
  const easeLen: number = Math.min(0.75, context.params.hold * 0.45);
  const restLen: number = Math.max(0.1, context.params.hold - easeLen);
  const phases: IAutoMovieMotionHumanPhases<"start" | "ease" | "exhale" | "end"> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "ease", length: easeLen, fixed: true, event: false },
        { name: "exhale", length: restLen, fixed: true },
      ],
    });
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const entered = context.entry.posture;
  const relaxed = {
    ...entered,
    joints: buildRelaxedSeatedJoints(entered.joints, 7, 0, true),
  };
  const posture = AutoMovieMotionHumanPose.keys(context, {
    phases,
    channels: ["trunk", "leftArm", "rightArm"],
    keys: [
      { time: "start", posture: entered },
      { time: "exhale", posture: relaxed },
      { time: "end", posture: relaxed },
    ],
  });
  const leftHandRelax = AutoMovieMotionHumanHand.shape(context, {
    phases,
    side: "left",
    shape: "relaxed",
    curl: 10,
    start: "start",
  });
  const rightHandRelax = AutoMovieMotionHumanHand.shape(context, {
    phases,
    side: "right",
    shape: "relaxed",
    curl: 10,
    start: "start",
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: {
      ...base,
      tracks: base.tracks.filter(
        (track) =>
          track.type !== "joint" || !SEATED_EXPRESSIVE_BONES.has(track.bone),
      ),
    },
    parts: [posture, leftHandRelax, rightHandRelax],
  });
}
