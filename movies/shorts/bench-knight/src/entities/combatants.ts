import { AutoMovieArchetypeArmour } from "@automovie/archetypes";
import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieModel,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanProp,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanBody,
  AutoMovieMotionHumanObject,
} from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
  AutoMovieRenderPreparedModel,
  type IAutoMovieRenderModelInstance,
  type IAutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

/** Closed union of all 6 combatants in **《좁은 돌다리》 (`narrow-bridge`)**. */
export type CombatantId =
  | "knight"
  | "brigand-falchion"
  | "brigand-spear"
  | "brigand-mace"
  | "brigand-axe"
  | "brigand-dagger";

/** Ordered roster of all 6 bridge combatants. */
export const ALL_COMBATANT_IDS: readonly CombatantId[] = [
  "knight",
  "brigand-falchion",
  "brigand-spear",
  "brigand-mace",
  "brigand-axe",
  "brigand-dagger",
] as const;

/** Prepared motion body, display evaluator, and fitted worn `@automovie/archetypes` armor records. */
export interface IPreparedCombatant {
  readonly id: CombatantId;
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  readonly body: IAutoMovieMotionHumanBody;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
  readonly armourModels: ReadonlyMap<string, IAutoMovieModel>;
  readonly armourProps: readonly IAutoMovieMotionHumanProp[];
}

/** Mounted Three.js Polygon Man combatant and fitted worn armor visuals. */
export interface IMountedCombatant {
  readonly id: CombatantId;
  readonly root: THREE.Group;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  readonly armourVisuals: ReadonlyMap<string, IArmourPieceVisual>;
  place(pose: IAutoMoviePose, filmSeconds: number): void;
  setArmourTransform(subjectId: string, transform: IAutoMovieRigidTransform): void;
  dispose(): void;
}

/** Mounted Three.js visual for one fitted `@automovie/archetypes` armor segment. */
export interface IArmourPieceVisual {
  readonly id: string;
  readonly object: THREE.Group;
  setTransform(transform: IAutoMovieRigidTransform): void;
  dispose(): void;
}

interface ICombatantSpec {
  readonly id: CombatantId;
  readonly statureMm: number;
  readonly massKg: number;
  readonly shoulderScale: number;
  readonly bodyFatPercentage: number;
  readonly materialRoughness: number;
  readonly materialMetalness: number;
  readonly steelParts?: readonly string[];
  readonly partColors: Readonly<Record<string, number>>;
}

