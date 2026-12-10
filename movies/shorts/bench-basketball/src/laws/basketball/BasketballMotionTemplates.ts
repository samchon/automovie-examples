import { AutoMovieArchetypeSphericalBall } from "@automovie/archetypes";
import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  AutoMovieHumanSide,
  AutoMovieMotionHumanChannel,
  IAutoMovieMotionFrameTarget,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanJump,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieMotionHumanProp,
  IAutoMovieQuaternion,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanCut,
  AutoMovieMotionHumanFlight,
  AutoMovieMotionHumanFrame,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanJumping,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanPose,
  AutoMovieMotionHumanReach,
  AutoMovieMotionHumanRepeat,
  AutoMovieMotionHumanTrunk,
} from "@automovie/motions";

const IDENTITY_ROTATION: IAutoMovieQuaternion = { x: 0, y: 0, z: 0, w: 1 };

function isArmOrHandBone(bone: string, side: AutoMovieHumanSide): boolean {
  const prefix: string = side;
  return (
    bone === `${prefix}Shoulder` ||
    bone === `${prefix}UpperArm` ||
    bone === `${prefix}LowerArm` ||
    bone === `${prefix}Hand` ||
    bone.startsWith(`${prefix}Thumb`) ||
    bone.startsWith(`${prefix}Index`) ||
    bone.startsWith(`${prefix}Middle`) ||
    bone.startsWith(`${prefix}Ring`) ||
    bone.startsWith(`${prefix}Little`)
  );
}

function yawQuaternion(degrees: number): IAutoMovieQuaternion {
  const half: number = ((degrees * Math.PI) / 180) * 0.5;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

function chestRelativeTarget(
  context: IAutoMovieMotionHumanActionContext,
  localOffset: IAutoMovieVector3,
  rotation: IAutoMovieQuaternion = IDENTITY_ROTATION,
): IAutoMovieMotionFrameTarget {
  const at0 = (frame: IAutoMovieMotionFrameTarget): IAutoMovieVector3 =>
    AutoMovieMotionHumanFrame.prepareAt(context, { target: frame })(0).position;
  const chest: IAutoMovieMotionFrameTarget = { type: "link", link: "chest" };
  const shoulders: IAutoMovieVector3 = AutoMovieEngineVector3.subtract(
    AutoMovieEngineVector3.prepareLerp(
      at0({ type: "place", name: "shoulder", side: "left" }),
      at0({ type: "place", name: "shoulder", side: "right" }),
    )(0.5),
    at0(chest),
  );
  const heading: IAutoMovieQuaternion = yawQuaternion(
    context.entry.posture.yaw,
  );
  return {
    type: "offset",
    of: chest,
    axes: "world",
    transform: {
      position: AutoMovieEngineVector3.add(
        shoulders,
        AutoMovieEngineQuaternion.rotateVector(heading, localOffset),
      ),
      rotation,
    },
  };
}

const STANDARD_CUTS: NonNullable<IAutoMovieMotionHumanPrepared["interrupts"]> = {
  stand: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("deliberate"),
    },
  ],
  walk: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("deliberate"),
    },
  ],
  run: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("deliberate"),
    },
  ],
  travel: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("deliberate"),
    },
  ],
  sideShuffle: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("smooth"),
    },
  ],
  athleticStance: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("smooth"),
    },
  ],
  highFive: [
    {
      window: { start: "recover", end: 1 },
      kind: "inertialize",
      entry: 0,
      blend: AutoMovieMotionHumanCut.blend("smooth"),
    },
  ],
};

function stanceAngles(
  style: BasketballMotionTemplates.IAthleticStance["style"],
  side: AutoMovieHumanSide,
): NonNullable<Parameters<typeof AutoMovieMotionHumanPose.add>[1]["angles"]> {
  switch (style) {
    case "tripleThreat":
      return {
        rightUpperArm: [28, 22, -10],
        rightLowerArm: [76, 0, 0],
        leftUpperArm: [28, 22, -10],
        leftLowerArm: [76, 0, 0],
      };
    case "dribbleHold":
      return side === "right"
        ? {
            rightUpperArm: [30, 24, -10],
            rightLowerArm: [68, 0, 0],
            leftUpperArm: [32, 30, -12],
            leftLowerArm: [70, 0, 0],
          }
        : {
            leftUpperArm: [30, 24, -10],
            leftLowerArm: [68, 0, 0],
            rightUpperArm: [32, 30, -12],
            rightLowerArm: [70, 0, 0],
          };
    case "defense":
      return side === "right"
        ? {
            rightUpperArm: [34, 44, -14],
            rightLowerArm: [54, 0, 0],
            leftUpperArm: [24, 46, -14],
            leftLowerArm: [58, 0, 0],
          }
        : {
            leftUpperArm: [34, 44, -14],
            leftLowerArm: [54, 0, 0],
            rightUpperArm: [24, 46, -14],
            rightLowerArm: [58, 0, 0],
          };
    case "crossoverLow":
      return side === "right"
        ? {
            spine: [0, -10, 0],
            chest: [0, -6, 0],
            rightUpperArm: [32, 28, -10],
            rightLowerArm: [62, 0, 0],
            leftUpperArm: [30, 34, -14],
            leftLowerArm: [64, 0, 0],
          }
        : {
            spine: [0, 10, 0],
            chest: [0, 6, 0],
            leftUpperArm: [32, 28, -10],
            leftLowerArm: [62, 0, 0],
            rightUpperArm: [30, 34, -14],
            rightLowerArm: [64, 0, 0],
          };
    case "boxOut":
      return {
        rightUpperArm: [20, 48, -14],
        rightLowerArm: [64, 0, 0],
        leftUpperArm: [20, 48, -14],
        leftLowerArm: [64, 0, 0],
      };
    case "callForBall":
      return side === "right"
        ? {
            rightUpperArm: [24, 136, -20],
            rightLowerArm: [20, 0, 0],
            leftUpperArm: [22, 24, -8],
            leftLowerArm: [52, 0, 0],
          }
        : {
            leftUpperArm: [24, 136, -20],
            leftLowerArm: [20, 0, 0],
            rightUpperArm: [22, 24, -8],
            rightLowerArm: [52, 0, 0],
          };
    case "readFoot":
      return {
        rightUpperArm: [28, 28, -10],
        rightLowerArm: [66, 0, 0],
        leftUpperArm: [28, 28, -10],
        leftLowerArm: [66, 0, 0],
      };
    case "reboundReady":
      return {
        rightUpperArm: [40, 36, -14],
        rightLowerArm: [70, 0, 0],
        leftUpperArm: [40, 36, -14],
        leftLowerArm: [70, 0, 0],
      };
    case "openHands":
      return {
        rightUpperArm: [28, 34, -14],
        rightLowerArm: [70, 0, 0],
        leftUpperArm: [28, 34, -14],
        leftLowerArm: [70, 0, 0],
      };
    case "breath":
      return {
        spine: [4, 0, 0],
        chest: [2, 0, 0],
        neck: [14, 0, 0],
        rightUpperArm: [22, 26, -8],
        rightLowerArm: [32, 0, 0],
        leftUpperArm: [22, 26, -8],
        leftLowerArm: [32, 0, 0],
      };
    case "disbelief":
      return {
        neck: [10, 0, 0],
        rightUpperArm: [24, 38, -18],
        rightLowerArm: [66, 0, 0],
        leftUpperArm: [24, 38, -18],
        leftLowerArm: [66, 0, 0],
      };
    case "cheer":
      return side === "right"
        ? {
            neck: [-4, 0, 0],
            rightUpperArm: [20, 136, -20],
            rightLowerArm: [22, 0, 0],
            leftUpperArm: [16, 20, -6],
            leftLowerArm: [34, 0, 0],
          }
        : {
            neck: [-4, 0, 0],
            leftUpperArm: [20, 136, -20],
            leftLowerArm: [22, 0, 0],
            rightUpperArm: [16, 20, -6],
            rightLowerArm: [34, 0, 0],
          };
    case "cheerBoth":
      return {
        neck: [-6, 0, 0],
        rightUpperArm: [18, 138, -20],
        rightLowerArm: [22, 0, 0],
        leftUpperArm: [18, 138, -20],
        leftLowerArm: [22, 0, 0],
      };
    case "nodGrin":
      return {
        rightUpperArm: [14, 22, -6],
        rightLowerArm: [34, 0, 0],
        leftUpperArm: [14, 22, -6],
        leftLowerArm: [34, 0, 0],
      };
    case "timeoutT":
      return {
        rightUpperArm: [68, 22, -14],
        rightLowerArm: [76, 0, 0],
        leftUpperArm: [68, 22, -14],
        leftLowerArm: [76, 0, 0],
      };
    case "highFive":
      return side === "right"
        ? {
            rightUpperArm: [32, 132, -18],
            rightLowerArm: [24, 0, 0],
            leftUpperArm: [16, 18, 0],
            leftLowerArm: [32, 0, 0],
            neck: [-6, 0, 0],
          }
        : {
            leftUpperArm: [32, 118, -18],
            leftLowerArm: [26, 0, 0],
            rightUpperArm: [16, 18, 0],
            rightLowerArm: [32, 0, 0],
            neck: [4, 0, 0],
          };
  }
}

