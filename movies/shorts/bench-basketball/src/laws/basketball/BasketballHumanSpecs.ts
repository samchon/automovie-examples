import type { IAutoMovieHumanParameters } from "@automovie/interface";

const SKIN: number = 0xdba988;
const BUKSAN_WHITE: number = 0xf2f4f7;
const BUKSAN_RED: number = 0xc6242d;
const NAVY_BLUE: number = 0x1d2e52;
const NAVY_ACCENT: number = 0xe8edf5;
const NAVY_SHOE: number = 0x262c38;
const COACH_JACKET: number = 0x1f2a3e;
const COACH_PANTS: number = 0x2d323b;
const REF_SHIRT: number = 0x9aa3ad;
const REF_PANTS: number = 0x25282e;

function playerPalette(
  jersey: number,
  trim: number,
  shorts: number,
  shoe: number,
  headTint: number = SKIN,
): Readonly<Record<string, number>> {
  return {
    head: headTint,
    neck: SKIN,
    chest: jersey,
    upperChest: jersey,
    spine: jersey,
    hips: shorts,
    pelvis: shorts,
    leftShoulder: jersey,
    rightShoulder: jersey,
    leftUpperArm: SKIN,
    leftLowerArm: SKIN,
    leftHand: SKIN,
    rightUpperArm: SKIN,
    rightLowerArm: SKIN,
    rightHand: SKIN,
    leftUpperLeg: shorts,
    rightUpperLeg: shorts,
    leftLowerLeg: SKIN,
    rightLowerLeg: SKIN,
    leftFoot: shoe,
    rightFoot: shoe,
    leftToes: shoe,
    rightToes: shoe,
  };
}

function staffPalette(
  top: number,
  bottom: number,
  shoe: number,
): Readonly<Record<string, number>> {
  return {
    head: SKIN,
    neck: SKIN,
    chest: top,
    upperChest: top,
    spine: top,
    hips: bottom,
    pelvis: bottom,
    leftShoulder: top,
    rightShoulder: top,
    leftUpperArm: top,
    leftLowerArm: top,
    leftHand: SKIN,
    rightUpperArm: top,
    rightLowerArm: top,
    rightHand: SKIN,
    leftUpperLeg: bottom,
    rightUpperLeg: bottom,
    leftLowerLeg: bottom,
    rightLowerLeg: bottom,
    leftFoot: shoe,
    rightFoot: shoe,
    leftToes: shoe,
    rightToes: shoe,
  };
}

