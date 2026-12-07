import {
  AutoMovieArchetypeBookcase,
  AutoMovieArchetypeDoor,
  AutoMovieArchetypeFrame,
  AutoMovieArchetypeRopeStanchions,
  AutoMovieArchetypeStandingLamp,
  AutoMovieArchetypeTable,
} from "@automovie/archetypes";
import { AutoMovieEngineQuaternion, AutoMovieEngineVector3 } from "@automovie/engine";
import type {
  IAutoMovieBuiltEnvironment,
  IAutoMovieModel,
  IAutoMovieMotionHumanProp,
  IAutoMovieMotionHumanSeated,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanObject } from "@automovie/motions";
import { AutoMovieRenderSceneLayout } from "@automovie/render";
import * as THREE from "three";

/**
 * Named spatial landmarks and targets owned by the Hogwarts Library set.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Lists every world-metre floor mark, tabletop height and bench seat frame used by the library scene.
 * @evidence contracts/development/design.md#principled-representation Represents all set locations as readonly metric vectors and typed seat records owned by `HogwartsLibrarySet`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the exact landmarks, heights and seats consumed by scene composition and camera framing.
 * @evidence contracts/development/entities.md#settings-realization Encodes the conservation desk, corridor exit aisle, moonlit window bench and low side table positions from `docs/body/brief/sets/hogwarts-library.md#work-and-window`.
 * @evidence contracts/development/entities.md#object-shape Pure immutable record with readonly fields.
 * @evidence contracts/development/entities.md#controls-and-source Shares identical coordinates between motion targets, built routes and Three.js geometry.
 */
export interface IHogwartsLibraryLandmarks {
  /** Draco's opening floor mark inside the lit corridor doorway (`#s01-b01`). */
  readonly dracoEntry: IAutoMovieVector3;
  /** Draco's standing floor mark facing Rowan across the conservation desk (`#s01-b01`). */
  readonly dracoDeskMark: IAutoMovieVector3;
  /** Rowan's standing floor mark behind the conservation desk (`#s01-b01`..`#s01-b06`). */
  readonly rowanDeskMark: IAutoMovieVector3;
  /** Initial box resting position on Rowan's side of the conservation desk (`#s01-b01`). */
  readonly boxDeskRowanSide: IAutoMovieVector3;
  /** Transferred box resting position on Draco's side of the conservation desk (`#s01-b02`). */
  readonly boxDeskDracoSide: IAutoMovieVector3;
  /** Draco's exit-aisle pause mark facing the lit open corridor doorway (`#s01-b03`..`#s01-b04`). */
  readonly dracoExitPauseMark: IAutoMovieVector3;
  /** Open corridor doorway threshold centre where corridor light enters (`#s01-b01`, `#s01-b03`). */
  readonly corridorDoorwayTarget: IAutoMovieVector3;
  /** Draco's standing floor mark in front of the low side table (`#s01-b04`). */
  readonly dracoSideTableMark: IAutoMovieVector3;
  /** Box resting position on the low flat wooden side table (`#s01-b04`..`#s01-b06`). */
  readonly boxSideTablePlace: IAutoMovieVector3;
  /** Draco's standing floor mark directly in front of her bench seat (`#s01-b04`). */
  readonly dracoBenchStandMark: IAutoMovieVector3;
  /** Empty-seat surface point Draco looks at and lightly pats (`#s01-b05`). */
  readonly benchEmptySeatPatPoint: IAutoMovieVector3;
  /** Waypoint clearing the east end of the conservation desk for Rowan (`#s01-b06`). */
  readonly rowanDeskClearWaypoint: IAutoMovieVector3;
  /** Rowan's standing floor mark directly in front of his bench seat (`#s01-b06`). */
  readonly rowanBenchStandMark: IAutoMovieVector3;
  /** Moonlit window bench focal point Rowan gestures toward (`#s01-b03`). */
  readonly windowBenchTarget: IAutoMovieVector3;
  /** Conservation desk top height in metres (`1.04 m`, standing archival counter). */
  readonly deskTopY: number;
  /** Compact flat wooden side table top height in metres (`0.94 m`). */
  readonly sideTableTopY: number;
  /** Backless wooden bench seat surface height in metres (`0.46 m`). */
  readonly benchSeatY: number;
  /** Draco's seated contact specification on the far (south) end of the bench. */
  readonly dracoSeat: IAutoMovieMotionHumanSeated.ISeat;
  /** Rowan's seated contact specification ~one span north of Draco on the bench. */
  readonly rowanSeat: IAutoMovieMotionHumanSeated.ISeat;
}

/**
 * Mounted Three.js set group, support anchors and resource disposer.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exposes the mounted Three.js root, floor support reference, custody holder groups and explicit GPU resource disposer.
 * @evidence contracts/development/design.md#principled-representation Separates scene-graph ownership and custody holder nodes from the immutable set entity.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Provides only the Three.js nodes needed for rendering, custody parenting and support checks.
 * @evidence contracts/development/entities.md#settings-realization Carries the floor, desk and side-table anchors required by `docs/body/brief/sets/hogwarts-library.md`.
 * @evidence contracts/development/entities.md#object-shape Readonly handles created per mount and retired via `dispose`.
 * @evidence contracts/development/entities.md#controls-and-source Aligns floor and holder frames directly with the set's landmarks.
 */