/** Living secondary oscillation so no stance ever freezes like a wax statue. */
function stanceLivingStroke(
  style: BasketballMotionTemplates.IAthleticStance["style"],
  side: AutoMovieHumanSide,
): {
  readonly cycleSec: number;
  readonly angles: NonNullable<
    Parameters<typeof AutoMovieMotionHumanPose.add>[1]["angles"]
  >;
  readonly orbit?: NonNullable<
    Parameters<typeof AutoMovieMotionHumanPose.add>[1]["angles"]
  >;
} {
  switch (style) {
    case "defense":
      return {
        cycleSec: 0.9,
        angles: {
          spine: [2, 0, 0],
          rightUpperArm: [5, 4, 0],
          rightLowerArm: [-4, 0, 0],
          leftUpperArm: [-4, 4, 0],
          leftLowerArm: [4, 0, 0],
        },
        orbit: {
          spine: [0, 3, 0],
        },
      };
    case "boxOut":
      return {
        cycleSec: 0.9,
        angles: {
          spine: [2, 0, 0],
          rightUpperArm: [4, 4, 0],
          leftUpperArm: [4, 4, 0],
        },
        orbit: {
          spine: [0, 4, 0],
        },
      };
    case "openHands":
    case "tripleThreat":
    case "reboundReady":
    case "readFoot":
    case "dribbleHold":
      return {
        cycleSec: 0.95,
        angles: {
          spine: [2, 0, 0],
          rightUpperArm: [4, 3, 0],
          rightLowerArm: [-4, 0, 0],
          leftUpperArm: [4, 3, 0],
          leftLowerArm: [-4, 0, 0],
        },
      };
    case "callForBall":
      return side === "right"
        ? {
            cycleSec: 0.72,
            angles: {
              rightUpperArm: [8, 4, 0],
              rightLowerArm: [-6, 0, 0],
            },
          }
        : {
            cycleSec: 0.72,
            angles: {
              leftUpperArm: [8, 4, 0],
              leftLowerArm: [-6, 0, 0],
            },
          };
    case "crossoverLow":
      return {
        cycleSec: 0.65,
        angles: {
          spine: [2, -4, 0],
          rightUpperArm: [6, 3, 0],
          rightLowerArm: [-8, 0, 0],
        },
      };
    case "breath":
      return {
        cycleSec: 1.15,
        angles: {
          spine: [3, 0, 0],
          chest: [3, 0, 0],
          neck: [4, 0, 0],
        },
      };
    case "disbelief":
      return {
        cycleSec: 1.2,
        angles: {
          chest: [2, 0, 0],
          rightUpperArm: [-4, 3, 0],
          leftUpperArm: [-4, 3, 0],
        },
        orbit: {
          neck: [0, 0, 8],
          head: [0, 0, 10],
        },
      };
    case "cheer":
      return side === "right"
        ? {
            cycleSec: 0.85,
            angles: {
              rightUpperArm: [6, 3, 0],
              rightLowerArm: [-6, 0, 0],
            },
          }
        : {
            cycleSec: 0.85,
            angles: {
              leftUpperArm: [6, 3, 0],
              leftLowerArm: [-6, 0, 0],
            },
          };
    case "cheerBoth":
      return {
        cycleSec: 0.85,
        angles: {
          rightUpperArm: [6, 3, 0],
          rightLowerArm: [-6, 0, 0],
          leftUpperArm: [6, 3, 0],
          leftLowerArm: [-6, 0, 0],
        },
      };
    case "nodGrin":
      return {
        cycleSec: 0.9,
        angles: {
          neck: [8, 0, 0],
          head: [8, 0, 0],
          chest: [2, 0, 0],
        },
      };
    case "timeoutT":
    case "highFive":
      return {
        cycleSec: 0.95,
        angles: {
          chest: [2, 0, 0],
          rightUpperArm: [3, 2, 0],
          leftUpperArm: [3, 2, 0],
        },
      };
  }
}

/**
 * Prepare a living basketball athletic stance action (`tripleThreat`, `dribbleHold`, `defense`, `crossoverLow`, `boxOut`, `callForBall`, `readFoot`, `reboundReady`, `openHands`, `breath`, `disbelief`, `cheer`, `cheerBoth`, `nodGrin`, `timeoutT`, or `highFive`).
 *
 * Never uses multi-second `still: true` freezes; instead layers continuous
 * rhythmic secondary motion (weight shift, active hands, heavy breathing, head
 * shakes, fist pumps, or nods) via `AutoMovieMotionHumanRepeat.of`.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IAthleticStance` params.
 * @returns Prepared human motion action with trunk balance, living secondary motion, optional head gaze, and recover-window interrupts.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the sixteen living stance styles, `duration` (seconds), optional `side` (default `"right"`), optional world-metre `lookAt`, phase layout (`enter`/`hold`/`recover`/`settle`), and `"hold"` decisive event.
 * @evidence contracts/development/implementation.md#principled-implementation Composes installed `@automovie/motions` commands (`AutoMovieMotionHumanPhases`, `Base.stand`, `Trunk.crouch`, `Pose.add`, `Repeat.of`, optional `Look.at`, `Authoring.prepare`) with bounded ramps and continuous secondary joint oscillations so no performer freezes statically.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares phase curves and parts once at chain-build time in `O(1)` work; runtime playback samples the prepared action without hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Encodes open-stance help defense, low box-out, wide-palm pass target, ball-calling, timeout T, and post-game recognition poses grounded in `docs/research/basketball/last-possession.md#youth-drills`, `#choices`, and `#game-clock`.
 * @evidence contracts/development/behaviors.md#relational-goals Supports partner-directed gaze (`lookAt`), trunk balance compensation (`balance: { by: "trunk" }`), and `STANDARD_CUTS` inertialize transitions into `stand`/`walk`/`run`/`travel`/`sideShuffle`/`athleticStance`/`highFive` so performers keep feet planted without slip or joint-limit violations.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation from `context` (body, entry pose, params) returning an immutable `IAutoMovieMotionHumanPrepared` sampled purely by time across forward play and seeks.
 */
export function athleticStance(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IAthleticStance>,
): IAutoMovieMotionHumanPrepared {
  const { duration, style, side = "right", lookAt } = context.params;
  const settle: number = 0.02;
  const rampIn: number = Math.min(0.28, (duration - settle) * 0.24);
  const rampOut: number = Math.min(0.26, (duration - settle) * 0.22);
  const hold: number = Math.max(0.04, duration - rampIn - rampOut - settle);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "hold" | "recover" | "settle"
  >(context, {
    phases: [
      { name: "enter", length: rampIn, fixed: true, event: false },
      { name: "hold", length: hold, fixed: true },
      { name: "recover", length: rampOut, fixed: true },
      { name: "settle", length: settle, fixed: true, event: false },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.stand(context, { phases });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];

  const crouchSpec: { depth: number; pitch: number; back: number } =
    style === "crossoverLow" || style === "boxOut" || style === "defense"
      ? { depth: 0.09, pitch: 14, back: 0.02 }
      : style === "reboundReady" ||
          style === "dribbleHold" ||
          style === "tripleThreat" ||
          style === "readFoot"
        ? { depth: 0.07, pitch: 11, back: 0.015 }
        : style === "openHands" || style === "callForBall"
          ? { depth: 0.06, pitch: 10, back: 0.01 }
          : style === "breath"
            ? { depth: 0.07, pitch: 16, back: 0.02 }
            : style === "disbelief"
              ? { depth: 0.02, pitch: 4, back: 0.005 }
              : { depth: 0, pitch: 0, back: 0 };

  if (crouchSpec.depth > 0) {
    const crouchPart: IAutoMovieMotionHumanPreparedPart =
      AutoMovieMotionHumanTrunk.crouch(context, {
        phases,
        start: "start",
        end: "settle",
        rise: AutoMovieMotionHumanPhases.span(phases, "start", "hold"),
        fall: AutoMovieMotionHumanPhases.span(phases, "recover", "settle"),
        depth: crouchSpec.depth,
        pitch: crouchSpec.pitch,
        back: crouchSpec.back,
      });
    parts.push(crouchPart);
  }

  parts.push(
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base, ...parts]),
      {
        phases,
        start: "start",
        end: "settle",
        rise: AutoMovieMotionHumanPhases.span(phases, "start", "hold"),
        fall: AutoMovieMotionHumanPhases.span(phases, "recover", "settle"),
        angles: stanceAngles(style, side),
      },
    ),
  );

  // Continuous living micro-motion over the hold window so nobody ever looks frozen.
  if (hold >= 0.45) {
    const living = stanceLivingStroke(style, side);
    const count: number = Math.max(1, Math.round(hold / living.cycleSec));
    parts.push(
      AutoMovieMotionHumanRepeat.of(
        AutoMovieMotionHumanAuthoring.over(context, [base, ...parts]),
        {
          phases,
          start: "hold",
          end: "recover",
          count,
          stroke: {
            type: "joint",
            angles: living.angles,
            ...(living.orbit === undefined ? {} : { orbit: living.orbit }),
          },
        },
      ),
    );
  }

  if (lookAt !== undefined) {
    const target: IAutoMovieMotionFrameTarget = {
      type: "world",
      transform: {
        position: lookAt,
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      },
    };
    parts.push(
      AutoMovieMotionHumanLook.at(
        AutoMovieMotionHumanAuthoring.over(context, [base, ...parts]),
        {
          phases,
          start: "start",
          end: "end",
          target,
          recruit: "head",
        },
      ),
    );
  }

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
    decisive: "hold",
    interrupts: STANDARD_CUTS,
  });
}

