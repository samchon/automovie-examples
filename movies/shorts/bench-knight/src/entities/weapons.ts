import {
  AutoMovieArchetypeForestAxe,
  AutoMovieArchetypeFrame,
  AutoMovieArchetypePolearm,
  AutoMovieArchetypeShield,
  AutoMovieArchetypeStageMaceProp,
  AutoMovieArchetypeSword,
} from "@automovie/archetypes";
import type {
  IAutoMovieAffordance,
  IAutoMovieModel,
  IAutoMovieMotionHumanProp,
  IAutoMovieRigidTransform,
} from "@automovie/interface";
import { AutoMovieMotionHumanObject } from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderPreparedModel,
  type IAutoMovieRenderModelInstance,
  type IAutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Identifier for every medieval weapon/shield prop tracked in the scene.
 *
 * @evidence docs/body/brief/props/weapons-and-harness.md Realizes all 7 tracked weapons and shields strictly from installed `@automovie/archetypes`: `knight-longsword` (`longsword`/`crecy` + `midBlade` half-swording affordance), `brigand-spear-weapon` (`spear`/`walesIron` 2.0 m), `brigand-mace-weapon` (`StageMaceProp`), `brigand-falchion-weapon` (`sabre`/`trooper`), `brigand-axe-weapon` (`ForestAxe`), `brigand-buckler` (`Shield` `buckler`), and `brigand-dagger-weapon` (`Sword` `dagger`).
 * @evidence contracts/development/common.md#meaningful-documentation Enumerates the closed union of 7 prop subject IDs matched across motion custody (`createBridgeWeaponProps`) and prepared-model visuals (`createWeaponVisual`).
 * @evidence contracts/development/design.md#principled-representation Closed string literal union preventing invalid prop IDs across motion props, visual builders, and film custody schedules.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Owned by `src/entities/weapons.ts` and shared directly with scene and film compositions without duplicating prop identifiers.
 * @evidence contracts/development/entities.md#settings-realization Maps every weapon and shield entry in `docs/body/brief/props/weapons-and-harness.md` one-to-one onto an installed `@automovie/archetypes` motion prop and prepared render model.
 * @evidence contracts/development/entities.md#object-shape Pure immutable literal union with zero imports of cast, set, or scene modules.
 * @evidence contracts/development/entities.md#controls-and-source Preserves exact prop ID identity between `@automovie/motions` prop custody and `@automovie/render` custody/grip inspection.
 */
export type BridgeWeaponId =
  | "knight-longsword"
  | "brigand-spear-weapon"
  | "brigand-mace-weapon"
  | "brigand-falchion-weapon"
  | "brigand-axe-weapon"
  | "brigand-buckler"
  | "brigand-dagger-weapon";

/**
 * Mounted Three.js weapon visual instantiated from `@automovie/archetypes` via
 * `AutoMovieRenderPreparedModel` and synced to `AutoMovieMotionHumanPerformance.prop`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Handle for one rendered weapon/shield prop exposing its `id`, world-aligned `object` group, rigid transform setter `setTransform`, and `dispose()` cleanup.
 * @evidence contracts/development/design.md#principled-representation Represents a rigid prop instantiated directly from its `@automovie/archetypes` model aligned 1:1 with the archetype's local frame and updated strictly via world `IAutoMovieRigidTransform` (metres + unit quaternion).
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the `id`, `object` scene-graph node, `setTransform` update hook, and `dispose` cleanup consumed by `narrowBridgeFilm.ts`.
 * @evidence contracts/development/entities.md#settings-realization Carries the prepared `@automovie/archetypes` visual for each weapon/shield in `docs/body/brief/props/weapons-and-harness.md`.
 * @evidence contracts/development/entities.md#object-shape Exposes `readonly id` and `readonly object` while encapsulating `IAutoMovieRenderPreparedModel` and `IAutoMovieRenderModelInstance` lifecycle inside `createWeaponVisual`.
 * @evidence contracts/development/entities.md#controls-and-source Preserves archetype origin/axis alignment and rigid collision assembly binding across held and dropped states.
 */
