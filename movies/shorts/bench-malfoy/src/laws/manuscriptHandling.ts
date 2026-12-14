import type {
  AutoMovieHumanSide,
  IAutoMovieMotionError,
  IAutoMovieMotionFrameTarget,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieResult,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanReach,
  AutoMovieMotionHumanTrunk,
} from "@automovie/motions";

const IDENTITY_ROTATION = { x: 0, y: 0, z: 0, w: 1 } as const;

type PreparedResult = IAutoMovieResult<
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanPrepared | null
>;

function failPrepared(
  failure: IAutoMovieResult.IFailure<unknown, IAutoMovieMotionError>,
): PreparedResult {
  return {
    success: false,
    value: null,
    errors: failure.errors,
    ...(failure.warnings !== undefined ? { warnings: failure.warnings } : {}),
  };
}

function worldFrame(
  position: IAutoMovieVector3,
  rotation: { x: number; y: number; z: number; w: number } = {
    ...IDENTITY_ROTATION,
  },
): IAutoMovieMotionFrameTarget {
  return {
    type: "world",
    transform: {
      position,
      rotation,
    },
  };
}

/** Parameters for Beat 1: Rowan inspecting the repaired manuscript spine before looking up. */
export interface IInspectManuscriptParams {
  readonly boxCenter: IAutoMovieVector3;
  readonly lookUpSubject: string;
  readonly inspectDuration: number;
  readonly lookUpDuration: number;
}

/**
 * Beat 1 action law: Rowan leans slightly over the open archival box,
 * aligns the repaired spine with both fingertips, then smoothly withdraws
 * his hands, straightens up, and looks warmly toward Draco's face.
 */
export function inspectManuscript(
  context: IAutoMovieMotionHumanActionContext<IInspectManuscriptParams>,
): PreparedResult {
  const { boxCenter, lookUpSubject, inspectDuration, lookUpDuration } =
    context.params;

  // Each phase `name` marks the START of that phase.
  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: 0.45, event: false },
      { name: "touch", length: inspectDuration, still: true },
      { name: "withdraw", length: 0.65 },
      { name: "greet", length: lookUpDuration, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.002,
  });
  if (!base.success) return failPrepared(base);

  const lean = AutoMovieMotionHumanTrunk.lean(context, {
    phases,
    start: "start",
    end: "greet",
    rise: 0.4,
    fall: 0.6,
    toward: { type: "heading", azimuth: 0 },
    angle: 8,
  });
  if (!lean.success) return failPrepared(lean);

  const overLean = AutoMovieMotionHumanAuthoring.over(context, [
    base.value,
    lean.value,
  ]);

  const leftTarget = worldFrame({
    x: boxCenter.x + 0.09,
    y: boxCenter.y + 0.082,
    z: boxCenter.z - 0.03,
  });
  const rightTarget = worldFrame({
    x: boxCenter.x - 0.09,
    y: boxCenter.y + 0.082,
    z: boxCenter.z + 0.01,
  });

  const leftArm = AutoMovieMotionHumanReach.arm(overLean, {
    phases,
    side: "left",
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "left", surface: "indexTip" },
          target: leftTarget,
          align: "contact",
        },
        start: "touch",
        end: "withdraw",
      },
    ],
    start: "start",
    back: "greet",
    shape: "relaxed",
    recourse: ["lean"],
  });
  if (!leftArm.success) return failPrepared(leftArm);

  const rightArm = AutoMovieMotionHumanReach.arm(overLean, {
    phases,
    side: "right",
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side: "right", surface: "indexTip" },
          target: rightTarget,
          align: "contact",
        },
        start: "touch",
        end: "withdraw",
      },
    ],
    start: "start",
    back: "greet",
    shape: "relaxed",
    recourse: ["lean"],
  });
  if (!rightArm.success) return failPrepared(rightArm);

  const lookDown = AutoMovieMotionHumanLook.at(overLean, {
    phases,
    start: "start",
    end: "withdraw",
    rise: 0.3,
    fall: 0.25,
    target: worldFrame({
      x: boxCenter.x,
      y: boxCenter.y + 0.04,
      z: boxCenter.z,
    }),
    recruit: "head",
  });
  if (!lookDown.success) return failPrepared(lookDown);

  const lookUp = AutoMovieMotionHumanLook.at(overLean, {
    phases,
    start: "withdraw",
    end: "end",
    rise: 0.45,
    fall: 0,
    target: { type: "site", entity: lookUpSubject, site: "face" },
    recruit: "head",
  });
  if (!lookUp.success) return failPrepared(lookUp);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [lean, leftArm, rightArm, lookDown, lookUp],
    decisive: "withdraw",
  });
}