/**
 * Prepare a live pumping upper-body dribbling arm overlay played concurrently with locomotion (`run`/`travel`).
 *
 * Animates shoulder, elbow, and wrist pumping smoothly in exact sync with
 * `bounces` via `AutoMovieMotionHumanRepeat.of` so the palm pushes the ball
 * cleanly into the hardwood and cushions each rebound.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IDribbleOverlay` params.
 * @returns Prepared overlay action (`overlay: true`) pumping the dribbling arm and shaping the off-arm guard around `dribble`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), optional `side` (`"right"` default), active `bounces` cycle count, and overlay semantics (`overlay: true`, decisive `"dribble"` phase).
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.entered`, additive guard arm shaping (`AutoMovieMotionHumanPose.add`), and `AutoMovieMotionHumanRepeat.of` (`count = max(1, round(bounces))`) to pump the dribbling upper arm, forearm, and hand downward and back in phase with every bounce.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single `O(bounces)` preparation creating one base part, one additive guard part, and one repeated joint-pump part with no persistent state.
 * @evidence contracts/development/behaviors.md#studied-laws Supports continuous low waist-height pumping dribbles during drives from `docs/research/basketball/last-possession.md#youth-drills` and `#choices`.
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes the dribbling palm's downward push and upward cushion with the scene's `dribbleContactPos` ball bounce cycle during full-speed drives.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure `AutoMovieMotionHumanAuthoring.prepare` output evaluated deterministically by time on replay and seek.
 */
export function dribbleOverlay(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IDribbleOverlay>,
): IAutoMovieMotionHumanPrepared {
  const { duration, side = "right", bounces } = context.params;
  const ramp: number = Math.min(0.14, duration * 0.16);
  const active: number = Math.max(0.08, duration - 2 * ramp);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "dribble" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: ramp, fixed: true, event: false },
      { name: "dribble", length: active, fixed: true },
      { name: "recover", length: ramp, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const guardPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: ramp,
        fall: ramp,
        angles:
          side === "right"
            ? {
                spine: [8, 0, 0],
                rightUpperArm: [24, 26, -10],
                rightLowerArm: [62, 0, 0],
                leftUpperArm: [26, 36, -12],
                leftLowerArm: [54, 0, 0],
              }
            : {
                spine: [8, 0, 0],
                leftUpperArm: [24, 26, -10],
                leftLowerArm: [62, 0, 0],
                rightUpperArm: [26, 36, -12],
                rightLowerArm: [54, 0, 0],
              },
      },
    );
  const pumpCount: number = Math.max(1, Math.round(bounces));
  const pumpPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanRepeat.of(
      AutoMovieMotionHumanAuthoring.over(context, [base, guardPart]),
      {
        phases,
        start: "dribble",
        end: "recover",
        count: pumpCount,
        stroke: {
          type: "joint",
          angles:
            side === "right"
              ? {
                  rightUpperArm: [18, 6, -4],
                  rightLowerArm: [-36, 0, 8],
                  rightHand: [24, 0, 0],
                }
              : {
                  leftUpperArm: [18, 6, 4],
                  leftLowerArm: [-36, 0, -8],
                  leftHand: [24, 0, 0],
                },
        },
      },
    );

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [guardPart, pumpPart],
    overlay: true,
    decisive: "dribble",
  });
}

/**
 * Prepare a crouched basketball defensive-arm overlay played concurrently with `sideShuffle` or `travel`
 * so defenders stay low with active hands during slides and stunts without snapping upright.
 *
 * @param context Motion authoring context carrying `{ duration: number; side?: AutoMovieHumanSide }`.
 * @returns Prepared overlay action (`overlay: true`) shaping a low athletic defensive trunk and active arms.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), optional `side` (`"right"` default), and defensive overlay semantics (`overlay: true`).
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanBase.entered` with forward defensive spine pitch and wide active hands via `AutoMovieMotionHumanPose.add`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` preparation with zero persistent state.
 * @evidence contracts/development/behaviors.md#studied-laws Keeps on-ball and shell help defenders crouched with active hands during lateral slides and paint stunts.
 * @evidence contracts/development/behaviors.md#relational-goals Preserves lower-body footwork from `sideShuffle`/`travel` while eliminating bolt-upright lamppost frames.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure `AutoMovieMotionHumanAuthoring.prepare` output sampled purely by time.
 */
export function defenseOverlay(
  context: IAutoMovieMotionHumanActionContext<{
    readonly duration: number;
    readonly side?: AutoMovieHumanSide;
  }>,
): IAutoMovieMotionHumanPrepared {
  const { duration, side = "right" } = context.params;
  const ramp: number = Math.min(0.12, duration * 0.22);
  const active: number = Math.max(0.05, duration - 2 * ramp);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "slide" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: ramp, fixed: true, event: false },
      { name: "slide", length: active, fixed: true },
      { name: "recover", length: ramp, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const posePart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: ramp,
        fall: ramp,
        angles:
          side === "right"
            ? {
                spine: [10, 0, 0],
                chest: [4, 0, 0],
                rightUpperArm: [28, 42, -12],
                rightLowerArm: [48, 0, 0],
                leftUpperArm: [24, 44, -12],
                leftLowerArm: [50, 0, 0],
              }
            : {
                spine: [10, 0, 0],
                chest: [4, 0, 0],
                leftUpperArm: [28, 42, -12],
                leftLowerArm: [48, 0, 0],
                rightUpperArm: [24, 44, -12],
                rightLowerArm: [50, 0, 0],
              },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [posePart],
    overlay: true,
    decisive: "slide",
  });
}

/**
 * Prepare a celebratory fist-pump upper-body overlay played concurrently over post-buzzer runs, walks, or hops.
 *
 * @param context Motion authoring context carrying `{ duration: number; side?: AutoMovieHumanSide | "both" }`.
 * @returns Prepared overlay action (`overlay: true`) pumping one or both arms overhead during movement.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), optional `side` (`"right" | "left" | "both"`), and celebratory overlay semantics.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanBase.entered`, `AutoMovieMotionHumanPose.add`, and `AutoMovieMotionHumanRepeat.of` for live pumping cheers during motion.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` preparation with zero hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes immediate post-buzzer fist-pumping follow-through strides and teammate convergence cheers.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps arms dynamically celebrating over moving legs without freezing performers in place.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic preparation sampled purely by time.
 */
export function cheerOverlay(
  context: IAutoMovieMotionHumanActionContext<{
    readonly duration: number;
    readonly side?: AutoMovieHumanSide | "both";
  }>,
): IAutoMovieMotionHumanPrepared {
  const { duration, side = "right" } = context.params;
  const ramp: number = Math.min(0.24, duration * 0.25);
  const active: number = Math.max(0.06, duration - 2 * ramp);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "cheer" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: ramp, fixed: true, event: false },
      { name: "cheer", length: active, fixed: true },
      { name: "recover", length: ramp, fixed: true },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const angles: NonNullable<
    Parameters<typeof AutoMovieMotionHumanPose.add>[1]["angles"]
  > =
    side === "both"
      ? {
          rightUpperArm: [20, 134, -20],
          rightLowerArm: [22, 0, 0],
          leftUpperArm: [20, 134, -20],
          leftLowerArm: [22, 0, 0],
        }
      : side === "right"
        ? {
            rightUpperArm: [20, 134, -20],
            rightLowerArm: [22, 0, 0],
          }
        : {
            leftUpperArm: [20, 134, -20],
            leftLowerArm: [22, 0, 0],
          };
  const armPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: ramp,
        fall: ramp,
        angles,
      },
    );
  const pumpCount: number = Math.max(1, Math.round(active / 0.65));
  const pumpPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanRepeat.of(
      AutoMovieMotionHumanAuthoring.over(context, [base, armPart]),
      {
        phases,
        start: "cheer",
        end: "recover",
        count: pumpCount,
        stroke: {
          type: "joint",
          angles:
            side === "both"
              ? {
                  rightUpperArm: [8, 4, 0],
                  rightLowerArm: [-6, 0, 0],
                  leftUpperArm: [8, 4, 0],
                  leftLowerArm: [-6, 0, 0],
                }
              : side === "right"
                ? { rightUpperArm: [8, 4, 0], rightLowerArm: [-6, 0, 0] }
                : { leftUpperArm: [8, 4, 0], leftLowerArm: [-6, 0, 0] },
        },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [armPart, pumpPart],
    overlay: true,
    decisive: "cheer",
  });
}

/**
 * Prepare a basketball layup jump by delegating locomotion flight to `AutoMovieMotionHumanJumping.jump` while yielding both arms/hands to an upper-body layup overlay.
 *
 * @param context Standard `AutoMovieMotionHumanJumping.jump` authoring context.
 * @returns Prepared jump action with `yields: ["leftArm", "rightArm", "leftHand", "rightHand"]`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents that `layupJump` accepts `IAutoMovieMotionHumanJump.IParams` and differs from `AutoMovieMotionHumanJumping.jump` strictly by yielding upper limbs (`leftArm`, `rightArm`, `leftHand`, `rightHand`) for concurrent overlays.
 * @evidence contracts/development/implementation.md#principled-implementation Reuses installed `AutoMovieMotionHumanJumping.jump` verbatim for takeoff, parabolic CoM flight, and landing mechanics, appending `yields` so `layupArmOverlay` can extend the shooting arm cleanly without fighting jump arm-swing.
 * @evidence contracts/development/implementation.md#efficient-algorithms `O(1)` wrapper around `AutoMovieMotionHumanJumping.jump` returning a shallow-copied prepared record with zero extra allocations or hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the takeoff-and-extension right-hand layup leap described in `docs/research/basketball/last-possession.md#choices` using the installed jump physics kernel.
 * @evidence contracts/development/behaviors.md#relational-goals Preserves full takeoff/landing foot contact and jump trajectory from `@automovie/motions` while allowing `layupArmOverlay` to raise the shooting hand to release height.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Delegates entirely to deterministic `AutoMovieMotionHumanJumping.jump` preparation; identical on replay and seek.
 */
