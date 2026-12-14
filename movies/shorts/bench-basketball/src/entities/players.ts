import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Closed union of all 14 cast members staged in **《한 발》 (`one-step`)**:
 * - Shohoku court 5: `miyagi` (#7, 168 cm), `sakuragi` (#10, 188 cm), `shohoku-4`, `shohoku-11`, `shohoku-14`
 * - Opponent court 5: `defender-6` (#6, 174 cm), `defender-12` (#12, 192 cm), `opp-8`, `opp-9`, `opp-15`
 * - Shohoku bench: `coach`, `bench-1`, `bench-2`, `bench-3`
 */
export type BasketballCastId =
  | "miyagi"
  | "sakuragi"
  | "defender-6"
  | "defender-12"
  | "shohoku-4"
  | "shohoku-11"
  | "shohoku-14"
  | "opp-8"
  | "opp-9"
  | "opp-15"
  | "coach"
  | "bench-1"
  | "bench-2"
  | "bench-3";

export const ALL_BASKETBALL_CAST_IDS: readonly BasketballCastId[] = [
  "miyagi",
  "sakuragi",
  "defender-6",
  "defender-12",
  "shohoku-4",
  "shohoku-11",
  "shohoku-14",
  "opp-8",
  "opp-9",
  "opp-15",
  "coach",
  "bench-1",
  "bench-2",
  "bench-3",
] as const;

export const CORE_BASKETBALL_CAST_IDS: readonly BasketballCastId[] = [
  "miyagi",
  "sakuragi",
  "defender-6",
  "defender-12",
] as const;

export interface IBasketballSubject {
  readonly id: BasketballCastId;
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  readonly body: IAutoMovieMotionHumanBody;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

export interface IBasketballActor {
  readonly id: BasketballCastId;
  readonly root: THREE.Group;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  place(pose: IAutoMoviePose, filmSeconds: number): void;
  dispose(): void;
}

interface ICastSpec {
  readonly id: BasketballCastId;
  readonly statureMm: number;
  readonly massKg: number;
  readonly shoulderScale?: number;
  readonly partColors: Readonly<Record<string, number>>;
}

/** Build canonical male `IAutoMovieHumanParameters` scaled cleanly to stature (mm) & optional shoulder breadth. */
function basketballHumanParameters(
  statureMm: number,
  shoulderScale: number = 1.0,
): IAutoMovieHumanParameters {
  const s = statureMm / 1755.81;
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage: 13.0,
        stature: statureMm,
        chestCircumference: 985.0 * s * (0.5 + 0.5 * shoulderScale),
        bustPointWidth: 215.73 * s * shoulderScale,
        underbustCircumference: 915.0 * s,
        sideNeckToBustPoint: 272.28 * s,
        waistCircumference: 810.0 * s,
        hipCircumference: 965.0 * s,
        neckBaseCircumference: 404.0 * s,
        neckCircumference: 375.0 * s,
        upperArmLength: 340.79 * s,
        forearmLength: 269.84 * s,
        elbowCircumference: 274.0 * s,
        wristCircumference: 172.0 * s,
        thighCircumference: 590.0 * s,
        kneeCircumference: 384.0 * s,
        calfCircumference: 376.0 * s,
        handCircumference: 213.74 * s,
        backNeckToWaist: 402.79 * s,
        acrossBackShoulderWidth: 420.0 * s * shoulderScale,
        highHipCircumference: 872.0 * s,
        upperArmCircumference: 334.0 * s,
        forearmCircumference: 276.0 * s,
        inseam: 745.0 * s,
      },
    },
    head: {
      length: 197.09,
      cephalicIndex: 76.95,
      circumference: 567.58,
      height: 227.18,
      faceHeight: 127.19,
      faceWidth: 140.44,
      mandibularWidth: 104.48,
      minimumFrontalWidth: 111.37,
      mouthOpening: 54,
      mandibularLaterotrusion: 11,
      face: {
        eyePair: {
          left: { palpebralFissureLength: 28.79, palpebralFissureHeight: 8.32 },
          right: { palpebralFissureLength: 28.79, palpebralFissureHeight: 8.32 },
        },
        intercanthalWidth: 32.69,
        nose: { width: 36.09, height: 56.59, protrusion: 21.0 },
        mouth: {
          width: 50.89,
          upperVermilionHeight: 7.5,
          lowerVermilionHeight: 8.7,
        },
      },
      earPair: {
        left: { length: 64.66, breadth: 30.82, protrusion: 24.2 },
        right: { length: 64.66, breadth: 30.82, protrusion: 24.2 },
      },
    },
    extremities: {
      hands: {
        left: {
          handLength: 193.76 * s,
          palmLength: 116.78 * s,
          handBreadth: 90.41 * s,
          thumbLength: 58.66 * s,
        },
        right: {
          handLength: 193.76 * s,
          palmLength: 116.78 * s,
          handBreadth: 90.41 * s,
          thumbLength: 58.66 * s,
        },
      },
      feet: {
        left: {
          footLength: 269.65 * s,
          footBreadth: 100.59 * s,
          ankleHeight: 67.06 * s,
        },
        right: {
          footLength: 269.65 * s,
          footBreadth: 100.59 * s,
          ankleHeight: 67.06 * s,
        },
      },
    },
  };
}

