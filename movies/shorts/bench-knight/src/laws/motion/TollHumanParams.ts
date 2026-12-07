import type { IAutoMovieHumanParameters } from "@automovie/interface";

/**
 * Anthropometric builders for the knight and the five brigands in "Toll".
 *
 * Derives each adult performer's canonical `IAutoMovieHumanParameters` and
 * body mass from the ANSUR 1988 adult male baseline scaled consistently by
 * stature and shoulder/build ratios so every body passes
 * `AutoMovieHumanCanonicalBody.prepare` with distinct readable silhouettes
 * (`docs/body/brief/cast/knight.md#appearance`,
 * `docs/body/brief/crowds/brigands.md#group`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies millimetre human tapes and kilogram masses for canonical polygon-man body preparation.
 * @evidence contracts/development/design.md#principled-representation Preserves ANSUR proportional invariants across stature and build scales so every joint and girth stays inside admitted ranges.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the profile specification type and pure builder required by cast and crowd entities.
 */
export class TollHumanParams {
  /** ANSUR 1988 average adult male baseline stature in millimetres. */
  private static readonly BASE_STATURE_MM: number = 1755.81;

  /**
   * Build a valid canonical adult male parameter record scaled smoothly from
   * the ANSUR 1988 adult male baseline.
   *
   * @param spec Stature (mm), shoulder/bulk multipliers, and mass (kg).
   * @returns Valid `IAutoMovieHumanParameters` and mass ready for `AutoMovieHumanCanonicalBody.prepare`.
   * @evidence contracts/development/common.md#meaningful-documentation Produces millimetre-unit `IAutoMovieHumanParameters` and kilogram mass from one build spec.
   * @evidence contracts/development/implementation.md#principled-implementation Scales linear lengths by stature ratio and circumferences by stature times bulk ratio while keeping head and extremity ratios within accepted ANSUR bounds.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time object construction with no iteration or hidden state.
   * @evidence contracts/development/behaviors.md#studied-laws Grounds medieval adult stature and shoulder differences in `docs/body/brief/cast/knight.md#appearance` and `docs/body/brief/crowds/brigands.md#group`.
   * @evidence contracts/development/behaviors.md#relational-goals Gives the knight and each of the five brigands distinct heights and shoulder lines readable in one wide frame.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure deterministic function of `spec`.
   */
  public static create(spec: TollHumanParams.IBuildSpec): TollHumanParams.IResolved {
    const s: number = spec.statureMm / TollHumanParams.BASE_STATURE_MM;
    const g: number = s * spec.bulkScale;
    const sh: number = s * spec.shoulderScale;
    const hs: number = 1 + (s - 1) * 0.45;
    return {
      mass: spec.massKg,
      params: {
        body: {
          anatomy: {
            sex: "male",
            bodyFatPercentage: 18.5 + (spec.bulkScale - 1) * 14,
            stature: spec.statureMm,
            chestCircumference: 990.59 * g,
            bustPointWidth: 215.73 * sh,
            underbustCircumference: 925.39 * g,
            sideNeckToBustPoint: 272.28 * s,
            waistCircumference: 839.06 * g,
            hipCircumference: 982.95 * g,
            neckBaseCircumference: 408.2 * g,
            neckCircumference: 379.39 * g,
            upperArmLength: 340.79 * s,
            forearmLength: 269.84 * s,
            elbowCircumference: 276.93 * g,
            wristCircumference: 174.15 * g,
            thighCircumference: 595.93 * g,
            kneeCircumference: 386.14 * g,
            calfCircumference: 377.8 * g,
            handCircumference: 213.74 * s,
            backNeckToWaist: 402.79 * s,
            acrossBackShoulderWidth: 419.89 * sh,
            highHipCircumference: 882.42 * g,
            upperArmCircumference: 340.26 * g,
            forearmCircumference: 279.28 * g,
            inseam: 739.0 * s,
          },
        },
        head: {
          length: 197.09 * hs,
          cephalicIndex: 76.95,
          circumference: 567.58 * hs,
          height: 227.18 * hs,
          faceHeight: 127.19 * hs,
          faceWidth: 140.44 * hs,
          mandibularWidth: 104.48 * hs,
          minimumFrontalWidth: 111.37 * hs,
          mouthOpening: 54,
          mandibularLaterotrusion: 11,
          face: {
            eyePair: {
              left: {
                palpebralFissureLength: 28.79 * hs,
                palpebralFissureHeight: 8.32 * hs,
              },
              right: {
                palpebralFissureLength: 28.79 * hs,
                palpebralFissureHeight: 8.32 * hs,
              },
            },
            intercanthalWidth: 32.69 * hs,
            nose: {
              width: 36.09 * hs,
              height: 56.59 * hs,
              protrusion: 21.0 * hs,
            },
            mouth: {
              width: 50.89 * hs,
              upperVermilionHeight: 7.5 * hs,
              lowerVermilionHeight: 8.7 * hs,
            },
          },
          earPair: {
            left: {
              length: 64.66 * hs,
              breadth: 30.82 * hs,
              protrusion: 24.2 * hs,
            },
            right: {
              length: 64.66 * hs,
              breadth: 30.82 * hs,
              protrusion: 24.2 * hs,
            },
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
      },
    };
  }
}

/** Type contracts for {@link TollHumanParams}. */
export namespace TollHumanParams {
  /**
   * Compact stature, shoulder breadth, and mass specification for one adult performer.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States millimetre stature, unitless shoulder/bulk ratios, and kilogram mass for ANSUR scaling.
   * @evidence contracts/development/design.md#principled-representation Captures only the four independent body proportions that distinguish cast and crowd silhouettes.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes no internal tape indices or redundant derived dimensions.
   */
  export interface IBuildSpec {
    /** Standing stature in millimetres (e.g. `1785` for the broad-shouldered knight). */
    readonly statureMm: number;

    /** Shoulder breadth multiplier relative to stature-scaled ANSUR average (`1.0` nominal). */
    readonly shoulderScale: number;

    /** Trunk and limb girth multiplier relative to stature-scaled ANSUR average (`1.0` nominal). */
    readonly bulkScale: number;

    /** Body mass in kilograms. */
    readonly massKg: number;
  }

  /**
   * Complete canonical body inputs returned by {@link TollHumanParams.create}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Pairs canonical millimetre `IAutoMovieHumanParameters` with kilogram body mass.
   * @evidence contracts/development/design.md#principled-representation Returns an immutable tuple ready for `AutoMovieHumanCanonicalBody.prepare`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `params` and `mass`.
   */
  export interface IResolved {
    /** Canonical `@automovie/human` parameter record in millimetres. */
    readonly params: IAutoMovieHumanParameters;

    /** Body mass in kilograms for `AutoMovieHumanCanonicalBody.prepare`. */
    readonly mass: number;
  }
}