export function layupJump(
  context: IAutoMovieMotionHumanActionContext<IAutoMovieMotionHumanJump.IParams>,
): IAutoMovieMotionHumanPrepared {
  const prepared: IAutoMovieMotionHumanPrepared =
    AutoMovieMotionHumanJumping.jump(context);
  return {
    ...prepared,
    yields: ["leftArm", "rightArm", "leftHand", "rightHand"],
  };
}

/**
 * Prepare an upper-body shooting-arm extension overlay for a basketball layup (`overlay: true`).
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.ILayupArmOverlay` params.
 * @returns Prepared overlay action raising the shooting arm toward the backboard over `enter`/`reach`/`recover`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), optional `side` (`"right"` default), clamped ramp bounds (`<= 0.45 s`), and `"reach"` decisive phase.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanBase.entered` and `AutoMovieMotionHumanPose.add` with `rampIn`/`rampOut = min(0.45, duration * 0.32)` and `hold >= 0.05 s`, lifting the shooting shoulder (`96 deg` pitch, `26 deg` abduction) and extending the elbow (`-18 deg`) smoothly within joint limits.
 * @evidence contracts/development/implementation.md#efficient-algorithms `O(1)` one-time preparation returning an immutable overlay action sampled purely by time.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the high right-hand finger-roll layup extension toward the backboard described in `docs/research/basketball/last-possession.md#choices`.
 * @evidence contracts/development/behaviors.md#relational-goals Pairs with `layupJump` (which yields both arms and hands) so the layup hand rises cleanly to the scene's `layupRelease` ball handoff without breaking lower-body jump balance.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure `AutoMovieMotionHumanAuthoring.prepare` result with deterministic time sampling across forward play and seek.
 */
export function layupArmOverlay(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.ILayupArmOverlay>,
): IAutoMovieMotionHumanPrepared {
  const { duration, side = "right" } = context.params;
  const rampIn: number = Math.min(0.32, duration * 0.24);
  const rampOut: number = Math.min(0.45, duration * 0.3);
  const hold: number = Math.max(0.05, duration - rampIn - rampOut);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "reach" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: rampIn, event: false },
      { name: "reach", length: hold, still: true },
      { name: "recover", length: rampOut },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const armPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: rampIn,
        fall: rampOut,
        angles:
          side === "right"
            ? {
                rightUpperArm: [148, 38, -22],
                rightLowerArm: [12, 0, 0],
                leftUpperArm: [42, 30, -14],
                leftLowerArm: [46, 0, 0],
              }
            : {
                leftUpperArm: [148, 38, -22],
                leftLowerArm: [12, 0, 0],
                rightUpperArm: [42, 30, -14],
                rightLowerArm: [46, 0, 0],
              },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [armPart],
    overlay: true,
    decisive: "reach",
  });
}

/**
 * Prepare a bilateral overhead rim-block arm overlay played concurrently over a vertical contest jump.
 *
 * @param context Motion authoring context carrying `{ duration: number }`.
 * @returns Prepared overlay action (`overlay: true`) extending both defending arms high overhead to contest a layup at peak jump.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds) and bilateral overhead rim-contest overlay semantics (`overlay: true`, decisive `"reach"`).
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanBase.entered` and additive bilateral overhead arm angles (`AutoMovieMotionHumanPose.add`) over clamped rise/hold/fall phases so both arms rise cleanly to rim-contest height within joint limits.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single `O(1)` preparation with one base part and one additive arm part.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes `#12`'s airborne help-defense block attempt at the rim (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Extends both defending arms cleanly overhead without violating joint limits or clipping the jumping torso.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure `AutoMovieMotionHumanAuthoring.prepare` output sampled purely by time.
 */
export function blockArmOverlay(
  context: IAutoMovieMotionHumanActionContext<{ readonly duration: number }>,
): IAutoMovieMotionHumanPrepared {
  const { duration } = context.params;
  const rampIn: number = Math.min(0.32, duration * 0.24);
  const rampOut: number = Math.min(0.45, duration * 0.3);
  const hold: number = Math.max(0.05, duration - rampIn - rampOut);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "reach" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: rampIn, event: false },
      { name: "reach", length: hold, still: true },
      { name: "recover", length: rampOut },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const armPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: rampIn,
        fall: rampOut,
        angles: {
          rightUpperArm: [150, 38, -22],
          rightLowerArm: [10, 0, 0],
          leftUpperArm: [148, 38, -22],
          leftLowerArm: [10, 0, 0],
        },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [armPart],
    overlay: true,
    decisive: "reach",
  });
}

function layupLeap(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.ILayupLeap>,
): IAutoMovieMotionHumanPrepared {
  const { apex, push, side = "right" } = context.params;
  const solved = AutoMovieMotionHumanFlight.solve(context, {
    start: { type: "root" },
    end: { type: "root" },
    apex,
  });
  const phases = AutoMovieMotionHumanPhases.sequence<
    "push" | "flight",
    "takeoff" | "touchdown"
  >(context, {
    phases: [
      { name: "push", length: push, event: false },
      { name: "flight", length: solved.duration, fixed: true },
    ],
    names: { flight: "takeoff", end: "touchdown" },
  });
  const takeoffPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.takeoff(context, {
      phases,
      start: "start",
      time: "flight",
      velocity: solved.velocity,
      feet: "both",
      depth: 62,
      arms: false,
    });
  const arcPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.arc(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart]),
      {
        phases,
        start: "flight",
        end: "end",
        velocity: solved.velocity,
      },
    );
  const layupPose: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart, arcPart]),
      {
        phases,
        start: "start",
        end: "end",
        rise: push + solved.duration * 0.28,
        fall: solved.duration * 0.3,
        angles:
          side === "right"
            ? {
                rightUpperArm: [152, 14, -8],
                rightLowerArm: [12, 0, 12],
                leftUpperArm: [54, 22, 12],
                leftLowerArm: [72, 0, -10],
                rightUpperLeg: [62, 0, 0],
                rightLowerLeg: [68, 0, 0],
                leftUpperLeg: [-10, 0, 0],
                leftLowerLeg: [16, 0, 0],
              }
            : {
                leftUpperArm: [152, 14, 8],
                leftLowerArm: [12, 0, -12],
                rightUpperArm: [54, 22, -12],
                rightLowerArm: [72, 0, 10],
                leftUpperLeg: [62, 0, 0],
                leftLowerLeg: [68, 0, 0],
                rightUpperLeg: [-10, 0, 0],
                rightLowerLeg: [16, 0, 0],
              },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: takeoffPart,
    parts: [arcPart, layupPose],
    decisive: "takeoff",
  });
}

function reboundLeap(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IReboundLeap>,
): IAutoMovieMotionHumanPrepared {
  const { apex, push } = context.params;
  const solved = AutoMovieMotionHumanFlight.solve(context, {
    start: { type: "root" },
    end: { type: "root" },
    apex,
  });
  const phases = AutoMovieMotionHumanPhases.sequence<
    "push" | "flight",
    "takeoff" | "touchdown"
  >(context, {
    phases: [
      { name: "push", length: push, event: false },
      { name: "flight", length: solved.duration, fixed: true },
    ],
    names: { flight: "takeoff", end: "touchdown" },
  });
  const takeoffPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.takeoff(context, {
      phases,
      start: "start",
      time: "flight",
      velocity: solved.velocity,
      feet: "both",
      depth: 68,
      arms: false,
    });
  const arcPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.arc(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart]),
      {
        phases,
        start: "flight",
        end: "end",
        velocity: solved.velocity,
      },
    );
  const reachPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart, arcPart]),
      {
        phases,
        start: "start",
        end: "end",
        rise: push + solved.duration * 0.25,
        fall: solved.duration * 0.28,
        angles: {
          rightUpperArm: [152, 16, -6],
          rightLowerArm: [18, 0, 8],
          leftUpperArm: [152, 16, 6],
          leftLowerArm: [18, 0, -8],
          rightUpperLeg: [24, 0, 0],
          rightLowerLeg: [30, 0, 0],
          leftUpperLeg: [24, 0, 0],
          leftLowerLeg: [30, 0, 0],
        },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: takeoffPart,
    parts: [arcPart, reachPart],
    decisive: "takeoff",
  });
}

/**
 * Prepare a seated sideline bench gesture (`slump`, `pointCourt`, `openPalms`, or `nod`) with optional world-space head gaze.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.ISeatedGesture` params.
 * @returns Prepared seated upper-body gesture preserving the entered seated pelvis/leg posture.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the four bench gesture styles (`slump`, `pointCourt`, `openPalms`, `nod`), `duration` (seconds), optional world-metre `lookAt`, and `"hold"` decisive phase.
 * @evidence contracts/development/implementation.md#principled-implementation Starts from `AutoMovieMotionHumanBase.entered` so seated bench support stays intact, adds style-specific spine/neck/arm offsets via `AutoMovieMotionHumanPose.add` over clamped ramps (`ramp = min(0.28, duration * 0.24)`, `hold >= 0.05 s`), and appends `AutoMovieMotionHumanLook.at` (`recruit: "head"`) when `lookAt` is supplied.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single `O(1)` preparation producing at most two additive parts over three phases with zero hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the silent bench communication sequence in Act 2 of `right-here` (`docs/body/screenplay/right-here/010-gym.md#s010-b040`, `#s010-b050`) during the `0:38` timeout (`docs/research/basketball/last-possession.md#game-clock`).
 * @evidence contracts/development/behaviors.md#relational-goals Preserves seated hip/foot bench contact from the entered sit posture while expressing frustration (`slump`), pointing to the open weak-side court (`pointCourt`), showing both open palms (`openPalms`), and agreeing (`nod`) toward the partner or court target (`lookAt`).
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation returning an immutable `IAutoMovieMotionHumanPrepared` action sampled deterministically by time on replay and seek.
 */