/** Parameters for Beat 2: closing the cloth-hinged manuscript box lid cleanly. */
export interface ICloseManuscriptLidParams {
  readonly boxCenter: IAutoMovieVector3;
  readonly side?: AutoMovieHumanSide;
  readonly approach?: number;
  readonly closeSeconds?: number;
  readonly recover?: number;
}

/**
 * Beat 2 action law: Rowan smoothly brings one hand to the raised cloth-hinged
 * lid edge and lowers it flush onto the archival box, then withdraws his hand.
 */
export function closeManuscriptLid(
  context: IAutoMovieMotionHumanActionContext<ICloseManuscriptLidParams>,
): PreparedResult {
  const {
    boxCenter,
    side = "right",
    approach = 0.45,
    closeSeconds = 0.85,
    recover = 0.45,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: approach, event: false },
      { name: "lidEdge", length: closeSeconds * 0.5 },
      { name: "lidMid", length: closeSeconds * 0.5, event: false },
      { name: "lidClosed", length: 0.1, still: true },
      { name: "recover", length: recover },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.002,
  });
  if (!base.success) return failPrepared(base);

  const xOff = side === "right" ? -0.05 : 0.05;
  const openEdge = worldFrame({
    x: boxCenter.x + xOff,
    y: boxCenter.y + 0.255,
    z: boxCenter.z - 0.075,
  });
  const midEdge = worldFrame({
    x: boxCenter.x + xOff,
    y: boxCenter.y + 0.205,
    z: boxCenter.z + 0.04,
  });
  const closedEdge = worldFrame({
    x: boxCenter.x + xOff,
    y: boxCenter.y + 0.088,
    z: boxCenter.z + 0.075,
  });

  const arm = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side,
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: openEdge,
          align: "contact",
        },
        start: "lidEdge",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: midEdge,
          align: "contact",
        },
        start: "lidMid",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: closedEdge,
          align: "contact",
        },
        start: "lidClosed",
        end: "recover",
      },
    ],
    start: "start",
    back: "end",
    shape: "flat",
    recourse: ["lean"],
  });
  if (!arm.success) return failPrepared(arm);

  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.25,
    fall: 0.25,
    target: worldFrame({
      x: boxCenter.x,
      y: boxCenter.y + 0.08,
      z: boxCenter.z,
    }),
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [arm, gaze],
    decisive: "lidClosed",
  });
}

/** Parameters for two-hand level horizontal slide & placement across the conservation desk. */
export interface ITwoHandSlideManuscriptParams {
  readonly prop: string;
  readonly leftSite: string;
  readonly rightSite: string;
  readonly from: IAutoMovieVector3;
  readonly to: IAutoMovieVector3;
  readonly approach?: number;
  readonly moveSeconds?: number;
  readonly releaseSeconds?: number;
  readonly recoverSeconds?: number;
}

/**
 * Beat 2 action law: Rowan hooks both hands onto the box's side handles,
 * glides the manuscript box level across the conservation desk to Draco's side,
 * sets it flat down, and immediately withdraws both hands cleanly.
 */
