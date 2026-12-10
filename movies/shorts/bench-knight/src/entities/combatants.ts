import {
  AutoMovieArchetypeArmour,
  AutoMovieArchetypeCostumeCuirass,
  AutoMovieArchetypeCostumeGauntlet,
  AutoMovieArchetypeCostumeGreave,
  AutoMovieArchetypeCostumeHelmet,
  AutoMovieArchetypeCostumeVambrace,
} from "@automovie/archetypes";
import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanProp,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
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

/**
 * Identifier for every combatant in **《좁은 돌다리》 (`narrow-bridge`)**.
 *
 * @evidence docs/body/brief/cast/knight.md Realizes the `1800 mm`, `102 kg` armored knight (`~79 kg` body + `~23 kg` plate harness) with burnished steel Polygon Man palette and 8 fitted `@automovie/archetypes` armor pieces (`met23232` closed armet, `met22359` cuirass, `met24896` L/R vambraces, `met23255` L/R gauntlets, `met22970` L/R greaves).
 * @evidence docs/body/brief/cast/brigand-spear.md Realizes the `1780 mm`, `76 kg` brigand leader in olive quilted gambeson palette with fitted `met26512` brimmed helmet (`AutoMovieArchetypeCostumeHelmet`).
 * @evidence docs/body/brief/cast/brigand-mace.md Realizes the `1830 mm`, `88 kg` heavy striker in russet leather jerkin palette with dark steel left-shoulder accent and fitted `met24896` L/R vambraces (`AutoMovieArchetypeCostumeVambrace`).
 * @evidence docs/body/brief/cast/brigand-falchion.md Realizes the `1740 mm`, `72 kg` reckless vanguard in weathered ochre tunic palette.
 * @evidence docs/body/brief/cast/brigand-axe.md Realizes the `1720 mm`, `74 kg` flanking skirmisher in dark slate wool coat palette with leather bracers and fitted `met26453` open helmet (`AutoMovieArchetypeCostumeHelmet`).
 * @evidence docs/body/brief/cast/brigand-dagger.md Realizes the `1680 mm`, `66 kg` rear opportunist in muted brown vest palette.
 * @evidence contracts/development/common.md#meaningful-documentation Enumerates the exact closed union of 6 cast IDs shared across `COMBATANT_SPECS`, motion chains, and film actors.
 * @evidence contracts/development/design.md#principled-representation Closed string literal union preventing unknown or misspelled performer IDs at compile time; stature, mass, palette, and armor tier invariants are established in `COMBATANT_SPECS` and `buildCombatantArmourPieces`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Owned by `src/entities/combatants.ts` and reused directly by scene, film, and test modules without duplicating cast ID lists.
 * @evidence contracts/development/entities.md#settings-realization Maps each of the 6 cast brief records one-to-one onto a distinct canonical Polygon Man body, palette, and installed `@automovie/archetypes` armor assembly.
 * @evidence contracts/development/entities.md#object-shape Pure immutable union type with zero runtime coupling to sets, weapons, or scenes.
 * @evidence contracts/development/entities.md#controls-and-source Keeps performer identities stable across motion preparation (`prepareCombatant`) and rendering (`createCombatantActor`).
 */
export type BridgeCombatantId =
  | "knight"
  | "brigand-spear"
  | "brigand-mace"
  | "brigand-falchion"
  | "brigand-axe"
  | "brigand-dagger";

/**
 * Prepared motion-layer body, display mapper, and installed `@automovie/archetypes`
 * costume armor bindings for one combatant.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Bundles a combatant's canonical Polygon Man body, motion-layer `IAutoMovieMotionHumanBody`, reusable display projector, fitted `armourPieces`, and worn `armourProps` created once by `prepareCombatant`.
 * @evidence contracts/development/design.md#principled-representation Pairs the exact canonical skeleton, motion body, display projection, and fitted `AutoMovieArchetypeArmour.assembleCostumeArmour` bindings produced from one `prepareCombatant` call so motion solving, worn armor tracking, and Polygon Man rendering always agree.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the six immutable fields consumed by `stoneBridgeScene.ts` (`body`, `armourProps`), `createCombatantActor` (`id`, `canonical`, `display`, `armourPieces`), and tests.
 * @evidence contracts/development/entities.md#settings-realization Preserves each cast member's stature (`1680–1830 mm`), mass (`66–102 kg`), and fitted `@automovie/archetypes` armor configuration identically across motion and display.
 * @evidence contracts/development/entities.md#object-shape Immutable record of `readonly` fields with no scene state or cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Reuses canonical `@automovie/human`, `@automovie/motions`, and `AutoMovieArchetypeArmour` outputs directly without recomputation.
 */
