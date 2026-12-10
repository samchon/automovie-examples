import type { IAutoMovieVector3 } from "@automovie/interface";

/**
 * Spatial layout constants and combat marks for the 15th-century narrow stone
 * arched bridge (`docs/body/brief/sets/stone-bridge.md`).
 *
 * Coordinate convention (right-handed world metres):
 * - `+Y`: up; walkable bridge flagstone deck is flat at `y = 0`.
 * - `-Z`: North (brigands' approach direction); `+Z`: South (knight's side).
 * - `-X`: West (bridge `좌측`, knight's left when facing North `-Z`, brigands' right).
 * - `+X`: East (bridge `우측`, knight's right when facing North `-Z`, brigands' left).
 */
export const BRIDGE_LAYOUT = {
  /** Clear walkable roadway width between parapet inner faces, metres. */
  deckWidth: 2.6,
  /** Half of clear walkable roadway width, metres (`x ∈ [-1.30, +1.30]`). */
  deckHalfWidth: 1.3,
  /** Total flat bridge span along Z (`z ∈ [-7.0, +7.0]`), metres. */
  spanLength: 14.0,
  /** Parapet centreline X offset (`±1.45 m`, thickness 0.30 m), metres. */
  parapetCenterX: 1.45,
  /** Parapet height above deck surface `y = 0`, metres. */
  parapetHeight: 0.88,
  /** Stream bed elevation beneath the stone arch, metres. */
  streamBedY: -2.1,

  /** Knight starting stance south of bridge crown, facing North (`yaw = 180`). */
  knightStart: { x: 0.0, y: 0, z: 2.15 } as IAutoMovieVector3,
  /** Knight anchored chokepoint guard mark near bridge crown. */
  knightCrownMark: { x: 0.0, y: 0, z: 1.15 } as IAutoMovieVector3,
  /** Knight forward position after driving through Falchion and Mace. */
  knightMidAdvance: { x: 0.0, y: 0, z: 0.05 } as IAutoMovieVector3,
  /** Knight final advancing hero mark during the rout. */
  knightRoutMark: { x: 0.0, y: 0, z: -1.45 } as IAutoMovieVector3,

  /** Initial approach marks for the 5 brigands swarming onto the north crown (facing South, `yaw = 0`). */
  brigandsStart: {
    falchion: { x: -0.45, y: 0, z: -2.2 } as IAutoMovieVector3,
    spear: { x: 0.45, y: 0, z: -2.4 } as IAutoMovieVector3,
    mace: { x: -0.52, y: 0, z: -3.2 } as IAutoMovieVector3,
    axe: { x: 0.52, y: 0, z: -3.35 } as IAutoMovieVector3,
    dagger: { x: -0.15, y: 0, z: -4.1 } as IAutoMovieVector3,
  },

  /** Aggressive tight bottleneck swarm marks right in front of the knight's steel point. */
  brigandsBottleneck: {
    falchion: { x: -0.42, y: 0, z: -0.35 } as IAutoMovieVector3,
    spear: { x: 0.44, y: 0, z: -0.55 } as IAutoMovieVector3,
    mace: { x: -0.54, y: 0, z: -1.35 } as IAutoMovieVector3,
    axe: { x: 0.56, y: 0, z: -1.45 } as IAutoMovieVector3,
    dagger: { x: -0.36, y: 0, z: -2.25 } as IAutoMovieVector3,
  },

  /** True close-quarters HEMA engagement marks (sword/spear/clinch range, zero social distancing). */
  engagement: {
    /** Falchion charges straight into close blade distance (`0.83 m` from Knight) for diagonal slash. */
    falchionStrikeMark: { x: -0.26, y: 0, z: 0.32 } as IAutoMovieVector3,
    /** Mace drives right into close bludgeon range on Knight's left flank (`0.95 m`). */
    maceStrikeMark: { x: -0.46, y: 0, z: -0.45 } as IAutoMovieVector3,
    /** Spear steps into aggressive close thrust range on Knight's right flank. */
    spearThrustMark: { x: 0.44, y: 0, z: -0.45 } as IAutoMovieVector3,
    /** Spear resets half a pace for desperate second low lunge thrust. */
    spearSecondMark: { x: 0.38, y: 0, z: -0.95 } as IAutoMovieVector3,
    /** Axe+Buckler swarms forward onto the East flank swinging behind his buckler. */
    axeProbeMark: { x: 0.58, y: 0, z: -1.65 } as IAutoMovieVector3,
    /** Dagger creeps right behind Mace in a low predatory flank crouch. */
    daggerHoverMark: { x: -0.48, y: 0, z: -1.95 } as IAutoMovieVector3,
  },

  /** North exit marks for the routing survivors (Dagger & Axe). */
  routExit: {
    dagger: { x: -0.55, y: 0, z: -6.8 } as IAutoMovieVector3,
    axe: { x: 0.55, y: 0, z: -6.6 } as IAutoMovieVector3,
  },
} as const;

/**
 * Clamp a bridge deck X coordinate inside the safe clear lane with shoulder
 * clearance from both stone parapets.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Clamps a world X coordinate (metres) to `[-(deckHalfWidth - margin), +(deckHalfWidth - margin)]` where `BRIDGE_LAYOUT.deckHalfWidth = 1.30 m` and default `margin = 0.36 m` yields `[-0.94, +0.94] m` clear of the `x = ±1.30 m` stone parapet inner faces.
 * @evidence contracts/development/implementation.md#principled-implementation Enforces the closed symmetric interval `[-limit, +limit]` derived directly from `BRIDGE_LAYOUT.deckHalfWidth` minus shoulder clearance `margin`, ensuring combat marks stay inside the walkable stone deck without penetrating either parapet.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure `O(1)` arithmetic clamp with zero allocations or state.
 * @evidence contracts/development/behaviors.md#studied-laws Encodes the `2.6 m` clear chokepoint roadway width (`x ∈ [-1.30, +1.30]`) and adult combat shoulder clearance (`~0.36 m` per side) established in `docs/body/brief/sets/stone-bridge.md#bridge-dimensions` and `docs/research/combat/harnischfechten-chokepoint.md#chokepoint-geometry`.
 * @evidence contracts/development/behaviors.md#relational-goals Pure boundary rule identifying the exact parapet-clearance threshold (`|x| > deckHalfWidth - margin`) where lateral footwork is constrained by the bridge walls.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure stateless function depending solely on `(x, margin)` and constant `BRIDGE_LAYOUT.deckHalfWidth`, yielding identical results on every evaluation and seek.
 */
export function clampBridgeLaneX(x: number, margin: number = 0.36): number {
  const limit: number = BRIDGE_LAYOUT.deckHalfWidth - margin;
  return Math.max(-limit, Math.min(limit, x));
}