/** Expand a clean team-uniform palette into the Polygon Man bone color map. */
function makeUniformPalette(p: {
  readonly head: number;
  readonly skin: number;
  readonly jersey: number;
  readonly trim: number;
  readonly shorts: number;
  readonly shoes: number;
  readonly socks?: number;
}): Readonly<Record<string, number>> {
  const map: Record<string, number> = {
    head: p.head,
    neck: p.skin,
    spine: p.jersey,
    chest: p.jersey,
    upperChest: p.trim,
    hips: p.shorts,
    leftShoulder: p.trim,
    rightShoulder: p.trim,
    leftUpperArm: p.skin,
    rightUpperArm: p.skin,
    leftLowerArm: p.skin,
    rightLowerArm: p.skin,
    leftHand: p.skin,
    rightHand: p.skin,
    leftUpperLeg: p.shorts,
    rightUpperLeg: p.shorts,
    leftLowerLeg: p.socks ?? p.skin,
    rightLowerLeg: p.socks ?? p.skin,
    leftFoot: p.shoes,
    rightFoot: p.shoes,
    leftToes: p.shoes,
    rightToes: p.shoes,
  };
  for (const side of ["left", "right"] as const) {
    for (const finger of ["Thumb", "Index", "Middle", "Ring", "Little"] as const) {
      for (const seg of ["Metacarpal", "Proximal", "Intermediate", "Distal"] as const) {
        map[`${side}${finger}${seg}`] = p.skin;
      }
    }
  }
  return map;
}

const SHOHOKU_WHITE = 0xf4f5f7;
const SHOHOKU_CRIMSON = 0xcc2229;
const SHOHOKU_TRIM_DARK = 0xb51b22;
const OPP_NAVY = 0x1a2a4a;
const OPP_TRIM_WHITE = 0xdbe3f0;
const OPP_SHORTS = 0x15223c;
const SKIN_TONE = 0xe3b996;
const SKIN_TONE_TAN = 0xd9ac88;
const SAKURAGI_RED_HEAD = 0xd93526; // Iconic Sakuragi crimson-red head for instant silhouette read!
const COACH_TRACKSUIT = 0x223352;