export function twoHandSlideManuscript(
  context: IAutoMovieMotionHumanActionContext<ITwoHandSlideManuscriptParams>,
): PreparedResult {
  const {
    prop,
    leftSite,
    rightSite,
    from,
    to,
    approach = 0.55,
    moveSeconds = 1.05,
    releaseSeconds = 0.25,
    recoverSeconds = 0.55,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: approach, event: false },
      { name: "grip", length: moveSeconds * 0.5 },
      { name: "glideMid", length: moveSeconds * 0.5, event: false },
      { name: "placed", length: releaseSeconds, still: true },
      { name: "release", length: recoverSeconds },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.002,
  });
  if (!base.success) return failPrepared(base);

  // Gentle ergonomic forward lean across the desk so full-width handoff stays effortlessly inside arm reach
  const lean = AutoMovieMotionHumanTrunk.lean(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.45,
    fall: 0.45,
    toward: { type: "heading", azimuth: 0 },
    angle: 14,
  });
  if (!lean.success) return failPrepared(lean);

  const overLean = AutoMovieMotionHumanAuthoring.over(context, [
    base.value,
    lean.value,
  ]);

  const midPos: IAutoMovieVector3 = {
    x: (from.x + to.x) * 0.5,
    y: Math.max(from.y, to.y) + 0.016,
    z: (from.z + to.z) * 0.5,
  };

  const hookFreedom = {
    type: "hook" as const,
    axis: { x: 0, y: 0, z: 1 },
    across: { x: 0, y: -1, z: 0 },
    diagonal: 45,
  };

  const share = AutoMovieMotionHumanCustody.share(overLean, {
    phases,
    prop,
    holders: [
      { side: "left", site: leftSite, start: "grip", end: "release", freedom: hookFreedom },
      { side: "right", site: rightSite, start: "grip", end: "release", freedom: hookFreedom },
    ],
    frame: {
      type: "world",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { ...IDENTITY_ROTATION },
      },
    },
    orientation: "upright",
    path: [
      { time: "grip", pose: { position: from, rotation: { ...IDENTITY_ROTATION } } },
      { time: "glideMid", pose: { position: midPos, rotation: { ...IDENTITY_ROTATION } } },
      { time: "placed", pose: { position: to, rotation: { ...IDENTITY_ROTATION } } },
      { time: "release", pose: { position: to, rotation: { ...IDENTITY_ROTATION } } },
    ],
    recourse: ["lean"],
  });
  if (!share.success) return failPrepared(share);

  const gaze = AutoMovieMotionHumanLook.at(overLean, {
    phases,
    start: "start",
    end: "release",
    rise: 0.25,
    fall: 0.25,
    target: worldFrame({ x: to.x, y: to.y + 0.05, z: to.z }),
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [lean, share, gaze],
    decisive: "placed",
  });
}

/** Parameters for Draco lifting the manuscript box level with both hands and retaining custody. */
export interface ITwoHandLiftManuscriptParams {
  readonly prop: string;
  readonly leftSite: string;
  readonly rightSite: string;
  readonly from: IAutoMovieVector3;
  readonly to: IAutoMovieVector3;
  readonly approach?: number;
  readonly liftSeconds?: number;
}

/**
 * Beat 2 action law: Draco hooks both hands on `receiverLeft`/`receiverRight`,
 * lifts the manuscript box smoothly and level to balanced waist carry height,
 * and retains both grips for the subsequent turn and carry.
 */