/** Canonical male body parameters scaled cleanly by stature (mm) and shoulder build. */
function makeHumanParameters(
  statureMm: number,
  shoulderScale: number,
  bodyFatPercentage: number,
): IAutoMovieHumanParameters {
  const s = statureMm / 1755.81;
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage,
        stature: statureMm,
        chestCircumference: 990.0 * s * (0.55 + 0.45 * shoulderScale),
        bustPointWidth: 215.73 * s * shoulderScale,
        underbustCircumference: 920.0 * s,
        sideNeckToBustPoint: 272.28 * s,
        waistCircumference: 830.0 * s,
        hipCircumference: 970.0 * s,
        neckBaseCircumference: 406.0 * s,
        neckCircumference: 378.0 * s,
        upperArmLength: 340.79 * s,
        forearmLength: 269.84 * s,
        elbowCircumference: 276.0 * s,
        wristCircumference: 174.0 * s,
        thighCircumference: 595.0 * s,
        kneeCircumference: 386.0 * s,
        calfCircumference: 378.0 * s,
        handCircumference: 213.74 * s,
        backNeckToWaist: 402.79 * s,
        acrossBackShoulderWidth: 422.0 * s * shoulderScale,
        highHipCircumference: 880.0 * s,
        upperArmCircumference: 336.0 * s,
        forearmCircumference: 278.0 * s,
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

/** Expand a garment/armor palette across all emitted Polygon Man bone parts. */
function buildPalette(p: {
  readonly head: number;
  readonly neck: number;
  readonly torso: number;
  readonly upperTorso: number;
  readonly hips: number;
  readonly leftUpperArm: number;
  readonly rightUpperArm: number;
  readonly forearm: number;
  readonly hands: number;
  readonly thighs: number;
  readonly shins: number;
  readonly boots: number;
}): Readonly<Record<string, number>> {
  const map: Record<string, number> = {
    head: p.head,
    neck: p.neck,
    spine: p.torso,
    chest: p.torso,
    upperChest: p.upperTorso,
    hips: p.hips,
    leftShoulder: p.leftUpperArm,
    leftUpperArm: p.leftUpperArm,
    leftLowerArm: p.forearm,
    leftHand: p.hands,
    rightShoulder: p.rightUpperArm,
    rightUpperArm: p.rightUpperArm,
    rightLowerArm: p.forearm,
    rightHand: p.hands,
    leftUpperLeg: p.thighs,
    leftLowerLeg: p.shins,
    leftFoot: p.boots,
    leftToes: p.boots,
    rightUpperLeg: p.thighs,
    rightLowerLeg: p.shins,
    rightFoot: p.boots,
    rightToes: p.boots,
  };
  for (const side of ["left", "right"] as const) {
    for (const digit of ["Thumb", "Index", "Middle", "Ring", "Little"] as const) {
      for (const seg of ["Metacarpal", "Proximal", "Intermediate", "Distal"] as const) {
        map[`${side}${digit}${seg}`] = p.hands;
      }
    }
  }
  return map;
}

const COMBATANT_SPECS: Readonly<Record<CombatantId, ICombatantSpec>> = {
  knight: {
    id: "knight",
    statureMm: 1800,
    massKg: 105,
    shoulderScale: 1.05,
    bodyFatPercentage: 14,
    materialRoughness: 0.34,
    materialMetalness: 0.78,
    steelParts: [
      "head",
      "chest",
      "upperChest",
      "leftShoulder",
      "rightShoulder",
      "leftUpperArm",
      "rightUpperArm",
      "leftLowerArm",
      "rightLowerArm",
      "leftHand",
      "rightHand",
      "leftUpperLeg",
      "rightUpperLeg",
      "leftLowerLeg",
      "rightLowerLeg",
      "leftFoot",
      "rightFoot",
      "leftToes",
      "rightToes",
    ],
    partColors: buildPalette({
      head: 0x8b939d,
      neck: 0x3b3f45,
      torso: 0x9aa3ad,
      upperTorso: 0xa4adb7,
      hips: 0x4b4f56,
      leftUpperArm: 0x969fa9,
      rightUpperArm: 0x969fa9,
      forearm: 0x8f98a2,
      hands: 0x7e8792,
      thighs: 0x8d96a0,
      shins: 0x959ea8,
      boots: 0x6f7781,
    }),
  },
  "brigand-falchion": {
    id: "brigand-falchion",
    statureMm: 1740,
    massKg: 72,
    shoulderScale: 1.0,
    bodyFatPercentage: 14,
    materialRoughness: 0.84,
    materialMetalness: 0.04,
    partColors: buildPalette({
      head: 0x5c4635, // Leather hood framing face
      neck: 0xc29879,
      torso: 0xb78839, // Worn ochre cloth tunic
      upperTorso: 0xae7f34,
      hips: 0x4c4034,
      leftUpperArm: 0xb58638,
      rightUpperArm: 0xb58638,
      forearm: 0x9a7031,
      hands: 0x5a4332, // Worn leather gloves
      thighs: 0x50463b,
      shins: 0x453a2f,
      boots: 0x382c22,
    }),
  },
  "brigand-spear": {
    id: "brigand-spear",
    statureMm: 1780,
    massKg: 76,
    shoulderScale: 1.02,
    bodyFatPercentage: 14,
    materialRoughness: 0.82,
    materialMetalness: 0.05,
    partColors: buildPalette({
      head: 0xc49c7e, // Face under fitted steel kettle cap
      neck: 0xb99173,
      torso: 0x4c5838, // Deep olive quilted gambeson
      upperTorso: 0x53603e,
      hips: 0x433d34,
      leftUpperArm: 0x4a5637,
      rightUpperArm: 0x4a5637,
      forearm: 0x444f33,
      hands: 0x614b38,
      thighs: 0x5d574c,
      shins: 0x4a4339,
      boots: 0x362b21,
    }),
  },
  "brigand-mace": {
    id: "brigand-mace",
    statureMm: 1830,
    massKg: 88,
    shoulderScale: 1.12,
    bodyFatPercentage: 17,
    materialRoughness: 0.8,
    materialMetalness: 0.08,
    steelParts: ["leftShoulder", "leftUpperArm"],
    partColors: buildPalette({
      head: 0xb88f71, // Bareheaded tough bruiser
      neck: 0xae8668,
      torso: 0x733a28, // Heavy russet leather jerkin
      upperTorso: 0x7c402c,
      hips: 0x463930,
      leftUpperArm: 0x7b828a, // Mail shoulder reinforcement
      rightUpperArm: 0x6b3525,
      forearm: 0x5f3425,
      hands: 0x573b2c,
      thighs: 0x433d36,
      shins: 0x39312a,
      boots: 0x2d231b,
    }),
  },
  "brigand-axe": {
    id: "brigand-axe",
    statureMm: 1720,
    massKg: 74,
    shoulderScale: 1.03,
    bodyFatPercentage: 16,
    materialRoughness: 0.85,
    materialMetalness: 0.04,
    partColors: buildPalette({
      head: 0x555c63, // Dark grey wool cap
      neck: 0xbc9577,
      torso: 0x3d4956, // Dark slate thick wool coat
      upperTorso: 0x455362,
      hips: 0x353c45,
      leftUpperArm: 0x3f4b58,
      rightUpperArm: 0x3f4b58,
      forearm: 0x39434f,
      hands: 0x564234,
      thighs: 0x3f3c38,
      shins: 0x463a2f,
      boots: 0x322820,
    }),
  },
  "brigand-dagger": {
    id: "brigand-dagger",
    statureMm: 1690,
    massKg: 66,
    shoulderScale: 0.94,
    bodyFatPercentage: 12,
    materialRoughness: 0.88,
    materialMetalness: 0.03,
    partColors: buildPalette({
      head: 0x4f3f34, // Faded dark brown hood
      neck: 0xc19a7c,
      torso: 0x534235, // Muted brown vest
      upperTorso: 0x5d4b3d,
      hips: 0x453d36,
      leftUpperArm: 0x6c665e, // Worn grey shirt sleeves
      rightUpperArm: 0x6c665e,
      forearm: 0x645f57,
      hands: 0xb78f72,
      thighs: 0x4b4640,
      shins: 0x423d37,
      boots: 0x372d24,
    }),
  },
};

function unwrapArmour(
  res: ReturnType<typeof AutoMovieArchetypeArmour.create>,
  label: string,
): AutoMovieArchetypeArmour.IAssemblyModel {
  if (!res.success) {
    throw new Error(`Armour "${label}" refused: ${JSON.stringify(res.errors)}`);
  }
  return res.value;
}

/** Build fitted `@automovie/archetypes` armor models and worn props for Knight (12 sub-props) and Spear (kettle cap). */
function buildWornArmour(
  id: CombatantId,
  body: IAutoMovieMotionHumanBody,
): {
  readonly armourModels: ReadonlyMap<string, IAutoMovieModel>;
  readonly armourProps: readonly IAutoMovieMotionHumanProp[];
} {
  const models = new Map<string, IAutoMovieModel>();
  const props: IAutoMovieMotionHumanProp[] = [];

  if (id !== "knight" && id !== "brigand-spear") {
    return { armourModels: models, armourProps: props };
  }

  const m = body.measure;
  const pieces: Partial<
    Record<
      AutoMovieArchetypeArmour.IAssemblySlot,
      AutoMovieArchetypeArmour.IAssemblyModel
    >
  > =
    id === "knight"
      ? {
          head: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-armet",
              kind: "closedHelmet",
              model: "met23232",
              measure: m,
            }),
            "knight-armet",
          ),
          chest: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-cuirass",
              kind: "cuirass",
              model: "met22359",
              measure: m,
            }),
            "knight-cuirass",
          ),
          leftLowerArm: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-vambrace-left",
              kind: "vambrace",
              model: "met24896",
              measure: m,
            }),
            "knight-vambrace-left",
          ),
          rightLowerArm: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-vambrace-right",
              kind: "vambrace",
              model: "met24896",
              measure: m,
            }),
            "knight-vambrace-right",
          ),
          leftHand: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-gauntlet-left",
              kind: "gauntlet",
              model: "met23255",
              measure: m,
            }),
            "knight-gauntlet-left",
          ),
          rightHand: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-gauntlet-right",
              kind: "gauntlet",
              model: "met23255",
              measure: m,
            }),
            "knight-gauntlet-right",
          ),
          leftLowerLeg: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-greave-left",
              kind: "greave",
              model: "met22970",
              measure: m,
            }),
            "knight-greave-left",
          ),
          rightLowerLeg: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "knight-greave-right",
              kind: "greave",
              model: "met22970",
              measure: m,
            }),
            "knight-greave-right",
          ),
        }
      : {
          head: unwrapArmour(
            AutoMovieArchetypeArmour.create({
              id: "spear-kettle-cap",
              kind: "brimmedHelmet",
              model: "met26512",
              measure: m,
            }),
            "spear-kettle-cap",
          ),
        };

  const assembled = AutoMovieArchetypeArmour.assembleCostumeArmour({
    subject: id,
    body,
    pieces,
  });
  if (!assembled.success) {
    throw new Error(
      `assembleCostumeArmour(${id}) refused: ${JSON.stringify(assembled.errors)}`,
    );
  }

  for (const piece of assembled.value) {
    models.set(piece.model.id, piece.model);
    const base = AutoMovieMotionHumanObject.prop(piece.model.id, piece.model, {
      at: { x: 0, y: 1.0, z: 0 },
      yaw: 0,
      fixed: false,
    });
    props.push({
      ...base,
      worn: piece.worn,
    });
  }

  return { armourModels: models, armourProps: props };
}