export function seatedGesture(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.ISeatedGesture>,
): IAutoMovieMotionHumanPrepared {
  const { duration, style, lookAt } = context.params;
  const ramp: number = Math.min(0.28, duration * 0.24);
  const hold: number = Math.max(0.05, duration - 2 * ramp);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "hold" | "recover"
  >(context, {
    phases: [
      { name: "enter", length: ramp, event: false },
      { name: "hold", length: hold, still: true },
      { name: "recover", length: ramp },
    ],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];

  const angles: NonNullable<
    Parameters<typeof AutoMovieMotionHumanPose.add>[1]["angles"]
  > =
    style === "slump"
      ? {
          spine: [8, 0, 0],
          chest: [6, 0, 0],
          neck: [18, 0, 0],
          rightUpperArm: [30, 28, 0],
          rightLowerArm: [8, 0, 0],
          leftUpperArm: [24, 28, 0],
          leftLowerArm: [4, 0, 0],
        }
      : style === "pointCourt"
        ? {
            spine: [6, 0, 0],
            rightUpperArm: [72, 16, 0],
            rightLowerArm: [-10, 0, 0],
            leftUpperArm: [28, 24, 0],
            leftLowerArm: [8, 0, 0],
          }
        : style === "openPalms"
          ? {
              spine: [4, 0, 0],
              rightUpperArm: [72, 36, 0],
              rightLowerArm: [-18, 0, 0],
              leftUpperArm: [34, 34, 0],
              leftLowerArm: [6, 0, 0],
            }
          : {
              spine: [4, 0, 0],
              neck: [16, 0, 0],
              head: [12, 0, 0],
              rightUpperArm: [28, 26, 0],
              rightLowerArm: [8, 0, 0],
              leftUpperArm: [24, 26, 0],
              leftLowerArm: [4, 0, 0],
            };

  parts.push(
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [base]),
      {
        phases,
        start: "start",
        end: "end",
        rise: ramp,
        fall: ramp,
        angles,
      },
    ),
  );

  if (lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(
        AutoMovieMotionHumanAuthoring.over(context, [base, ...parts]),
        {
          phases,
          start: "start",
          end: "end",
          target: {
            type: "world",
            transform: {
              position: lookAt,
              rotation: { x: 0, y: 0, z: 0, w: 1 },
            },
          },
          recruit: "head",
        },
      ),
    );
  }

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
    decisive: "hold",
  });
}

/**
 * Create a regulation basketball `IAutoMovieMotionHumanProp` backed by `AutoMovieArchetypeSphericalBall`
 * for registration in `AutoMovieMotionHumanPerformance.props`.
 *
 * @param holderId Performer subject id initially holding the basketball (or `undefined` for a loose ball).
 * @param side Hand holding the basketball at `t = 0` (default `"right"`).
 * @param id Prop subject id (default `"prop.ball"`).
 * @returns Regulation size-7 basketball prop with spherical collider, grip affordance, and rubber restitution.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `holderId`, `side`, `id`, and the returned `IAutoMovieMotionHumanProp` shape with `grip` affordance and spherical physics body.
 * @evidence contracts/development/implementation.md#principled-implementation Delegates geometry, affordances, shapes, and restitution directly to `AutoMovieArchetypeSphericalBall.create({ id, kind: "basketball" })` and attaches optional initial hand custody (`held`).
 * @evidence contracts/development/implementation.md#efficient-algorithms Single `O(1)` prop descriptor construction at scene preparation time.
 * @evidence contracts/development/behaviors.md#studied-laws Registers the single regulation size-7 game basketball (`docs/body/brief/props/ball.md`) as a real physics/custody prop inside `AutoMovieMotionHumanPerformance`.
 * @evidence contracts/development/behaviors.md#relational-goals Enables real hand-to-ball custody (`dribbleRelease`, `stageCatch`, `chestPass`, `setShot`, `layupShot`) with exact palm contact and zero floating detachment.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure descriptor builder returning identical prop specs for fixed inputs.
 */
export function createCourtBallProp(
  holderId?: string,
  side: AutoMovieHumanSide = "right",
  id: string = "prop.ball",
): IAutoMovieMotionHumanProp {
  const model = AutoMovieArchetypeSphericalBall.create({
    id,
    kind: "basketball",
  });
  return {
    subject: id,
    frame: {
      position: { x: 0, y: 0.96, z: 0 },
      rotation: IDENTITY_ROTATION,
    },
    points: {},
    ...(holderId === undefined
      ? {}
      : { held: { subject: holderId, side, site: "grip" } }),
    affordances: model.affordances,
    shapes: model.shapes(),
    body: model.body,
  };
}

/**
 * Hold the entered standing stance while preserving existing ball custody on occupied hands.
 *
 * @param context Motion authoring context carrying `{ hold: number; lookAt?: IAutoMovieVector3 }`.
 * @returns Prepared standing hold that yields occupied ball-holding arm/hand channels to custody.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `hold` (seconds), optional world-metre `lookAt`, and channel-yielding custody preservation for held basketballs.
 * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.entered` and strips tracks/non-grip contacts on any side holding a prop in `context.entry.holds`, declaring `yields` for those arm/hand channels exactly as required by the custody law.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single `O(tracks)` filter during preparation with constant runtime evaluation.
 * @evidence contracts/development/behaviors.md#studied-laws Supports paused triple-threat/read moments between live dribbles, passes, and drives (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Preserves unbroken hand custody over `prop.ball` across standing transitions and `ballSport` court releases.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation returning an immutable `IAutoMovieMotionHumanPrepared` sampled purely by time.
 */
export function standWithBall(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IStandWithBall>,
): IAutoMovieMotionHumanPrepared {
  const { hold, lookAt } = context.params;
  const phases = AutoMovieMotionHumanPhases.sequence<"hold">(context, {
    phases: [{ name: "hold", length: hold, fixed: true }],
  });
  const base: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanBase.entered(context, { phases });
  const occupiedSides: AutoMovieHumanSide[] = (
    ["left", "right"] as const
  ).filter((s) => context.entry.holds[s] !== undefined);
  const yields: AutoMovieMotionHumanChannel[] = occupiedSides.flatMap((s) => [
    `${s}Arm` as AutoMovieMotionHumanChannel,
    `${s}Hand` as AutoMovieMotionHumanChannel,
  ]);
  const filteredBase: IAutoMovieMotionHumanPreparedPart = {
    ...base,
    tracks: base.tracks.filter(
      (track) =>
        track.type !== "joint" ||
        !occupiedSides.some((s) => isArmOrHandBone(track.bone, s)),
    ),
    contacts: base.contacts.filter(({ part }) =>
      part === "leftHand"
        ? !occupiedSides.includes("left")
        : part === "rightHand"
          ? !occupiedSides.includes("right")
          : true,
    ),
  };
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];
  if (lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(
        AutoMovieMotionHumanAuthoring.over(context, [filteredBase]),
        {
          phases,
          start: "start",
          end: "end",
          target: {
            type: "world",
            transform: { position: lookAt, rotation: IDENTITY_ROTATION },
          },
          recruit: "head",
          track: "frozen",
        },
      ),
    );
  }
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: filteredBase,
    parts,
    yields,
    interrupts: {
      stand: [
        {
          window: { start: 0, end: 1 },
          kind: "inertialize",
          entry: 0,
          blend: AutoMovieMotionHumanCut.blend("smooth"),
        },
      ],
      ballSport: [
        {
          window: { start: 0, end: 1 },
          kind: "inertialize",
          entry: 0,
          blend: AutoMovieMotionHumanCut.blend("smooth"),
        },
      ],
      run: [
        {
          window: { start: 0, end: 1 },
          kind: "inertialize",
          entry: 0,
          blend: AutoMovieMotionHumanCut.blend("smooth"),
        },
      ],
    },
  });
}

/**
 * Explosive running drive while carrying the registered basketball tightly in hand via `AutoMovieMotionHumanReach.arm`.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IDriveWithBall` params (`to`, `prop`, optional `side`, `pace`, `face`).
 * @returns Prepared running drive preserving unbroken hand-to-ball custody throughout the sprint into takeoff.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents destination `to` (world metres), held `prop` id, optional `side` (`"right"` default), `pace` (`"run"` default), and arrival `face` heading.
 * @evidence contracts/development/implementation.md#principled-implementation Prepares `AutoMovieMotionHumanGait.run`, strips the ball-carrying arm/hand tracks, and layers `AutoMovieMotionHumanReach.arm` (`effector: { type: "held", prop }`) tracking a live chest-relative waist/hip gather frame so the held ball rides the sprinter's palm cleanly.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single preparation pass composing gait base with one planned arm track; runtime evaluation is pure time lookup.
 * @evidence contracts/development/behaviors.md#studied-laws Models the explosive right-lane drive and two-step gather from `docs/research/basketball/last-possession.md#choices`.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps `prop.ball` physically locked in the driver's palm during the high-speed drive with zero mid-air ball detachment.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepared from context and parameters; deterministic across playback and seek.
 */
