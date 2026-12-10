import { BasketballPolygonRig } from "../../../laws/basketball/BasketballPolygonRig";

/**
 * Perimeter court teammates (Buksan #4, #11, #14) and matching opponent
 * defenders (Navy #5, #8, #9) completing the 5-on-5 practice-game lineup.
 *
 * @evidence docs/body/brief/crowds/players.md Realizes the remaining three Buksan white/red teammates (#4, #11, #14) and three deep-navy opponent defenders (#5, #8, #9) completing the 5-on-5 court lineup.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the three Buksan slots, three Navy slots, flat `all` roster order (`buksan` then `navy`), and GPU cleanup via `dispose()`.
 * @evidence contracts/development/design.md#principled-representation Stores `buksan`, `navy`, and `all` as immutable `readonly BasketballPolygonRig.IActorRig[]` arrays with distinct per-player ids and jersey numbers.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the grouped perimeter arrays (`buksan`, `navy`, `all`) and `dispose()` consumed by scene staging and cleanup.
 * @evidence contracts/development/entities.md#settings-realization Preserves six distinct 5-on-5 perimeter identities (`#11`, `#4`, `#14` in Buksan white/red and `#8`, `#5`, `#9` in opponent deep navy) across both shorts with independent positions and poses.
 * @evidence contracts/development/entities.md#object-shape Immutable crowd entity built exclusively from `BasketballPolygonRig.create` with no cross-entity imports; positioning and movement schedules belong to each scene.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces all six canonical Polygon Man rigs deterministically from `BasketballHumanSpecs` and releases every owned GPU handle through `dispose()`.
 */
export class Players {
  /** Three Buksan perimeter teammates (`leftWing`, `topKey`, `rightCorner`). */
  public readonly buksan: readonly BasketballPolygonRig.IActorRig[];

  /** Three Navy perimeter defenders (`leftWing`, `topKey`, `rightCorner`). */
  public readonly navy: readonly BasketballPolygonRig.IActorRig[];

  /** All six perimeter court players in flat list order. */
  public readonly all: readonly BasketballPolygonRig.IActorRig[];

  public constructor() {
    this.buksan = [
      BasketballPolygonRig.create("crowd.buksan.leftWing", "buksanWing", "11"),
      BasketballPolygonRig.create("crowd.buksan.topKey", "buksanWing", "4"),
      BasketballPolygonRig.create("crowd.buksan.rightCorner", "buksanWing", "14"),
    ];
    this.navy = [
      BasketballPolygonRig.create("crowd.navy.leftWing", "navyWing", "8"),
      BasketballPolygonRig.create("crowd.navy.topKey", "navyWing", "5"),
      BasketballPolygonRig.create("crowd.navy.rightCorner", "navyWing", "9"),
    ];
    this.all = [...this.buksan, ...this.navy];
  }

  /**
   * Dispose all six perimeter player rigs.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that calling `dispose()` releases the GPU resources of every rig in `all`.
   * @evidence contracts/development/implementation.md#principled-implementation Delegates disposal uniformly to each owned `BasketballPolygonRig.IActorRig.dispose()` so no mesh, material, or texture leaks when a scene unmounts.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed `O(6)` loop over `this.all` with zero extra allocations, matching the six rigs acquired in the constructor.
   * @evidence contracts/development/entities.md#settings-realization Tears down all six perimeter team instances cleanly without affecting shared static specs.
   * @evidence contracts/development/entities.md#object-shape Operates only on the immutable `this.all` list owned by `Players`.
   * @evidence contracts/development/entities.md#controls-and-source Satisfies deterministic resource teardown for the six installed Polygon Man render instances.
   */
  public dispose(): void {
    for (const rig of this.all) rig.dispose();
  }
}
