import {
  AutoMovieArchetypeBasketballHoop,
  AutoMovieArchetypeSeat,
} from "@automovie/archetypes";
import type { IAutoMovieRigidTransform } from "@automovie/interface";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

import { BasketballCourtLayout } from "../../../laws/basketball/BasketballCourtLayout";

/**
 * Buksan High School gymnasium set: sunlit hardwood basketball court with
 * FIBA markings, both `@automovie/archetypes` basketball hoops, animated nets,
 * red perimeter buzzer LED frame on the attacking backboard, walls with upper
 * clerestory daylight windows, overhead ceiling trusses, school banner, and
 * `@automovie/archetypes` 4-seat Buksan sideline bench.
 *
 * @evidence docs/body/brief/sets/gym.md Realizes the daytime Buksan High gymnasium with hardwood court, opposite hoops, animated nets, north-backboard red buzzer LED frame, school banner, walls/clerestory windows, and 4-seat Buksan sideline bench.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the root `set.gym` group, exposed `benchArchetype`, `benchTransform`, `northHoopArchetype`, `southHoopArchetype`, dynamic controls (`setBuzzerLit`, `setNetSwish`), and `dispose()` cleanup.
 * @evidence contracts/development/design.md#principled-representation Derives every court dimension, hoop transform, rim coordinate, and bench transform from `BasketballCourtLayout` and binds the architecture shell and stanchions as collision assemblies via `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the scene root (`object`), canonical archetype/transform descriptors, buzzer/net controls, and `dispose()`, keeping procedural meshes and Three.js buffers private.
 * @evidence contracts/development/entities.md#settings-realization Builds both FIBA-scaled hoops (`RIM_HEIGHT = 3.05 m`, `AutoMovieArchetypeBasketballHoop.create`) and the 4-seat sideline bench (`AutoMovieArchetypeSeat.create`) at exact `BasketballCourtLayout` coordinates with deterministic court planks, crimson keys, Buksan wall banner, and north backboard red LED buzzer perimeter.
 * @evidence contracts/development/entities.md#object-shape Uses `readonly` fields and private GPU resource lists with zero imports from other entities; buzzer activation and net-swish magnitudes are driven externally by scene timelines.
 * @evidence contracts/development/entities.md#controls-and-source Prepares installed `@automovie/archetypes` models once via `AutoMovieRenderPreparedModel.prepare` with fixed seeds (`101`, `102`, `202`), exposes `setBuzzerLit` and `setNetSwish` for deterministic frame evaluation, and disposes every prepared instance and GPU resource in `dispose()`.
 */
export class Gym {
  /** Root Three.js group containing the entire gymnasium set. */
  public readonly object: THREE.Group;

  /** Canonical `@automovie/archetypes` 4-seat Buksan sideline bench model. */
  public readonly benchArchetype: ReturnType<
    typeof AutoMovieArchetypeSeat.create
  >;

  /** World transform of the Buksan sideline bench. */
  public readonly benchTransform: IAutoMovieRigidTransform;

  /** Canonical `@automovie/archetypes` north attacking basketball hoop model. */
  public readonly northHoopArchetype: ReturnType<
    typeof AutoMovieArchetypeBasketballHoop.create
  >;

  /** Canonical `@automovie/archetypes` south defensive basketball hoop model. */
  public readonly southHoopArchetype: ReturnType<
    typeof AutoMovieArchetypeBasketballHoop.create
  >;

  private readonly buzzerMaterial: THREE.MeshStandardMaterial;
  private readonly northNet: THREE.Mesh;
  private readonly southNet: THREE.Mesh;
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly preparedDisposers: (() => void)[] = [];

  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "set.gym";