const PREPARED_COMBATANT_CACHE = new Map<CombatantId, IPreparedCombatant>();

/**
 * Prepare a canonical Polygon Man combatant body, display evaluator, and fitted
 * worn `@automovie/archetypes` armor bindings (cached per CombatantId).
 */
export function prepareCombatant(id: CombatantId): IPreparedCombatant {
  const cached = PREPARED_COMBATANT_CACHE.get(id);
  if (cached !== undefined) return cached;
  const spec = COMBATANT_SPECS[id];
  const canonical = AutoMovieHumanCanonicalBody.prepare(
    makeHumanParameters(
      spec.statureMm,
      spec.shoulderScale,
      spec.bodyFatPercentage,
    ),
    { id: `${id}-body`, mass: spec.massKg },
  );
  const body = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display = AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  const { armourModels, armourProps } = buildWornArmour(id, body);

  const result: IPreparedCombatant = {
    id,
    canonical,
    body,
    display,
    armourModels,
    armourProps,
  };
  PREPARED_COMBATANT_CACHE.set(id, result);
  return result;
}

/** Reflect a world-space point `(x, y, z)` into Human canonical display axes `(z, y, x)`. */
function reflectWorldToHuman(point: IAutoMovieVector3): IAutoMovieVector3 {
  return { x: point.z, y: point.y, z: point.x };
}