const CAST_SPECS: Readonly<Record<BasketballCastId, ICastSpec>> = {
  miyagi: {
    id: "miyagi",
    statureMm: 1680,
    massKg: 59,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0xc9252d,
      socks: 0xefefef,
    }),
  },
  sakuragi: {
    id: "sakuragi",
    statureMm: 1880,
    massKg: 83,
    shoulderScale: 1.04,
    partColors: makeUniformPalette({
      head: SAKURAGI_RED_HEAD,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0x1c1c20,
      socks: 0xefefef,
    }),
  },
  "defender-6": {
    id: "defender-6",
    statureMm: 1740,
    massKg: 68,
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: OPP_NAVY,
      trim: OPP_TRIM_WHITE,
      shorts: OPP_SHORTS,
      shoes: 0x222c3c,
      socks: 0xe2e7f0,
    }),
  },
  "defender-12": {
    id: "defender-12",
    statureMm: 1920,
    massKg: 92,
    shoulderScale: 1.12, // Wide-shouldered help defender (`docs/body/brief/cast/help-defender.md`)
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: OPP_NAVY,
      trim: OPP_TRIM_WHITE,
      shorts: OPP_SHORTS,
      shoes: 0x1a2330,
      socks: 0xe2e7f0,
    }),
  },
  "shohoku-4": {
    id: "shohoku-4",
    statureMm: 1940,
    massKg: 90,
    shoulderScale: 1.08,
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_TRIM_DARK,
      shorts: SHOHOKU_WHITE,
      shoes: 0x26262a,
    }),
  },
  "shohoku-11": {
    id: "shohoku-11",
    statureMm: 1870,
    massKg: 75,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0x28282c,
    }),
  },
  "shohoku-14": {
    id: "shohoku-14",
    statureMm: 1840,
    massKg: 71,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0xb82026,
    }),
  },
  "opp-8": {
    id: "opp-8",
    statureMm: 1820,
    massKg: 74,
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: OPP_NAVY,
      trim: OPP_TRIM_WHITE,
      shorts: OPP_SHORTS,
      shoes: 0x242e3d,
    }),
  },
  "opp-9": {
    id: "opp-9",
    statureMm: 1860,
    massKg: 78,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: OPP_NAVY,
      trim: OPP_TRIM_WHITE,
      shorts: OPP_SHORTS,
      shoes: 0x242e3d,
    }),
  },
  "opp-15": {
    id: "opp-15",
    statureMm: 1890,
    massKg: 82,
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: OPP_NAVY,
      trim: OPP_TRIM_WHITE,
      shorts: OPP_SHORTS,
      shoes: 0x242e3d,
    }),
  },
  coach: {
    id: "coach",
    statureMm: 1740,
    massKg: 78,
    partColors: {
      ...makeUniformPalette({
        head: 0xe6c8ae,
        skin: 0xe6c8ae,
        jersey: COACH_TRACKSUIT,
        trim: 0x1b2944,
        shorts: 0x1e2c46,
        shoes: 0x2b2b2e,
        socks: 0x1e2c46,
      }),
      leftUpperArm: COACH_TRACKSUIT,
      rightUpperArm: COACH_TRACKSUIT,
      leftLowerArm: COACH_TRACKSUIT,
      rightLowerArm: COACH_TRACKSUIT,
      leftUpperLeg: 0x1e2c46,
      rightUpperLeg: 0x1e2c46,
      leftLowerLeg: 0x1e2c46,
      rightLowerLeg: 0x1e2c46,
    },
  },
  "bench-1": {
    id: "bench-1",
    statureMm: 1780,
    massKg: 68,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0x333338,
    }),
  },
  "bench-2": {
    id: "bench-2",
    statureMm: 1760,
    massKg: 67,
    partColors: makeUniformPalette({
      head: SKIN_TONE_TAN,
      skin: SKIN_TONE_TAN,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0x333338,
    }),
  },
  "bench-3": {
    id: "bench-3",
    statureMm: 1800,
    massKg: 70,
    partColors: makeUniformPalette({
      head: SKIN_TONE,
      skin: SKIN_TONE,
      jersey: SHOHOKU_WHITE,
      trim: SHOHOKU_CRIMSON,
      shorts: SHOHOKU_WHITE,
      shoes: 0x333338,
    }),
  },
};

const SUBJECT_CACHE = new Map<BasketballCastId, IBasketballSubject>();
const CANONICAL_BODY_CACHE = new Map<
  string,
  {
    readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
    readonly body: IAutoMovieMotionHumanBody;
    readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
  }
>();