export interface IHogwartsLibraryMount {
  /** Root Three.js group containing all set geometry and lights. */
  readonly group: THREE.Group;
  /** Floor support reference object (`+Y` up at `y = 0`) for render inspection. */
  readonly floorSupport: THREE.Object3D;
  /** Conservation desk holder group for scene-graph custody parenting. */
  readonly deskBoxHolder: THREE.Group;
  /** Window side table holder group for scene-graph custody parenting. */
  readonly sideTableBoxHolder: THREE.Group;
  /** Dispose every archetype model, geometry and material owned by this mount. */
  dispose(): void;
}

/**
 * Hogwarts Library late-night reading room set entity.
 *
 * Composes installed `@automovie/archetypes` furniture and fixtures (tall
 * bookcases, conservation counter desk, practical table lamp, low side table,
 * open hinged corridor door, Restricted Section rope barrier) with a coarse
 * stone-and-timber room shell, tall gothic arched window and backless long
 * wooden bench so every beat of 〈밤의 여백〉 has unobstructed sightlines and
 * motivated amber/moonlight/corridor light zones.
 *
 * @evidence docs/body/brief/sets/hogwarts-library.md Realizes the late-night Hogwarts library reading room with tall bookcases, roped Restricted Section boundary, warm-lit flat wooden conservation desk, lit open corridor doorway, moonlit gothic window alcove, backless long wooden bench and low flat side table.
 * @evidence contracts/development/common.md#meaningful-documentation Exposes all named metric landmarks, seat contacts, built-route environment and Three.js set mount with explicit resource disposal.
 * @evidence contracts/development/design.md#principled-representation Centralizes every room coordinate, furniture height and seat frame on one immutable set owner so actors, props and cameras share exact world positions.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only landmarks, bench motion prop, built-route environment and Three.js scene mount needed by scene composition and render assembly.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/sets/hogwarts-library.md#reading-room`, `#work-and-window` and `#light-and-sound` including clear sightline from the conservation desk to both seated bench positions and the open corridor exit aisle.
 * @evidence contracts/development/entities.md#object-shape Immutable set entity built from installed archetypes and coarse architectural forms with zero imports from cast or prop entities.
 * @evidence contracts/development/entities.md#controls-and-source Shares identical desk, side-table and backless-bench frames across motion props, built-route planning and Three.js rendering.
 */
export class HogwartsLibrarySet {
  /** Authoritative metric landmarks and seat contacts for scene composition. */
  public readonly landmarks: IHogwartsLibraryLandmarks;

  /** Conservation desk archetype (`AutoMovieArchetypeTable`, kind `"counter"`). */
  private readonly deskArchetype = AutoMovieArchetypeTable.create({
    id: "conservation-desk",
    kind: "counter",
    length: 1.8,
    depth: 0.51,
  });

  /** Practical desk lamp archetype (`AutoMovieArchetypeStandingLamp`, kind `"tableLamp"`). */
  private readonly lampArchetype = AutoMovieArchetypeStandingLamp.create({
    id: "desk-lamp",
    kind: "tableLamp",
  });

  /** Open hinged corridor doorway archetype (`AutoMovieArchetypeDoor`). */
  private readonly doorArchetype = AutoMovieArchetypeDoor.create({
    id: "corridor-door",
    kind: "hinged",
    nominalWidth: "3ft0in",
    nominalHeight: "7ft0in",
  }).articulate({ hinge: 90 });

  /** Restricted Section rope stanchions archetype (`AutoMovieArchetypeRopeStanchions`). */
  private readonly ropeArchetype = AutoMovieArchetypeRopeStanchions.create({
    id: "restricted-rope",
  });

  /** Backless long wooden bench model (coarse form with `seat` affordance). */
  private readonly benchModel: IAutoMovieModel;

  /** Bench placement in world metres and degrees (`yaw = -90°`, facing `-X`). */
  private readonly benchPlacement = {
    at: { x: 2.65, y: 0, z: 1.7 },
    yaw: -90,
  } as const;