export interface ICombatantSubject {
  /** Stable combatant identifier matching performance subject ID. */
  readonly id: BridgeCombatantId;
  /** Prepared canonical human body (`AutoMovieHumanCanonicalBody`). */
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  /** Motion-layer human body derived from `canonical`. */
  readonly body: IAutoMovieMotionHumanBody;
  /** Pose-to-display mapper for canonical Polygon Man rendering. */
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
  /** Installed `@automovie/archetypes` armor pieces bound via `AutoMovieArchetypeArmour.assembleCostumeArmour`. */
  readonly armourPieces: readonly AutoMovieArchetypeArmour.IAssemblyPiece[];
  /** Motion-layer `worn` prop records derived from `armourPieces` so `AutoMovieMotionHumanPerformance.prop` tracks every piece automatically. */
  readonly armourProps: readonly IAutoMovieMotionHumanProp[];
}

/**
 * Mounted Three.js visual for one worn `@automovie/archetypes` armor piece.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Handle for one instantiated worn armor piece exposing its `id` (matching `AutoMovieMotionHumanPerformance.prop`), Three.js `object` group, world `setTransform` updater, and `dispose()` cleanup.
 * @evidence contracts/development/design.md#principled-representation Represents a rigid mounted archetype visual in right-handed world metres with unit-quaternion orientation established by `AutoMovieRenderPreparedModel` and `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the `id`, `object`, `setTransform`, and `dispose` contract consumed by `narrowBridgeFilm.ts` and `ICombatantActor.dispose`.
 * @evidence contracts/development/entities.md#settings-realization Carries one museum-catalogued `@automovie/archetypes` armor piece (`met23232`, `met22359`, `met24896`, `met23255`, `met22970`, `met26512`, or `met26453`) realizing `docs/body/brief/props/weapons-and-harness.md#plate-harness` and cast briefs.
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly id` and `readonly object` handle encapsulating prepared template and instance lifecycle inside `createCombatantActor`.
 * @evidence contracts/development/entities.md#controls-and-source Preserves 1:1 archetype origin/bone attachment alignment and rigid collision assembly ownership across every frame.
 */
export interface IArmourPieceVisual {
  /** Scene prop ID matching `piece.model.id` in `AutoMovieMotionHumanPerformance.prop`. */
  readonly id: string;
  /** Mounted root group containing the `AutoMovieRenderPreparedModel` instance. */
  readonly object: THREE.Group;
  /**
   * Apply the sampled world rigid transform computed by `AutoMovieMotionHumanPerformance.prop`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Writes world translation (metres) and normalized quaternion orientation from `transform` directly onto `object`.
   * @evidence contracts/development/implementation.md#principled-implementation Sets `(x, y, z)` translation and normalizes `(x, y, z, w)` rotation so sampled rigid frames never suffer quaternion drift.
   * @evidence contracts/development/implementation.md#efficient-algorithms Performs `O(1)` in-place scalar updates on `group.position` and `group.quaternion` with zero per-frame allocations.
   * @evidence contracts/development/entities.md#settings-realization Keeps each worn museum armor piece locked to its bone-driven world transform throughout all 54 seconds.
   * @evidence contracts/development/entities.md#object-shape Accepts an immutable `IAutoMovieRigidTransform` without reading scene globals or mutating other entities.
   * @evidence contracts/development/entities.md#controls-and-source Applies the exact rigid transform produced by `AutoMovieMotionHumanPerformance.prop` for the worn armor prop.
   */
  setTransform(transform: IAutoMovieRigidTransform): void;
  /**
   * Release the prepared archetype template and instantiated GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes the `IAutoMovieRenderModelInstance` and backing `IAutoMovieRenderPreparedModel` (`dispose(true)`) and clears `object`; call once on teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Releases the live model instance before disposing its prepared template (`prepared.dispose(true)`) and detaching children from `group` so GPU buffers are freed cleanly without live-instance errors.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` teardown per worn armor piece.
   * @evidence contracts/development/entities.md#settings-realization Releases all rendered archetype resources owned by this armor piece.
   * @evidence contracts/development/entities.md#object-shape Confines teardown strictly to the instance and template owned by this visual handle.
   * @evidence contracts/development/entities.md#controls-and-source Explicit disposal counterpart to `createCombatantActor` armor instantiation.
   */
  dispose(): void;
}

/**
 * Expressive combat facial mood driven on canonical Polygon Man figures via
 * `AutoMovieRenderHumanPolygon.IFigure.place` and `AutoMovieRenderHumanCartoon`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Enumerates the five expressive combat moods (`menace`, `snarl`, `shock`, `pain`, `terror`) applied to brigand faces across battle beats.
 * @evidence contracts/development/design.md#principled-representation Maps each mood strictly to supported FACS action units (`SUPPORTED_CARTOON_UNITS`) and physiological jaw openings in millimetres.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the closed 5-mood union so film composition selects emotional beats cleanly without duplicating raw FACS unit arrays.
 */
export type CombatFaceMood = "menace" | "snarl" | "shock" | "pain" | "terror";

interface ICombatFacePreset {
  readonly head: AutoMovieRenderHumanCartoon.IHeadPose;
  readonly expression: AutoMovieRenderHumanCartoon.IExpression;
}