/** Prepare one cast member's canonical Polygon Man body and motion profile once (reusing identical stature/mass builds). */
export function prepareBasketballSubject(
  id: BasketballCastId,
): IBasketballSubject {
  const cached = SUBJECT_CACHE.get(id);
  if (cached !== undefined) return cached;
  const spec = CAST_SPECS[id];
  const shoulderScale = spec.shoulderScale ?? 1.0;
  // Share identical canonical anthropometric builds across matching background/bench stature tiers for fast startup!
  const statureBucket =
    id === "bench-1" || id === "bench-2" || id === "bench-3"
      ? "bench-1780"
      : id === "opp-8" || id === "opp-9" || id === "opp-15"
        ? "opp-wing-1860"
        : id === "shohoku-11" || id === "shohoku-14"
          ? "shohoku-wing-1855"
          : `${spec.statureMm}-${spec.massKg}-${shoulderScale}`;
  let shared = CANONICAL_BODY_CACHE.get(statureBucket);
  if (shared === undefined) {
    const buildStature =
      statureBucket === "bench-1780"
        ? 1780
        : statureBucket === "opp-wing-1860"
          ? 1860
          : statureBucket === "shohoku-wing-1855"
            ? 1855
            : spec.statureMm;
    const buildMass =
      statureBucket === "bench-1780"
        ? 68
        : statureBucket === "opp-wing-1860"
          ? 78
          : statureBucket === "shohoku-wing-1855"
            ? 73
            : spec.massKg;
    const canonical: IAutoMovieHumanCanonicalBody.IBody =
      AutoMovieHumanCanonicalBody.prepare(
        basketballHumanParameters(buildStature, shoulderScale),
        {
          id: `${statureBucket}-body`,
          mass: buildMass,
        },
      );
    const body: IAutoMovieMotionHumanBody = AutoMovieMotionHumanBody.create(
      canonical.skeleton,
      canonical.profile,
      canonical.anthropometry,
    );
    const display: IAutoMovieHumanCanonicalBody.IDisplay =
      AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
    shared = { canonical, body, display };
    CANONICAL_BODY_CACHE.set(statureBucket, shared);
  }
  const subject: IBasketballSubject = {
    id,
    canonical: shared.canonical,
    body: shared.body,
    display: shared.display,
  };
  SUBJECT_CACHE.set(id, subject);
  return subject;
}

/** Reflect a canonical rig world point `(x, y, z)` into Human draw axes `(z, y, x)` for `AutoMovieRenderHumanCartoon`. */
function reflectToHumanSpace(p: IAutoMovieVector3): IAutoMovieVector3 {
  return { x: p.z, y: p.y, z: p.x };
}