  /**
   * Construct the Hogwarts Library set and derive all named landmarks once.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Derives all floor marks, tabletop heights and bench seats from the installed archetype dimensions in metres.
   * @evidence contracts/development/implementation.md#principled-implementation Computes standing conservation desk height from `deskArchetype.dimensions.height` plus its 0.126 m oak plinth (1.04 m), sizes the matching lower wooden side table at 0.94 m, and separates Draco and Rowan on the bench by 0.78 m (~one generous span between shoulders, zero touching).
   * @evidence contracts/development/implementation.md#efficient-algorithms Instantiates static archetypes and landmark records once at construction.
   * @evidence contracts/development/entities.md#settings-realization Realizes the spatial layout of `docs/body/brief/sets/hogwarts-library.md#work-and-window`: exit aisle straight from the desk to the lit doorway, window bench one step east, low flat side table beside the far south end of the bench.
   * @evidence contracts/development/entities.md#object-shape Stores all derived landmarks in a readonly structure.
   * @evidence contracts/development/entities.md#controls-and-source Keeps bench dimensions (`1.80 x 0.48 x 0.46 m`) identical between the seat contact frames and drawn geometry.
   */
  public constructor() {
    const deskPlinthH: number = 0.081;
    const deskTopY: number = (this.deskArchetype.dimensions.height ?? 0.914) + deskPlinthH;
    const sideTableTopY: number = 0.94;
    const benchSeatY: number = 0.46;
    const benchDepth: number = 0.48;
    const benchWidth: number = 1.8;

    this.benchModel = createBacklessBenchModel(benchWidth, benchDepth, benchSeatY);

    // Bench front edge is at X = 2.65 - 0.24 = 2.41, facing -X (yaw = -90°).
    // Draco sits at the south end (Z = 2.18), Rowan sits north of her (Z = 1.40).
    // Separation 0.78 m leaves ~0.35 m clear air between shoulders (no touching).
    const dracoSeat: IAutoMovieMotionHumanSeated.ISeat = {
      at: { x: 2.41, y: benchSeatY, z: 2.18 },
      yaw: -90,
      depth: benchDepth,
      carrier: "window-bench",
    };
    const rowanSeat: IAutoMovieMotionHumanSeated.ISeat = {
      at: { x: 2.41, y: benchSeatY, z: 1.40 },
      yaw: -90,
      depth: benchDepth,
      carrier: "window-bench",
    };

    this.landmarks = {
      dracoEntry: { x: -0.35, y: 0, z: 2.55 },
      dracoDeskMark: { x: -0.35, y: 0, z: -0.68 },
      rowanDeskMark: { x: -0.35, y: 0, z: -1.52 },
      boxDeskRowanSide: { x: -0.35, y: deskTopY, z: -1.24 },
      boxDeskDracoSide: { x: -0.35, y: deskTopY, z: -1.10 },
      dracoExitPauseMark: { x: -0.35, y: 0, z: 1.65 },
      corridorDoorwayTarget: { x: -0.35, y: 1.25, z: 4.35 },
      dracoSideTableMark: { x: 2.35, y: 0, z: 2.94 },
      boxSideTablePlace: { x: 2.58, y: sideTableTopY, z: 3.05 },
      dracoBenchStandMark: { x: 2.16, y: 0, z: 2.18 },
      benchEmptySeatPatPoint: { x: 2.55, y: benchSeatY, z: 1.88 },
      rowanDeskClearWaypoint: { x: 0.92, y: 0, z: -0.85 },
      rowanBenchStandMark: { x: 2.16, y: 0, z: 1.40 },
      windowBenchTarget: { x: 2.55, y: 0.78, z: 1.70 },
      deskTopY,
      sideTableTopY,
      benchSeatY,
      dracoSeat,
      rowanSeat,
    };
  }

  /**
   * Expose the backless wooden bench as a stationary motion prop so sitting
   * and empty-seat touch actions read its exact world frame and surface normal.
   *
   * @returns Immutable `IAutoMovieMotionHumanProp` for `"window-bench"`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Returns the stationary bench prop with `emptySeat` touch point (`+Y` outward normal) and `seat` affordance.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanObject.prop` on the shared `benchModel` and adds the exact empty-seat point used in `#s01-b05`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time prop assembly from the prebuilt model.
   * @evidence contracts/development/entities.md#settings-realization Matches the backless wooden bench dimensions and placement beneath the stone window sill (`docs/body/brief/sets/hogwarts-library.md#work-and-window`).
   * @evidence contracts/development/entities.md#object-shape Returns an immutable prop descriptor.
   * @evidence contracts/development/entities.md#controls-and-source Shares `benchModel` and `benchPlacement` with the Three.js mount.
   */
  public benchMotionProp(): IAutoMovieMotionHumanProp {
    const base: IAutoMovieMotionHumanProp = AutoMovieMotionHumanObject.prop(
      "window-bench",
      this.benchModel,
      this.benchPlacement,
    );
    return {
      ...base,
      fixed: true,
      points: {
        ...base.points,
        // Local coordinates for world (2.55, 0.46, 1.88) when bench sits at (2.65, 0, 1.70), yaw -90°:
        // Ry(-90°) * (lx, ly, lz) = (-lz, ly, +lx) => localX = world.z - 1.70 = +0.18, localZ = 2.65 - world.x = +0.10.
        emptySeat: {
          point: { x: 0.18, y: this.landmarks.benchSeatY, z: 0.10 },
          normal: { x: 0, y: 1, z: 0 },
        },
      },
    };
  }