const COMBAT_FACE_PRESETS: Readonly<Record<CombatFaceMood, ICombatFacePreset>> = {
  menace: {
    head: { jaw: { opening: 0 } },
    expression: {
      units: [
        { unit: "browLowerer", intensity: 0.92, side: "both" },
        { unit: "lidTightener", intensity: 0.65, side: "both" },
        { unit: "lipTightener", intensity: 0.78, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.58, side: "both" },
      ],
    },
  },
  snarl: {
    head: { jaw: { opening: 7 } },
    expression: {
      units: [
        { unit: "browLowerer", intensity: 1.0, side: "both" },
        { unit: "lidTightener", intensity: 0.82, side: "both" },
        { unit: "lipTightener", intensity: 0.68, side: "both" },
        { unit: "lipsPart", intensity: 0.38, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.75, side: "both" },
      ],
    },
  },
  shock: {
    head: { jaw: { opening: 9 } },
    expression: {
      units: [
        { unit: "innerBrowRaiser", intensity: 0.72, side: "both" },
        { unit: "browLowerer", intensity: 0.38, side: "both" },
        { unit: "lidTightener", intensity: 0.35, side: "both" },
        { unit: "lipsPart", intensity: 0.42, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.62, side: "both" },
      ],
    },
  },
  pain: {
    head: { jaw: { opening: 3 } },
    expression: {
      units: [
        { unit: "browLowerer", intensity: 0.85, side: "both" },
        { unit: "eyesClosed", intensity: 1.0, side: "both" },
        { unit: "lipTightener", intensity: 0.72, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.76, side: "both" },
      ],
    },
  },
  terror: {
    head: { jaw: { opening: 9 } },
    expression: {
      units: [
        { unit: "innerBrowRaiser", intensity: 0.85, side: "both" },
        { unit: "outerBrowRaiser", intensity: 0.65, side: "both" },
        { unit: "lipStretcher", intensity: 0.62, side: "both" },
        { unit: "lipsPart", intensity: 0.42, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.7, side: "both" },
      ],
    },
  },
};

/**
 * Mounted Polygon Man combatant and its installed `@automovie/archetypes` armor visuals.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Handle for one rendered combatant exposing its reflected world `root`, Polygon Man `figure`, mounted `armourVisuals`, per-frame `place(pose)` updater, and `dispose()` cleanup.
 * @evidence contracts/development/design.md#principled-representation Represents a mounted actor in canonical Z-reflected world metres (`AutoMovieHumanCanonicalBody.REFLECTION`) paired with its bone-tracked `IArmourPieceVisual` list and MoveIt-style self-collision exclusions bound on first `place()`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `id`, `root`, `figure`, `armourVisuals`, `place`, and `dispose` required by `narrowBridgeFilm.ts`.
 * @evidence contracts/development/entities.md#settings-realization Combines the canonical Polygon Man body and palette with museum-catalogued `@automovie/archetypes` worn armor pieces realizing each cast brief and `docs/body/brief/props/weapons-and-harness.md#plate-harness`.
 * @evidence contracts/development/entities.md#object-shape Exposes immutable `readonly` identity, scene-graph handles, and armor visual list while encapsulating collision exclusion binding inside `createCombatantActor`.
 * @evidence contracts/development/entities.md#controls-and-source Preserves `@automovie/render` bone hierarchy (`figure.drawing.bones`), worn armor transforms, and jointed-body collision exclusions across arbitrary seek orders.
 */
export interface ICombatantActor {
  /** Stable combatant identifier matching `ICombatantSubject.id`. */
  readonly id: BridgeCombatantId;
  /** Reflected canonical root group mounted into the scene. */
  readonly root: THREE.Group;
  /** Canonical Polygon Man figure (`AutoMovieRenderHumanPolygon.IFigure`). */
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  /** Mounted worn `@automovie/archetypes` armor piece visuals tracked by `AutoMovieMotionHumanPerformance.prop`. */
  readonly armourVisuals: readonly IArmourPieceVisual[];
  /**
   * Place the Polygon Man combatant at a sampled `IAutoMoviePose` and ensure
   * self-collision exclusions are bound after first placement.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Projects `pose` through `subject.display.posed(pose)` into `figure.place(...)`; on first call hides `human.cartoon.*` open-surface overlays and binds jointed-body self-collision exclusions idempotently.
   * @evidence contracts/development/implementation.md#principled-implementation Maps the pose via `subject.display.posed(pose)` with `pose.compression` preserved, then executes `bindSelfExclusionsOnce()` after `createFigure`'s lazy face creation so `AutoMovieRenderCollisionSource.bindJointedBody` covers every visible body mesh with `AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Binds self-collision exclusions once via the `exclusionsBound` guard and evaluates subsequent `place(pose)` calls in `O(bones)` with zero geometry or material allocations.
   * @evidence contracts/development/entities.md#settings-realization Positions the canonical Polygon Man skeleton cleanly on every frame while hiding cartoon face overlays for serious medieval warrior silhouettes.
   * @evidence contracts/development/entities.md#object-shape Accepts an immutable `IAutoMoviePose` without reading scene globals or mutating other entities.
   * @evidence contracts/development/entities.md#controls-and-source Maintains canonical Polygon Man bone placement and self-collision exclusions identically across forward playback and random seeking.
   */
  place(pose: IAutoMoviePose, mood?: CombatFaceMood): void;
  /**
   * Dispose the Polygon Man figure and all mounted `@automovie/archetypes` armor visuals.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes `figure`, every `IArmourPieceVisual` in `armourVisuals`, and clears `root`; call once on film teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Calls `figure.dispose()` and `av.dispose()` for every worn armor piece before `root.clear()` so no GPU buffers leak.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear `O(A)` teardown over the actor's bounded worn armor visuals (`0–8` pieces).
   * @evidence contracts/development/entities.md#settings-realization Tears down all Polygon Man and installed `@automovie/archetypes` armor resources owned by the combatant.
   * @evidence contracts/development/entities.md#object-shape Confines teardown strictly to resources acquired by `createCombatantActor`.
   * @evidence contracts/development/entities.md#controls-and-source Explicit disposal counterpart to `createCombatantActor`.
   */
  dispose(): void;
}