export function twoHandLiftManuscript(
  context: IAutoMovieMotionHumanActionContext<ITwoHandLiftManuscriptParams>,
): PreparedResult {
  const {
    prop,
    leftSite,
    rightSite,
    from,
    to,
    approach = 0.55,
    liftSeconds = 0.85,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: approach, event: false },
      { name: "grip", length: liftSeconds },
      { name: "lifted", length: 0.15, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.002,
  });
  if (!base.success) return failPrepared(base);

  const hookFreedom = {
    type: "hook" as const,
    axis: { x: 0, y: 0, z: 1 },
    across: { x: 0, y: -1, z: 0 },
    diagonal: 45,
  };

  const share = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base.value]),
    {
      phases,
      prop,
      holders: [
        { side: "left", site: leftSite, start: "grip", freedom: hookFreedom },
        { side: "right", site: rightSite, start: "grip", freedom: hookFreedom },
      ],
    frame: {
      type: "world",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { ...IDENTITY_ROTATION },
      },
    },
    orientation: "upright",
    path: [
      { time: "grip", pose: { position: from, rotation: { ...IDENTITY_ROTATION } } },
      { time: "lifted", pose: { position: to, rotation: { ...IDENTITY_ROTATION } } },
    ],
    recourse: ["lean"],
  });
  if (!share.success) return failPrepared(share);

  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.25,
    fall: 0.2,
    target: worldFrame({ x: from.x, y: from.y + 0.06, z: from.z }),
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [share, gaze],
    decisive: "lifted",
  });
}

/** Parameters for Draco setting the carried manuscript box flat onto the side table and releasing both hands. */
export interface ITwoHandSetDownManuscriptParams {
  readonly prop: string;
  readonly leftSite: string;
  readonly rightSite: string;
  readonly to: IAutoMovieRigidTransform;
  readonly lowerSeconds?: number;
  readonly releaseSeconds?: number;
  readonly recoverSeconds?: number;
}

/**
 * Beat 4 action law: Entering with both hands holding the manuscript box,
 * Draco lowers it smoothly and flat onto the wooden side table, opens her
 * fingers cleanly, and withdraws both arms completely.
 */
export function twoHandSetDownManuscript(
  context: IAutoMovieMotionHumanActionContext<ITwoHandSetDownManuscriptParams>,
): PreparedResult {
  const {
    prop,
    leftSite,
    rightSite,
    to,
    lowerSeconds = 0.85,
    releaseSeconds = 0.25,
    recoverSeconds = 0.55,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "lower", length: lowerSeconds, event: false },
      { name: "placed", length: releaseSeconds, still: true },
      { name: "release", length: recoverSeconds },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.002,
  });
  if (!base.success) return failPrepared(base);

  const hookFreedom = {
    type: "hook" as const,
    axis: { x: 0, y: 0, z: 1 },
    across: { x: 0, y: -1, z: 0 },
    diagonal: 45,
  };

  const share = AutoMovieMotionHumanCustody.share(
    AutoMovieMotionHumanAuthoring.over(context, [base.value]),
    {
      phases,
      prop,
      holders: [
        { side: "left", site: leftSite, end: "release", freedom: hookFreedom },
        { side: "right", site: rightSite, end: "release", freedom: hookFreedom },
      ],
    frame: {
      type: "world",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { ...IDENTITY_ROTATION },
      },
    },
    orientation: "upright",
    path: [
      { time: "placed", pose: to },
      { time: "release", pose: to },
    ],
    recourse: ["lean"],
  });
  if (!share.success) return failPrepared(share);

  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "release",
    rise: 0.25,
    fall: 0.25,
    target: worldFrame({
      x: to.position.x,
      y: to.position.y + 0.05,
      z: to.position.z,
    }),
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [share, gaze],
    decisive: "placed",
  });
}

/** Parameters for Beat 3: Draco's natural over-the-shoulder parting glance & threshold decision. */
export interface IPartingGlanceParams {
  readonly partnerSubject: string;
  readonly doorwayPoint: IAutoMovieVector3;
  readonly benchPoint: IAutoMovieVector3;
  readonly glanceDuration: number;
  readonly doorwayCheckDuration: number;
  readonly benchDecideDuration: number;
}

/**
 * Beat 3–4a action law: At the golden doorway edge while holding the manuscript
 * box level, Draco casts an over-the-shoulder parting glance catching Rowan's
 * eye, then pauses on the warm-gold / cool-silver boundary looking from the
 * open corridor toward the moonlit bench before choosing to stay.
 */