function scaledMaleParams(
  statureMm: number,
  shoulderScale: number = 1.0,
  girthScale: number = 1.0,
): IAutoMovieHumanParameters {
  const s: number = statureMm / 1755.8;
  const g: number = s * girthScale;
  const h: number = Math.pow(s, 0.45);
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage: 14.5,
        stature: statureMm,
        chestCircumference: 965 * g,
        bustPointWidth: 210 * s * shoulderScale,
        underbustCircumference: 895 * g,
        sideNeckToBustPoint: 268 * s,
        waistCircumference: 795 * g,
        hipCircumference: 945 * g,
        neckBaseCircumference: 398 * g,
        neckCircumference: 370 * g,
        upperArmLength: 338 * s,
        forearmLength: 268 * s,
        elbowCircumference: 270 * g,
        wristCircumference: 171 * g,
        thighCircumference: 575 * g,
        kneeCircumference: 378 * g,
        calfCircumference: 372 * g,
        handCircumference: 212 * h,
        backNeckToWaist: 402 * s,
        acrossBackShoulderWidth: 422 * s * shoulderScale,
        highHipCircumference: 850 * g,
        upperArmCircumference: 330 * g,
        forearmCircumference: 275 * g,
        inseam: 745 * s,
      },
    },
    head: {
      length: 196 * h,
      cephalicIndex: 77.2,
      circumference: 566 * h,
      height: 226 * h,
      faceHeight: 126 * h,
      faceWidth: 140 * h,
      mandibularWidth: 104 * h,
      minimumFrontalWidth: 111 * h,
      mouthOpening: 54,
      mandibularLaterotrusion: 11,
      face: {
        eyePair: {
          left: {
            palpebralFissureLength: 28.8 * h,
            palpebralFissureHeight: 8.3 * h,
          },
          right: {
            palpebralFissureLength: 28.8 * h,
            palpebralFissureHeight: 8.3 * h,
          },
        },
        intercanthalWidth: 32.6 * h,
        nose: {
          width: 36.0 * h,
          height: 56.5 * h,
          protrusion: 21.0 * h,
        },
        mouth: {
          width: 50.8 * h,
          upperVermilionHeight: 7.5 * h,
          lowerVermilionHeight: 8.7 * h,
        },
      },
      earPair: {
        left: { length: 64.0 * h, breadth: 30.6 * h, protrusion: 24.2 * h },
        right: { length: 64.0 * h, breadth: 30.6 * h, protrusion: 24.2 * h },
      },
    },
    extremities: {
      hands: {
        left: {
          handLength: 194 * h,
          palmLength: 116 * h,
          handBreadth: 90 * h,
          thumbLength: 58 * h,
        },
        right: {
          handLength: 194 * h,
          palmLength: 116 * h,
          handBreadth: 90 * h,
          thumbLength: 58 * h,
        },
      },
      feet: {
        left: {
          footLength: 268 * s,
          footBreadth: 100 * s,
          ankleHeight: 65 * s,
        },
        right: {
          footLength: 268 * s,
          footBreadth: 100 * s,
          ankleHeight: 65 * s,
        },
      },
    },
    appearance: {
      skin: { oiliness: 0.3, wrinkles: 0, seed: 51003 },
      hair: {
        style: "short",
        color: "black",
        length: 90,
        curl: "II",
        hairline: "rectangular",
      },
      browPair: { left: { color: "black" }, right: { color: "black" } },
      lashPair: {
        left: { color: "black", length: 8 },
        right: { color: "black", length: 8 },
      },
      underwear: { bottom: "boxerBriefs", top: "none", color: "#3D454B" },
    },
  };
}

const SPECS: Readonly<
  Record<BasketballHumanSpecs.RoleId, BasketballHumanSpecs.IHumanSpec>
> = {
  miyagi: {
    params: scaledMaleParams(1680, 0.98, 0.96),
    mass: 59,
    partColors: playerPalette(
      BUKSAN_WHITE,
      BUKSAN_RED,
      BUKSAN_RED,
      BUKSAN_RED,
    ),
    jerseyNumber: "7",
    numberColor: "#C6242D",
    hairCapColor: 0x1e1d22,
  },
  sakuragi: {
    params: scaledMaleParams(1880, 1.04, 1.02),
    mass: 83,
    partColors: playerPalette(
      BUKSAN_WHITE,
      BUKSAN_RED,
      BUKSAN_RED,
      BUKSAN_RED,
    ),
    jerseyNumber: "10",
    numberColor: "#C6242D",
    hairCapColor: 0xd93226,
  },
  onBallDefender: {
    params: scaledMaleParams(1730, 1.0, 0.99),
    mass: 66,
    partColors: playerPalette(NAVY_BLUE, NAVY_ACCENT, NAVY_BLUE, NAVY_SHOE),
    jerseyNumber: "6",
    numberColor: "#F4F6FA",
    hairCapColor: 0x222328,
  },
  helpDefender: {
    params: scaledMaleParams(1910, 1.1, 1.07),
    mass: 89,
    partColors: playerPalette(NAVY_BLUE, NAVY_ACCENT, NAVY_BLUE, NAVY_SHOE),
    jerseyNumber: "12",
    numberColor: "#F4F6FA",
    hairCapColor: 0x1d1e22,
  },
  buksanWing: {
    params: scaledMaleParams(1800, 1.0, 1.0),
    mass: 73,
    partColors: playerPalette(
      BUKSAN_WHITE,
      BUKSAN_RED,
      BUKSAN_RED,
      BUKSAN_RED,
    ),
    hairCapColor: 0x222226,
  },
  navyWing: {
    params: scaledMaleParams(1810, 1.01, 1.01),
    mass: 75,
    partColors: playerPalette(NAVY_BLUE, NAVY_ACCENT, NAVY_BLUE, NAVY_SHOE),
    hairCapColor: 0x23242a,
  },
  coach: {
    params: scaledMaleParams(1740, 1.03, 1.08),
    mass: 78,
    partColors: staffPalette(COACH_JACKET, COACH_PANTS, 0x202227),
    hairCapColor: 0xd0d4da,
  },
  referee: {
    params: scaledMaleParams(1760, 1.0, 1.0),
    mass: 72,
    partColors: staffPalette(REF_SHIRT, REF_PANTS, 0x1c1d21),
    hairCapColor: 0x2a2b30,
  },
};