    // 1. Hardwood court floor (single open PlaneGeometry at y = 0 so painted
    // markings never z-fight or create overlapping floor collision boxes).
    const floorWidth: number =
      BasketballCourtLayout.COURT_WIDTH + BasketballCourtLayout.APRON_X * 2;
    const floorLength: number =
      BasketballCourtLayout.COURT_LENGTH + BasketballCourtLayout.APRON_Z * 2;
    const floorTex: THREE.CanvasTexture | null = createCourtTexture(
      floorWidth,
      floorLength,
    );
    const floorGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      floorWidth,
      floorLength,
    );
    const floorMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: floorTex === null ? 0xd9a86c : 0xffffff,
        map: floorTex,
        roughness: 0.44,
        metalness: 0.04,
      },
    );
    const floorMesh: THREE.Mesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.name = "gym.floor";
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    this.object.add(floorMesh);
    this.ownedGeometries.push(floorGeom);
    this.ownedMaterials.push(floorMat);
    if (floorTex !== null) this.ownedTextures.push(floorTex);

    // 2. Gymnasium architecture shell (walls, wainscot, clerestory windows,
    // ceiling beams, Buksan High wall banner) bound as one rigid assembly.
    const archGroup: THREE.Group = new THREE.Group();
    archGroup.name = "gym.architecture";
    const archMeshes: THREE.Object3D[] = [];
    this.buildArchitecture(archGroup, archMeshes, floorWidth, floorLength);
    AutoMovieRenderCollisionSource.bindAssembly(archGroup, archMeshes);
    this.object.add(archGroup);

    // 3. North & South `@automovie/archetypes` basketball hoops + stanchions +
    // animated diamond-mesh nets + north backboard red buzzer LED frame.
    this.northHoopArchetype = AutoMovieArchetypeBasketballHoop.create(
      { id: "hoop.north", height: BasketballCourtLayout.RIM_HEIGHT },
      101,
    );
    this.southHoopArchetype = AutoMovieArchetypeBasketballHoop.create(
      { id: "hoop.south", height: BasketballCourtLayout.RIM_HEIGHT },
      102,
    );

    const northPrepared = AutoMovieRenderPreparedModel.prepare(
      this.northHoopArchetype,
    );
    const northInst = northPrepared.instantiate();
    northInst.model.object.name = "gym.hoop.north";
    applyRigidTransform(
      northInst.model.object,
      BasketballCourtLayout.NORTH_HOOP_TRANSFORM,
    );
    this.object.add(northInst.model.object);
    this.preparedDisposers.push(() => {
      northInst.dispose();
      northPrepared.dispose();
    });

    const southPrepared = AutoMovieRenderPreparedModel.prepare(
      this.southHoopArchetype,
    );
    const southInst = southPrepared.instantiate();
    southInst.model.object.name = "gym.hoop.south";
    applyRigidTransform(
      southInst.model.object,
      BasketballCourtLayout.SOUTH_HOOP_TRANSFORM,
    );
    this.object.add(southInst.model.object);
    this.preparedDisposers.push(() => {
      southInst.dispose();
      southPrepared.dispose();
    });

    // Clean stanchion supports behind each baseline (well clear of play).
    const stanchionGroup: THREE.Group = new THREE.Group();
    stanchionGroup.name = "gym.stanchions";
    const stanchionParts: THREE.Object3D[] = [];
    this.buildStanchion(stanchionGroup, stanchionParts, 1);
    this.buildStanchion(stanchionGroup, stanchionParts, -1);
    AutoMovieRenderCollisionSource.bindAssembly(stanchionGroup, stanchionParts);
    this.object.add(stanchionGroup);

    // Red perimeter buzzer LED strip around the north attacking backboard.
    this.buzzerMaterial = new THREE.MeshStandardMaterial({
      color: 0x521216,
      emissive: new THREE.Color(0xff1820),
      emissiveIntensity: 0.0,
      roughness: 0.25,
    });
    this.ownedMaterials.push(this.buzzerMaterial);
    const ledGroup: THREE.Group = this.buildBackboardBuzzerFrame();
    this.object.add(ledGroup);

    // Animated open-ended diamond-mesh basketball nets.
    const netTex: THREE.CanvasTexture | null = createNetTexture();
    const netMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0xf7f7f5,
      map: netTex,
      transparent: true,
      alphaTest: 0.18,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const netGeom: THREE.CylinderGeometry = new THREE.CylinderGeometry(
      BasketballCourtLayout.RIM_DIAMETER * 0.49,
      BasketballCourtLayout.RIM_DIAMETER * 0.31,
      0.44,
      16,
      1,
      true,
    );
    this.ownedGeometries.push(netGeom);
    this.ownedMaterials.push(netMat);
    if (netTex !== null) this.ownedTextures.push(netTex);

    this.northNet = new THREE.Mesh(netGeom, netMat);
    this.northNet.name = "gym.net.north";
    this.northNet.position.set(
      BasketballCourtLayout.NORTH_RIM.x,
      BasketballCourtLayout.NORTH_RIM.y - 0.24,
      BasketballCourtLayout.NORTH_RIM.z,
    );
    this.object.add(this.northNet);

    this.southNet = new THREE.Mesh(netGeom, netMat);
    this.southNet.name = "gym.net.south";
    this.southNet.position.set(
      BasketballCourtLayout.SOUTH_RIM.x,
      BasketballCourtLayout.SOUTH_RIM.y - 0.24,
      BasketballCourtLayout.SOUTH_RIM.z,
    );
    this.object.add(this.southNet);

    // 4. Buksan 4-seat wooden sideline bench (`AutoMovieArchetypeSeat`).
    this.benchArchetype = AutoMovieArchetypeSeat.create(
      {
        id: "bench.buksan",
        kind: "bench",
        places: 4,
      },
      202,
    );
    this.benchTransform = BasketballCourtLayout.BUKSAN_BENCH_TRANSFORM;
    const benchPrepared = AutoMovieRenderPreparedModel.prepare(
      this.benchArchetype,
    );
    const benchInst = benchPrepared.instantiate();
    benchInst.model.object.name = "gym.bench.buksan";
    applyRigidTransform(benchInst.model.object, this.benchTransform);
    this.object.add(benchInst.model.object);
    this.preparedDisposers.push(() => {
      benchInst.dispose();
      benchPrepared.dispose();
    });
  }

  /**
   * Toggle the glowing red perimeter buzzer LED frame on the attacking backboard.
   *
   * @param lit `true` during the `0.0` buzzer flash window; `false` otherwise.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `setBuzzerLit(lit)` switches the north backboard perimeter LED strip between unlit dark red and glowing crimson (`emissiveIntensity: 3.2`).
   * @evidence contracts/development/implementation.md#principled-implementation Updates the shared `buzzerMaterial` albedo and emissive intensity directly from `lit`, making the `0.0` game-end buzzer unmistakably legible in silent 3D renders.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` material property update affecting all four perimeter LED strips at once with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Realizes the red backboard perimeter buzzer flash required at `0.0` by `docs/body/brief/sets/gym.md#gymlayout` and `docs/body/brief/props/scoreboard.md#readout`.
   * @evidence contracts/development/entities.md#object-shape Stateless boolean control driven by each scene's cue timeline rather than internal timers.
   * @evidence contracts/development/entities.md#controls-and-source Deterministically toggles the north backboard LED material on any seek time.
   */
  public setBuzzerLit(lit: boolean): void {
    this.buzzerMaterial.color.setHex(lit ? 0xff282e : 0x451216);
    this.buzzerMaterial.emissiveIntensity = lit ? 3.2 : 0.0;
  }

  /**
   * Animate rim net flare & sway from closed-form swish excitation `[0, 1]`.
   *
   * @param northSwish North hoop net excitation in `[0, 1]`.
   * @param southSwish South hoop net excitation in `[0, 1]`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the normalized `[0, 1]` excitation range for both north and south nets (clamped internally) and the resulting flare scale and tilt.
   * @evidence contracts/development/implementation.md#principled-implementation Clamps each input to `[0, 1]` and maps it deterministically to radial flare (`+22%`), vertical lift (`-14%`), and opposing roll/pitch sway (`0.14`/`0.12 rad`) so ball passage through either hoop reads immediately.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` in-place `scale` and `rotation` assignments on the two prebuilt net meshes with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Animates both the north attacking hoop net (putback and buzzer-beater layup) and south defensive hoop net (fast-break layup) in sync with `BasketballBallFlight`.
   * @evidence contracts/development/entities.md#object-shape Applies caller-supplied closed-form excitation magnitudes directly without storing simulation history.
   * @evidence contracts/development/entities.md#controls-and-source Provides reproducible time-sampled net deformation identical on forward play and random seek.
   */
  public setNetSwish(northSwish: number, southSwish: number): void {
    const n: number = Math.max(0, Math.min(1, northSwish));
    this.northNet.scale.set(1 + n * 0.22, 1 - n * 0.14, 1 + n * 0.22);
    this.northNet.rotation.z = n * 0.14;
    this.northNet.rotation.x = -n * 0.12;

    const s: number = Math.max(0, Math.min(1, southSwish));
    this.southNet.scale.set(1 + s * 0.22, 1 - s * 0.14, 1 + s * 0.22);
    this.southNet.rotation.z = -s * 0.14;
    this.southNet.rotation.x = s * 0.12;
  }

  /**
   * Release all owned GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `dispose()` releases every prepared archetype instance, procedural geometry, material, and canvas texture owned by `Gym`.
   * @evidence contracts/development/implementation.md#principled-implementation Runs every disposer in `preparedDisposers` (hoops and bench) and disposes every tracked item in `ownedGeometries`, `ownedMaterials`, and `ownedTextures`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear `O(parts)` cleanup over the fixed gymnasium assembly allocated in the constructor with zero retained handles.
   * @evidence contracts/development/entities.md#settings-realization Tears down the entire Buksan High gymnasium set cleanly on scene unmount.
   * @evidence contracts/development/entities.md#object-shape Operates exclusively on `Gym`'s private resource tracking arrays.
   * @evidence contracts/development/entities.md#controls-and-source Guarantees deterministic disposal of both installed `@automovie/archetypes` prepared models and procedural Three.js assets.
   */
  public dispose(): void {
    for (const fn of this.preparedDisposers) fn();
    for (const g of this.ownedGeometries) g.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const t of this.ownedTextures) t.dispose();
  }

  private buildArchitecture(
    parent: THREE.Group,
    parts: THREE.Object3D[],
    floorWidth: number,
    floorLength: number,
  ): void {
    const halfW: number = floorWidth / 2;
    const halfL: number = floorLength / 2;
    const wallH: number = BasketballCourtLayout.CEILING_HEIGHT;
    const wallMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8e2d5,
      roughness: 0.86,
      side: THREE.DoubleSide,
    });
    const wainscotMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0xc29563,
        roughness: 0.68,
        side: THREE.DoubleSide,
      });
    const windowMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xf7fbff,
      side: THREE.DoubleSide,
    });
    const trussMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: 0x5d6775,
        roughness: 0.55,
      },
    );
    const ceilingMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0xd9d4c7,
        roughness: 0.9,
        side: THREE.DoubleSide,
      });
    this.ownedMaterials.push(
      wallMat,
      wainscotMat,
      windowMat,
      trussMat,
      ceilingMat,
    );

    const addPlane = (
      name: string,
      w: number,
      h: number,
      mat: THREE.Material,
      pos: [number, number, number],
      rot: [number, number, number],
    ): void => {
      const geom: THREE.PlaneGeometry = new THREE.PlaneGeometry(w, h);
      const mesh: THREE.Mesh = new THREE.Mesh(geom, mat);
      mesh.name = name;
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.set(rot[0], rot[1], rot[2]);
      parent.add(mesh);
      parts.push(mesh);
      this.ownedGeometries.push(geom);
    };

    // Four perimeter walls + ceiling (open planes -> clean sightlines & zero box clashes).
    addPlane(
      "gym.wall.north",
      floorWidth,
      wallH,
      wallMat,
      [0, wallH / 2, halfL],
      [0, Math.PI, 0],
    );
    addPlane(
      "gym.wall.south",
      floorWidth,
      wallH,
      wallMat,
      [0, wallH / 2, -halfL],
      [0, 0, 0],
    );
    addPlane(
      "gym.wall.left",
      floorLength,
      wallH,
      wallMat,
      [halfW, wallH / 2, 0],
      [0, -Math.PI / 2, 0],
    );
    addPlane(
      "gym.wall.right",
      floorLength,
      wallH,
      wallMat,
      [-halfW, wallH / 2, 0],
      [0, Math.PI / 2, 0],
    );
    addPlane(
      "gym.ceiling",
      floorWidth,
      floorLength,
      ceilingMat,
      [0, wallH, 0],
      [Math.PI / 2, 0, 0],
    );

    // Warm timber lower wainscot strips along all four walls.
    const wainH: number = 2.6;
    addPlane(
      "gym.wainscot.north",
      floorWidth,
      wainH,
      wainscotMat,
      [0, wainH / 2, halfL - 0.02],
      [0, Math.PI, 0],
    );
    addPlane(
      "gym.wainscot.south",
      floorWidth,
      wainH,
      wainscotMat,
      [0, wainH / 2, -halfL + 0.02],
      [0, 0, 0],
    );
    addPlane(
      "gym.wainscot.left",
      floorLength,
      wainH,
      wainscotMat,
      [halfW - 0.02, wainH / 2, 0],
      [0, -Math.PI / 2, 0],
    );
    addPlane(
      "gym.wainscot.right",
      floorLength,
      wainH,
      wainscotMat,
      [-halfW + 0.02, wainH / 2, 0],
      [0, Math.PI / 2, 0],
    );

    // Bright upper clerestory daylight windows on both sidelines.
    for (const side of [-1, 1] as const) {
      for (let i: number = -2; i <= 2; ++i) {
        addPlane(
          `gym.window.${side > 0 ? "left" : "right"}.${i + 2}`,
          4.2,
          2.1,
          windowMat,
          [side * (halfW - 0.04), 6.2, i * 5.6],
          [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0],
        );
      }
    }

    // Overhead structural ceiling beams for depth & scale.
    const beamGeom: THREE.BoxGeometry = new THREE.BoxGeometry(
      floorWidth - 0.2,
      0.24,
      0.22,
    );
    this.ownedGeometries.push(beamGeom);
    for (let z: number = -12; z <= 12; z += 6) {
      const beam: THREE.Mesh = new THREE.Mesh(beamGeom, trussMat);
      beam.name = `gym.beam.${z}`;
      beam.position.set(0, wallH - 0.22, z);
      parent.add(beam);
      parts.push(beam);
    }

    // School name banner above the north scoreboard (`북산 고등학교`).
    const bannerTex: THREE.CanvasTexture | null = createBannerTexture();
    if (bannerTex !== null) {
      const bannerMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
        map: bannerTex,
        side: THREE.DoubleSide,
      });
      this.ownedMaterials.push(bannerMat);
      this.ownedTextures.push(bannerTex);
      addPlane(
        "gym.banner.buksan",
        5.4,
        0.95,
        bannerMat,
        [0, 7.8, halfL - 0.05],
        [0, Math.PI, 0],
      );
    }
  }

  private buildStanchion(
    parent: THREE.Group,
    parts: THREE.Object3D[],
    signZ: 1 | -1,
  ): void {
    const padMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0x26344a,
      roughness: 0.72,
    });
    const steelMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: 0x3f4754,
        roughness: 0.45,
        metalness: 0.4,
      },
    );
    this.ownedMaterials.push(padMat, steelMat);

    const postZ: number = signZ * (BasketballCourtLayout.HALF_LENGTH + 0.55);
    const baseGeom: THREE.BoxGeometry = new THREE.BoxGeometry(0.9, 1.5, 0.9);
    const baseMesh: THREE.Mesh = new THREE.Mesh(baseGeom, padMat);
    baseMesh.name = `gym.stanchion.base.${signZ > 0 ? "north" : "south"}`;
    baseMesh.position.set(0, 0.75, postZ);
    parent.add(baseMesh);
    parts.push(baseMesh);

    const mastGeom: THREE.BoxGeometry = new THREE.BoxGeometry(0.24, 3.65, 0.24);
    const mastMesh: THREE.Mesh = new THREE.Mesh(mastGeom, steelMat);
    mastMesh.name = `gym.stanchion.mast.${signZ > 0 ? "north" : "south"}`;
    mastMesh.position.set(0, 1.825, postZ);
    parent.add(mastMesh);
    parts.push(mastMesh);

    const armLen: number =
      Math.abs(postZ) - BasketballCourtLayout.NORTH_BACKBOARD_Z - 0.08;
    const armGeom: THREE.BoxGeometry = new THREE.BoxGeometry(
      0.2,
      0.22,
      Math.max(0.4, armLen),
    );
    const armMesh: THREE.Mesh = new THREE.Mesh(armGeom, steelMat);
    armMesh.name = `gym.stanchion.arm.${signZ > 0 ? "north" : "south"}`;
    armMesh.position.set(
      0,
      3.42,
      signZ * (BasketballCourtLayout.NORTH_BACKBOARD_Z + 0.08 + armLen / 2),
    );
    parent.add(armMesh);
    parts.push(armMesh);
    this.ownedGeometries.push(baseGeom, mastGeom, armGeom);
  }

  private buildBackboardBuzzerFrame(): THREE.Group {
    const group: THREE.Group = new THREE.Group();
    group.name = "gym.buzzerLed.north";
    const w: number = 1.86;
    const h: number = 1.11;
    const t: number = 0.045;
    const centerY: number = 3.43;
    const z: number = BasketballCourtLayout.NORTH_BACKBOARD_Z - 0.008;

    const topGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(w, t);
    const sideGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(t, h);
    this.ownedGeometries.push(topGeom, sideGeom);

    const top: THREE.Mesh = new THREE.Mesh(topGeom, this.buzzerMaterial);
    top.position.set(0, centerY + h / 2, z);
    top.rotation.y = Math.PI;
    const bot: THREE.Mesh = new THREE.Mesh(topGeom, this.buzzerMaterial);
    bot.position.set(0, centerY - h / 2, z);
    bot.rotation.y = Math.PI;
    const left: THREE.Mesh = new THREE.Mesh(sideGeom, this.buzzerMaterial);
    left.position.set(w / 2, centerY, z);
    left.rotation.y = Math.PI;
    const right: THREE.Mesh = new THREE.Mesh(sideGeom, this.buzzerMaterial);
    right.position.set(-w / 2, centerY, z);
    right.rotation.y = Math.PI;

    // White shooter's square painted cleanly on the north glass backboard face.
    const sqMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xc6242d,
      side: THREE.DoubleSide,
    });
    this.ownedMaterials.push(sqMat);
    const sqHGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(0.59, 0.035);
    const sqVGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(0.035, 0.45);
    this.ownedGeometries.push(sqHGeom, sqVGeom);
    const sqCenterY: number = 3.28;
    const sqTop: THREE.Mesh = new THREE.Mesh(sqHGeom, sqMat);
    sqTop.position.set(0, sqCenterY + 0.225, z - 0.002);
    sqTop.rotation.y = Math.PI;
    const sqBot: THREE.Mesh = new THREE.Mesh(sqHGeom, sqMat);
    sqBot.position.set(0, sqCenterY - 0.225, z - 0.002);
    sqBot.rotation.y = Math.PI;
    const sqL: THREE.Mesh = new THREE.Mesh(sqVGeom, sqMat);
    sqL.position.set(0.295, sqCenterY, z - 0.002);
    sqL.rotation.y = Math.PI;
    const sqR: THREE.Mesh = new THREE.Mesh(sqVGeom, sqMat);
    sqR.position.set(-0.295, sqCenterY, z - 0.002);
    sqR.rotation.y = Math.PI;

    group.add(top, bot, left, right, sqTop, sqBot, sqL, sqR);
    return group;
  }
}

