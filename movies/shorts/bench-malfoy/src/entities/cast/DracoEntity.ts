import {
  AutoMovieHumanCanonicalBody,
  AutoMovieHumanSex,
} from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanStyle,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import { AutoMovieRenderHumanPolygon } from "@automovie/render";

/**
 * Adult female Draco Malfoy cast entity staged on the canonical polygon man.
 *
 * Realizes the slender, upright adult female researcher build and restrained
 * cool silver-slate coat silhouette from the Draco brief without realistic
 * skin or facial micro-geometry.
 *
 * @evidence docs/body/brief/cast/draco-malfoy.md Realizes Draco Malfoy as an adult female Hogwarts researcher with a slender upright build, pale blonde head silhouette, cool silver-slate buttoned coat, uncovered hands for manuscript handling, and composed movement style.
 * @evidence contracts/development/common.md#meaningful-documentation States the immutable canonical body, polygon display builder, performer staging factory and units (millimetres for anatomy, kilograms for mass, metres and degrees for staging).
 * @evidence contracts/development/design.md#principled-representation Keeps the canonical body, motion body and display palette readonly and derived once from the brief's female anthropometric record.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the prepared bodies, performer record builder and polygon drawing builder required by scene composition and render assembly.
 * @evidence contracts/development/entities.md#settings-realization Derives female stature (1700 mm), slender girths and cool silver-slate coat solid colours directly from `docs/body/brief/cast/draco-malfoy.md#appearance` and `#adult-researcher`.
 * @evidence contracts/development/entities.md#object-shape Constructs an immutable entity with readonly prepared bodies and no imports from other production entities; motion templates resolve all poses and contacts.
 * @evidence contracts/development/entities.md#controls-and-source Shares one canonical body preparation across both `@automovie/motions` planning and `@automovie/render` polygon drawing from fixed anthropometric inputs.
 */
export class DracoEntity {
  /** Stable scene and performance subject identifier. */
  public readonly subject: string = "draco";

  /** Canonical Human polygon body prepared once for both motion and display. */
  public readonly canonical: IAutoMovieHumanCanonicalBody.IBody;

  /** Motion-engine kinematic body derived from the canonical skeleton and profile. */
  public readonly motionBody: IAutoMovieMotionHumanBody;

  /** Precomputed display rest geometry and pose mapper for frame sampling. */
  public readonly display: IAutoMovieHumanCanonicalBody.IDisplay;

  /** Persistent restrained movement style across all shots. */
  public readonly style: IAutoMovieMotionHumanStyle;

  /**
   * Prepare Draco Malfoy's canonical polygon body and motion body once.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Builds the female canonical skeleton, motion body and display mapper with no hidden state or external I/O.
   * @evidence contracts/development/implementation.md#principled-implementation Uses ANSUR-consistent adult female proportions (`stature: 1700 mm`, `mass: 56 kg`) inside `@automovie/human` accepted parameter bounds.
   * @evidence contracts/development/implementation.md#efficient-algorithms Runs canonical preparation, motion-body creation and display preparation once at construction so frame reads perform no rebuilds.
   * @evidence contracts/development/entities.md#settings-realization Encodes the slender upright female build from `docs/body/brief/cast/draco-malfoy.md#appearance`.
   * @evidence contracts/development/entities.md#object-shape Stores immutable prepared handles on readonly fields.
   * @evidence contracts/development/entities.md#controls-and-source Binds one canonical body to both motion evaluation and polygon display.
   */
  public constructor() {
    this.canonical = AutoMovieHumanCanonicalBody.prepare(DRACO_PARAMETERS, {
      id: this.subject,
      // Slender adult female researcher mass for 1.70 m stature (~19.4 BMI).
      mass: 56,
    });
    this.motionBody = AutoMovieMotionHumanBody.create(
      this.canonical.skeleton,
      this.canonical.profile,
      this.canonical.anthropometry,
    );
    this.display = AutoMovieHumanCanonicalBody.prepareDisplay(this.canonical);
    this.style = {
      seed: "draco-malfoy-night-margin",
      // #s01-b01 Composed, restrained arm carriage matching Draco's reserve.
      armSwing: 0.72,
      effort: {
        weight: -0.15,
        flow: -0.25,
      },
    };
  }