export interface IWeaponVisual {
  /** Stable prop subject ID matching the performance prop. */
  readonly id: BridgeWeaponId;
  /** World-placed root group aligned 1:1 with the archetype's local frame. */
  readonly object: THREE.Group;
  /**
   * Apply the sampled world rigid transform from the performance.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Writes world translation (metres) and normalized quaternion rotation from `transform` directly onto `object`.
   * @evidence contracts/development/implementation.md#principled-implementation Copies `(x, y, z)` translation and normalizes `(x, y, z, w)` rotation so numerical drift never denormalizes the Three.js quaternion.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` in-place mutation of `object.position` and `object.quaternion` with zero heap allocations per frame.
   * @evidence contracts/development/entities.md#settings-realization Tracks every weapon's exact held or dropped pose throughout the 49 s film.
   * @evidence contracts/development/entities.md#object-shape Accepts an immutable `IAutoMovieRigidTransform` without altering custody or scene state.
   * @evidence contracts/development/entities.md#controls-and-source Applies the exact world rigid frame produced by `AutoMovieMotionHumanPerformance.prop` or floor-resting drop placement.
   */
  setTransform(transform: IAutoMovieRigidTransform): void;
  /**
   * Release the prepared archetype template and instantiated GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes the `IAutoMovieRenderModelInstance` and its backing `IAutoMovieRenderPreparedModel` (`dispose(true)`) and removes all child nodes from `object`.
   * @evidence contracts/development/implementation.md#principled-implementation Releases `instance.dispose()` before `prepared.dispose(true)` and clears `object` so scene teardown frees GPU buffers cleanly without live-instance errors.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` teardown per weapon visual handle.
   * @evidence contracts/development/entities.md#settings-realization Tears down all prepared `@automovie/archetypes` resources created for the weapon's brief entry.
   * @evidence contracts/development/entities.md#object-shape Releases only the instance and template owned by this `IWeaponVisual` handle.
   * @evidence contracts/development/entities.md#controls-and-source Explicit teardown control paired with `createWeaponVisual`.
   */
  dispose(): void;
}

/** Unwrap an installed archetype construction result into an `IAutoMovieModel`. */
function unwrapWeaponModel(
  res:
    | { readonly success: true; readonly value: IAutoMovieModel }
    | { readonly success: false; readonly errors: readonly unknown[] },
  id: BridgeWeaponId,
): IAutoMovieModel {
  if (!res.success) {
    throw new Error(`Weapon archetype "${id}" refused: ${JSON.stringify(res.errors)}`);
  }
  return res.value;
}

/** Build the canonical installed `@automovie/archetypes` model for each bridge weapon. */
function buildWeaponArchetypeModel(id: BridgeWeaponId): IAutoMovieModel {
  switch (id) {
    case "knight-longsword":
      return unwrapWeaponModel(
        AutoMovieArchetypeSword.create({
          id,
          kind: "longsword",
          model: "crecy",
        }),
        id,
      );
    case "brigand-spear-weapon":
      return unwrapWeaponModel(
        AutoMovieArchetypePolearm.create({
          id,
          kind: "spear",
          model: "walesIron",
          length: 2.0,
        }),
        id,
      );
    case "brigand-mace-weapon":
      return unwrapWeaponModel(
        AutoMovieArchetypeStageMaceProp.create({ id, height: 0.68 }),
        id,
      );
    case "brigand-falchion-weapon":
      return unwrapWeaponModel(
        AutoMovieArchetypeSword.create({
          id,
          kind: "sabre",
          model: "trooper",
        }),
        id,
      );
    case "brigand-axe-weapon":
      return unwrapWeaponModel(AutoMovieArchetypeForestAxe.create({ id }), id);
    case "brigand-buckler":
      return unwrapWeaponModel(
        AutoMovieArchetypeShield.create({
          id,
          kind: "buckler",
        }),
        id,
      );
    case "brigand-dagger-weapon":
      return unwrapWeaponModel(
        AutoMovieArchetypeSword.create({
          id,
          kind: "dagger",
        }),
        id,
      );
  }
}

