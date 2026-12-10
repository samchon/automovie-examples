import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Hanamichi Sakuragi (#10, Buksan High 1st-year power forward, 188 cm,
 * white/red uniform with fitted red cranial hair silhouette).
 *
 * @evidence docs/body/brief/cast/sakuragi.md Realizes 1st-year Buksan power forward Hanamichi Sakuragi (`188 cm`, red hair silhouette, white uniform with crimson #10 trim) via `BasketballPolygonRig.create(id, "sakuragi")`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default id (`"cast.sakuragi"`), `188 cm` stature, #10 white/red uniform with red cranial hair cap, and exposed `rig`.
 * @evidence contracts/development/design.md#principled-representation Wraps a single immutable `BasketballPolygonRig.IActorRig` whose stature, hair cap, and uniform palette are defined in `BasketballHumanSpecs` and `BasketballPolygonRig`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `rig`, delegating canonical body preparation and Three.js rendering to `BasketballPolygonRig`.
 * @evidence contracts/development/entities.md#settings-realization Builds the `188 cm` red-haired `#10` Buksan power forward sharing one prepared canonical `motionBody` across rendering and `@automovie/motions` for calling, weak-side cuts, rebounding, box-out, bench seating, and high-fives.
 * @evidence contracts/development/entities.md#object-shape Holds a single `readonly rig` field constructed from `"sakuragi"` facts with zero imports from other entities; all habits and beat responses are scheduled in scene chains.
 * @evidence contracts/development/entities.md#controls-and-source Exposes deterministic `rig.root`, `rig.motionBody`, `rig.applyPose`, and `rig.dispose` reproducible from installed `@automovie/human` and `@automovie/render` producers.
 */
export class Sakuragi {
  /** Underlying canonical Polygon Man rig. */
  public readonly rig: BasketballPolygonRig.IActorRig;

  public constructor(id: string = "cast.sakuragi") {
    this.rig = BasketballPolygonRig.create(id, "sakuragi");
  }
}