/** Build expressive beat-timed cartoon face cues for each cast member (`AutoMovieRenderHumanCartoon`). */
function buildFaceCues(
  id: BasketballCastId,
): readonly AutoMovieRenderHumanCartoon.IFaceCue[] {
  if (id === "miyagi") {
    return [
      // Focused intense guard gaze through final possession
      {
        at: 0,
        units: [
          { unit: "browLowerer", intensity: 0.65, side: "both" },
          { unit: "lidTightener", intensity: 0.35, side: "both" },
          { unit: "lipTightener", intensity: 0.45, side: "both" },
        ],
      },
      // Sharp pass-look fake & explosive drive determination
      {
        at: 6.7,
        ease: 0.18,
        hold: 3.4,
        units: [
          { unit: "browLowerer", intensity: 0.85, side: "both" },
          { unit: "lidTightener", intensity: 0.55, side: "both" },
          { unit: "lipPressor", intensity: 0.6, side: "both" },
        ],
      },
      // Swish & bright Slam Dunk Polygon Man grin ("좋은 자리였어.") + warm mutual recognition
      {
        at: 11.4,
        ease: 0.28,
        hold: 1.0,
        units: [
          { unit: "cheekRaiser", intensity: 0.75, side: "both" },
          { unit: "lipCornerPuller", intensity: 0.92, side: "both" },
          { unit: "lipsPart", intensity: 0.35, side: "both" },
        ],
        jaw: { opening: 6 },
      },
      {
        at: 12.8,
        ease: 0.25,
        units: [
          { unit: "cheekRaiser", intensity: 0.85, side: "both" },
          { unit: "lipCornerPuller", intensity: 1.0, side: "both" },
          { unit: "lipsPart", intensity: 0.42, side: "both" },
        ],
        jaw: { opening: 8 },
      },
    ];
  }

  if (id === "sakuragi") {
    return [
      // Eager intensity opening
      {
        at: 0,
        units: [
          { unit: "browLowerer", intensity: 0.55, side: "both" },
          { unit: "lipTightener", intensity: 0.4, side: "both" },
        ],
      },
      // Shouting "나 줘! 내가 넣어!" while crowding Miyagi's lane (`2.2 -> 4.2 s`)
      {
        at: 2.15,
        ease: 0.15,
        hold: 1.85,
        units: [
          { unit: "browLowerer", intensity: 0.78, side: "both" },
          { unit: "upperLidRaiser", intensity: 0.45, side: "both" },
          { unit: "lipsPart", intensity: 0.95, side: "both" },
          { unit: "jawDrop", intensity: 0.88, side: "both" },
        ],
        jaw: { opening: 22 },
      },
      // Eyes snap wide realizing empty left block (`4.25 s`) & focused sprint/catch-ready
      {
        at: 4.25,
        ease: 0.14,
        hold: 2.0,
        units: [
          { unit: "innerBrowRaiser", intensity: 0.72, side: "both" },
          { unit: "outerBrowRaiser", intensity: 0.65, side: "both" },
          { unit: "upperLidRaiser", intensity: 0.65, side: "both" },
          { unit: "lipsPart", intensity: 0.3, side: "both" },
        ],
        jaw: { opening: 5 },
      },
      // Ready target grin on left block watching Miyagi's fake & drive
      {
        at: 6.5,
        ease: 0.2,
        hold: 4.6,
        units: [
          { unit: "browLowerer", intensity: 0.45, side: "both" },
          { unit: "lipCornerPuller", intensity: 0.48, side: "both" },
          { unit: "lipsPart", intensity: 0.25, side: "both" },
        ],
        jaw: { opening: 4 },
      },
      // Huge charismatic Sakuragi grin & "형도 빠르더라." + high-five (`11.4 -> 15.0 s`)
      {
        at: 11.4,
        ease: 0.22,
        units: [
          { unit: "cheekRaiser", intensity: 0.9, side: "both" },
          { unit: "lipCornerPuller", intensity: 1.0, side: "both" },
          { unit: "lipsPart", intensity: 0.6, side: "both" },
          { unit: "jawDrop", intensity: 0.45, side: "both" },
        ],
        jaw: { opening: 14 },
      },
    ];
  }

  if (id === "defender-12" || id === "defender-6") {
    return [
      {
        at: 0,
        units: [
          { unit: "browLowerer", intensity: 0.8, side: "both" },
          { unit: "lidTightener", intensity: 0.5, side: "both" },
          { unit: "lipTightener", intensity: 0.55, side: "both" },
        ],
      },
      // Shock & dismay as buzzer-beater drops and scoreboard flips `60–59`
      {
        at: 10.9,
        ease: 0.2,
        units: [
          { unit: "innerBrowRaiser", intensity: 0.85, side: "both" },
          { unit: "outerBrowRaiser", intensity: 0.65, side: "both" },
          { unit: "lipCornerDepressor", intensity: 0.85, side: "both" },
          { unit: "lipsPart", intensity: 0.55, side: "both" },
        ],
        jaw: { opening: 11 },
      },
    ];
  }

  // Shohoku teammates & bench: focused during play -> ecstatic cheers at `11.1 s`
  if (id.startsWith("shohoku-") || id.startsWith("bench-") || id === "coach") {
    return [
      {
        at: 0,
        units: [{ unit: "browLowerer", intensity: 0.35, side: "both" }],
      },
      {
        at: 11.1,
        ease: 0.25,
        units: [
          { unit: "cheekRaiser", intensity: 0.78, side: "both" },
          { unit: "lipCornerPuller", intensity: 0.95, side: "both" },
          { unit: "lipsPart", intensity: 0.55, side: "both" },
        ],
        jaw: { opening: 11 },
      },
    ];
  }

  // Other opponent defenders: focused -> dismayed
  return [
    {
      at: 0,
      units: [{ unit: "browLowerer", intensity: 0.5, side: "both" }],
    },
    {
      at: 11.1,
      ease: 0.25,
      units: [
        { unit: "innerBrowRaiser", intensity: 0.6, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.75, side: "both" },
      ],
    },
  ];
}

