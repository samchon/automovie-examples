import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Opponent on-ball defender (#6, deep navy practice jersey with white trim,
 * 173 cm, compact agile guard matched up on Miyagi).
 *
 * @evidence docs/body/brief/cast/on-ball-defender.md Realizes the opponent #6 on-ball defender in deep navy practice jersey with white trim matched up on Miyagi via `BasketballPolygonRig.create(id, "onBallDefender")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default id (`"cast.onBallDefender"`), #6 navy jersey identity, `173 cm` stature, and the exposed `rig` field.
 * @evidence contracts/development/design.md#principled-representation Holds a single immutable `BasketballPolygonRig.IActorRig` whose proportions and uniform palette invariants live in `BasketballHumanSpecs` and `BasketballPolygonRig`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, reusing the shared `BasketballPolygonRig.IActorRig` interface without extra surface area.
 * @evidence contracts/development/entities.md#settings-realization Builds the compact `173 cm` `#6` navy guard so his low defensive crouch matches Miyagi's eye level and reads cleanly in both `one-step` (`#s010-b010`, `#s010-b040`) and `right-here` (`#s010-b010`–`#s010-b030`, `#s010-b110`–`#s010-b130`).
 * @evidence contracts/development/entities.md#object-shape Uses a single `readonly rig` field constructed from `"onBallDefender"` facts with no cross-entity imports, leaving defensive slides and trail pursuit to scene chains.
 * @evidence contracts/development/entities.md#controls-and-source Preserves `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` deterministically from `@automovie/human` and `@automovie/render` producers.
 */
export class OnBallDefender {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.onBallDefender") {
    this.rig = BasketballPolygonRig.create(id, "onBallDefender");
  }
}