/**
 * Grounded, restrained FACS expression cues for bandits — STRICTLY ZERO
 * exaggerated `upperLidRaiser` (prevents cartoon bug-eyes!).
 */
function buildFaceCues(
  id: CombatantId,
): readonly AutoMovieRenderHumanCartoon.IFaceCue[] {
  if (id === "knight") {
    return [];
  }
  if (id === "brigand-falchion") {
    return [
      {
        at: 0,
        ease: 0.2,
        hold: 6.5,
        units: [
          { unit: "browLowerer", intensity: 0.55, side: "both" },
          { unit: "lidTightener", intensity: 0.35, side: "both" },
        ],
        lips: { lipTightener: 0.4 },
      },
      {
        at: 7.0,
        ease: 0.25,
        hold: 4.5,
        units: [
          { unit: "browLowerer", intensity: 0.72, side: "both" },
          { unit: "lidTightener", intensity: 0.45, side: "both" },
        ],
        lips: { lipsPart: 0.45, lipStretcher: 0.3 },
        jaw: { opening: 10 },
      },
      {
        at: 12.2,
        ease: 0.2,
        hold: 36.0,
        units: [
          { unit: "eyesClosed", intensity: 0.7, side: "both" },
          { unit: "browLowerer", intensity: 0.5, side: "both" },
        ],
        lips: { lipCornerDepressor: 0.4, lipsPart: 0.3 },
        jaw: { opening: 6 },
      },
    ];
  }
  if (id === "brigand-mace") {
    return [
      {
        at: 0,
        ease: 0.2,
        hold: 18.0,
        units: [
          { unit: "browLowerer", intensity: 0.6, side: "both" },
          { unit: "lidTightener", intensity: 0.35, side: "both" },
        ],
        lips: { lipPressor: 0.5 },
      },
      {
        at: 19.0,
        ease: 0.25,
        hold: 5.5,
        units: [
          { unit: "browLowerer", intensity: 0.75, side: "both" },
          { unit: "lidTightener", intensity: 0.5, side: "both" },
        ],
        lips: { lipsPart: 0.5, lipStretcher: 0.35 },
        jaw: { opening: 11 },
      },
      {
        at: 25.2,
        ease: 0.25,
        hold: 23.0,
        units: [
          { unit: "eyesClosed", intensity: 0.6, side: "both" },
          { unit: "browLowerer", intensity: 0.45, side: "both" },
        ],
        lips: { lipCornerDepressor: 0.45, lipsPart: 0.3 },
        jaw: { opening: 7 },
      },
    ];
  }
  if (id === "brigand-spear") {
    return [
      {
        at: 0,
        ease: 0.2,
        hold: 33.5,
        units: [
          { unit: "browLowerer", intensity: 0.5, side: "both" },
          { unit: "lidTightener", intensity: 0.35, side: "both" },
        ],
        lips: { lipTightener: 0.45 },
      },
      {
        at: 34.8,
        ease: 0.25,
        hold: 14.0,
        units: [
          { unit: "eyesClosed", intensity: 0.65, side: "both" },
          { unit: "browLowerer", intensity: 0.4, side: "both" },
        ],
        lips: { lipCornerDepressor: 0.4, lipsPart: 0.25 },
        jaw: { opening: 6 },
      },
    ];
  }
  if (id === "brigand-dagger") {
    return [
      {
        at: 0,
        ease: 0.2,
        hold: 38.0,
        units: [
          { unit: "browLowerer", intensity: 0.4, side: "both" },
          { unit: "lidTightener", intensity: 0.3, side: "both" },
        ],
        lips: { lipTightener: 0.35 },
      },
      {
        // Tense alarm without bug-eyes (innerBrowRaiser + lipStretcher, ZERO upperLidRaiser!)
        at: 39.5,
        ease: 0.25,
        hold: 9.0,
        units: [
          { unit: "innerBrowRaiser", intensity: 0.55, side: "both" },
          { unit: "browLowerer", intensity: 0.35, side: "both" },
        ],
        lips: { lipStretcher: 0.45, lipsPart: 0.35 },
        jaw: { opening: 7 },
      },
    ];
  }
  // brigand-axe: guarded determination -> cautious retreat (ZERO upperLidRaiser!)
  return [
    {
      at: 0,
      ease: 0.2,
      hold: 37.0,
      units: [
        { unit: "browLowerer", intensity: 0.48, side: "both" },
        { unit: "lidTightener", intensity: 0.32, side: "both" },
      ],
      lips: { lipPressor: 0.4 },
    },
    {
      at: 38.2,
      ease: 0.3,
      hold: 10.0,
      units: [
        { unit: "innerBrowRaiser", intensity: 0.45, side: "both" },
        { unit: "browLowerer", intensity: 0.4, side: "both" },
      ],
      lips: { lipTightener: 0.45, lipCornerDepressor: 0.3 },
    },
  ];
}

