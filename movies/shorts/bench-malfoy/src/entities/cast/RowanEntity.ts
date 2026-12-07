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
 * Adult male Rowan Reed cast entity staged on the canonical polygon man.
 *
 * Realizes the broader-shouldered adult male manuscript conservator build and
 * deep charcoal vest / warm-neutral shirt palette from the Rowan brief.
 *
 * @evidence docs/body/brief/cast/rowan-reed.md Realizes Rowan Reed as an adult male Hogwarts manuscript conservator with broad shoulders, dark brown short-hair head silhouette, charcoal vest, warm-neutral buttoned shirt sleeves, and unhurried non-imposing carriage.
 * @evidence contracts/development/common.md#meaningful-documentation States the immutable canonical body, polygon display builder, performer staging factory and units (millimetres for anatomy, kilograms for mass, metres and degrees for staging).
 * @evidence contracts/development/design.md#principled-representation Keeps the canonical body, motion body and display palette readonly and derived once from the brief's male anthropometric record.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the prepared bodies, performer record builder and polygon drawing builder required by scene composition and render assembly.
 * @evidence contracts/development/entities.md#settings-realization Derives male stature (1810 mm), broad shoulders, dark charcoal vest and warm linen sleeves from `docs/body/brief/cast/rowan-reed.md#appearance` and `#conservator`.
 * @evidence contracts/development/entities.md#object-shape Constructs an immutable entity with readonly prepared bodies and no imports from other production entities; motion templates resolve all poses and contacts.
 * @evidence contracts/development/entities.md#controls-and-source Shares one canonical body preparation across both `@automovie/motions` planning and `@automovie/render` polygon drawing from fixed anthropometric inputs.
 */
export class RowanEntity {
  /** Stable scene and performance subject identifier. */
  public readonly subject: string = "rowan";

  /** Canonical Human polygon body prepared once for both motion and display. */
  public readonly canonical: IAutoMovieHumanCanonicalBody.IBody;

  /** Motion-engine kinematic body derived from the canonical skeleton and profile. */
  public readonly motionBody: IAutoMovieMotionHumanBody;

  /** Precomputed display rest geometry and pose mapper for frame sampling. */
  public readonly display: IAutoMovieHumanCanonicalBody.IDisplay;

  /** Persistent calm conservator movement style across all shots. */
  public readonly style: IAutoMovieMotionHumanStyle;

  /**
   * Prepare Rowan Reed's canonical polygon body and motion body once.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Builds the male canonical skeleton, motion body and display mapper with no hidden state or external I/O.
   * @evidence contracts/development/implementation.md#principled-implementation Uses ANSUR-consistent adult male proportions (`stature: 1810 mm`, `mass: 78 kg`) inside `@automovie/human` accepted parameter bounds.
   * @evidence contracts/development/implementation.md#efficient-algorithms Runs canonical preparation, motion-body creation and display preparation once at construction so frame reads perform no rebuilds.
   * @evidence contracts/development/entities.md#settings-realization Encodes the average-to-broad adult male build from `docs/body/brief/cast/rowan-reed.md#appearance`.
   * @evidence contracts/development/entities.md#object-shape Stores immutable prepared handles on readonly fields.
   * @evidence contracts/development/entities.md#controls-and-source Binds one canonical body to both motion evaluation and polygon display.
   */
  public constructor() {
    this.canonical = AutoMovieHumanCanonicalBody.prepare(ROWAN_PARAMETERS, {
      id: this.subject,
      // Broad-shouldered adult male conservator mass for 1.81 m stature (~23.8 BMI).
      mass: 78,
    });
    this.motionBody = AutoMovieMotionHumanBody.create(
      this.canonical.skeleton,
      this.canonical.profile,
      this.canonical.anthropometry,
    );
    this.display = AutoMovieHumanCanonicalBody.prepareDisplay(this.canonical);
    this.style = {
      seed: "rowan-reed-night-margin",
      // #s01-b06 Calm, unhurried gait and gentle arm carriage.
      armSwing: 0.78,
      effort: {
        weight: -0.1,
        flow: 0.1,
      },
    };
  }