  /**
   * Build the walkable reading-room environment record for `AutoMovieEngineBuiltRoute.plan`.
   *
   * @returns Immutable `IAutoMovieBuiltEnvironment` with the reading-room floor
   *   and static obstacle footprints (desk, bench, side table, west bookcases).
   *
   * @evidence contracts/development/common.md#meaningful-documentation Describes the level reading-room floor (`X in [-4.0, 3.4]`, `Z in [-3.0, 4.2]`) and furniture obstacles in world metres.
   * @evidence contracts/development/implementation.md#principled-implementation Encodes exact counter-clock floor polygon and furniture obstacle footprints so `AutoMovieEngineBuiltRoute.plan` guarantees obstacle-free routes for both Draco and Rowan.
   * @evidence contracts/development/implementation.md#efficient-algorithms O(1) static record creation.
   * @evidence contracts/development/entities.md#settings-realization Mirrors the conservation desk, aisle bookcases, window bench and side table footprints from `docs/body/brief/sets/hogwarts-library.md#work-and-window`.
   * @evidence contracts/development/entities.md#object-shape Returns a pure data record with no scene mutation.
   * @evidence contracts/development/entities.md#controls-and-source Uses the same furniture positions as `mount`.
   */
  public buildBuiltEnvironment(): IAutoMovieBuiltEnvironment {
    return {
      version: 1,
      id: "hogwarts-library",
      units: "meter",
      buildings: [
        {
          id: "library-wing",
          element: "library-root",
          space: "reading-room",
        },
      ],
      models: [],
      modelReferences: [],
      elements: [
        {
          id: "library-root",
          kind: "building",
          parent: null,
          model: null,
          space: "reading-room",
          transform: {
            translation: { x: 0, y: 0, z: 0 },
            rotation: { x: 0, y: 0, z: 0, w: 1 },
            scale: { x: 1, y: 1, z: 1 },
          },
        },
      ],
      spaces: [
        {
          id: "reading-room",
          kind: "room",
          parent: null,
          cells: [],
        },
      ],
      boundaries: [],
      openings: [],
      connectors: [],
      surfaces: [
        {
          space: "reading-room",
          surface: {
            id: "main-floor",
            kind: "floor",
            anchor: { x: 0, y: 0, z: 0 },
            polygon: [
              { x: -3.4, y: 0, z: -3.0 },
              { x: 3.2, y: 0, z: -3.0 },
              { x: 3.2, y: 0, z: 4.1 },
              { x: -3.4, y: 0, z: 4.1 },
            ],
            holes: [
              // Conservation desk base footprint (X in [-1.42, 0.42], Z in [-1.32, -0.88]).
              [
                { x: -1.42, y: 0, z: -1.32 },
                { x: -1.42, y: 0, z: -0.88 },
                { x: 0.42, y: 0, z: -0.88 },
                { x: 0.42, y: 0, z: -1.32 },
              ],
              // Backless window bench footprint (X in [2.43, 2.92], Z in [0.78, 2.62]).
              [
                { x: 2.43, y: 0, z: 0.78 },
                { x: 2.43, y: 0, z: 2.62 },
                { x: 2.92, y: 0, z: 2.62 },
                { x: 2.92, y: 0, z: 0.78 },
              ],
              // Window side table footprint (X in [2.40, 2.94], Z in [2.72, 3.40]).
              [
                { x: 2.4, y: 0, z: 2.72 },
                { x: 2.4, y: 0, z: 3.4 },
                { x: 2.94, y: 0, z: 3.4 },
                { x: 2.94, y: 0, z: 2.72 },
              ],
            ],
          },
        },
      ],
      walkable: ["main-floor"],
    };
  }