/**
 * Create the motion-layer `IAutoMovieMotionHumanProp` records for all 7 weapons
 * from installed `@automovie/archetypes` models with initial `held` custody so
 * every weapon starts cleanly gripped in its wielder's hand from frame 0.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Returns a readonly array of all 7 `IAutoMovieMotionHumanProp` definitions initialized at their cast starting world positions (metres, degrees yaw) with `fixed: false` and initial `held` power-grip custody.
 * @evidence contracts/development/implementation.md#principled-implementation Builds every prop from `buildWeaponArchetypeModel` (`AutoMovieArchetypeSword` `longsword`/`crecy`, `sabre`/`trooper`, `dagger`; `AutoMovieArchetypePolearm` `spear`/`walesIron` at `2.0 m`; `AutoMovieArchetypeStageMaceProp`; `AutoMovieArchetypeForestAxe`; `AutoMovieArchetypeShield` `buckler`), augments `knight-longsword` with explicit `midBlade` (`y = +0.44 m`), `pommel` (`y = -0.25 m`), and `tip` (`y = +0.92 m`) points/affordances for half-swording, and binds initial `held` side, site (`grip`/`shaft`), and `grip: "power"`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constructs the 7 prop records once per scene/test preparation in constant `O(1)` time with no shared mutable state or hidden cache.
 * @evidence contracts/development/entities.md#settings-realization Realizes `docs/body/brief/props/weapons-and-harness.md` (`#knight-longsword`, `#brigand-spear-weapon`, `#brigand-mace-weapon`, `#brigand-falchion-weapon`, `#brigand-axe-and-buckler`, `#brigand-dagger-weapon`) and initial custody states from `docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b010`.
 * @evidence contracts/development/entities.md#object-shape Returns immutable prop records built solely from installed `@automovie/archetypes` and `AutoMovieMotionHumanObject.prop` without importing cast bodies or scenes.
 * @evidence contracts/development/entities.md#controls-and-source Exposes canonical archetype affordances (`grip`/`shaft`) plus `midBlade` on `knight-longsword` reproducibly from fixed parameters for installed `Fencing`, `Strike`, and `Custody` actions.
 */