export function partingGlance(
  context: IAutoMovieMotionHumanActionContext<IPartingGlanceParams>,
): PreparedResult {
  const {
    partnerSubject,
    doorwayPoint,
    benchPoint,
    glanceDuration,
    doorwayCheckDuration,
    benchDecideDuration,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "glance", length: glanceDuration, still: true },
      { name: "doorwayCheck", length: doorwayCheckDuration, still: true },
      { name: "benchDecide", length: benchDecideDuration, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.003,
  });
  if (!base.success) return failPrepared(base);

  // Natural over-the-shoulder glance back at Rowan from start -> doorwayCheck
  const lookRowan = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "doorwayCheck",
    rise: 0.45,
    fall: 0.35,
    target: { type: "site", entity: partnerSubject, site: "face" },
    recruit: "trunk",
  });
  if (!lookRowan.success) return failPrepared(lookRowan);

  // Threshold check out toward the open golden corridor doorway
  const lookDoorway = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "doorwayCheck",
    end: "benchDecide",
    rise: 0.3,
    fall: 0.25,
    target: worldFrame(doorwayPoint),
    recruit: "head",
  });
  if (!lookDoorway.success) return failPrepared(lookDoorway);

  // Clear shift of gaze toward the cool moonlit bench
  const lookBench = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "benchDecide",
    end: "end",
    rise: 0.4,
    fall: 0,
    target: worldFrame(benchPoint),
    recruit: "head",
  });
  if (!lookBench.success) return failPrepared(lookBench);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [lookRowan, lookDoorway, lookBench],
    decisive: "doorwayCheck",
  });
}

/** Parameters for Beat 3: Rowan's calm, low open-palm invitation toward the moonlit bench. */
export interface IInviteBenchGestureParams {
  readonly benchPoint: IAutoMovieVector3;
  readonly partnerSubject: string;
  readonly palmTarget: IAutoMovieVector3;
  readonly side?: AutoMovieHumanSide;
  readonly hold?: number;
}

/**
 * Beat 3 action law: Catching Draco's parting glance, Rowan keeps warm eye
 * contact and makes a low, unhurried open-palm gesture inviting her toward
 * the moonlit window bench, with natural relaxed shoulder/elbow geometry.
 */
export function inviteBenchGesture(
  context: IAutoMovieMotionHumanActionContext<IInviteBenchGestureParams>,
): PreparedResult {
  const {
    partnerSubject,
    palmTarget,
    side = "right",
    hold = 1.15,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: 0.55, event: false },
      { name: "open", length: hold, still: true },
      { name: "relax", length: 0.65 },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.003,
  });
  if (!base.success) return failPrepared(base);

  const inviteFrame = worldFrame(palmTarget, {
    x: 0.9239,
    y: 0,
    z: 0,
    w: 0.3827,
  });

  const arm = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side,
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: inviteFrame,
          align: "contact",
        },
        start: "open",
        end: "relax",
      },
    ],
    start: "start",
    back: "end",
    shape: "flat",
  });
  if (!arm.success) return failPrepared(arm);

  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.35,
    fall: 0,
    target: { type: "site", entity: partnerSubject, site: "face" },
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [arm, gaze],
    decisive: "open",
  });
}

/** Parameters for Beat 5: Draco glancing at box -> empty seat -> two clear open-palm pats -> expectant gaze & head tilt. */
export interface IPatBenchSeatParams {
  readonly boxPoint: IAutoMovieVector3;
  readonly seatPatPoint: IAutoMovieVector3;
  readonly partnerSubject: string;
  readonly side?: AutoMovieHumanSide;
  readonly boxGlanceSeconds?: number;
  readonly gazeHoldSeconds?: number;
}

/**
 * Beat 5 action law: Seated on the moonlit bench, Draco looks briefly at the
 * closed box, turns intentionally to the empty wooden seat beside her, makes
 * **two light, deliberate open-palm pats** on the wood, and lifts a clear,
 * expectant gaze with a subtle head tilt straight across to Rowan.
 */