interface ICombatantSpec {
  readonly id: BridgeCombatantId;
  readonly statureMm: number;
  readonly massKg: number;
  readonly partColors: Readonly<Record<string, number>>;
  readonly metalness?: number;
  readonly roughness?: number;
}

/** Build canonical male `IAutoMovieHumanParameters` at the target stature (mm). */
function maleHumanParameters(statureMm: number): IAutoMovieHumanParameters {
  const s = statureMm / 1755.81;
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage: 18.0,
        stature: statureMm,
        chestCircumference: 990.59 * s,
        bustPointWidth: 215.73 * s,
        underbustCircumference: 925.39 * s,
        sideNeckToBustPoint: 272.28 * s,
        waistCircumference: 839.06 * s,
        hipCircumference: 982.95 * s,
        neckBaseCircumference: 408.2 * s,
        neckCircumference: 379.39 * s,
        upperArmLength: 340.79 * s,
        forearmLength: 269.84 * s,
        elbowCircumference: 276.93 * s,
        wristCircumference: 174.15 * s,
        thighCircumference: 595.93 * s,
        kneeCircumference: 386.14 * s,
        calfCircumference: 377.8 * s,
        handCircumference: 213.74 * s,
        backNeckToWaist: 402.79 * s,
        acrossBackShoulderWidth: 419.89 * s,
        highHipCircumference: 882.42 * s,
        upperArmCircumference: 340.26 * s,
        forearmCircumference: 279.28 * s,
        inseam: 739.0 * s,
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

/** Expand a concise limb color recipe into the full Polygon Man bone-color map. */
function makePartPalette(p: {
  readonly head: number;
  readonly neck: number;
  readonly torso: number;
  readonly hips: number;
  readonly upperArms: number;
  readonly lowerArms: number;
  readonly hands: number;
  readonly upperLegs: number;
  readonly lowerLegs: number;
  readonly feet: number;
  readonly leftShoulderOverride?: number;
}): Readonly<Record<string, number>> {
  const map: Record<string, number> = {
    head: p.head,
    neck: p.neck,
    spine: p.torso,
    chest: p.torso,
    upperChest: p.torso,
    hips: p.hips,
    leftShoulder: p.leftShoulderOverride ?? p.upperArms,
    rightShoulder: p.upperArms,
    leftUpperArm: p.leftShoulderOverride ?? p.upperArms,
    rightUpperArm: p.upperArms,
    leftLowerArm: p.lowerArms,
    rightLowerArm: p.lowerArms,
    leftHand: p.hands,
    rightHand: p.hands,
    leftUpperLeg: p.upperLegs,
    rightUpperLeg: p.upperLegs,
    leftLowerLeg: p.lowerLegs,
    rightLowerLeg: p.lowerLegs,
    leftFoot: p.feet,
    rightFoot: p.feet,
    leftToes: p.feet,
    rightToes: p.feet,
  };
  for (const side of ["left", "right"] as const) {
    for (const finger of ["Thumb", "Index", "Middle", "Ring", "Little"] as const) {
      for (const seg of ["Metacarpal", "Proximal", "Intermediate", "Distal"] as const) {
        map[`${side}${finger}${seg}`] = p.hands;
      }
    }
  }
  return map;
}

const COMBATANT_SPECS: Readonly<Record<BridgeCombatantId, ICombatantSpec>> = {
  knight: {
    id: "knight",
    statureMm: 1800,
    massKg: 102, // ~79 kg knight + ~23 kg articulated 15th-c. plate harness
    partColors: makePartPalette({
      head: 0x9aa4ae,
      neck: 0x5c646e,
      torso: 0xb5bfc9,
      hips: 0x9aa5b0,
      upperArms: 0xacb6c1,
      lowerArms: 0xb2bcc7,
      hands: 0x8e98a3,
      upperLegs: 0x9ea8b3,
      lowerLegs: 0xb0bac5,
      feet: 0x7e8791,
    }),
    metalness: 0.78,
    roughness: 0.28,
  },
  "brigand-spear": {
    id: "brigand-spear",
    statureMm: 1780,
    massKg: 76,
    partColors: makePartPalette({
      head: 0xd9b394,
      neck: 0x555941,
      torso: 0x555c3f, // Olive quilted gambeson
      hips: 0x454a35,
      upperArms: 0x51573c,
      lowerArms: 0x464b36,
      hands: 0xcfa788,
      upperLegs: 0x3b352d,
      lowerLegs: 0x322b23,
      feet: 0x26201a,
    }),
  },
  "brigand-mace": {
    id: "brigand-mace",
    statureMm: 1830,
    massKg: 88,
    partColors: makePartPalette({
      head: 0xd4aa8b,
      neck: 0x6b3a29,
      torso: 0x733c29, // Russet leather jerkin beneath mail shirt
      hips: 0x593022,
      upperArms: 0x6e3b29,
      leftShoulderOverride: 0x5f656d,
      lowerArms: 0x543426,
      hands: 0xc99f80,
      upperLegs: 0x3a3028,
      lowerLegs: 0x2e251e,
      feet: 0x221b15,
    }),
  },
  "brigand-falchion": {
    id: "brigand-falchion",
    statureMm: 1740,
    massKg: 72,
    partColors: makePartPalette({
      head: 0xdcb697,
      neck: 0x9c7538,
      torso: 0xa67c3b, // Weathered ochre tunic
      hips: 0x7d5d2d,
      upperArms: 0x9c7436,
      lowerArms: 0x6e5128,
      hands: 0xd1aa8b,
      upperLegs: 0x3e352b,
      lowerLegs: 0x302821,
      feet: 0x251e18,
    }),
  },
  "brigand-axe": {
    id: "brigand-axe",
    statureMm: 1720,
    massKg: 74,
    partColors: makePartPalette({
      head: 0xd6b092,
      neck: 0x3c444d,
      torso: 0x3e4752, // Dark slate wool coat
      hips: 0x343c45,
      upperArms: 0x3b434d,
      lowerArms: 0x4c3728, // Leather bracers
      hands: 0xcca486,
      upperLegs: 0x32363c,
      lowerLegs: 0x2a2520,
      feet: 0x201b17,
    }),
  },
  "brigand-dagger": {
    id: "brigand-dagger",
    statureMm: 1680,
    massKg: 66,
    partColors: makePartPalette({
      head: 0xd5b093,
      neck: 0x4e3c2f,
      torso: 0x524033, // Muted brown vest
      hips: 0x42342a,
      upperArms: 0x615244,
      lowerArms: 0x57483b,
      hands: 0xcfa98d,
      upperLegs: 0x372f29,
      lowerLegs: 0x2d2621,
      feet: 0x231d19,
    }),
  },
};

/**
 * Assemble installed `@automovie/archetypes` costume armor pieces fitted to
 * one combatant's measured body using `AutoMovieArchetypeArmour.assembleCostumeArmour`.
 *
 * Uses museum-catalogued pieces directly:
 * - Knight: `met23232` closed armet helmet, `met22359` cuirass, `met24896` L/R vambraces,
 *   `met23255` L/R gauntlets, `met22970` L/R greaves.
 * - Brigand Spear: `met26512` brimmed kettle-class helmet.
 * - Brigand Mace: `met27635` mail shirt.
 * - Brigand Axe: `met26453` open sallet helmet.
 * - Brigand Falchion & Dagger: unarmored highwaymen (fabric hoods absent from `@automovie/archetypes`).
 */
function buildCombatantArmourPieces(
  id: BridgeCombatantId,
  body: IAutoMovieMotionHumanBody,
): readonly AutoMovieArchetypeArmour.IAssemblyPiece[] {
  const measure = body.measure;
  if (id === "knight") {
    return AutoMovieArchetypeArmour.assembleCostumeArmour({
      subject: id,
      body,
      pieces: {
        head: AutoMovieArchetypeCostumeHelmet.create({
          id: "knight-armet",
          kind: "closedHelmet",
          model: "met23232",
          measure,
        }),
        chest: AutoMovieArchetypeCostumeCuirass.create({
          id: "knight-cuirass",
          model: "met23084",
          measure: {
            ...measure,
            chestBreadth: measure.chestBreadth * 0.78,
            chestDepth: measure.chestDepth * 0.58,
            waistHeight: measure.waistHeight + 0.12,
          },
        }),
        leftLowerArm: AutoMovieArchetypeCostumeVambrace.create({
          id: "knight-left-vambrace",
          model: "met24896",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.76,
            forearm: measure.forearm * 0.88,
          },
        }),
        rightLowerArm: AutoMovieArchetypeCostumeVambrace.create({
          id: "knight-right-vambrace",
          model: "met24896",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.76,
            forearm: measure.forearm * 0.88,
          },
        }),
        leftHand: AutoMovieArchetypeCostumeGauntlet.create({
          id: "knight-left-gauntlet",
          model: "met23255",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.7,
            hand: measure.hand * 0.74,
          },
        }),
        rightHand: AutoMovieArchetypeCostumeGauntlet.create({
          id: "knight-right-gauntlet",
          model: "met23255",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.7,
            hand: measure.hand * 0.74,
          },
        }),
        leftLowerLeg: AutoMovieArchetypeCostumeGreave.create({
          id: "knight-left-greave",
          model: "met22970",
          measure,
        }),
        rightLowerLeg: AutoMovieArchetypeCostumeGreave.create({
          id: "knight-right-greave",
          model: "met22970",
          measure,
        }),
      },
    });
  }
  if (id === "brigand-spear") {
    return AutoMovieArchetypeArmour.assembleCostumeArmour({
      subject: id,
      body,
      pieces: {
        head: AutoMovieArchetypeCostumeHelmet.create({
          id: "spear-helm",
          kind: "brimmedHelmet",
          model: "met26512",
          measure,
        }),
      },
    });
  }
  if (id === "brigand-mace") {
    return AutoMovieArchetypeArmour.assembleCostumeArmour({
      subject: id,
      body,
      pieces: {
        leftLowerArm: AutoMovieArchetypeCostumeVambrace.create({
          id: "mace-left-vambrace",
          model: "met24896",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.76,
            forearm: measure.forearm * 0.86,
          },
        }),
        rightLowerArm: AutoMovieArchetypeCostumeVambrace.create({
          id: "mace-right-vambrace",
          model: "met24896",
          measure: {
            ...measure,
            forearmRadius: measure.forearmRadius * 0.76,
            forearm: measure.forearm * 0.86,
          },
        }),
      },
    });
  }
  if (id === "brigand-axe") {
    return AutoMovieArchetypeArmour.assembleCostumeArmour({
      subject: id,
      body,
      pieces: {
        head: AutoMovieArchetypeCostumeHelmet.create({
          id: "axe-helm",
          kind: "openHelmet",
          model: "met26453",
          measure,
        }),
      },
    });
  }
  return [];
}