/** Instantiate one worn `@automovie/archetypes` armor segment with satin-brushed steel finish. */
function createArmourPieceVisual(
  id: string,
  model: IAutoMovieModel,
  isKnight: boolean,
): IArmourPieceVisual {
  const prepared: IAutoMovieRenderPreparedModel =
    AutoMovieRenderPreparedModel.prepare(model);
  const instance: IAutoMovieRenderModelInstance = prepared.instantiate();
  const object = new THREE.Group();
  object.name = `armour.${id}`;
  instance.model.object.name = `${id}.archetype`;
  object.add(instance.model.object);

  const parts: THREE.Object3D[] = [];
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.setHex(isKnight ? 0xaab3be : 0x737b85);
        child.material.metalness = isKnight ? 0.86 : 0.78;
        child.material.roughness = isKnight ? 0.28 : 0.38;
      }
      parts.push(child);
    }
  });
  object.updateMatrixWorld(true);
  AutoMovieRenderCollisionSource.bindAssembly(object, parts);

  return {
    id,
    object,
    setTransform(transform: IAutoMovieRigidTransform): void {
      object.position.set(
        transform.position.x,
        transform.position.y,
        transform.position.z,
      );
      object.quaternion
        .set(
          transform.rotation.x,
          transform.rotation.y,
          transform.rotation.z,
          transform.rotation.w,
        )
        .normalize();
    },
    dispose(): void {
      instance.dispose();
      prepared.dispose(true);
      object.clear();
    },
  };
}