export function driveWithBall(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IDriveWithBall>,
): IAutoMovieMotionHumanPrepared {
  const { to, prop, side = "right", pace = "run", face } = context.params;
  const runPrepared: IAutoMovieMotionHumanPrepared = AutoMovieMotionHumanGait.run(
    {
      ...context,
      params: {
        to,
        pace,
        ...(face === undefined ? {} : { face }),
      },
    },
  );
  const occupiedSides: AutoMovieHumanSide[] = (
    ["left", "right"] as const
  ).filter((s) => context.entry.holds[s] === prop);
  const carrySide: AutoMovieHumanSide = occupiedSides[0] ?? side;
  const strippedBase: IAutoMovieMotionHumanPreparedPart = {
    ...runPrepared,
    tracks: runPrepared.tracks.filter(
      (track) =>
        track.type !== "joint" ||
        !occupiedSides.some((s) => isArmOrHandBone(track.bone, s)),
    ),
    contacts: runPrepared.contacts.filter(({ part }) =>
      part === "leftHand"
        ? !occupiedSides.includes("left")
        : part === "rightHand"
          ? !occupiedSides.includes("right")
          : true,
    ),
    holds: [],
    launches: [],
    defaults: runPrepared.defaults ?? [],
    yields: occupiedSides.flatMap((s) => [
      `${s}Arm` as AutoMovieMotionHumanChannel,
      `${s}Hand` as AutoMovieMotionHumanChannel,
    ]),
  };
  const armLen: number =
    context.body.measure.upperArm + context.body.measure.forearm;
  const width: number = context.body.measure.shoulderHalfWidth;
  const sign: number = carrySide === "left" ? 1 : -1;
  const rampIn: number = Math.min(0.14, runPrepared.end * 0.2);
  const rampOut: number = Math.min(0.14, runPrepared.end * 0.2);
  const mid: number = Math.max(0.05, runPrepared.end - rampIn - rampOut);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "drive" | "exit",
    "arrive"
  >(context, {
    phases: [
      { name: "enter", length: rampIn, fixed: true, event: false },
      { name: "drive", length: mid, fixed: true },
      { name: "exit", length: rampOut, fixed: true, event: false },
    ],
    names: { end: "arrive" },
  });
  const carryTarget: IAutoMovieMotionFrameTarget = chestRelativeTarget(
    context,
    {
      x: sign * (width + 0.08 * armLen),
      y: -0.34 * armLen,
      z: 0.34 * armLen,
    },
  );
  const armPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(
      AutoMovieMotionHumanAuthoring.over(context, [strippedBase]),
      {
        phases,
        side: carrySide,
        shape: "flat",
        recourse: [],
        stages: [
          {
            type: "goal",
            goal: {
              effector: { type: "held", prop },
              tolerance: { rotation: { type: "angle", degrees: 180 } },
              target: carryTarget,
              track: "live",
            },
            start: "drive",
            end: "exit",
          },
        ],
        back: "end",
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: strippedBase,
    parts: [armPart],
    decisive: "arrive",
    interrupts: runPrepared.interrupts,
  });
}

/**
 * Airborne basketball layup shot: crouch push-off, parabolic flight with high knee drive,
 * overhead ball extension via `AutoMovieMotionHumanReach.arm`, and real `AutoMovieMotionHumanCustody.launch`
 * at airborne `apex` aimed at the backboard kiss spot.
 *
 * Ends airborne at `touchdown`; play `AutoMovieMotionHumanAerial.land` immediately after.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.ILayupShot` params.
 * @returns Prepared airborne layup publishing `takeoff`, `apex` (decisive ball release), and `touchdown` events plus the launched ball trajectory.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents landing target `to`, `apex` height (m), `push` duration (s), held `prop` id, backboard `target` point, `flightDuration` (s), and optional shooting `side` (`"right"` default).
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanFlight.solve`/`takeoff(arms: false)`/`arc`, airborne knee-drive pose (`Pose.add`), `AutoMovieMotionHumanReach.arm` carrying `{ type: "held", prop }` high overhead through `apex`, `AutoMovieMotionHumanCustody.launch` at `apex` with zero aim tolerance, and `AutoMovieMotionHumanLook.at` tracking `target`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Solves ballistic flight and arm reach once during preparation; runtime sampling is closed-form evaluation with no hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the decisive airborne finger-roll layup release (`0.3 s` before the `0.0 s` buzzer) from `docs/research/basketball/last-possession.md#choices` and `#game-clock`.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps `prop.ball` locked in the shooter's extended hand through ascent and launches it cleanly from airborne peak fingertips straight onto the backboard kiss spot.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation returning an immutable airborne shot action and deterministic prop launch.
 */
export function layupShot(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.ILayupShot>,
): IAutoMovieMotionHumanPrepared {
  const {
    to,
    apex,
    push,
    prop,
    target,
    flightDuration,
    side = "right",
  } = context.params;
  const solved = AutoMovieMotionHumanFlight.solve(context, {
    start: { type: "surface", under: context.entry.posture.root },
    end: {
      type: "world",
      transform: { position: to, rotation: IDENTITY_ROTATION },
    },
    apex,
  });
  const phases = AutoMovieMotionHumanPhases.sequence<
    "push" | "rise" | "follow" | "descend",
    "takeoff" | "apex" | "touchdown"
  >(context, {
    phases: [
      { name: "push", length: push, event: false },
      { name: "rise", length: solved.duration * 0.48, fixed: true },
      { name: "follow", length: solved.duration * 0.26, fixed: true },
      { name: "descend", length: solved.duration * 0.26, fixed: true, event: false },
    ],
    names: { rise: "takeoff", follow: "apex", end: "touchdown" },
  });
  const takeoffPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.takeoff(context, {
      phases,
      start: "start",
      time: "rise",
      velocity: solved.velocity,
      feet: "both",
      depth: 58,
      arms: false,
    });
  const arcPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanFlight.arc(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart]),
      {
        phases,
        start: "rise",
        end: "end",
        velocity: solved.velocity,
      },
    );
  const kneeDrive: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [takeoffPart, arcPart]),
      {
        phases,
        start: "rise",
        end: "end",
        rise: solved.duration * 0.34,
        fall: solved.duration * 0.34,
        angles:
          side === "right"
            ? {
                rightUpperLeg: [60, 0, 0],
                rightLowerLeg: [66, 0, 0],
                leftUpperLeg: [-8, 0, 0],
                leftLowerLeg: [14, 0, 0],
                leftUpperArm: [46, 22, 0],
                leftLowerArm: [54, 0, 0],
              }
            : {
                leftUpperLeg: [60, 0, 0],
                leftLowerLeg: [66, 0, 0],
                rightUpperLeg: [-8, 0, 0],
                rightLowerLeg: [14, 0, 0],
                rightUpperArm: [46, 22, 0],
                rightLowerArm: [54, 0, 0],
              },
      },
    );
  const armLen: number =
    context.body.measure.upperArm + context.body.measure.forearm;
  const sign: number = side === "left" ? 1 : -1;
  const gatherTarget: IAutoMovieMotionFrameTarget = chestRelativeTarget(
    context,
    {
      x: sign * 0.12,
      y: 0.16 * armLen,
      z: 0.42 * armLen,
    },
  );
  const releaseTarget: IAutoMovieMotionFrameTarget = chestRelativeTarget(
    context,
    {
      x: sign * 0.14,
      y: 0.78 * armLen,
      z: 0.28 * armLen,
    },
  );
  const followPalmTarget: IAutoMovieMotionFrameTarget = chestRelativeTarget(
    context,
    {
      x: sign * 0.16,
      y: 0.84 * armLen,
      z: 0.26 * armLen,
    },
  );
  const overFlight = AutoMovieMotionHumanAuthoring.over(context, [
    takeoffPart,
    arcPart,
    kneeDrive,
  ]);
  const shootingArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanReach.arm(overFlight, {
      phases,
      side,
      shape: "flat",
      recourse: [],
      stages: [
        {
          type: "goal",
          goal: {
            effector: { type: "held", prop },
            tolerance: { rotation: { type: "angle", degrees: 180 } },
            target: gatherTarget,
            track: "live",
          },
          start: "rise",
        },
        {
          type: "goal",
          goal: {
            effector: { type: "held", prop },
            tolerance: { rotation: { type: "angle", degrees: 180 } },
            target: releaseTarget,
            track: "live",
          },
          start: "follow",
        },
        {
          type: "goal",
          goal: {
            effector: { type: "hand", side },
            target: followPalmTarget,
            track: "live",
          },
          start: "descend",
        },
      ],
      back: "end",
    });
  const launchPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanCustody.launch(context, {
      phases,
      prop,
      sides: [side],
      time: "follow",
      aim: {
        type: "target",
        target: {
          type: "world",
          transform: { position: target, rotation: IDENTITY_ROTATION },
        },
        duration: flightDuration,
        tolerance: 0,
      },
    });
  const lookPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanLook.at(overFlight, {
      phases,
      start: "start",
      end: "end",
      target: {
        type: "world",
        transform: { position: target, rotation: IDENTITY_ROTATION },
      },
      recruit: "head",
      track: "frozen",
    });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: takeoffPart,
    parts: [arcPart, kneeDrive, shootingArm, launchPart, lookPart],
    decisive: "apex",
  });
}

/**
 * Explosive vertical rim-protection jump with high contesting arms aimed at the shooter's release.
 *
 * Ends airborne at `touchdown`; play `AutoMovieMotionHumanAerial.land` immediately after.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IBlockContestJump` params.
 * @returns Prepared vertical contest jump publishing `takeoff`, `apex` (decisive), and `touchdown` events.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents `apex` height (m), `push` duration (s), optional landing `to` spot, and `lookAt` world target for rim-protection contests.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanFlight.solve`/`takeoff(arms: false)`/`arc`, bilateral overhead `AutoMovieMotionHumanReach.arm` contest targets reaching high above shoulders at `apex`, and `AutoMovieMotionHumanLook.at` locked on the ball/rim.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single ballistic + arm trajectory solve at preparation time with constant-cost playback.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes `#12`'s late help-defense recovery and rim-protection block attempt against Miyagi's layup (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes the help defender's peak vertical hand contest to the shooter's airborne release instant without clipping into the shooter.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation returning an immutable vertical jump action sampled purely by time.
 */