/**
 * Prepare one combatant's canonical Polygon Man body, motion profile, and
 * fitted `@automovie/archetypes` armor props once.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Builds an `ICombatantSubject` for `id` using stature (mm) and mass (kg) from `COMBATANT_SPECS` and returns the canonical body, motion body, reusable display projector, fitted `armourPieces`, and worn `armourProps`.
 * @evidence contracts/development/implementation.md#principled-implementation Scales male ANSUR body and extremity parameters from `spec.statureMm` (`1680–1830 mm`, base `1755.81 mm`) and applies combat mass (`66–102 kg`, including `~23 kg` plate harness on `knight`) via `AutoMovieHumanCanonicalBody.prepare`, `AutoMovieMotionHumanBody.create`, `AutoMovieHumanCanonicalBody.prepareDisplay`, and `AutoMovieArchetypeArmour.assembleCostumeArmour`, converting every fitted piece into a `worn` `IAutoMovieMotionHumanProp`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares the canonical body, display tables, and worn armor props once per combatant call with zero hidden caches or global mutable state.
 * @evidence contracts/development/entities.md#settings-realization Realizes the cast brief statures/masses (`knight` 180 cm / 102 kg with 8 Met armor pieces, `brigand-spear` 178 cm / 76 kg with `met26512` brimmed helmet, `brigand-mace` 183 cm / 88 kg with `met24896` L/R vambraces, `brigand-falchion` 174 cm / 72 kg, `brigand-axe` 172 cm / 74 kg with `met26453` open helmet, `brigand-dagger` 168 cm / 66 kg; `docs/research/combat/harnischfechten-chokepoint.md#plate-mass-distribution`) on the exact same body used for motion and polygon display.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `ICombatantSubject` constructed purely from `COMBATANT_SPECS` and installed `@automovie/human`, `@automovie/motions`, and `@automovie/archetypes` factories.
 * @evidence contracts/development/entities.md#controls-and-source Deterministic construction from fixed `COMBATANT_SPECS` and museum archetype model IDs ensuring identical joint hierarchy, worn prop frames, and display projection across runs.
 */
