import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Ryota Miyagi (#7, Buksan High 2nd-year point guard, 168 cm, white/red).
 * Wraps the canonical Polygon Man rig built from `BasketballHumanSpecs`.
 *
 * @evidence docs/body/brief/cast/miyagi.md Realizes Buksan 2nd-year point guard Ryota Miyagi (`168 cm`, white uniform with crimson #7 trim) via `BasketballPolygonRig.create(id, "miyagi")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default id (`"cast.miyagi"`), uniform and height specs, and the `rig` field consumed by scene staging and motion chains.
 * @evidence contracts/development/design.md#principled-representation Encapsulates a single immutable `BasketballPolygonRig.IActorRig` built from the `"miyagi"` spec so geometry and motion share identical bone dimensions.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, reusing `BasketballPolygonRig.IActorRig` with no duplicate state or test-only members.
 * @evidence contracts/development/entities.md#settings-realization Derives Miyagi's `168 cm` agile point-guard build, dark curly cranial silhouette, and white/crimson `#7` uniform from `docs/body/brief/cast/miyagi.md` and binds the same prepared `motionBody` used for dribbling, steals, and the right-hand finger-roll layup.
 * @evidence contracts/development/entities.md#object-shape Immutable wrapper with a single `readonly rig` property and no imports from other entities; actions and targets are authored in scene performance chains.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` deterministically from installed `@automovie/human` and `@automovie/render` Polygon Man builders.
 */
export class Miyagi {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.miyagi") {
    this.rig = BasketballPolygonRig.create(id, "miyagi");
  }
}