  /**
   * Build Rowan's performer record at a starting floor mark and heading.
   *
   * @param at Starting floor position in world metres.
   * @param yaw Starting heading about world +Y in degrees (0 faces +Z).
   * @returns Immutable performer specification for `AutoMovieMotionHumanPerformance`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Accepts world-metre floor position and degree yaw and returns a fresh performer input without mutating the entity.
   * @evidence contracts/development/implementation.md#principled-implementation Uses exact world placement and careful conservator proficiency for steady two-handed manuscript handling.
   * @evidence contracts/development/implementation.md#efficient-algorithms O(1) object allocation reusing the prebuilt `motionBody`.
   * @evidence contracts/development/entities.md#settings-realization Carries Rowan's unhurried conservator style from `docs/body/brief/cast/rowan-reed.md#restraint`.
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
   * Build Rowan's solid-coloured canonical polygon drawing for Three.js rendering.
   *
   * @returns Owned `AutoMovieRenderHumanPolygon.IDrawing` with dark brown head,
   *   deep charcoal-umber vest, warm linen shirt sleeves and dark trousers.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Creates one caller-disposable polygon mannequin drawing with every emitted bone mapped to Rowan's solid palette.
   * @evidence contracts/development/implementation.md#principled-implementation Maps every bone name emitted by the canonical skeleton into Rowan's palette and attaches the canonical contact profile.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear over the fixed rest bone list once per mount; caller disposes the drawing on unmount.
   * @evidence contracts/development/entities.md#settings-realization Realizes the dark brown head, charcoal conservator vest and buttoned warm-neutral shirt sleeves from `docs/body/brief/cast/rowan-reed.md#appearance`.
   * @evidence contracts/development/entities.md#object-shape Leaves pose updates to the drawing's `setPose` port without mutating entity state.
   * @evidence contracts/development/entities.md#controls-and-source Builds directly from `AutoMovieHumanCanonicalBody.display(canonical)` so drawn polygons match the motion colliders.
   */
  public createDrawing(): AutoMovieRenderHumanPolygon.IDrawing {
    const rest = AutoMovieHumanCanonicalBody.display(this.canonical);
    const partColors: Record<string, number> = {};
    for (const bone of rest.bones) {
      partColors[bone.bone] = classifyRowanBoneColor(bone.bone);
    }
    return AutoMovieRenderHumanPolygon.build(rest, {
      partColors,
      profile: this.canonical.profile,
    });
  }
}

/**
 * Map a canonical bone name to Rowan Reed's deep charcoal vest and warm-neutral
 * shirt palette (`docs/body/brief/cast/rowan-reed.md#appearance`).
 */
function classifyRowanBoneColor(boneName: string): number {
  const lower: string = boneName.toLowerCase();
  if (lower.includes("head") || lower.includes("jaw") || lower.includes("eye"))
    return 0x6f5343; // Short dark chestnut-brown head silhouette.
  if (lower.includes("neck")) return 0xc5ae9b; // Warm skin neck above collar.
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
    return 0xc6af9c; // Warm-toned bare conservator hands.
  if (
    lower.includes("foot") ||
    lower.includes("toe") ||
    lower.includes("hallux") ||
    lower.includes("subtalar") ||
    lower.includes("midfoot") ||
    lower.includes("ankle")
  )
    return 0x1e1a18; // Dark brown-black leather shoes.
  if (
    lower.includes("arm") ||
    lower.includes("shoulder") ||
    lower.includes("clavicle")
  )
    return 0x9b8e7b; // Warm oatmeal-linen buttoned shirt sleeves contrasting against the vest.
  if (
    lower.includes("leg") ||
    lower.includes("thigh") ||
    lower.includes("shin") ||
    lower.includes("calf") ||
    lower.includes("knee") ||
    lower.includes("hip") ||
    lower.includes("pelvis")
  )
    return 0x2c2927; // Deep charcoal-umber wool trousers.
  return 0x38322d; // Deep charcoal-umber conservator vest over torso.
}

/**
 * Adult male anthropometric parameters for Rowan Reed (1810 mm stature, broad
 * shoulders; ANSUR-consistent adult male proportions and head identity).
 */
const ROWAN_PARAMETERS: IAutoMovieHumanParameters = {
  body: {
    anatomy: {
      sex: AutoMovieHumanSex.Male,
      stature: 1810,
      chestCircumference: 1030,
      bustPointWidth: 218,
      underbustCircumference: 952,
      backNeckToWaist: 402,
      acrossBackShoulderWidth: 428,
      sideNeckToBustPoint: 278,
      waistCircumference: 858,
      hipCircumference: 1028,
      highHipCircumference: 912,
      neckBaseCircumference: 412,
      neckCircumference: 370,
      upperArmLength: 360,
      forearmLength: 264,
      upperArmCircumference: 358,
      elbowCircumference: 298,
      wristCircumference: 192,
      forearmCircumference: 300,
      inseam: 774,
      kneeCircumference: 380,
      calfCircumference: 380,
      ankleCircumference: 232,
      handCircumference: 228,
    },
  },
  head: {
    length: 194,
    cephalicIndex: 86.5,
    circumference: 586,
    height: 230,
    faceHeight: 117,
    faceWidth: 138,
    mandibularWidth: 136,
    minimumFrontalWidth: 110,
    mouthOpening: 53,
    mandibularLaterotrusion: 10.5,
    face: {
      eyePair: {
        left: { palpebralFissureLength: 31.5, palpebralFissureHeight: 8.8 },
        right: { palpebralFissureLength: 31.5, palpebralFissureHeight: 8.8 },
      },
      intercanthalWidth: 33,
      nose: { width: 42.5, height: 50, protrusion: 16.5 },
      mouth: {
        width: 52,
        upperVermilionHeight: 8.9,
        lowerVermilionHeight: 8.6,
      },
    },
    earPair: {
      left: { length: 65, breadth: 29.5, protrusion: 22 },
      right: { length: 65, breadth: 29.5, protrusion: 21.5 },
    },
  },
  extremities: {
    hands: {
      left: {
        palmLength: 120,
        handLength: 201,
        handBreadth: 97,
        thumbLength: 61,
      },
      right: {
        palmLength: 120,
        handLength: 201,
        handBreadth: 97,
        thumbLength: 61,
      },
    },
    feet: {
      left: { footLength: 282, footBreadth: 104, ankleHeight: 74 },
      right: { footLength: 282, footBreadth: 104, ankleHeight: 74 },
    },
  },
};