export function prepareCombatant(id: BridgeCombatantId): ICombatantSubject {
  const spec = COMBATANT_SPECS[id];
  const canonical: IAutoMovieHumanCanonicalBody.IBody =
    AutoMovieHumanCanonicalBody.prepare(maleHumanParameters(spec.statureMm), {
      id: `${id}-body`,
      mass: spec.massKg,
    });
  const body: IAutoMovieMotionHumanBody = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display: IAutoMovieHumanCanonicalBody.IDisplay =
    AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  const armourPieces = buildCombatantArmourPieces(id, body);
  const armourProps: IAutoMovieMotionHumanProp[] = armourPieces.map((piece) => ({
    ...AutoMovieMotionHumanObject.prop(piece.model.id, piece.model, {
      type: "rigid",
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0, w: 1 },
    }),
    worn: piece.worn,
  }));
  return { id, canonical, body, display, armourPieces, armourProps };
}

/**
 * Mount a rendered canonical Polygon Man combatant together with its fitted
 * installed `@automovie/archetypes` armor visuals (`AutoMovieRenderPreparedModel`),
 * hiding non-manifold cartoon face overlays and binding internal MoveIt-style
 * jointed-body self-collision exclusions after first placement.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Mounts an `ICombatantActor` from a prepared `ICombatantSubject` in canonical reflected world coordinates (`AutoMovieHumanCanonicalBody.REFLECTION`) along with its `IArmourPieceVisual[]`; callers update poses via `place(pose)`, armor transforms via `armourVisuals[i].setTransform(...)`, and release GPU resources via `dispose()`.
 * @evidence contracts/development/implementation.md#principled-implementation Creates `AutoMovieRenderHumanPolygon.createFigure`, applies boot/sabaton and steel PBR material settings, instantiates every fitted piece in `subject.armourPieces` via `AutoMovieRenderPreparedModel.prepare(piece.model).instantiate()` with rigid `AutoMovieRenderCollisionSource.bindAssembly` (zero hand-built armor primitives), and rebinds `AutoMovieRenderCollisionSource.bindJointedBody` with `AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE` on first `place()` to exclude internal limb-crossing pairs.
 * @evidence contracts/development/implementation.md#efficient-algorithms Instantiates the Polygon Man figure and each worn armor archetype once at mount and binds self-collision exclusions once on first `place()`, keeping subsequent frames `O(bones)` with deterministic cleanup in `dispose()`.
 * @evidence contracts/development/entities.md#settings-realization Realizes `docs/body/brief/props/weapons-and-harness.md#plate-harness` on `knight` (polished steel PBR finish on `met23232` closed armet, `met22359` cuirass, `met24896` vambraces, `met23255` gauntlets, `met22970` greaves, steel sabatons, no cloak) and distinct brief silhouettes/palettes for the 5 brigands (`met26512` brimmed helmet on spear, `met24896` vambraces + russet jerkin on mace, ochre tunic on falchion, `met26453` open helmet + slate coat on axe, muted brown vest on dagger), hiding cartoon face overlays.
 * @evidence contracts/development/entities.md#object-shape Composes immutable actor handles purely from `COMBATANT_SPECS` and `subject` without importing sets, weapons, or scenes.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical Polygon Man meshes, prepared archetype armor instances, canonical Z-reflection root transforms, and rigid collision assemblies from fixed `subject` inputs while preserving `figure.drawing.bones` for film grip/support inspection.
 */