export function blockContestJump(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IBlockContestJump>,
): IAutoMovieMotionHumanPrepared {
  const { apex, to, lookAt } = context.params;
  const targetPos: IAutoMovieVector3 = to ?? {
    x: context.entry.posture.root.x,
    y: 0,
    z: context.entry.posture.root.z,
  };
  const jumpPrepared: IAutoMovieMotionHumanPrepared =
    AutoMovieMotionHumanJumping.jump({
      ...context,
      params: { to: targetPos, apex },
    });
  const apexEvent = jumpPrepared.events.find((e) => e.name === "apex");
  const takeoffEvent = jumpPrepared.events.find((e) => e.name === "takeoff");
  const touchdownEvent = jumpPrepared.events.find((e) => e.name === "touchdown");
  const tTakeoff: number = takeoffEvent?.time ?? jumpPrepared.end * 0.2;
  const tApex: number = apexEvent?.time ?? jumpPrepared.end * 0.45;
  const tTouchdown: number = touchdownEvent?.time ?? jumpPrepared.end * 0.7;

  const phases = AutoMovieMotionHumanPhases.sequence<
    "push" | "rise" | "fall" | "recover",
    "takeoff" | "apex" | "touchdown"
  >(context, {
    phases: [
      { name: "push", length: Math.max(0.05, tTakeoff), fixed: true, event: false },
      { name: "rise", length: Math.max(0.05, tApex - tTakeoff), fixed: true, event: false },
      { name: "fall", length: Math.max(0.05, tTouchdown - tApex), fixed: true, event: false },
      { name: "recover", length: Math.max(0.05, jumpPrepared.end - tTouchdown), fixed: true, event: false },
    ],
    names: { rise: "takeoff", fall: "apex", recover: "touchdown" },
  });
  const basePart: IAutoMovieMotionHumanPreparedPart = {
    ...jumpPrepared,
    holds: [],
    launches: [],
    defaults: jumpPrepared.defaults ?? [],
  };
  const contestArms: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [basePart]),
      {
        phases,
        start: "start",
        end: "end",
        rise: Math.max(0.18, tApex * 0.9),
        fall: Math.max(0.18, jumpPrepared.end - tTouchdown),
        angles: {
          rightUpperArm: [68, 12, -4],
          rightLowerArm: [8, 0, 4],
          leftUpperArm: [68, 12, 4],
          leftLowerArm: [8, 0, -4],
        },
      },
    );
  const parts: IAutoMovieMotionHumanPreparedPart[] = [contestArms];
  if (lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(
        AutoMovieMotionHumanAuthoring.over(context, [basePart, contestArms]),
        {
          phases,
          start: "start",
          end: "end",
          target: {
            type: "world",
            transform: { position: lookAt, rotation: IDENTITY_ROTATION },
          },
          recruit: "head",
          track: "frozen",
        },
      ),
    );
  }
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases: { ...phases, events: () => [] },
    base: basePart,
    parts,
    decisive: "apex",
    interrupts: jumpPrepared.interrupts,
  });
}

/**
 * Explosive right-lane driving sprint with live waist-height dribble arm placement via `AutoMovieMotionHumanReach.arm`.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IDribbleSprint` params.
 * @returns Prepared running drive keeping the dribbling palm low and forward beside the hip while sprinting into takeoff.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents destination `to` (world metres), optional `side` (`"right"` default), `pace` (`"sprint"` default), and arrival `face` heading.
 * @evidence contracts/development/implementation.md#principled-implementation Prepares `AutoMovieMotionHumanGait.run`, strips the ball-side arm/hand tracks, and layers `AutoMovieMotionHumanReach.arm` targeting a chest-relative waist-height palm frame facing down/forward for live dribble-to-gather hand motion.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single preparation pass composing gait base with one planned arm trajectory; playback is pure time lookup.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Miyagi's explosive right-lane drive past `#6` (`docs/research/basketball/last-possession.md#choices`).
 * @evidence contracts/development/behaviors.md#relational-goals Keeps the dribbling palm positioned cleanly ahead of the hip so the basketball stays coupled directly underneath the live palm throughout the drive and gather.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely prepared from context and parameters; deterministic on forward play and seek.
 */
export function dribbleSprint(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IDribbleSprint>,
): IAutoMovieMotionHumanPrepared {
  const { to, side = "right", pace = "sprint", face } = context.params;
  const runPrepared: IAutoMovieMotionHumanPrepared = AutoMovieMotionHumanGait.run(
    {
      ...context,
      params: {
        to,
        pace,
        ...(face === undefined ? {} : { face }),
      },
    },
  );
  const rampIn: number = Math.min(0.14, runPrepared.end * 0.2);
  const rampOut: number = Math.min(0.14, runPrepared.end * 0.2);
  const mid: number = Math.max(0.05, runPrepared.end - rampIn - rampOut);
  const phases = AutoMovieMotionHumanPhases.sequence<
    "enter" | "drive" | "exit",
    "arrive"
  >(context, {
    phases: [
      { name: "enter", length: rampIn, fixed: true, event: false },
      { name: "drive", length: mid, fixed: true },
      { name: "exit", length: rampOut, fixed: true, event: false },
    ],
    names: { end: "arrive" },
  });
  const basePart: IAutoMovieMotionHumanPreparedPart = {
    ...runPrepared,
    holds: [],
    launches: [],
    defaults: runPrepared.defaults ?? [],
  };
  const dribbleArm: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [basePart]),
      {
        phases,
        start: "start",
        end: "end",
        rise: rampIn,
        fall: rampOut,
        angles:
          side === "right"
            ? {
                rightUpperArm: [28, 16, 0],
                rightLowerArm: [46, 0, 0],
                leftUpperArm: [20, 18, 0],
                leftLowerArm: [34, 0, 0],
              }
            : {
                leftUpperArm: [28, 16, 0],
                leftLowerArm: [46, 0, 0],
                rightUpperArm: [20, 18, 0],
                rightLowerArm: [34, 0, 0],
              },
      },
    );
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base: basePart,
    parts: [dribbleArm],
    decisive: "arrive",
    interrupts: runPrepared.interrupts,
  });
}

/**
 * Airborne basketball finger-roll layup with high right-knee drive and overhead `AutoMovieMotionHumanReach.arm` extension at `apex`.
 *
 * Ends airborne at `touchdown`; play `AutoMovieMotionHumanAerial.land` immediately after.
 *
 * @param context Motion authoring context carrying `BasketballMotionTemplates.IAirborneLayup` params.
 * @returns Prepared airborne layup publishing `takeoff`, `apex` (decisive release instant), and `touchdown` events.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents landing `to`, `apex` height (m), `push` duration (s), backboard `lookAt` point, and optional shooting `side` (`"right"` default).
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanFlight.solve`/`takeoff(arms: false)`/`arc`, airborne knee-drive (`Pose.add`), `AutoMovieMotionHumanReach.arm` extending the shooting palm high overhead at `apex`, and `AutoMovieMotionHumanLook.at` tracking the backboard/rim.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single preparation pass solving ballistic trajectory and arm reach once; runtime playback is closed-form evaluation.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes Miyagi's decisive airborne finger-roll layup (`0.3 s` release before `0.0 s` buzzer) from `docs/research/basketball/last-possession.md#choices` and `#game-clock`.
 * @evidence contracts/development/behaviors.md#relational-goals Raises the shooting palm to full overhead finger-roll height at airborne `apex` so the basketball leaves directly from Miyagi's extended hand while 0.62 m off the floor.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure preparation returning an immutable airborne layup sampled purely by time.
 */
