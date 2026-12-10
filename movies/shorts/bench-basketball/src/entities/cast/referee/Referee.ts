import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Practice-game referee (gray officiating shirt, dark trousers).
 *
 * @evidence docs/body/brief/cast/referee.md Realizes the adult practice-game referee in gray officiating shirt and dark trousers via `BasketballPolygonRig.create(id, "referee")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default id (`"cast.referee"`), gray/dark officiating uniform, and the exposed `rig` property.
 * @evidence contracts/development/design.md#principled-representation Wraps a single immutable `BasketballPolygonRig.IActorRig` constructed from the `"referee"` spec in `BasketballHumanSpecs`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, delegating body and mesh construction to `BasketballPolygonRig`.
 * @evidence contracts/development/entities.md#settings-realization Realizes the `176 cm` adult referee in gray officiating shirt and dark trousers so timeout and resume signals read distinctly from both teams in `right-here` (`docs/body/screenplay/right-here/010-gym.md#s010-b040`, `#s010-b060`).
 * @evidence contracts/development/entities.md#object-shape Holds a single `readonly rig` field built solely from `"referee"` facts without importing other entities; officiating gestures live in scene motion chains.
 * @evidence contracts/development/entities.md#controls-and-source Provides deterministic `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` built from installed `@automovie/human` and `@automovie/render` Polygon Man producers.
 */
export class Referee {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.referee") {
    this.rig = BasketballPolygonRig.create(id, "referee");
  }
}