/**
 * Look up the canonical ANSUR body spec and uniform palette for a named basketball role.
 *
 * @param role Closed role identifier from `BasketballHumanSpecs.RoleId`.
 * @returns Immutable `BasketballHumanSpecs.IHumanSpec` with anthropometric parameters (mm), mass (kg), and Polygon Man part colors.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the closed `RoleId` input and returned immutable spec containing mm-unit `IAutoMovieHumanParameters`, kg `mass`, hex `partColors`, and optional jersey number/hair cap color.
 * @evidence contracts/development/implementation.md#principled-implementation Indexes the static `SPECS` table built via `scaledMaleParams` against ANSUR male baseline (`1755.8 mm`) so Miyagi (`1680 mm`), Sakuragi (`1880 mm`), OnBallDefender (`1730 mm`), HelpDefender (`1910 mm`, `1.1x` shoulder scale), perimeter players, coach, and referee match their brief facts.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` lookup into a prebuilt static table with zero allocations or hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Encodes the cast statures, builds, and uniform distinctions established in `docs/body/brief/cast/*.md` and `docs/body/brief/crowds/players.md` (with official heights `168 cm` for Miyagi and `188 cm` for Sakuragi).
 * @evidence contracts/development/behaviors.md#relational-goals Pure lookup table whose output varies strictly by `role`, ensuring height and shoulder contrast between guard (`168 cm`), forward (`188 cm`), and broad-shouldered help defender (`191 cm`) hold consistently across geometry and motion.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic lookup returning an immutable module constant with zero time or run-to-run variation.
 */
export function getBasketballHumanSpec(
  role: BasketballHumanSpecs.RoleId,
): BasketballHumanSpecs.IHumanSpec {
  return SPECS[role];
}

/**
 * Canonical ANSUR-scaled body measurements, masses and fitted Polygon Man bone
 * palettes for every player, coach and referee in `bench-basketball`.
 */
export const BasketballHumanSpecs = {
  SPECS,
  get: getBasketballHumanSpec,
} as const;

export namespace BasketballHumanSpecs {
  /**
   * Role identifiers across both basketball shorts.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Enumerates all eight cast, perimeter, and staff roles supported by `BasketballHumanSpecs`.
   * @evidence contracts/development/design.md#principled-representation Closed string-literal union guaranteeing exhaustive indexing into `SPECS` with no invalid role strings.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Contains exactly the eight roles present in `one-step` and `right-here`.
   */
  export type RoleId =
    | "miyagi"
    | "sakuragi"
    | "onBallDefender"
    | "helpDefender"
    | "buksanWing"
    | "navyWing"
    | "coach"
    | "referee";

  /**
   * Complete specification to prepare one canonical Polygon Man body.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents anthropometric `params` (`IAutoMovieHumanParameters` in mm), `mass` in kg, bone-keyed hex `partColors`, and optional `jerseyNumber`, CSS `numberColor`, and hex `hairCapColor`.
   * @evidence contracts/development/design.md#principled-representation Pairs body dimensions, mass, and visual palette as `readonly` fields so every Polygon Man rig and its motion body share identical physical measurements.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the body-preparation and uniform-appearance fields consumed by `createBasketballPolygonRig`, reusing `IAutoMovieHumanParameters` from `@automovie/interface`.
   */
  export interface IHumanSpec {
    readonly params: IAutoMovieHumanParameters;
    readonly mass: number;
    readonly partColors: Readonly<Record<string, number>>;
    readonly jerseyNumber?: string;
    readonly numberColor?: string;
    readonly hairCapColor?: number;
  }
}
