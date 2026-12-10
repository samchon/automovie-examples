import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Opponent broad-shouldered help defender (#12, deep navy practice jersey with
 * white trim, 191 cm, wide shoulders, matched up on Sakuragi).
 *
 * @evidence docs/body/brief/cast/help-defender.md Realizes the opponent broad-shouldered #12 help defender in deep navy practice jersey with white trim via `BasketballPolygonRig.create(id, "helpDefender")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default entity id (`"cast.helpDefender"`), #12 navy jersey identity, `191 cm` stature, and the exposed `rig` handle.
 * @evidence contracts/development/design.md#principled-representation Wraps a single immutable `BasketballPolygonRig.IActorRig` whose body proportions and material invariants are enforced in `BasketballHumanSpecs` and `BasketballPolygonRig`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, delegating skeletal rendering and motion body construction to `BasketballPolygonRig`.
 * @evidence contracts/development/entities.md#settings-realization Builds the `"helpDefender"` canonical Polygon Man (`191 cm`, broad shoulders, deep navy `#12` jersey) from the brief facts so the help-and-recover footwork reads clearly across both `one-step` (`#s010-b030`) and `right-here` (`#s010-b120`, `#s010-b130`).
 * @evidence contracts/development/entities.md#object-shape Stores `readonly rig` constructed solely from `"helpDefender"` facts with zero cross-entity imports, leaving defensive stance and recovery motion to scene chains.
 * @evidence contracts/development/entities.md#controls-and-source Exposes canonical `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` built deterministically from installed `@automovie/human` and `@automovie/render` producers.
 */
export class HelpDefender {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.helpDefender") {
    this.rig = BasketballPolygonRig.create(id, "helpDefender");
  }
}