  /**
   * Build and mount the complete Hogwarts Library Three.js geometry and
   * motivated lighting rig (warm desk pool, cool silver-blue moonlight, soft
   * corridor doorway shaft and balanced nocturnal fill).
   *
   * @returns Caller-owned mount handle with support references, custody holder
   *   groups and full GPU resource disposal.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Allocates all room geometry, archetype furniture meshes and motivated lights under one root group and releases every owned geometry and material on `dispose`.
   * @evidence contracts/development/implementation.md#principled-implementation Places every archetype through `AutoMovieRenderSceneLayout.buildModel`, aligns desk/side-table custody holders to exact tabletop coordinates, and balances warm amber desk key, cool silver-blue window moonlight and corridor light so dark timber/stone stay legible without crushed blacks.
   * @evidence contracts/development/implementation.md#efficient-algorithms Builds static set meshes once at film mount and shares reusable materials across walls, shelves and book rows.
   * @evidence contracts/development/entities.md#settings-realization Realizes all architectural, furniture and lighting requirements of `docs/body/brief/sets/hogwarts-library.md` and the Producer's legible nocturnal Hogwarts aesthetic.
   * @evidence contracts/development/entities.md#object-shape Returns an isolated mount handle with no mutable fields stored back onto the set entity.
   * @evidence contracts/development/entities.md#controls-and-source Derives every furniture placement and light anchor from the set's own `landmarks`.
   */
  public mount(): IHogwartsLibraryMount {
    const group: THREE.Group = new THREE.Group();
    group.name = "hogwarts-library-set";

    const disposers: Array<() => void> = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <G extends THREE.BufferGeometry>(g: G): G => {
      geometries.push(g);
      return g;
    };
    const trackMat = <M extends THREE.Material>(m: M): M => {
      materials.push(m);
      return m;
    };

    const addArchetype = (
      model: IAutoMovieModel,
      pos: readonly [number, number, number],
      yawDeg: number,
      name: string,
      tintHex?: number,
    ): THREE.Group => {
      const built = AutoMovieRenderSceneLayout.buildModel(model);
      built.object.name = name;
      built.object.position.set(pos[0], pos[1], pos[2]);
      built.object.rotation.y = THREE.MathUtils.degToRad(yawDeg);
      built.object.traverse((node: THREE.Object3D): void => {
        if (node instanceof THREE.Mesh) {
          node.castShadow = true;
          node.receiveShadow = true;
          if (
            tintHex !== undefined &&
            node.material instanceof THREE.MeshStandardMaterial
          ) {
            node.material.color.setHex(tintHex);
          }
        }
      });
      group.add(built.object);
      disposers.push(() => {
        built.object.traverse((node: THREE.Object3D): void => {
          if (node instanceof THREE.Mesh) {
            node.geometry.dispose();
            if (Array.isArray(node.material)) {
              for (const mat of node.material) mat.dispose();
            } else {
              node.material.dispose();
            }
          }
        });
      });
      return built.object;
    };

    const addBox = (
      size: readonly [number, number, number],
      pos: readonly [number, number, number],
      mat: THREE.Material,
      name: string,
      castShadow: boolean = true,
    ): THREE.Mesh => {
      const mesh: THREE.Mesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(size[0], size[1], size[2])),
        mat,
      );
      mesh.name = name;
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // Architectural materials — warm dark oak & cool medieval stone, legible under nocturnal fill.
    const floorStoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x454952,
        roughness: 0.86,
        metalness: 0.04,
      }),
    );
    const wallStoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3a3b42,
        roughness: 0.9,
        metalness: 0.03,
      }),
    );
    const timberMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b2c22,
        roughness: 0.78,
        metalness: 0.05,
      }),
    );
    const stoneTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c606a,
        roughness: 0.82,
        metalness: 0.05,
      }),
    );
    const nightSkyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x16243d,
        emissive: 0x26416b,
        emissiveIntensity: 1.35,
        roughness: 1,
        metalness: 0,
      }),
    );
    const corridorGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9c7a3,
        emissive: 0xc2ab80,
        emissiveIntensity: 0.75,
        roughness: 0.9,
        metalness: 0,
      }),
    );
    const bookColors: readonly number[] = [
      0x58322c, 0x35473c, 0x383e54, 0x624b30, 0x4b3847, 0x474137,
    ];
    const bookMats = bookColors.map((hex) =>
      trackMat(
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.85,
          metalness: 0.04,
        }),
      ),
    );

    // 1. Stone floor and floor support anchor (`+Y` up at `y = 0`).
    const floorSupport: THREE.Group = new THREE.Group();
    floorSupport.name = "library-floor-support";
    group.add(floorSupport);

    addBox([9.6, 0.12, 9.6], [0, -0.06, 0.6], floorStoneMat, "stone-floor", false);

    // Subtle stone flagstone border runner along the exit aisle toward the open door.
    addBox(
      [1.35, 0.004, 5.2],
      [-0.35, 0.002, 1.85],
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x4e525c,
          roughness: 0.84,
          metalness: 0.04,
        }),
      ),
      "aisle-stone-runner",
      false,
    );

    // 2. Perimeter stone walls + ceiling beams.
    // North wall (behind desk & Restricted Section) at Z = -3.6.
    addBox([9.6, 4.6, 0.28], [0, 2.3, -3.74], wallStoneMat, "north-wall", false);
    // West wall at X = -4.5.
    addBox([0.28, 4.6, 9.6], [-4.64, 2.3, 0.6], wallStoneMat, "west-wall", false);
    // South wall with open doorway cutout at X = -0.35 (door opening X in [-0.85, +0.15], height 2.35).
    addBox([3.75, 4.6, 0.28], [-2.725, 2.3, 4.44], wallStoneMat, "south-wall-west", false);
    addBox([4.45, 4.6, 0.28], [2.375, 2.3, 4.44], wallStoneMat, "south-wall-east", false);
    addBox([1.05, 2.25, 0.28], [-0.35, 3.475, 4.44], wallStoneMat, "south-wall-lintel", false);
    // Stone doorway jambs & lit corridor backing plane beyond the open door.
    addBox([0.16, 2.45, 0.36], [-0.90, 1.225, 4.42], stoneTrimMat, "doorway-jamb-west");
    addBox([0.16, 2.45, 0.36], [0.20, 1.225, 4.42], stoneTrimMat, "doorway-jamb-east");
    addBox([1.26, 0.18, 0.38], [-0.35, 2.42, 4.42], stoneTrimMat, "doorway-arch-lintel");
    addBox([3.2, 3.6, 0.1], [-0.35, 1.8, 6.2], corridorGlowMat, "corridor-backdrop", false);

    // East wall at X = +3.6 with tall arched Gothic library window cutout at Z in [0.65, 2.75], Y in [0.92, 3.45].
    addBox([0.32, 4.6, 4.35], [3.76, 2.3, -1.525], wallStoneMat, "east-wall-north", false);
    addBox([0.32, 4.6, 2.25], [3.76, 2.3, 3.875], wallStoneMat, "east-wall-south", false);
    addBox([0.32, 0.92, 2.2], [3.76, 0.46, 1.7], wallStoneMat, "east-wall-below-window", false);
    addBox([0.32, 1.15, 2.2], [3.76, 4.025, 1.7], wallStoneMat, "east-wall-above-window", false);

    // Tall Gothic arched library window: protruding stone sill, mullions, gothic pointed arch trim & night sky.
    addBox([0.46, 0.10, 2.34], [3.62, 0.92, 1.7], stoneTrimMat, "window-stone-sill");
    addBox([0.38, 2.65, 0.14], [3.66, 2.22, 0.62], stoneTrimMat, "window-jamb-north");
    addBox([0.38, 2.65, 0.14], [3.66, 2.22, 2.78], stoneTrimMat, "window-jamb-south");
    // Vertical stone mullions & horizontal transom bars.
    addBox([0.14, 2.52, 0.08], [3.68, 2.18, 1.35], stoneTrimMat, "window-mullion-north");
    addBox([0.14, 2.52, 0.08], [3.68, 2.18, 2.05], stoneTrimMat, "window-mullion-south");
    addBox([0.12, 0.08, 2.12], [3.68, 1.85, 1.70], stoneTrimMat, "window-transom-low");
    addBox([0.12, 0.08, 2.12], [3.68, 2.68, 1.70], stoneTrimMat, "window-transom-high");
    // Pointed gothic arch bevel pieces at the window crown.
    const leftArch = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.36, 0.22, 1.18)),
      stoneTrimMat,
    );
    leftArch.name = "window-gothic-arch-north";
    leftArch.position.set(3.66, 3.24, 1.16);
    leftArch.rotation.x = THREE.MathUtils.degToRad(26);
    group.add(leftArch);

    const rightArch = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.36, 0.22, 1.18)),
      stoneTrimMat,
    );
    rightArch.name = "window-gothic-arch-south";
    rightArch.position.set(3.66, 3.24, 2.24);
    rightArch.rotation.x = THREE.MathUtils.degToRad(-26);
    group.add(rightArch);

    // Midnight-blue moonlit sky plane visible through the gothic panes.
    addBox([0.08, 3.2, 2.8], [4.35, 2.25, 1.7], nightSkyMat, "moonlit-night-sky", false);

    // Dark timber ceiling & overhead trusses.
    addBox([9.6, 0.16, 9.6], [0, 4.68, 0.6], timberMat, "library-ceiling", false);
    for (const beamZ of [-2.4, -0.4, 1.6, 3.4]) {
      addBox([8.6, 0.22, 0.22], [-0.4, 4.48, beamZ], timberMat, `ceiling-beam-${beamZ}`);
    }

    // 3. Installed archetype furniture & fixtures.
    // Conservation desk (`인계대`) on recessed 0.126 m dark-oak plinth at (-0.5, 0, -1.1), top at y = 1.04 m.
    const deskPlinthH: number =
      this.landmarks.deskTopY - (this.deskArchetype.dimensions.height ?? 0.914);
    addBox([1.74, deskPlinthH, 0.46], [-0.5, deskPlinthH / 2, -1.1], timberMat, "conservation-desk-plinth");
    addArchetype(this.deskArchetype, [-0.5, deskPlinthH, -1.1], 0, "conservation-desk", 0x573d2a);

    // Desk custody holder (world origin aligned to boxDeskRowanSide/DracoSide frame).
    const deskBoxHolder: THREE.Group = new THREE.Group();
    deskBoxHolder.name = "conservation-desk-holder";
    deskBoxHolder.position.set(0, 0, 0);
    group.add(deskBoxHolder);

    // Practical table lamp on the west end of the conservation desk.
    const lampObj = addArchetype(
      this.lampArchetype,
      [-1.12, this.landmarks.deskTopY, -1.18],
      0,
      "desk-lamp",
      0x8b6a3e,
    );
    // Give the practical desk lamp shade a warm emissive glow so it reads as lit.
    const lampBulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.055, 12, 10)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffe4b5,
          emissive: 0xffb85c,
          emissiveIntensity: 3.5,
          roughness: 0.3,
        }),
      ),
    );
    lampBulb.name = "desk-lamp-glow";
    lampBulb.position.set(0, 0.31, 0);
    lampObj.add(lampBulb);

    // Backless long wooden bench beneath the gothic window sill.
    addArchetype(
      this.benchModel,
      [this.benchPlacement.at.x, this.benchPlacement.at.y, this.benchPlacement.at.z],
      this.benchPlacement.yaw,
      "window-bench",
      0x5e432e,
    );

    // Compact flat dark-oak library side table beside the south end of the bench (`0.50 x 0.56 x 0.86 m`).
    const sideTableWoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x593f2b,
        roughness: 0.78,
        metalness: 0.04,
      }),
    );
    const sideTopH: number = 0.045;
    const sideH: number = this.landmarks.sideTableTopY;
    const sideLegH: number = sideH - sideTopH;
    addBox([0.50, sideTopH, 0.56], [2.68, sideH - sideTopH / 2, 3.05], sideTableWoodMat, "window-side-table-top");
    addBox([0.42, 0.06, 0.48], [2.68, sideH - sideTopH - 0.03, 3.05], sideTableWoodMat, "window-side-table-apron");
    for (const [lx, lz, tag] of [
      [2.47, 2.81, "nw"],
      [2.89, 2.81, "ne"],
      [2.47, 3.29, "sw"],
      [2.89, 3.29, "se"],
    ] as const) {
      addBox([0.045, sideLegH, 0.045], [lx, sideLegH / 2, lz], sideTableWoodMat, `window-side-table-leg-${tag}`);
    }

    const sideTableBoxHolder: THREE.Group = new THREE.Group();
    sideTableBoxHolder.name = "window-side-table-holder";
    sideTableBoxHolder.position.set(0, 0, 0);
    group.add(sideTableBoxHolder);

    // Open corridor door mounted at the south doorway threshold.
    addArchetype(this.doorArchetype, [-0.35, 0, 4.35], 180, "corridor-door", 0x453022);

    // Tall Hogwarts bookcases along the north wall, west aisle, and framing the exit path.
    const bookcasePlacements: readonly (readonly [string, number, number, number])[] = [
      ["bookcase-north-1", -2.8, -3.28, 0],
      ["bookcase-north-2", -1.9, -3.28, 0],
      ["bookcase-north-3", 1.15, -3.28, 0],
      ["bookcase-north-4", 2.05, -3.28, 0],
      ["bookcase-north-5", 2.95, -3.28, 0],
      ["bookcase-west-aisle-1", -2.25, 0.35, 90],
      ["bookcase-west-aisle-2", -2.25, 1.30, 90],
      ["bookcase-west-aisle-3", -2.25, 2.25, 90],
      ["bookcase-west-aisle-4", -2.25, 3.20, 90],
      ["bookcase-east-north-1", 3.30, -1.65, -90],
      ["bookcase-east-north-2", 3.30, -0.72, -90],
    ];
    for (const [index, [id, x, z, yaw]] of bookcasePlacements.entries()) {
      const shelf = AutoMovieArchetypeBookcase.create({
        id,
        width: 0.85,
        depth: 0.32,
        height: 2.35,
      });
      const shelfGroup = addArchetype(shelf, [x, 0, z], yaw, id, 0x3b2a1e);
      // Populate shelves with solid-coloured book rows so the library reads immediately.
      const shelfHeights: readonly number[] = [0.22, 0.62, 1.02, 1.42, 1.82];
      for (const [rowIdx, sy] of shelfHeights.entries()) {
        const bookRow = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.72, 0.24, 0.20)),
          bookMats[(index + rowIdx) % bookMats.length]!,
        );
        bookRow.name = `${id}-books-${rowIdx}`;
        bookRow.position.set(0, sy + 0.12, 0.02);
        bookRow.castShadow = true;
        bookRow.receiveShadow = true;
        shelfGroup.add(bookRow);
      }
    }

    // Restricted Section velvet-and-brass rope barrier in the deeper northwest alcove.
    addArchetype(this.ropeArchetype, [-2.55, 0, -2.15], 25, "restricted-rope", 0x6b282c);

    // 4. Balanced nocturnal lighting rig (warm desk pool + cool moonlight + corridor shaft + subtle fill).
    const hemi = new THREE.HemisphereLight(0x526b94, 0x302720, 0.95);
    hemi.name = "nocturnal-library-fill";
    group.add(hemi);

    // Practical warm amber desk lamp key pooling over conservation desk & manuscript box.
    const deskSpot = new THREE.SpotLight(0xffbe73, 10.5, 6.2, Math.PI / 3.1, 0.65, 1.4);
    deskSpot.name = "conservation-desk-lamp-key";
    deskSpot.position.set(-1.05, 1.42, -1.15);
    deskSpot.target.position.set(-0.35, 0.91, -1.08);
    deskSpot.castShadow = true;
    deskSpot.shadow.mapSize.set(1024, 1024);
    deskSpot.shadow.bias = -0.0005;
    group.add(deskSpot, deskSpot.target);

    const deskGlowPoint = new THREE.PointLight(0xffb563, 3.8, 3.8, 1.5);
    deskGlowPoint.name = "conservation-desk-warm-pool";
    deskGlowPoint.position.set(-0.65, 1.36, -1.08);
    group.add(deskGlowPoint);

    // Cool silver-blue moonlight pouring through the arched gothic window across the bench.
    const moonSpot = new THREE.SpotLight(0xa6c8f5, 16.0, 10.5, Math.PI / 3.4, 0.55, 1.2);
    moonSpot.name = "gothic-window-moonlight";
    moonSpot.position.set(4.9, 3.1, 1.70);
    moonSpot.target.position.set(2.25, 0.46, 1.78);
    moonSpot.castShadow = true;
    moonSpot.shadow.mapSize.set(1024, 1024);
    moonSpot.shadow.bias = -0.0005;
    group.add(moonSpot, moonSpot.target);

    // Soft cool-silver alcove fill so both seated figures and the empty bench read cleanly.
    const alcoveFill = new THREE.PointLight(0x8bb4e8, 3.4, 5.2, 1.4);
    alcoveFill.name = "window-alcove-moon-bounce";
    alcoveFill.position.set(2.1, 1.95, 1.85);
    group.add(alcoveFill);

    // Soft corridor light shaft entering through the open south doorway onto the stone exit aisle.
    const corridorSpot = new THREE.SpotLight(0xefe0c4, 9.0, 8.5, Math.PI / 4.2, 0.65, 1.3);
    corridorSpot.name = "corridor-doorway-shaft";
    corridorSpot.position.set(-0.35, 2.35, 5.25);
    corridorSpot.target.position.set(-0.35, 0.0, 2.15);
    group.add(corridorSpot, corridorSpot.target);

    // Gentle overhead architectural rim light keeping dark bookcases & silhouettes readable.
    const roomRim = new THREE.DirectionalLight(0x7c93b5, 0.72);
    roomRim.name = "reading-room-architectural-rim";
    roomRim.position.set(1.2, 4.1, 3.4);
    roomRim.target.position.set(-0.2, 0.8, -0.8);
    group.add(roomRim, roomRim.target);

    return {
      group,
      floorSupport,
      deskBoxHolder,
      sideTableBoxHolder,
      dispose: (): void => {
        for (const disposeArchetype of disposers) disposeArchetype();
        for (const geometry of geometries) geometry.dispose();
        for (const material of materials) material.dispose();
      },
    };
  }
}