/**
 * Mount a canonical Polygon Man actor with its `AutoMovieRenderHumanCartoon` face driver
 * (blinks, world-space gaze tracking, FACS expressions) and MoveIt-style self-collision exclusions.
 */
export function createBasketballActor(
  subject: IBasketballSubject,
  gazeWorldAt?: (filmSeconds: number) => IAutoMovieVector3 | undefined,
): IBasketballActor {
  const spec = CAST_SPECS[subject.id];
  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
      partColors: spec.partColors,
      profile: subject.canonical.profile,
    });

  // Warm matte sport-jersey & skin roughness
  for (const mesh of figure.drawing.parts.values()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      mesh.material.roughness = 0.68;
      mesh.material.metalness = 0.04;
    }
  }

  const driverResult = AutoMovieRenderHumanCartoon.prepareDriver({
    seed: `one-step-face-${subject.id}`,
    blink:
      subject.id === "miyagi" || subject.id === "sakuragi"
        ? "focused"
        : "rest",
    gazeAt:
      gazeWorldAt === undefined
        ? undefined
        : (t: number) => {
            const worldTarget = gazeWorldAt(t);
            return worldTarget === undefined
              ? undefined
              : reflectToHumanSpace(worldTarget);
          },
    cues: buildFaceCues(subject.id),
  });
  if (!driverResult.success) {
    throw new Error(
      `Failed to prepare cartoon face driver for ${subject.id}: ${JSON.stringify(driverResult.errors)}`,
    );
  }
  const faceDriver = driverResult.value;

  const root = new THREE.Group();
  root.name = `actor.${subject.id}`;
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  // Rebind self-collision exclusions whenever cartoon face rebuilds marks so face never flags head self-overlap.
  const bindExclusions = (): void => {
    const existingBody = AutoMovieRenderCollisionSource.jointedBody(
      figure.drawing.object,
    );
    if (existingBody === undefined) return;

    const bodyMeshes: THREE.Object3D[] = [];
    const faceMeshes: THREE.Object3D[] = [];
    figure.drawing.object.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (
          obj.name.startsWith("human.cartoon.") ||
          (obj.parent?.name.startsWith("human.cartoon.") ?? false)
        ) {
          faceMeshes.push(obj);
        } else if (obj.visible) {
          bodyMeshes.push(obj);
        }
      }
    });

    const allParts = new Set<THREE.Object3D>([
      ...existingBody.parts,
      ...bodyMeshes,
      ...faceMeshes,
    ]);
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existingBody.exclusions.map(
        ([a, b]): [THREE.Object3D, THREE.Object3D] => [a, b],
      ),
    ];
    for (const fm of faceMeshes) {
      for (const bm of bodyMeshes) exclusions.push([fm, bm]);
      for (const fm2 of faceMeshes) {
        if (fm !== fm2) exclusions.push([fm, fm2]);
      }
    }
    AutoMovieRenderCollisionSource.bindJointedBody(figure.drawing.object, {
      parts: [...allParts],
      exclusions,
      give: AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE,
    });
  };

  let exclusionsBound = false;

  return {
    id: subject.id,
    root,
    figure,
    place(pose: IAutoMoviePose, filmSeconds: number): void {
      const posed = subject.display.posed(pose);
      const headPlaced = posed.find((b) => b.bone === "head");
      const headTransform: IAutoMovieRigidTransform =
        headPlaced !== undefined
          ? {
              position: headPlaced.position,
              rotation: headPlaced.rotation,
            }
          : {
              position: { x: 0, y: 1.6, z: 0 },
              rotation: { x: 0, y: 0, z: 0, w: 1 },
            };
      const faceSample = faceDriver(filmSeconds, headTransform);
      figure.place(
        { posed, compression: pose.compression },
        faceSample.head,
        faceSample.expression,
      );
      if (!exclusionsBound) {
        bindExclusions();
        exclusionsBound = true;
      }
    },
    dispose(): void {
      figure.dispose();
      root.clear();
    },
  };
}