/**
 * Mount one canonical Polygon Man combatant and its fitted `@automovie/archetypes`
 * armor visuals into the Three.js scene.
 */
export function mountCombatant(
  prepared: IPreparedCombatant,
  gazeWorldAt?: (filmSeconds: number) => IAutoMovieVector3 | undefined,
): IMountedCombatant {
  const spec = COMBATANT_SPECS[prepared.id];
  const steelSet = new Set<string>(spec.steelParts ?? []);

  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => AutoMovieHumanCanonicalBody.display(prepared.canonical),
      partColors: spec.partColors,
      profile: prepared.canonical.profile,
    });

  for (const [partName, mesh] of figure.drawing.parts.entries()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      if (steelSet.has(partName)) {
        mesh.material.metalness = 0.82;
        mesh.material.roughness = 0.32;
      } else {
        mesh.material.metalness = spec.materialMetalness;
        mesh.material.roughness = spec.materialRoughness;
      }
    }
  }

  const driverResult = AutoMovieRenderHumanCartoon.prepareDriver({
    seed: `narrow-bridge-face-${prepared.id}`,
    blink: prepared.id === "knight" ? "none" : "focused",
    gazeAt:
      gazeWorldAt === undefined || prepared.id === "knight"
        ? undefined
        : (t: number) => {
            const target = gazeWorldAt(t);
            return target === undefined ? undefined : reflectWorldToHuman(target);
          },
    cues: buildFaceCues(prepared.id),
  });
  if (!driverResult.success) {
    throw new Error(
      `Face driver failed for ${prepared.id}: ${JSON.stringify(driverResult.errors)}`,
    );
  }
  const faceDriver = driverResult.value;

  const root = new THREE.Group();
  root.name = `actor.${prepared.id}`;
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  const armourVisuals = new Map<string, IArmourPieceVisual>();
  for (const [pieceId, model] of prepared.armourModels.entries()) {
    armourVisuals.set(
      pieceId,
      createArmourPieceVisual(pieceId, model, prepared.id === "knight"),
    );
  }

  let exclusionsBound = false;
  const bindExclusions = (): void => {
    const existing = AutoMovieRenderCollisionSource.jointedBody(
      figure.drawing.object,
    );
    if (existing === undefined) return;
    const bodyMeshes: THREE.Object3D[] = [];
    const faceMeshes: THREE.Object3D[] = [];
    figure.drawing.object.traverse((obj) => {
      if (
        prepared.id === "knight" &&
        (obj.name === "human.cartoon.face" ||
          obj.name.startsWith("human.cartoon."))
      ) {
        // Closed Armet helmet covers Knight's face completely
        obj.visible = false;
      }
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
      ...existing.parts,
      ...bodyMeshes,
      ...faceMeshes,
    ]);
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existing.exclusions.map(([a, b]): [THREE.Object3D, THREE.Object3D] => [
        a,
        b,
      ]),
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

  return {
    id: prepared.id,
    root,
    figure,
    armourVisuals,
    place(pose: IAutoMoviePose, filmSeconds: number): void {
      const posed = prepared.display.posed(pose);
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
    setArmourTransform(
      subjectId: string,
      transform: IAutoMovieRigidTransform,
    ): void {
      armourVisuals.get(subjectId)?.setTransform(transform);
    },
    dispose(): void {
      for (const piece of armourVisuals.values()) piece.dispose();
      figure.dispose();
      root.clear();
    },
  };
}