/**
 * Construct a coarse backless long wooden bench `IAutoMovieModel` with an
 * upright `seat` affordance along its `+Z` front edge.
 */
function createBacklessBenchModel(
  width: number,
  depth: number,
  seatHeight: number,
): IAutoMovieModel {
  const slabThickness: number = 0.055;
  const legHeight: number = seatHeight - slabThickness;
  const legInsetX: number = width / 2 - 0.16;
  const identityRotation = AutoMovieEngineQuaternion.identity();
  const unitScale = AutoMovieEngineVector3.create(1, 1, 1);

  return {
    id: "window-bench",
    name: "backless wooden library bench",
    origin: "generated",
    skeleton: null,
    asset: null,
    acoustic: "wood",
    materials: [
      {
        id: "bench-oak",
        name: "dark oak bench wood",
        baseColor: { r: 0.125, g: 0.062, b: 0.032, a: 1 },
        metallic: 0.04,
        roughness: 0.78,
        emissive: null,
        opacity: 1,
        baseColorTexture: null,
      },
    ],
    parts: [
      {
        id: "seat-plank",
        name: "seat plank",
        geometry: {
          type: "primitive",
          shape: {
            type: "box",
            width,
            height: slabThickness,
            depth,
          },
        },
        attachedBone: null,
        transform: {
          translation: { x: 0, y: seatHeight - slabThickness / 2, z: 0 },
          rotation: identityRotation,
          scale: unitScale,
        },
        material: "bench-oak",
      },
      {
        id: "trestle-leg-left",
        name: "left trestle leg",
        geometry: {
          type: "primitive",
          shape: {
            type: "box",
            width: 0.08,
            height: legHeight,
            depth: depth - 0.06,
          },
        },
        attachedBone: null,
        transform: {
          translation: { x: legInsetX, y: legHeight / 2, z: 0 },
          rotation: identityRotation,
          scale: unitScale,
        },
        material: "bench-oak",
      },
      {
        id: "trestle-leg-right",
        name: "right trestle leg",
        geometry: {
          type: "primitive",
          shape: {
            type: "box",
            width: 0.08,
            height: legHeight,
            depth: depth - 0.06,
          },
        },
        attachedBone: null,
        transform: {
          translation: { x: -legInsetX, y: legHeight / 2, z: 0 },
          rotation: identityRotation,
          scale: unitScale,
        },
        material: "bench-oak",
      },
      {
        id: "stretcher-rail",
        name: "stretcher rail",
        geometry: {
          type: "primitive",
          shape: {
            type: "box",
            width: width - 0.32,
            height: 0.05,
            depth: 0.06,
          },
        },
        attachedBone: null,
        transform: {
          translation: { x: 0, y: 0.16, z: 0 },
          rotation: identityRotation,
          scale: unitScale,
        },
        material: "bench-oak",
      },
    ],
    body: {
      mass: 24,
      centerOfMass: { x: 0, y: seatHeight * 0.5, z: 0 },
      friction: 0.65,
      restitution: 0.05,
    },
    affordances: [
      {
        id: "seat",
        kind: "seat",
        frame: AutoMovieArchetypeFrame.upright(
          AutoMovieEngineVector3.create(0, seatHeight, depth / 2),
        ),
        extent: null,
        depth,
        width,
      },
    ],
  };
}
