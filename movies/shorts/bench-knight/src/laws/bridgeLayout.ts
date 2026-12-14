import type { IAutoMovieVector3 } from "@automovie/interface";

/**
 * Spatial geometry, lane coordinates, and tactical engagement marks for
 * **《좁은 돌다리》 (`narrow-bridge`, 49 s)**.
 *
 * Right-handed world metres:
 * - `y = 0.0 m`: flat walkable wet-flagstone deck.
 * - `x ∈ [-1.30, +1.30]`: `2.60 m` clear roadway between stone parapets (`x = ±1.45 m`, height `0.88 m`).
 * - `z ∈ [-7.0, +7.0]`: `14.0 m` stone bridge span (`+Z` south Knight side, `-Z` north Bandit approach & rout exit).
 */
export const BRIDGE_LAYOUT = {
  /** Total stone bridge span along Z (m). */
  spanLength: 14.0,
  /** Clear walkable roadway width between parapets (m). */
  deckWidth: 2.6,
  /** Half of clear roadway width (m). */
  deckHalfWidth: 1.3,
  /** Center X of left/right stone parapets (m). */
  parapetCenterX: 1.45,
  /** Height of weathered stone parapets above deck (m). */
  parapetHeight: 0.88,
  /** Elevation of gorge stream below bridge arch (m). */
  streamBedY: -2.1,

  /** Knight starting stance south of bridge crown, facing north (`yaw = 180`). */
  knightStart: { x: 0.0, y: 0.0, z: 2.0 } as IAutoMovieVector3,
  /** Knight anchored `Pflug` defensive crown mark (`#s010-b030`). */
  knightCrownMark: { x: 0.0, y: 0.0, z: 1.65 } as IAutoMovieVector3,

  /** Opening north-side entry marks (`t = 0`, facing south `yaw = 0`). */
  banditStart: {
    falchion: { x: -0.64, y: 0.0, z: -2.75 } as IAutoMovieVector3,
    spear: { x: 0.62, y: 0.0, z: -2.95 } as IAutoMovieVector3,
    mace: { x: -0.74, y: 0.0, z: -4.15 } as IAutoMovieVector3,
    axe: { x: 0.76, y: 0.0, z: -4.35 } as IAutoMovieVector3,
    dagger: { x: 0.02, y: 0.0, z: -5.35 } as IAutoMovieVector3,
  },

  /** Compressed 2-abreast chokepoint ranks (`#s010-b020`, ≥ 1.15 m body separation). */
  chokepoint: {
    falchion: { x: -0.6, y: 0.0, z: -1.2 } as IAutoMovieVector3,
    spear: { x: 0.6, y: 0.0, z: -1.45 } as IAutoMovieVector3,
    mace: { x: -0.72, y: 0.0, z: -2.55 } as IAutoMovieVector3,
    axe: { x: 0.74, y: 0.0, z: -2.75 } as IAutoMovieVector3,
    dagger: { x: 0.02, y: 0.0, z: -3.95 } as IAutoMovieVector3,
  },

  /** Tactical combat marks for all three knockdowns (strictly non-overlapping). */
  engagement: {
    // Section 2: Falchion reckless cut, deflection, pommel clinch, left-lane knockdown
    falchionStrikeMark: { x: -0.32, y: 0.0, z: 0.62 } as IAutoMovieVector3,
    knightDeflectMark: { x: -0.02, y: 0.0, z: 1.48 } as IAutoMovieVector3,
    knightFalchionClinch: { x: -0.08, y: 0.0, z: 1.22 } as IAutoMovieVector3,
    falchionFallMark: { x: -0.68, y: 0.0, z: 0.58 } as IAutoMovieVector3,
    falchionWeaponDrop: { x: -1.04, y: 0.035, z: 0.25 } as IAutoMovieVector3,

    // Section 3: Knight steps past Falchion on center-right, parries Spear, takes Mace blow, drops Mace NORTH of Falchion
    knightMidAdvance: { x: 0.14, y: 0.0, z: 0.15 } as IAutoMovieVector3,
    knightMaceRecoil: { x: 0.16, y: 0.0, z: 0.45 } as IAutoMovieVector3,
    knightMaceThrust: { x: -0.04, y: 0.0, z: -0.68 } as IAutoMovieVector3,
    knightMaceClinch: { x: -0.1, y: 0.0, z: -1.08 } as IAutoMovieVector3,
    maceStepUpMark: { x: -0.58, y: 0.0, z: -1.02 } as IAutoMovieVector3,
    maceFallMark: { x: -0.72, y: 0.0, z: -1.78 } as IAutoMovieVector3,
    maceWeaponDrop: { x: -1.06, y: 0.045, z: -2.15 } as IAutoMovieVector3,

    // Section 4: Spear re-thrusts, Knight binds downward, breaks inside spear dead-zone, drops Spear on right lane
    spearThrust1Mark: { x: 0.6, y: 0.0, z: -1.45 } as IAutoMovieVector3,
    spearThrust2Mark: { x: 0.58, y: 0.0, z: -1.95 } as IAutoMovieVector3,
    knightSpearBindMark: { x: 0.08, y: 0.0, z: -0.82 } as IAutoMovieVector3,
    knightSpearClinch: { x: 0.16, y: 0.0, z: -1.78 } as IAutoMovieVector3,
    spearFallMark: { x: 0.68, y: 0.0, z: -2.45 } as IAutoMovieVector3,
    spearWeaponDrop: { x: 0.96, y: 0.035, z: -2.8 } as IAutoMovieVector3,

    // Axe & Dagger flanking/hovering marks clear of downed bodies
    axeHoverMark: { x: 0.76, y: 0.0, z: -3.15 } as IAutoMovieVector3,
    axeRecoilMark: { x: 0.72, y: 0.0, z: -3.95 } as IAutoMovieVector3,
    axeBackpedalMark: { x: 0.56, y: 0.0, z: -4.95 } as IAutoMovieVector3,
    daggerHoverMark: { x: -0.06, y: 0.0, z: -4.35 } as IAutoMovieVector3,
    daggerHopBackMark: { x: -0.06, y: 0.0, z: -4.75 } as IAutoMovieVector3,

    // Section 5: Knight relentless advance in Ochs -> Alber finish
    knightAdvance1: { x: 0.06, y: 0.0, z: -2.3 } as IAutoMovieVector3,
    knightAdvance2: { x: 0.02, y: 0.0, z: -2.9 } as IAutoMovieVector3,
    knightFinalHold: { x: 0.0, y: 0.0, z: -3.2 } as IAutoMovieVector3,
  },

  /** North approach rout destinations beyond bridge abutment (`z < -7.0`). */
  routExit: {
    dagger: { x: -0.28, y: 0.0, z: -10.8 } as IAutoMovieVector3,
    axe: { x: 0.48, y: 0.0, z: -10.2 } as IAutoMovieVector3,
  },
} as const;