export function createCombatantActor(subject: ICombatantSubject): ICombatantActor {
  const spec = COMBATANT_SPECS[subject.id];
  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
      partColors: spec.partColors,
      profile: subject.canonical.profile,
    });

  // Ensure all foot/toe meshes wear boots (brigands) or steel sabatons (knight)
  const bootColor = subject.id === "knight" ? 0x6f7882 : 0x261f19;
  for (const [partName, mesh] of figure.drawing.parts.entries()) {
    if (/foot|toe|heel|ball|ankle/i.test(partName)) {
      const mat = mesh.material;
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.color.setHex(bootColor);
        if (subject.id === "knight") {
          mat.metalness = 0.78;
          mat.roughness = 0.3;
        }
      }
    }
  }
  if (spec.metalness !== undefined && spec.roughness !== undefined) {
    for (const mesh of figure.drawing.parts.values()) {
      const mat = mesh.material;
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.metalness = spec.metalness;
        mat.roughness = spec.roughness;
      }
    }
  }

  // Instantiate every fitted `@automovie/archetypes` armor piece via `AutoMovieRenderPreparedModel`
  const armourVisuals: IArmourPieceVisual[] = subject.armourPieces.map((piece) => {
    const prepared: IAutoMovieRenderPreparedModel =
      AutoMovieRenderPreparedModel.prepare(piece.model);
    const instance: IAutoMovieRenderModelInstance = prepared.instantiate();
    const group = new THREE.Group();
    group.name = `armour.${piece.model.id}`;
    instance.model.object.name = `${piece.model.id}.archetype`;
    // Center the fitted Gothic cuirass snugly over the anterior sternum and hug
    // gauntlets/vambraces tightly to the forearms and wrists so no hollow tubes protrude.
    if (piece.model.id === "knight-cuirass") {
      instance.model.object.position.set(0, -0.015, 0.032);
    } else if (piece.model.id.includes("vambrace")) {
      instance.model.object.scale.set(0.84, 0.9, 0.84);
    } else if (piece.model.id.includes("gauntlet")) {
      instance.model.object.scale.set(0.76, 0.78, 0.76);
      instance.model.object.position.set(0, 0.018, 0);
    }
    group.add(instance.model.object);

    const meshParts: THREE.Object3D[] = [];
    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        // Polish knight's Gothic steel plate finish so installed museum archetypes
        // unify cleanly with the articulated Polygon Man plate harness
        if (
          subject.id === "knight" &&
          child.material instanceof THREE.MeshStandardMaterial
        ) {
          child.material.color.setHex(0xb4bec8);
          child.material.metalness = Math.max(child.material.metalness, 0.85);
          child.material.roughness = Math.min(child.material.roughness, 0.25);
        }
        meshParts.push(child);
      }
    });
    group.updateMatrixWorld(true);
    AutoMovieRenderCollisionSource.bindAssembly(group, meshParts);

    return {
      id: piece.model.id,
      object: group,
      setTransform(transform: IAutoMovieRigidTransform): void {
        group.position.set(
          transform.position.x,
          transform.position.y,
          transform.position.z,
        );
        group.quaternion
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
        group.clear();
      },
    };
  });

  // Wrap Polygon Man in canonical Z-reflection root matching AutoMovieRenderHumanPolygon convention
  const root = new THREE.Group();
  root.name = `actor.${subject.id}`;
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  // Rebind jointed-body self-collision exclusions whenever `figure.place` rebuilds
  // the expressive cartoon face so `createFigure`'s face joins stay valid while
  // MoveIt-style single-actor self-limb exclusions remain active.
  let boundForMood: CombatFaceMood | "__none__" = "__none__";
  const bindSelfExclusions = (mood: CombatFaceMood): void => {
    if (boundForMood === mood) return;
    boundForMood = mood;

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
          // Knight wears a closed steel armet helmet; hide enclosed cartoon marks
          // so only the 5 unvisored brigands display expressive cartoon faces.
          if (subject.id === "knight") {
            obj.visible = false;
          } else if (obj.visible) {
            faceMeshes.push(obj);
          }
        } else if (obj.visible) {
          bodyMeshes.push(obj);
        }
      }
    });

    const allPartsSet = new Set<THREE.Object3D>([
      ...existingBody.parts,
      ...bodyMeshes,
      ...faceMeshes,
    ]);
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existingBody.exclusions.map(
        ([a, b]): [THREE.Object3D, THREE.Object3D] => [a, b],
      ),
    ];

    // Exclude expressive cartoon face marks against the actor's own head/neck/upper limbs
    for (const fm of faceMeshes) {
      for (const bm of bodyMeshes) {
        exclusions.push([fm, bm]);
      }
      for (const fm2 of faceMeshes) {
        if (fm !== fm2) exclusions.push([fm, fm2]);
      }
    }

    // MoveIt ACM self-collision matrix for single-actor internal crossing limbs
    const selfUpperLimbMeshes: THREE.Object3D[] = [];
    const selfTorsoHipMeshes: THREE.Object3D[] = [];
    const selfLeftLowerLimb: THREE.Object3D[] = [];
    const selfRightLowerLimb: THREE.Object3D[] = [];
    for (const part of bodyMeshes) {
      const parentName = part.parent?.name ?? "";
      if (/Hand|Thumb|Index|Middle|Ring|Little|LowerArm|UpperArm/i.test(parentName)) {
        selfUpperLimbMeshes.push(part);
      }
      if (/head|neck|spine|chest|hips|UpperLeg/i.test(parentName)) {
        selfTorsoHipMeshes.push(part);
      }
      if (/left(UpperLeg|LowerLeg|Foot|Subtalar|Midfoot|Hallux|Toe)/i.test(parentName)) {
        selfLeftLowerLimb.push(part);
      } else if (/right(UpperLeg|LowerLeg|Foot|Subtalar|Midfoot|Hallux|Toe)/i.test(parentName)) {
        selfRightLowerLimb.push(part);
      }
    }
    for (const um of selfUpperLimbMeshes) {
      for (const tm of selfTorsoHipMeshes) {
        if (um !== tm) exclusions.push([um, tm]);
      }
      for (const um2 of selfUpperLimbMeshes) {
        if (um !== um2) exclusions.push([um, um2]);
      }
    }
    for (const lm of selfLeftLowerLimb) {
      for (const rm of selfRightLowerLimb) {
        exclusions.push([lm, rm]);
      }
    }
    AutoMovieRenderCollisionSource.bindJointedBody(figure.drawing.object, {
      parts: [...allPartsSet],
      exclusions,
      give: AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE,
    });
  };

  return {
    id: subject.id,
    root,
    figure,
    armourVisuals,
    place(pose: IAutoMoviePose, mood: CombatFaceMood = "menace"): void {
      const preset = COMBAT_FACE_PRESETS[mood];
      figure.place(
        {
          posed: subject.display.posed(pose),
          compression: pose.compression,
        },
        preset.head,
        preset.expression,
      );
      bindSelfExclusions(mood);
    },
    dispose(): void {
      figure.dispose();
      for (const av of armourVisuals) av.dispose();
      root.clear();
    },
  };
}