export function patBenchSeat(
  context: IAutoMovieMotionHumanActionContext<IPatBenchSeatParams>,
): PreparedResult {
  const {
    boxPoint,
    seatPatPoint,
    partnerSubject,
    side = "right",
    boxGlanceSeconds = 0.95,
    gazeHoldSeconds = 2.4,
  } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "boxGlance", length: boxGlanceSeconds, still: true },
      { name: "boxDone", length: 0.45 },
      { name: "hover1", length: 0.24 },
      { name: "pat1", length: 0.28 },
      { name: "lift", length: 0.24 },
      { name: "pat2", length: 0.16, still: true },
      { name: "patSettle", length: 0.55 },
      { name: "handBack", length: gazeHoldSeconds, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.seat(context, { phases });
  if (!base.success) return failPrepared(base);

  const patContact = worldFrame(seatPatPoint, { ...IDENTITY_ROTATION });
  const patHover = worldFrame(
    { x: seatPatPoint.x, y: seatPatPoint.y + 0.095, z: seatPatPoint.z },
    { ...IDENTITY_ROTATION },
  );

  const patArm = AutoMovieMotionHumanReach.arm(context, {
    phases,
    side,
    stages: [
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: patHover,
          align: "contact",
        },
        start: "hover1",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: patContact,
          align: "contact",
        },
        start: "pat1",
        touch: true,
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: patHover,
          align: "contact",
        },
        start: "lift",
      },
      {
        type: "goal",
        goal: {
          effector: { type: "hand", side, surface: "palm" },
          target: patContact,
          align: "contact",
        },
        start: "pat2",
        end: "patSettle",
        touch: true,
      },
    ],
    start: "boxDone",
    back: "handBack",
    shape: "flat",
  });
  if (!patArm.success) return failPrepared(patArm);

  const lookBox = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "boxDone",
    rise: 0.25,
    fall: 0.2,
    target: worldFrame(boxPoint),
    recruit: "head",
  });
  if (!lookBox.success) return failPrepared(lookBox);

  const lookSeat = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "boxDone",
    end: "patSettle",
    rise: 0.25,
    fall: 0.2,
    target: worldFrame(seatPatPoint),
    recruit: "head",
  });
  if (!lookSeat.success) return failPrepared(lookSeat);

  const lookRowan = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "patSettle",
    end: "end",
    rise: 0.45,
    fall: 0,
    target: { type: "site", entity: partnerSubject, site: "face" },
    recruit: "head",
  });
  if (!lookRowan.success) return failPrepared(lookRowan);

  const tilt = AutoMovieMotionHumanLook.tilt(context, {
    phases,
    start: "handBack",
    end: "end",
    rise: 0.45,
    fall: 0,
    roll: 7,
  });
  if (!tilt.success) return failPrepared(tilt);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [patArm, lookBox, lookSeat, lookRowan, tilt],
    decisive: "pat1",
  });
}

/** Parameters for Beat 6: Serene seated togetherness with gentle 15–20 deg inward torso angle & mutual gaze. */
export interface ISeatedTogetherHoldParams {
  readonly partnerSubject: string;
  readonly torsoYawDegrees: number;
  readonly headTiltDegrees: number;
  readonly duration: number;
}

/**
 * Beat 6 action law: Seated side by side on the moonlit bench, gently angles
 * the upper torso ~17 deg inward toward the partner with relaxed arms and
 * warm, steady mutual eye contact (alive under the whole-film breath layer).
 */
