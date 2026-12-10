import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Buksan High basketball coach on the sideline (navy jacket, charcoal trousers).
 *
 * @evidence docs/body/brief/cast/coach.md Realizes the middle-aged Buksan High sideline coach wearing a navy training jacket and charcoal trousers via `BasketballPolygonRig.create(id, "coach")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default entity id (`"cast.coach"`), role appearance, and the exposed `rig` property for scene staging and motion binding.
 * @evidence contracts/development/design.md#principled-representation Wraps a single immutable `BasketballPolygonRig.IActorRig` whose stature, proportions, and palette invariants are established in `BasketballHumanSpecs` and `BasketballPolygonRig`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, reusing `BasketballPolygonRig.IActorRig` without leaking Three.js internals or test-only state.
 * @evidence contracts/development/entities.md#settings-realization Binds the `"coach"` spec (`174 cm`, navy training jacket, charcoal trousers) to a canonical Polygon Man body shared by rendering and `@automovie/motions` so the coach stays identifiable during the `right-here` timeout signal (`docs/body/screenplay/right-here/010-gym.md#s010-b040`).
 * @evidence contracts/development/entities.md#object-shape Holds a single `readonly rig` field constructed purely from the `"coach"` spec with no imports from other entities; actions and timeout gestures are supplied by scene motion chains.
 * @evidence contracts/development/entities.md#controls-and-source Preserves `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` reproducibly from deterministic `AutoMovieHumanCanonicalBody` and `AutoMovieRenderHumanPolygon` builders.
 */
export class Coach {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.coach") {
    this.rig = BasketballPolygonRig.create(id, "coach");
  }
}