export function createBridgeWeaponProps(): readonly IAutoMovieMotionHumanProp[] {
  // 1. Knight's 15th-c. Longsword (Albion Crecy archetype) with explicit midBlade half-sword affordance
  const longswordArch = buildWeaponArchetypeModel("knight-longsword");
  const longswordBase = AutoMovieMotionHumanObject.prop(
    "knight-longsword",
    longswordArch,
    {
      at: { x: 0.15, y: 1.0, z: 1.45 },
      yaw: 180,
      fixed: false,
    },
  );
  const midBladeAffordance: IAutoMovieAffordance = {
    id: "midBlade",
    kind: "handle",
    symmetry: "none",
    frame: AutoMovieArchetypeFrame.facing(
      { x: 0, y: 0.26, z: 0 },
      { x: 0, y: 0, z: -1 },
      { x: 0, y: 1, z: 0 },
    ),
    extent: null,
    grip: "power",
    length: 0.14,
    aperture: 0.032,
  };
  const pommelGripAffordance: IAutoMovieAffordance = {
    id: "pommelGrip",
    kind: "handle",
    symmetry: "none",
    frame: AutoMovieArchetypeFrame.facing(
      { x: 0, y: -0.22, z: 0 },
      { x: 0, y: 0, z: -1 },
      { x: 0, y: 1, z: 0 },
    ),
    extent: null,
    grip: "power",
    length: 0.1,
    aperture: 0.032,
  };
  const longswordProp: IAutoMovieMotionHumanProp = {
    ...longswordBase,
    affordances: [
      ...(longswordBase.affordances ?? []),
      midBladeAffordance,
      pommelGripAffordance,
    ],
    points: {
      ...longswordBase.points,
      midBlade: {
        point: { x: 0, y: 0.34, z: 0 },
        normal: { x: 0, y: 0, z: -1 },
      },
      pommel: {
        point: { x: 0, y: -0.25, z: 0 },
        normal: { x: 0, y: -1, z: 0 },
      },
      tip: {
        point: { x: 0, y: 0.92, z: 0 },
        normal: { x: 0, y: 1, z: 0 },
      },
    },
    held: {
      subject: "knight",
      side: "right",
      site: "grip",
      grip: "power",
    },
  };

  // 2. Brigand Spear's 2.0 m medieval iron-headed infantry spear with two-handed shaft sites
  const spearArch = buildWeaponArchetypeModel("brigand-spear-weapon");
  const spearBase = AutoMovieMotionHumanObject.prop(
    "brigand-spear-weapon",
    spearArch,
    {
      at: { x: 0.58, y: 1.0, z: -2.85 },
      yaw: 0,
      fixed: false,
    },
  );
  const spearRearAffordance: IAutoMovieAffordance = {
    id: "shaftRear",
    kind: "handle",
    symmetry: "round",
    frame: AutoMovieArchetypeFrame.facing(
      { x: 0, y: 0.56, z: 0 },
      { x: 0, y: 0, z: -1 },
      { x: 0, y: 1, z: 0 },
    ),
    extent: null,
    grip: "power",
    length: 0.16,
    aperture: 0.032,
  };
  const spearLeadAffordance: IAutoMovieAffordance = {
    id: "shaftLead",
    kind: "handle",
    symmetry: "round",
    frame: AutoMovieArchetypeFrame.facing(
      { x: 0, y: 0.98, z: 0 },
      { x: 0, y: 0, z: -1 },
      { x: 0, y: 1, z: 0 },
    ),
    extent: null,
    grip: "power",
    length: 0.16,
    aperture: 0.032,
  };
  const spearTip = spearBase.points.tip ?? {
    point: { x: 0, y: 1.98, z: 0 },
    normal: { x: 0, y: 1, z: 0 },
  };
  const spearProp: IAutoMovieMotionHumanProp = {
    ...spearBase,
    affordances: [
      ...(spearBase.affordances ?? []),
      spearRearAffordance,
      spearLeadAffordance,
    ],
    points: {
      ...spearBase.points,
      point: spearTip,
      edge: {
        point: { x: 0, y: spearTip.point.y - 0.12, z: 0.02 },
        normal: { x: 0, y: 0, z: 1 },
      },
    },
    held: {
      subject: "brigand-spear",
      side: "right",
      site: "shaftRear",
      grip: "power",
    },
  };

  // 3. Brigand Mace's heavy iron bludgeon
  const maceArch = buildWeaponArchetypeModel("brigand-mace-weapon");
  const maceBase = AutoMovieMotionHumanObject.prop(
    "brigand-mace-weapon",
    maceArch,
    {
      at: { x: -0.78, y: 1.0, z: -3.55 },
      yaw: 0,
      fixed: false,
    },
  );
  const maceProp: IAutoMovieMotionHumanProp = {
    ...maceBase,
    points: {
      ...maceBase.points,
      strike: {
        point: { x: 0, y: 0.62, z: 0 },
        normal: { x: 0, y: 0, z: 1 },
      },
      point: {
        point: { x: 0, y: 0.66, z: 0 },
        normal: { x: 0, y: 1, z: 0 },
      },
      edge: {
        point: { x: 0, y: 0.6, z: 0.05 },
        normal: { x: 0, y: 0, z: 1 },
      },
    },
    held: {
      subject: "brigand-mace",
      side: "right",
      site: "grip",
      grip: "power",
    },
  };

  // 4. Brigand Falchion's heavy curved chopper (`sabre` trooper archetype)
  const falchionArch = buildWeaponArchetypeModel("brigand-falchion-weapon");
  const falchionBase = AutoMovieMotionHumanObject.prop(
    "brigand-falchion-weapon",
    falchionArch,
    {
      at: { x: -0.62, y: 1.0, z: -2.65 },
      yaw: 0,
      fixed: false,
    },
  );
  const falchionProp: IAutoMovieMotionHumanProp = {
    ...falchionBase,
    held: {
      subject: "brigand-falchion",
      side: "right",
      site: "grip",
      grip: "power",
    },
  };

  // 5. Brigand Axe's one-handed war/forest axe + iron buckler
  const axeArch = buildWeaponArchetypeModel("brigand-axe-weapon");
  const axeBase = AutoMovieMotionHumanObject.prop(
    "brigand-axe-weapon",
    axeArch,
    {
      at: { x: 0.84, y: 1.0, z: -3.7 },
      yaw: 0,
      fixed: false,
    },
  );
  const axeFace = axeBase.points.face ?? {
    point: { x: 0, y: 0.52, z: 0.06 },
    normal: { x: 0, y: 0, z: 1 },
  };
  const axeProp: IAutoMovieMotionHumanProp = {
    ...axeBase,
    points: {
      ...axeBase.points,
      point: {
        point: { x: 0, y: axeFace.point.y + 0.04, z: axeFace.point.z },
        normal: { x: 0, y: 1, z: 0 },
      },
      edge: axeFace,
    },
    held: {
      subject: "brigand-axe",
      side: "right",
      site: "shaft",
      grip: "power",
    },
  };

  const bucklerArch = buildWeaponArchetypeModel("brigand-buckler");
  const bucklerBase = AutoMovieMotionHumanObject.prop(
    "brigand-buckler",
    bucklerArch,
    {
      at: { x: 0.68, y: 1.0, z: -3.7 },
      yaw: 0,
      fixed: false,
    },
  );
  const bucklerProp: IAutoMovieMotionHumanProp = {
    ...bucklerBase,
    held: {
      subject: "brigand-axe",
      side: "left",
      site: "grip",
      grip: "power",
    },
  };

  // 6. Brigand Dagger's stiff rondel dagger (`dagger` archetype)
  const daggerArch = buildWeaponArchetypeModel("brigand-dagger-weapon");
  const daggerBase = AutoMovieMotionHumanObject.prop(
    "brigand-dagger-weapon",
    daggerArch,
    {
      at: { x: 0.08, y: 0.95, z: -4.25 },
      yaw: 0,
      fixed: false,
    },
  );
  const daggerProp: IAutoMovieMotionHumanProp = {
    ...daggerBase,
    held: {
      subject: "brigand-dagger",
      side: "right",
      site: "grip",
      grip: "power",
    },
  };

  return [
    longswordProp,
    spearProp,
    maceProp,
    falchionProp,
    axeProp,
    bucklerProp,
    daggerProp,
  ];
}