/** Apply an `IAutoMovieRigidTransform` to a Three.js object. */
function applyRigidTransform(
  obj: THREE.Object3D,
  transform: IAutoMovieRigidTransform,
): void {
  obj.position.set(
    transform.position.x,
    transform.position.y,
    transform.position.z,
  );
  obj.quaternion.set(
    transform.rotation.x,
    transform.rotation.y,
    transform.rotation.z,
    transform.rotation.w,
  );
}

/** Paint a crisp sunlit high-school hardwood court texture with FIBA markings. */
function createCourtTexture(
  floorWidth: number,
  floorLength: number,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const W: number = 1536;
  const H: number = 2048;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;

  // Deterministic hardwood plank grain (no Math.random).
  ctx.fillStyle = "#c9965c";
  ctx.fillRect(0, 0, W, H);
  const plankW: number = 16;
  for (let x: number = 0; x < W; x += plankW) {
    const shade: number = ((x * 37) % 19) - 9;
    ctx.fillStyle = `rgb(${214 + shade}, ${163 + Math.round(shade * 0.8)}, ${104 + Math.round(shade * 0.6)})`;
    ctx.fillRect(x, 0, plankW - 1, H);
    ctx.fillStyle = "rgba(110, 72, 34, 0.14)";
    ctx.fillRect(x + plankW - 1, 0, 1, H);
  }

  // World (x, z) -> Canvas (u, v). On PlaneGeometry rotated -PI/2 around X:
  // local X -> +world X, local Y -> -world Z, so canvas top (v=0) is -Z and bottom (v=H) is +Z.
  const sx = (worldX: number): number => (worldX / floorWidth + 0.5) * W;
  const sz = (worldZ: number): number => (worldZ / floorLength + 0.5) * H;
  const rx = (metres: number): number => (metres / floorWidth) * W;
  const rz = (metres: number): number => (metres / floorLength) * H;

  // Out-of-bounds apron tint (rich warm gym border).
  const courtLeft: number = sx(-BasketballCourtLayout.HALF_WIDTH);
  const courtRight: number = sx(BasketballCourtLayout.HALF_WIDTH);
  const courtTop: number = sz(-BasketballCourtLayout.HALF_LENGTH);
  const courtBot: number = sz(BasketballCourtLayout.HALF_LENGTH);

  ctx.fillStyle = "rgba(135, 62, 42, 0.22)";
  ctx.fillRect(0, 0, W, courtTop);
  ctx.fillRect(0, courtBot, W, H - courtBot);
  ctx.fillRect(0, courtTop, courtLeft, courtBot - courtTop);
  ctx.fillRect(courtRight, courtTop, W - courtRight, courtBot - courtTop);

  // Subtle brighter playing hardwood sheen inside the lines.
  ctx.fillStyle = "rgba(255, 232, 194, 0.14)";
  ctx.fillRect(
    courtLeft,
    courtTop,
    courtRight - courtLeft,
    courtBot - courtTop,
  );

  // Painted FIBA keys (both ends) in Buksan crimson tint so paint lanes read
  // instantly from every camera angle!
  const keyLeft: number = sx(-BasketballCourtLayout.KEY_WIDTH / 2);
  const keyW: number = rx(BasketballCourtLayout.KEY_WIDTH);
  const keyD: number = rz(BasketballCourtLayout.FREE_THROW_DEPTH);
  ctx.fillStyle = "rgba(182, 42, 46, 0.52)";
  ctx.fillRect(keyLeft, courtBot - keyD, keyW, keyD);
  ctx.fillRect(keyLeft, courtTop, keyW, keyD);

  // Center jump circle fill.
  ctx.save();
  ctx.translate(sx(0), sz(0));
  ctx.scale(rx(1.8), rz(1.8));
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(182, 42, 46, 0.35)";
  ctx.fill();
  ctx.restore();

  // Crisp white court markings.
  ctx.strokeStyle = "#f8f7f2";
  ctx.lineWidth = 6;

  // Outer boundary & half-court line.
  ctx.strokeRect(
    courtLeft,
    courtTop,
    courtRight - courtLeft,
    courtBot - courtTop,
  );
  ctx.beginPath();
  ctx.moveTo(courtLeft, sz(0));
  ctx.lineTo(courtRight, sz(0));
  ctx.stroke();

  // Center circle outline.
  ctx.save();
  ctx.translate(sx(0), sz(0));
  ctx.scale(rx(1.8), rz(1.8));
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.lineWidth = 6 / ((rx(1.8) + rz(1.8)) / 2);
  ctx.stroke();
  ctx.restore();

  // Key rectangles, free-throw circles, block marks & 3-point arcs (both ends).
  for (const sign of [1, -1] as const) {
    const baseZ: number = sign * BasketballCourtLayout.HALF_LENGTH;
    const ftZ: number =
      sign *
      (BasketballCourtLayout.HALF_LENGTH -
        BasketballCourtLayout.FREE_THROW_DEPTH);
    const rimZ: number =
      sign > 0
        ? BasketballCourtLayout.NORTH_RIM.z
        : BasketballCourtLayout.SOUTH_RIM.z;

    ctx.strokeRect(
      keyLeft,
      Math.min(sz(baseZ), sz(ftZ)),
      keyW,
      Math.abs(sz(baseZ) - sz(ftZ)),
    );

    // Free-throw circle.
    ctx.save();
    ctx.translate(sx(0), sz(ftZ));
    ctx.scale(rx(1.8), rz(1.8));
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.lineWidth = 5 / ((rx(1.8) + rz(1.8)) / 2);
    ctx.stroke();
    ctx.restore();

    // Restricted no-charge semi-circle under the rim.
    ctx.save();
    ctx.translate(sx(0), sz(rimZ));
    ctx.scale(rx(1.25), rz(1.25));
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      1,
      sign > 0 ? Math.PI : 0,
      sign > 0 ? Math.PI * 2 : Math.PI,
    );
    ctx.lineWidth = 4 / ((rx(1.25) + rz(1.25)) / 2);
    ctx.stroke();
    ctx.restore();

    // Three-point arc.
    ctx.save();
    ctx.translate(sx(0), sz(rimZ));
    ctx.scale(
      rx(BasketballCourtLayout.THREE_POINT_RADIUS),
      rz(BasketballCourtLayout.THREE_POINT_RADIUS),
    );
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      1,
      sign > 0 ? Math.PI * 1.07 : Math.PI * 0.07,
      sign > 0 ? Math.PI * 1.93 : Math.PI * 0.93,
    );
    ctx.lineWidth =
      6 /
      ((rx(BasketballCourtLayout.THREE_POINT_RADIUS) +
        rz(BasketballCourtLayout.THREE_POINT_RADIUS)) /
        2);
    ctx.stroke();
    ctx.restore();
  }

  const texture: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Paint a clean diamond-mesh alpha texture for the basketball nets. */
function createNetTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;
  ctx.clearRect(0, 0, 256, 128);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  const cols: number = 12;
  const dx: number = 256 / cols;
  for (let i: number = -cols; i < cols * 2; ++i) {
    ctx.beginPath();
    ctx.moveTo(i * dx, 0);
    ctx.lineTo((i + 3) * dx, 128);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i * dx, 0);
    ctx.lineTo((i - 3) * dx, 128);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 6);
  const tex: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Paint the Buksan High gym banner hung above the wall scoreboard. */
function createBannerTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;
  ctx.fillStyle = "#8e1b22";
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = "#f4efe4";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 172);
  ctx.fillStyle = "#faf8f2";
  ctx.font = "900 84px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("북산 고교 농구부", 512, 98);
  const tex: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