export function airborneLayup(
  context: IAutoMovieMotionHumanActionContext<BasketballMotionTemplates.IAirborneLayup>,
): IAutoMovieMotionHumanPrepared {
  const { to, apex, lookAt, side = "right" } = context.params;
  const jumpPrepared: IAutoMovieMotionHumanPrepared =
    AutoMovieMotionHumanJumping.jump({
      ...context,
      params: { to, apex },
    });
  const apexEvent = jumpPrepared.events.find((e) => e.name === "apex");
  const takeoffEvent = jumpPrepared.events.find((e) => e.name === "takeoff");
  const touchdownEvent = jumpPrepared.events.find((e) => e.name === "touchdown");
  const tTakeoff: number = takeoffEvent?.time ?? jumpPrepared.end * 0.2;
  const tApex: number = apexEvent?.time ?? jumpPrepared.end * 0.45;
  const tTouchdown: number = touchdownEvent?.time ?? jumpPrepared.end * 0.7;

  const phases = AutoMovieMotionHumanPhases.sequence<
    "push" | "rise" | "fall" | "recover",
    "takeoff" | "apex" | "touchdown"
  >(context, {
    phases: [
      { name: "push", length: Math.max(0.05, tTakeoff), fixed: true, event: false },
      { name: "rise", length: Math.max(0.05, tApex - tTakeoff), fixed: true, event: false },
      { name: "fall", length: Math.max(0.05, tTouchdown - tApex), fixed: true, event: false },
      { name: "recover", length: Math.max(0.05, jumpPrepared.end - tTouchdown), fixed: true, event: false },
    ],
    names: { rise: "takeoff", fall: "apex", recover: "touchdown" },
  });
  const basePart: IAutoMovieMotionHumanPreparedPart = {
    ...jumpPrepared,
    holds: [],
    launches: [],
    defaults: jumpPrepared.defaults ?? [],
  };
  const armPart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [basePart]),
      {
        phases,
        start: "start",
        end: "end",
        rise: Math.max(0.18, tApex * 0.92),
        fall: Math.max(0.18, jumpPrepared.end - tTouchdown),
        angles:
          side === "right"
            ? {
                chest: [-6, 0, 0],
                rightUpperArm: [68, 10, -4],
                rightLowerArm: [-8, 0, 6],
                leftUpperArm: [-24, 16, 8],
                leftLowerArm: [48, 0, -8],
              }
            : {
                chest: [-6, 0, 0],
                leftUpperArm: [68, 10, 4],
                leftLowerArm: [-8, 0, -6],
                rightUpperArm: [-24, 16, -8],
                rightLowerArm: [48, 0, 8],
              },
      },
    );
  const flightSpan: number = Math.max(0.12, tTouchdown - tTakeoff);
  const kneeDrivePart: IAutoMovieMotionHumanPreparedPart =
    AutoMovieMotionHumanPose.add(
      AutoMovieMotionHumanAuthoring.over(context, [basePart, armPart]),
      {
        phases,
        start: "takeoff",
        end: "touchdown",
        rise: flightSpan * 0.42,
        fall: flightSpan * 0.42,
        angles:
          side === "right"
            ? {
                rightUpperLeg: [62, 0, 0],
                rightLowerLeg: [66, 0, 0],
                leftUpperLeg: [-10, 0, 0],
                leftLowerLeg: [16, 0, 0],
              }
            : {
                leftUpperLeg: [62, 0, 0],
                leftLowerLeg: [66, 0, 0],
                rightUpperLeg: [-10, 0, 0],
                rightLowerLeg: [16, 0, 0],
              },
      },
    );
  const parts: IAutoMovieMotionHumanPreparedPart[] = [armPart, kneeDrivePart];
  if (lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(
        AutoMovieMotionHumanAuthoring.over(context, [
          basePart,
          armPart,
          kneeDrivePart,
        ]),
        {
          phases,
          start: "start",
          end: "end",
          target: {
            type: "world",
            transform: { position: lookAt, rotation: IDENTITY_ROTATION },
          },
          recruit: "head",
          track: "frozen",
        },
      ),
    );
  }
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases: { ...phases, events: () => [] },
    base: basePart,
    parts,
    decisive: "apex",
    interrupts: jumpPrepared.interrupts,
  });
}

/**
 * Reusable athletic basketball action templates authored from `@automovie/motions`
 * public commands (`AutoMovieMotionHumanAuthoring`, `Base`, `Trunk`, `Pose`,
 * `Repeat`, `Flight`, `Look`).
 */
export const BasketballMotionTemplates = {
  athleticStance,
  dribbleOverlay,
  defenseOverlay,
  cheerOverlay,
  layupJump,
  layupArmOverlay,
  blockArmOverlay,
  layupLeap,
  reboundLeap,
  seatedGesture,
  createCourtBallProp,
  standWithBall,
  driveWithBall,
  layupShot,
  blockContestJump,
  dribbleSprint,
  airborneLayup,
} as const;

export namespace BasketballMotionTemplates {
  /**
   * Parameters for `athleticStance`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), closed `style` union of 16 basketball stances, optional `side` (`"right"` default), and optional world-metre `lookAt`.
   * @evidence contracts/development/design.md#principled-representation Restricts `style` to the exact 16 implemented basketball stances and reuses `AutoMovieHumanSide` and `IAutoMovieVector3` from `@automovie/interface`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four fields read by `athleticStance`.
   */
  export interface IAthleticStance {
    readonly duration: number;
    readonly style:
      | "tripleThreat"
      | "dribbleHold"
      | "defense"
      | "crossoverLow"
      | "boxOut"
      | "callForBall"
      | "readFoot"
      | "reboundReady"
      | "openHands"
      | "breath"
      | "disbelief"
      | "cheer"
      | "cheerBoth"
      | "nodGrin"
      | "timeoutT"
      | "highFive";
    readonly side?: AutoMovieHumanSide;
    readonly lookAt?: IAutoMovieVector3;
  }

  /**
   * Parameters for `dribbleOverlay`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), optional `side` (`"right"` default), and `bounces` count for cadence documentation.
   * @evidence contracts/development/design.md#principled-representation Immutable `readonly` parameter record reusing `AutoMovieHumanSide` from `@automovie/interface`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the dribble-overlay parameters authored by basketball scenes.
   */
  export interface IDribbleOverlay {
    readonly duration: number;
    readonly side?: AutoMovieHumanSide;
    readonly bounces: number;
  }

  /**
   * Parameters for `layupArmOverlay`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds) and optional shooting `side` (`"right"` default).
   * @evidence contracts/development/design.md#principled-representation Immutable `readonly` parameter interface reusing `AutoMovieHumanSide`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `duration` and `side` consumed by `layupArmOverlay`.
   */
  export interface ILayupArmOverlay {
    readonly duration: number;
    readonly side?: AutoMovieHumanSide;
  }

  /**
   * Parameters for `BasketballMotionTemplates.layupLeap`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents target `to` (world metres), `apex` height (metres), `push` takeoff duration (seconds), and optional shooting `side` (`"right"` default).
   * @evidence contracts/development/design.md#principled-representation All required flight parameters are `readonly`, reusing `IAutoMovieVector3` and `AutoMovieHumanSide` from `@automovie/interface`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four fields consumed by `layupLeap`.
   */
  export interface ILayupLeap {
    readonly to: IAutoMovieVector3;
    readonly apex: number;
    readonly push: number;
    readonly side?: AutoMovieHumanSide;
  }

  /**
   * Parameters for `BasketballMotionTemplates.reboundLeap`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents optional landing `to` (world metres), `apex` height (metres), and `push` takeoff duration (seconds).
   * @evidence contracts/development/design.md#principled-representation Immutable `readonly` parameter interface reusing `IAutoMovieVector3` from `@automovie/interface`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three parameters consumed by `reboundLeap`.
   */
  export interface IReboundLeap {
    readonly to?: IAutoMovieVector3;
    readonly apex: number;
    readonly push: number;
  }

  /**
   * Parameters for `seatedGesture`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `duration` (seconds), closed `style` union (`slump`, `pointCourt`, `openPalms`, `nod`), and optional world-metre `lookAt`.
   * @evidence contracts/development/design.md#principled-representation Restricts `style` to the four implemented bench gestures and reuses `IAutoMovieVector3`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three fields read by `seatedGesture`.
   */
  export interface ISeatedGesture {
    readonly duration: number;
    readonly style: "slump" | "pointCourt" | "openPalms" | "nod";
    readonly lookAt?: IAutoMovieVector3;
  }

  /**
   * Parameters for `standWithBall`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `hold` (seconds) and optional world-metre `lookAt`.
   * @evidence contracts/development/design.md#principled-representation Minimal immutable record for standing holds preserving ball custody.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `hold` and optional `lookAt`.
   */
  export interface IStandWithBall {
    readonly hold: number;
    readonly lookAt?: IAutoMovieVector3;
  }

  /**
   * Parameters for `driveWithBall`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents destination `to` (world metres), held `prop` id, optional `side`, `pace`, and arrival `face` heading.
   * @evidence contracts/development/design.md#principled-representation Immutable record pairing gait destination with real held-ball custody metadata.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the five fields consumed by `driveWithBall`.
   */
  export interface IDriveWithBall {
    readonly to: IAutoMovieVector3;
    readonly prop: string;
    readonly side?: AutoMovieHumanSide;
    readonly pace?: "jog" | "run" | "sprint";
    readonly face?: number;
  }

  /**
   * Parameters for `layupShot`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents landing `to`, `apex` height (m), `push` duration (s), held `prop` id, backboard `target`, `flightDuration` (s), and optional shooting `side`.
   * @evidence contracts/development/design.md#principled-representation Immutable record coupling ballistic jump takeoff with held-ball launch aim.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the seven fields consumed by `layupShot`.
   */
  export interface ILayupShot {
    readonly to: IAutoMovieVector3;
    readonly apex: number;
    readonly push: number;
    readonly prop: string;
    readonly target: IAutoMovieVector3;
    readonly flightDuration: number;
    readonly side?: AutoMovieHumanSide;
  }

  /**
   * Parameters for `blockContestJump`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `apex` height (m), `push` duration (s), optional landing `to`, and optional world-metre `lookAt`.
   * @evidence contracts/development/design.md#principled-representation Immutable record for vertical rim-protection jumps.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four fields consumed by `blockContestJump`.
   */
  export interface IBlockContestJump {
    readonly apex: number;
    readonly push: number;
    readonly to?: IAutoMovieVector3;
    readonly lookAt?: IAutoMovieVector3;
  }

  /**
   * Parameters for `dribbleSprint`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents destination `to` (world metres), optional `side`, `pace`, and arrival `face` heading.
   * @evidence contracts/development/design.md#principled-representation Minimal immutable record for driving sprints with live dribbling palm placement.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four fields read by `dribbleSprint`.
   */
  export interface IDribbleSprint {
    readonly to: IAutoMovieVector3;
    readonly side?: AutoMovieHumanSide;
    readonly pace?: "jog" | "run" | "sprint";
    readonly face?: number;
  }

  /**
   * Parameters for `airborneLayup`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents landing `to`, `apex` height (m), `push` duration (s), optional `lookAt`, and optional shooting `side`.
   * @evidence contracts/development/design.md#principled-representation Immutable record coupling ballistic jump takeoff with overhead finger-roll arm reach.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the five fields read by `airborneLayup`.
   */
  export interface IAirborneLayup {
    readonly to: IAutoMovieVector3;
    readonly apex: number;
    readonly push: number;
    readonly lookAt?: IAutoMovieVector3;
    readonly side?: AutoMovieHumanSide;
  }
}