/**
 * Instantiate the Three.js render visual for one bridge weapon directly from
 * its installed `@automovie/archetypes` model via `AutoMovieRenderPreparedModel`.
 *
 * Zero hand-built weapon primitives are used: every rendered blade, shaft,
 * guard, mace head, axe head, and buckler comes straight from the installed
 * `@automovie/archetypes` geometry and is bound as a single rigid collision
 * assembly (`AutoMovieRenderCollisionSource.bindAssembly`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Builds an `IWeaponVisual` for `id` directly from its installed `@automovie/archetypes` model aligned 1:1 with the motion prop frame; callers update transforms via `setTransform` and free GPU resources via `dispose`.
 * @evidence contracts/development/implementation.md#principled-implementation Resolves the exact archetype via exhaustive `buildWeaponArchetypeModel(id)`, prepares and instantiates it with `AutoMovieRenderPreparedModel.prepare(archetype).instantiate()` (zero custom weapon primitives), enables shadow casting/receiving on every child mesh, and binds all meshes into one rigid `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares and instantiates the archetype geometry once at film mount with `O(1)` per-frame transform updates and explicit `instance.dispose()` + `prepared.dispose(true)` teardown.
 * @evidence contracts/development/entities.md#settings-realization Realizes the authentic museum-grounded silhouettes and dimensions of all 7 weapons and shields specified in `docs/body/brief/props/weapons-and-harness.md` straight from `@automovie/archetypes`.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IWeaponVisual` handle built purely from `id` and installed `@automovie/archetypes` + `@automovie/render` builders with zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Preserves exact 1:1 archetype origin/pivot alignment between `createBridgeWeaponProps` and rendered geometry and registers one rigid collision assembly from fixed archetype inputs.
 */
export function createWeaponVisual(id: BridgeWeaponId): IWeaponVisual {
  const archetype: IAutoMovieModel = buildWeaponArchetypeModel(id);
  const prepared: IAutoMovieRenderPreparedModel =
    AutoMovieRenderPreparedModel.prepare(archetype);
  const instance: IAutoMovieRenderModelInstance = prepared.instantiate();

  const object = new THREE.Group();
  object.name = `weapon.${id}`;
  instance.model.object.name = `${id}.archetype`;
  object.add(instance.model.object);

  const parts: THREE.Object3D[] = [];
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      // Override synthetic stage-prop violet colors on the war mace to dark forged iron
      // and weathered ash timber, and give steel blades authentic forged-metal roughness.
      if (child.material instanceof THREE.MeshStandardMaterial) {
        if (id === "brigand-mace-weapon") {
          const isHead =
            /ornament|head|ball/i.test(child.name) || child.position.y > 0.45;
          if (isHead) {
            child.material.color.setHex(0x363b42);
            child.material.metalness = 0.88;
            child.material.roughness = 0.34;
          } else {
            child.material.color.setHex(0x523b27);
            child.material.metalness = 0.04;
            child.material.roughness = 0.86;
          }
        } else if (
          /blade|head|guard|pommel|board|boss/i.test(child.name)
        ) {
          child.material.metalness = Math.max(child.material.metalness, 0.82);
          child.material.roughness = Math.min(child.material.roughness, 0.3);
        } else if (/shaft|handle|grip/i.test(child.name)) {
          child.material.metalness = 0.04;
          child.material.roughness = Math.max(child.material.roughness, 0.82);
        }
      }
      parts.push(child);
    }
  });
  object.updateMatrixWorld(true);
  AutoMovieRenderCollisionSource.bindAssembly(object, parts);

  return {
    id,
    object,
    setTransform(transform: IAutoMovieRigidTransform): void {
      object.position.set(
        transform.position.x,
        transform.position.y,
        transform.position.z,
      );
      object.quaternion
        .set(
          transform.rotation.x,
          transform.rotation.y,
          transform.rotation.z,
          transform.rotation.w,
        )
        .normalize();
    },
    dispose(): void {
      instance.dispose();
      prepared.dispose(true);
      object.clear();
    },
  };
}