export function seatedTogetherHold(
  context: IAutoMovieMotionHumanActionContext<ISeatedTogetherHoldParams>,
): PreparedResult {
  const { partnerSubject, torsoYawDegrees, headTiltDegrees, duration } =
    context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "approach", length: 0.9, event: false },
      { name: "turnIn", length: Math.max(0.5, duration - 0.9), still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.seat(context, { phases });
  if (!base.success) return failPrepared(base);

  const turn = AutoMovieMotionHumanTrunk.turn(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.85,
    fall: 0,
    by: { type: "yaw", degrees: torsoYawDegrees },
  });
  if (!turn.success) return failPrepared(turn);

  const overTurn = AutoMovieMotionHumanAuthoring.over(context, [
    base.value,
    turn.value,
  ]);

  const gaze = AutoMovieMotionHumanLook.at(overTurn, {
    phases,
    start: "start",
    end: "end",
    rise: 0.65,
    fall: 0,
    target: { type: "site", entity: partnerSubject, site: "face" },
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  const tilt = AutoMovieMotionHumanLook.tilt(overTurn, {
    phases,
    start: "turnIn",
    end: "end",
    rise: 0.6,
    fall: 0,
    roll: headTiltDegrees,
  });
  if (!tilt.success) return failPrepared(tilt);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [turn, gaze, tilt],
    decisive: "turnIn",
  });
}

/** Parameters for a gentle seated tracking look (Draco warmly watching Rowan walk across the moonlight). */
export interface ISeatedWatchPartnerParams {
  readonly partnerSubject: string;
  readonly duration: number;
  readonly headTiltDegrees?: number;
}

/**
 * Beat 6a/b action law: Seated on the moonlit bench, keeps relaxed seated
 * posture while warmly tracking the partner walking across the room.
 */
export function seatedWatchPartner(
  context: IAutoMovieMotionHumanActionContext<ISeatedWatchPartnerParams>,
): PreparedResult {
  const { partnerSubject, duration, headTiltDegrees = 4 } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "watch", length: duration * 0.5, still: true },
      { name: "hold", length: duration * 0.5, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.seat(context, { phases });
  if (!base.success) return failPrepared(base);

  const gaze = AutoMovieMotionHumanLook.at(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.4,
    fall: 0,
    target: { type: "site", entity: partnerSubject, site: "face" },
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);

  const tilt = AutoMovieMotionHumanLook.tilt(context, {
    phases,
    start: "start",
    end: "end",
    rise: 0.5,
    fall: 0,
    roll: headTiltDegrees,
  });
  if (!tilt.success) return failPrepared(tilt);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts: [gaze, tilt],
    decisive: "hold",
  });
}

/** Parameters for a living standing gaze-hold (never a dead attention-pose freeze). */
export interface IStandWatchingParams {
  readonly target: IAutoMovieMotionFrameTarget;
  readonly duration: number;
  readonly leanDegrees?: number;
}

/**
 * Living standing posture that tracks a partner or landmark with optional
 * subtle forward engagement lean and natural standing sway.
 */
export function standWatching(
  context: IAutoMovieMotionHumanActionContext<IStandWatchingParams>,
): PreparedResult {
  const { target, duration, leanDegrees = 0 } = context.params;

  const timing = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "watch", length: duration * 0.5, still: true },
      { name: "hold", length: duration * 0.5, still: true },
    ],
  });
  if (!timing.success) return failPrepared(timing);
  const phases = timing.value;

  const base = AutoMovieMotionHumanBase.stand(context, {
    phases,
    sway: 0.004,
  });
  if (!base.success) return failPrepared(base);

  let lookCtx: IAutoMovieMotionHumanActionContext = context;
  const parts = [];

  if (leanDegrees > 0.5) {
    const lean = AutoMovieMotionHumanTrunk.lean(context, {
      phases,
      start: "start",
      end: "end",
      rise: 0.6,
      fall: 0.5,
      toward: { type: "heading", azimuth: 0 },
      angle: leanDegrees,
    });
    if (!lean.success) return failPrepared(lean);
    parts.push(lean);
    lookCtx = AutoMovieMotionHumanAuthoring.over(context, [
      base.value,
      lean.value,
    ]);
  }

  const gaze = AutoMovieMotionHumanLook.at(lookCtx, {
    phases,
    start: "start",
    end: "end",
    rise: 0.4,
    fall: 0,
    target,
    recruit: "head",
  });
  if (!gaze.success) return failPrepared(gaze);
  parts.push(gaze);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts,
    decisive: "hold",
  });
}