  /**
   * Build Draco's performer record at a starting floor mark and heading.
   *
   * @param at Starting floor position in world metres.
   * @param yaw Starting heading about world +Y in degrees (0 faces +Z).
   * @returns Immutable performer specification for `AutoMovieMotionHumanPerformance`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Accepts world-metre floor position and degree yaw and returns a fresh performer input without mutating the entity.
   * @evidence contracts/development/implementation.md#principled-implementation Uses exact world placement and composed adult proficiency so locomotion and careful two-handed box handling stay steady.
   * @evidence contracts/development/implementation.md#efficient-algorithms O(1) object allocation reusing the prebuilt `motionBody`.
   * @evidence contracts/development/entities.md#settings-realization Carries Draco's restrained movement style from `docs/body/brief/cast/draco-malfoy.md#reserve`.
   * @evidence contracts/development/entities.md#object-shape Returns an immutable performer input referencing the shared motion body.
   * @evidence contracts/development/entities.md#controls-and-source Preserves subject identity and body consistency across shots.
   */
  public performer(
    at: IAutoMovieVector3,
    yaw: number,
  ): IAutoMovieMotionHumanPerformer {
    return {
      subject: this.subject,
      body: this.motionBody,
      at,
      yaw,
      proficiency: { type: "level", level: "elite" },
      style: this.style,
    };
  }

  /**
   * Build Draco's solid-coloured canonical polygon drawing for Three.js rendering.
   *
   * @returns Owned `AutoMovieRenderHumanPolygon.IDrawing` with pale silver-blonde
   *   head, cool silver-slate coat, exposed pale hands and dark boots.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Creates one caller-disposable polygon mannequin drawing with every emitted bone mapped to Draco's solid palette.
   * @evidence contracts/development/implementation.md#principled-implementation Maps every bone name emitted by the canonical skeleton into Draco's palette and attaches the canonical contact profile.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear over the fixed rest bone list once per mount; caller disposes the drawing on unmount.
   * @evidence contracts/development/entities.md#settings-realization Realizes the pale blonde head, cool silver-slate coat and uncovered wrists/hands from `docs/body/brief/cast/draco-malfoy.md#appearance`.
   * @evidence contracts/development/entities.md#object-shape Leaves pose updates to the drawing's `setPose` port without mutating entity state.
   * @evidence contracts/development/entities.md#controls-and-source Builds directly from `AutoMovieHumanCanonicalBody.display(canonical)` so drawn polygons match the motion colliders.
   */
  public createDrawing(): AutoMovieRenderHumanPolygon.IDrawing {
    const rest = AutoMovieHumanCanonicalBody.display(this.canonical);
    const partColors: Record<string, number> = {};
    for (const bone of rest.bones) {
      partColors[bone.bone] = classifyDracoBoneColor(bone.bone);
    }
    return AutoMovieRenderHumanPolygon.build(rest, {
      partColors,
      profile: this.canonical.profile,
    });
  }
}

/**
 * Map a canonical bone name to Draco Malfoy's cool silver-slate solid palette.
 * Brief reference: pale blonde tied back, buttoned cool grey coat, bare hands
 * at cuff length, dark footwear (`docs/body/brief/cast/draco-malfoy.md#appearance`).
 */
function classifyDracoBoneColor(boneName: string): number {
  const lower: string = boneName.toLowerCase();
  if (lower.includes("head") || lower.includes("jaw") || lower.includes("eye"))
    return 0xdcd5bf; // Pale silver-blonde head silhouette.
  if (lower.includes("neck")) return 0xd8cec4; // Pale ivory neck & white shirt collar hint.
  if (
    lower.includes("hand") ||
    lower.includes("thumb") ||
    lower.includes("index") ||
    lower.includes("middle") ||
    lower.includes("ring") ||
    lower.includes("little") ||
    lower.includes("palm") ||
    lower.includes("wrist")
  )
    return 0xd8cbc0; // Uncovered pale hands for clear manuscript handling.
  if (
    lower.includes("foot") ||
    lower.includes("toe") ||
    lower.includes("hallux") ||
    lower.includes("subtalar") ||
    lower.includes("midfoot") ||
    lower.includes("ankle")
  )
    return 0x262c34; // Dark slate leather boots.
  if (
    lower.includes("leg") ||
    lower.includes("thigh") ||
    lower.includes("shin") ||
    lower.includes("calf") ||
    lower.includes("knee") ||
    lower.includes("hip") ||
    lower.includes("pelvis")
  )
    return 0x3b4552; // Tailored dark silver-slate lower coat / trousers.
  if (lower.includes("chest") || lower.includes("spine") || lower.includes("upper"))
    return 0x556270; // Cool silver-slate buttoned coat torso.
  return 0x4c5866; // Cool slate coat sleeves and shoulders.
}

/**
 * Adult female anthropometric parameters for Draco Malfoy (slender, upright
 * 1700 mm build; ANSUR-consistent female proportions and head identity).
 */
const DRACO_PARAMETERS: IAutoMovieHumanParameters = {
  body: {
    anatomy: {
      sex: AutoMovieHumanSex.Female,
      stature: 1700,
      chestCircumference: 848,
      bustPointWidth: 178,
      underbustCircumference: 748,
      backNeckToWaist: 376,
      acrossBackShoulderWidth: 388,
      sideNeckToBustPoint: 242,
      waistCircumference: 662,
      hipCircumference: 968,
      highHipCircumference: 842,
      neckBaseCircumference: 348,
      suprasternaleHeight: 1418,
      neckCircumference: 318,
      upperArmLength: 326,
      forearmLength: 254,
      upperArmCircumference: 258,
      axillaryArmCircumference: 274,
      elbowCircumference: 222,
      wristCircumference: 146,
      forearmBreadth: 80,
      forearmDepth: 65,
      wristSkinBreadth: 52,
      wristDepth: 42,
      forearmCircumference: 230,
      inseam: 748,
      kneeCircumference: 330,
      calfCircumference: 342,
      calfHeight: 344,
      ankleCircumference: 202,
      handCircumference: 184,
    },
  },
  head: {
    length: 190,
    cephalicIndex: 81.5,
    circumference: 550,
    height: 228,
    faceHeight: 118,
    faceWidth: 126,
    mandibularWidth: 112,
    minimumFrontalWidth: 100,
    mouthOpening: 48,
    mandibularLaterotrusion: 9,
    face: {
      eyePair: {
        left: { palpebralFissureLength: 32.5, palpebralFissureHeight: 10.6 },
        right: { palpebralFissureLength: 32.5, palpebralFissureHeight: 10.6 },
      },
      intercanthalWidth: 31,
      nose: { width: 36.5, height: 58.5, protrusion: 24.5 },
      mouth: {
        width: 44.5,
        upperVermilionHeight: 10.1,
        lowerVermilionHeight: 10.6,
      },
    },
    earPair: {
      left: { length: 62.5, breadth: 26, protrusion: 20.5 },
      right: { length: 62.5, breadth: 26, protrusion: 20.5 },
    },
  },
  extremities: {
    hands: {
      left: {
        palmLength: 108,
        handLength: 179,
        handBreadth: 79.5,
        thumbLength: 52,
      },
      right: {
        palmLength: 108,
        handLength: 179,
        handBreadth: 79.5,
        thumbLength: 52,
      },
    },
    feet: {
      left: { footLength: 244, footBreadth: 90, ankleHeight: 60 },
      right: { footLength: 244, footBreadth: 90, ankleHeight: 60 },
    },
  },
};
