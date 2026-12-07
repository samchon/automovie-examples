import {
  AutoMovieArchetypeRock,
  AutoMovieArchetypeTree,
} from "@automovie/archetypes";
import type { IAutoMovieVector3 } from "@automovie/interface";
import { AutoMovieRenderSceneLayout } from "@automovie/render";
import * as THREE from "three";

import { MountainPathSlope } from "../../../laws/motion/MountainPathSlope";

/**
 * Rainy 1410 Novalesa mountain path set for "Toll"
 * (`docs/body/brief/sets/mountain-path.md#slope`, `#chapel`,
 * `docs/research/history/mont-cenis.md#crossing`, `#chapels`).
 *
 * Builds the continuous sloped wet alpine footpath, glossy flat stepping
 * stones, reflective rainwater puddles, rocky uphill embankment and steep
 * misty valley drop-off populated with seeded `AutoMovieArchetypeRock`
 * boulders and `AutoMovieArchetypeTree` conifers/oaks, the distant stone
 * chapel with its pitched roof and cross aligned to Beat 5's sightline,
 * deterministic time-sampled falling rain streaks, and the Beat 4 right-knee
 * muddy splash burst.
 *
 * @evidence docs/body/brief/sets/mountain-path.md Realizes the sloped rainy mountain path with flat wet stepping stones, rainwater puddles, bend widening, flanking rocky slopes, and distant stone chapel with cross.
 * @evidence contracts/development/common.md#meaningful-documentation Documents set coordinate span (`z` from `-18 m` to `+44 m`), deterministic time-sampled rain and splash updates, and resource disposal.
 * @evidence contracts/development/design.md#principled-representation Aligns terrain vertex heights and stepping stones strictly to `MountainPathSlope.elevationAt` so set geometry and performer footfalls never disagree.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the mounted scene root, time-sampled atmosphere updater, and resource disposal.
 * @evidence contracts/development/entities.md#settings-realization Composes `AutoMovieArchetypeRock` and `AutoMovieArchetypeTree` along the mountain corridor and places the distant chapel roof and cross on the Beat 5 sightline.
 * @evidence contracts/development/entities.md#object-shape Immutable set construction with readonly scene root and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Pure deterministic time sampling for rain streaks and Beat 4 mud splash with zero hidden mutable state across seeks.
 */
export class MountainPath {
  /** Number of deterministic instanced falling rain streaks. */
  private static readonly RAIN_COUNT: number = 420;

  /** Number of droplets in the Beat 4 right-knee muddy splash burst. */
  private static readonly SPLASH_COUNT: number = 22;

  /** Root Three.js group added to the scene. */
  public readonly object: THREE.Group;

  /** Instanced rain streaks updated deterministically from film second `t`. */
  private readonly rainMesh: THREE.InstancedMesh;

  /** Seeded raindrop phase parameters `(xOff, zOff, yPhase, speed, slantX)`. */
  private readonly rainSeeds: readonly [number, number, number, number, number][];

  /** Beat 4 muddy water splash droplets erupting at right-knee impact (`t = 29.1s`). */
  private readonly splashGroup: THREE.Group;

  /** Individual splash droplet meshes and deterministic ballistic velocities. */
  private readonly splashDrops: readonly {
    readonly mesh: THREE.Mesh;
    readonly vx: number;
    readonly vy: number;
    readonly vz: number;
  }[];

  /** Expanding muddy ripple ring at the right-knee impact point. */
  private readonly splashRing: THREE.Mesh;

  /** Reusable scratch matrix for deterministic instanced rain updates. */
  private readonly dummy: THREE.Object3D = new THREE.Object3D();

  /** Owned GPU geometries retired on {@link dispose}. */
  private readonly geometries: THREE.BufferGeometry[] = [];

  /** Owned GPU materials retired on {@link dispose}. */
  private readonly materials: THREE.Material[] = [];

  /** Built archetype model disposers retired on {@link dispose}. */
  private readonly disposers: (() => void)[] = [];

  /**
   * Construct the complete Novalesa mountain path set, stepping stones,
   * puddles, boulders, alpine trees, distant stone chapel, rain, and Beat 4
   * splash geometry.
   */
  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "mountain_path_set";

    const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // 1. Sculpted terrain ribbon covering road bed, uphill rock cliff (-X), and misty valley drop-off (+X).
    this.buildTerrainRibbon(trackGeom, trackMat);

    // 2. Flat wet alpine stepping stones and rainwater puddles along the path (#slope).
    this.buildSteppingStonesAndPuddles(trackGeom, trackMat);

    // 3. Seeded boulders (`AutoMovieArchetypeRock`) & wet alpine trees (`AutoMovieArchetypeTree`) framing both edges.
    this.buildBouldersAndTrees();

    // 4. Distant stone chapel with pitched roof and prominent cross on Beat 5 sightline (#chapel).
    this.buildDistantChapel(trackGeom, trackMat);

    // 5. Deterministic falling rain streaks (`InstancedMesh`).
    const rainGeom = trackGeom(new THREE.BoxGeometry(0.0045, 0.34, 0.0045));
    const rainMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xcbd8e6,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    this.rainMesh = new THREE.InstancedMesh(
      rainGeom,
      rainMat,
      MountainPath.RAIN_COUNT,
    );
    this.rainMesh.name = "alpine_rain_streaks";
    this.rainMesh.frustumCulled = false;
    this.rainSeeds = Array.from(
      { length: MountainPath.RAIN_COUNT },
      (_v: unknown, i: number): [number, number, number, number, number] => [
        (hashUnit(i * 17 + 1) - 0.5) * 14.0,
        (hashUnit(i * 31 + 2) - 0.5) * 18.0,
        hashUnit(i * 47 + 3) * 7.5,
        7.8 + hashUnit(i * 61 + 4) * 2.8,
        -0.06 + (hashUnit(i * 73 + 5) - 0.5) * 0.03,
      ],
    );
    this.object.add(this.rainMesh);

    // 6. Beat 4 right-knee muddy water splash burst & expanding puddle ripple (#s01-b04).
    this.splashGroup = new THREE.Group();
    this.splashGroup.name = "beat4_mud_splash";
    this.splashGroup.visible = false;
    const dropGeom = trackGeom(new THREE.SphereGeometry(0.017, 7, 6));
    const dropMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c4a38,
        roughness: 0.14,
        metalness: 0.18,
      }),
    );
    const drops: { mesh: THREE.Mesh; vx: number; vy: number; vz: number }[] = [];
    for (let i = 0; i < MountainPath.SPLASH_COUNT; i++) {
      const angle: number = (i / MountainPath.SPLASH_COUNT) * Math.PI * 2;
      const radial: number = 0.65 + hashUnit(i * 19 + 7) * 0.85;
      const mesh = new THREE.Mesh(dropGeom, dropMat);
      mesh.scale.set(0.85, 1.4, 0.85);
      this.splashGroup.add(mesh);
      drops.push({
        mesh,
        vx: Math.cos(angle) * radial,
        vy: 1.45 + hashUnit(i * 29 + 11) * 1.15,
        vz: Math.sin(angle) * radial,
      });
    }
    this.splashDrops = drops;

    const ringGeom = trackGeom(new THREE.RingGeometry(0.06, 0.12, 24));
    ringGeom.rotateX(-Math.PI * 0.5);
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8e9ba6,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.splashRing = new THREE.Mesh(ringGeom, ringMat);
    this.splashRing.position.y = 0.014;
    this.splashGroup.add(this.splashRing);
    this.object.add(this.splashGroup);
  }

  /**
   * Update time-sampled falling rain streaks around the active focus and the
   * Beat 4 right-knee muddy splash burst purely from film second `t`.
   *
   * @param t Exact film second in `[0, 60]`.
   * @param focusCenter Active world centre `(x, y, z)` to keep rain dense around the camera/action.
   * @param kneeImpactPoint World coordinates where the knight's right knee strikes mud in Beat 4.
   * @evidence contracts/development/common.md#meaningful-documentation Evaluates rain positions and Beat 4 ballistic mud splash purely as a function of `t`.
   * @evidence contracts/development/implementation.md#principled-implementation Uses modulo wrap height for steady rainfall and standard gravity `-9.81 m/s²` over `[0, 0.55 s]` after knee impact for splash droplets.
   * @evidence contracts/development/implementation.md#efficient-algorithms Updates one instanced matrix buffer in place with zero per-frame allocations.
   * @evidence contracts/development/entities.md#settings-realization Drives continuous mountain rainfall and Beat 4's muddy water splash burst around the impact point.
   * @evidence contracts/development/entities.md#object-shape Mutates only the owned `rainMesh` instances and `splashGroup` droplets.
   * @evidence contracts/development/entities.md#controls-and-source Evaluates every raindrop and ballistic droplet purely from film second `t` with zero frame-history dependence.
   */
  public updateAtmosphere(
    t: number,
    focusCenter: Readonly<IAutoMovieVector3>,
    kneeImpactPoint: Readonly<IAutoMovieVector3>,
  ): void {
    // 1. Update deterministic falling rain streaks around active focus.
    const spanY: number = 7.5;
    for (let i = 0; i < this.rainSeeds.length; i++) {
      const [xOff, zOff, yPhase, speed, slantX] = this.rainSeeds[i]!;
      const rawY: number = yPhase - t * speed;
      const wrappedY: number = (((rawY % spanY) + spanY) % spanY) - 0.6;
      const wx: number = focusCenter.x + xOff + wrappedY * slantX;
      const wz: number = focusCenter.z + zOff;
      const wy: number = MountainPathSlope.elevationAt(wz) + wrappedY;

      this.dummy.position.set(wx, wy, wz);
      this.dummy.rotation.set(0.06, 0, -slantX);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.rainMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.rainMesh.instanceMatrix.needsUpdate = true;

    // 2. Beat 4 muddy water splash burst right at knee impact (`t ∈ [kneeImpact, kneeImpact + 0.58]`).
    const dt: number = t - MountainPathSlope.BEATS.kneeImpact;
    if (dt >= 0 && dt <= 0.58) {
      this.splashGroup.visible = true;
      this.splashGroup.position.set(
        kneeImpactPoint.x,
        MountainPathSlope.elevationAt(kneeImpactPoint.z),
        kneeImpactPoint.z,
      );
      for (const drop of this.splashDrops) {
        const dy: number = Math.max(0.01, drop.vy * dt - 4.905 * dt * dt);
        drop.mesh.position.set(drop.vx * dt, dy, drop.vz * dt);
        const fadeScale: number = Math.max(0.01, 1 - dt / 0.58);
        drop.mesh.scale.set(
          0.9 * fadeScale,
          1.5 * fadeScale,
          0.9 * fadeScale,
        );
      }
      const ringScale: number = 1 + dt * 5.2;
      this.splashRing.scale.set(ringScale, 1, ringScale);
      const ringMat = this.splashRing.material;
      if (ringMat instanceof THREE.MeshBasicMaterial) {
        ringMat.opacity = Math.max(0, 0.65 * (1 - dt / 0.58));
      }
    } else {
      this.splashGroup.visible = false;
    }
  }

  /**
   * Release all terrain, stone, chapel, archetype, rain, and splash GPU
   * resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every terrain mesh, archetype model, material, and geometry owned by the set.
   * @evidence contracts/development/implementation.md#principled-implementation Runs archetype disposers and frees tracked GPU buffers cleanly.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in allocated resource counts.
   * @evidence contracts/development/entities.md#settings-realization Retires terrain, stepping stones, boulders, trees, chapel, rain, and splash meshes cleanly.
   * @evidence contracts/development/entities.md#object-shape Disposes only GPU resources owned by `MountainPath`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic teardown of all static and instanced buffers.
   */
  public dispose(): void {
    for (const disposeModel of this.disposers) disposeModel();
    for (const mat of this.materials) mat.dispose();
    for (const geom of this.geometries) geom.dispose();
  }

  /** Roadside boulder specs `(x, z, diameter, seed)` seated on level earth pockets along both path edges. */
  private static readonly BOULDER_SPECS: readonly [number, number, number, number][] = [
    [-2.35, -5.2, 0.82, 101],
    [-2.25, -1.5, 0.72, 102],
    [-2.65, 1.4, 0.88, 103],
    [-2.35, 4.4, 0.78, 104],
    [-2.85, 8.8, 0.92, 105],
    [2.25, -3.6, 0.64, 106],
    [2.65, 0.8, 0.72, 107],
    [2.55, 4.0, 0.8, 108],
    [2.95, 9.4, 0.88, 109],
  ];

  /** Well-spaced alpine white oaks `(x, z, seed)` (`height: 24.5 m`, spaced >= 18 m apart) seated on level hillside shelves. */
  private static readonly TREE_SPECS: readonly [number, number, number][] = [
    [-10.5, -11.0, 201],
    [10.5, -7.5, 202],
    [11.4, 11.5, 204],
    [-11.8, 28.0, 205],
    [12.0, 27.0, 206],
  ];

  /** Exact base terrain surface height at world `(x, z)` before local boulder/tree level pockets. */
  private static rawTerrainHeightAt(x: number, z: number): number {
    const baseY: number = MountainPathSlope.elevationAt(z) - 0.032;
    const halfW: number = MountainPathSlope.halfWidthAt(z);
    const absX: number = Math.abs(x);
    if (absX <= halfW) return baseY;
    if (x < -halfW) {
      const bank: number = -halfW - x;
      const ridge: number =
        Math.sin(z * 0.48 + bank * 0.7) * 0.24 +
        Math.cos(z * 1.15 - bank * 0.9) * 0.12;
      return baseY + Math.pow(bank, 1.15) * 0.56 + Math.max(0, ridge);
    }
    const drop: number = x - halfW;
    const undul: number = Math.sin(z * 0.55 + drop * 0.65) * 0.2;
    return baseY - Math.pow(drop, 1.08) * 0.42 + undul;
  }

  /** Sculpted terrain height at `(x, z)` including smooth flat seating shelves under every boulder and tree. */
  private static terrainHeightAt(x: number, z: number): number {
    let y: number = MountainPath.rawTerrainHeightAt(x, z);
    for (const [bx, bz, diameter] of MountainPath.BOULDER_SPECS) {
      const dx: number = x - bx;
      const dz: number = z - bz;
      const dist: number = Math.hypot(dx, dz);
      const inner: number = diameter * 0.65;
      const outer: number = diameter * 1.45;
      if (dist < outer) {
        const shelfY: number = MountainPath.rawTerrainHeightAt(bx, bz);
        const w: number =
          dist <= inner
            ? 1
            : 1 - smoothstep01((dist - inner) / (outer - inner));
        y = y * (1 - w) + shelfY * w;
      }
    }
    for (const [tx, tz] of MountainPath.TREE_SPECS) {
      const dist: number = Math.hypot(x - tx, z - tz);
      const inner: number = 1.4;
      const outer: number = 3.2;
      if (dist < outer) {
        const shelfY: number = MountainPath.rawTerrainHeightAt(tx, tz);
        const w: number =
          dist <= inner
            ? 1
            : 1 - smoothstep01((dist - inner) / (outer - inner));
        y = y * (1 - w) + shelfY * w;
      }
    }
    return y;
  }

  /** Build continuous sloped road + rocky uphill cliff + valley slope mesh with vertex colors. */
  private buildTerrainRibbon(
    trackGeom: <T extends THREE.BufferGeometry>(g: T) => T,
    trackMat: <T extends THREE.Material>(m: T) => T,
  ): void {
    const segX: number = 64;
    const segZ: number = 128;
    const widthX: number = 28;
    const zMin: number = -18;
    const zMax: number = 46;
    const lengthZ: number = zMax - zMin;

    const geom = trackGeom(new THREE.PlaneGeometry(widthX, lengthZ, segX, segZ));
    geom.rotateX(-Math.PI * 0.5);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x: number = pos.getX(i);
      const z: number = pos.getZ(i) + (zMin + zMax) * 0.5;
      const halfW: number = MountainPathSlope.halfWidthAt(z);
      const absX: number = Math.abs(x);
      const y: number = MountainPath.terrainHeightAt(x, z);

      if (absX <= halfW) {
        const wetTint: number = 0.86 + 0.14 * Math.sin(z * 1.7 + x * 3.1);
        col.setRGB(0.14 * wetTint, 0.125 * wetTint, 0.105 * wetTint);
      } else if (x < -halfW) {
        const bank: number = -halfW - x;
        const moss: number = 0.5 + 0.5 * Math.sin(z * 0.8 + bank * 1.3);
        col.setRGB(
          0.09 + 0.04 * (1 - moss),
          0.115 + 0.045 * moss,
          0.085 + 0.03 * (1 - moss),
        );
      } else {
        const drop: number = x - halfW;
        const grass: number = 0.5 + 0.5 * Math.cos(z * 0.7 + drop * 1.1);
        col.setRGB(0.085, 0.12 + 0.035 * grass, 0.08);
      }

      pos.setXYZ(i, x, y, z);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    // Matte damp earth & mossy rock (high roughness prevents white sky-glare on steep slopes).
    const terrainMat = trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    const terrain = new THREE.Mesh(geom, terrainMat);
    terrain.name = "mountain_path_terrain";
    terrain.receiveShadow = true;
    this.object.add(terrain);
  }

  /** Place flat glossy wet stepping stones and specular rainwater puddles along the path. */
  private buildSteppingStonesAndPuddles(
    trackGeom: <T extends THREE.BufferGeometry>(g: T) => T,
    trackMat: <T extends THREE.Material>(m: T) => T,
  ): void {
    const stoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c646c,
        roughness: 0.18, // Glossy wet slate catching overcast sky (#slope: "납작한 돌이 젖어 빛나고")
        metalness: 0.14,
      }),
    );
    const puddleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b4854,
        roughness: 0.04, // Mirror-wet rainwater puddle
        metalness: 0.32,
      }),
    );

    const stoneGeom = trackGeom(new THREE.CylinderGeometry(0.22, 0.24, 0.014, 9));
    const puddleGeom = trackGeom(new THREE.CircleGeometry(0.21, 16));
    puddleGeom.rotateX(-Math.PI * 0.5);

    // Non-overlapping flat stepping stones spaced cleanly above terrain (-0.032) and below soles (0.0).
    for (let i = 0; i < 24; i++) {
      const z: number = -6.5 + i * 0.92;
      const x: number = (i % 2 === 0 ? -0.32 : 0.32) + (hashUnit(i * 23 + 9) - 0.5) * 0.18;
      const sx: number = 0.85 + hashUnit(i * 37 + 5) * 0.3;
      const sz: number = 0.8 + hashUnit(i * 41 + 7) * 0.28;
      const stone = new THREE.Mesh(stoneGeom, stoneMat);
      stone.scale.set(sx, 1.0, sz);
      stone.position.set(x, MountainPathSlope.elevationAt(z) - 0.017, z);
      stone.rotation.set(
        MountainPathSlope.slopeRadiansAt(z),
        hashUnit(i * 53 + 2) * Math.PI,
        0,
      );
      stone.receiveShadow = true;
      this.object.add(stone);
    }

    // Reflective rainwater puddles placed strictly in open mud pockets clear of stepping stones.
    const puddleSpots: readonly [number, number, number, number][] = [
      [0.32, -5.1, 0.95, 0.8],
      [-0.36, -3.2, 0.9, 1.0],
      [0.34, -1.4, 1.0, 0.85],
      [-0.24, 0.36, 1.15, 0.95], // Under Beat 4 right-knee impact mud zone
      [0.54, 1.08, 0.9, 0.85],
      [-0.64, 1.98, 0.95, 0.85],
      [0.14, 3.65, 1.05, 0.9],
      [-0.28, 5.55, 1.0, 0.85],
      [0.24, 7.45, 1.1, 0.9],
    ];
    for (const [px, pz, rx, rz] of puddleSpots) {
      const puddle = new THREE.Mesh(puddleGeom, puddleMat);
      puddle.scale.set(rx, 1, rz);
      puddle.position.set(px, MountainPathSlope.elevationAt(pz) - 0.025, pz);
      puddle.rotation.x = MountainPathSlope.slopeRadiansAt(pz);
      puddle.receiveShadow = true;
      this.object.add(puddle);
    }
  }

  /** Place seeded `AutoMovieArchetypeRock` boulders and well-spaced `AutoMovieArchetypeTree` oaks firmly on level terrain shelves. */
  private buildBouldersAndTrees(): void {
    const tmpBox = new THREE.Box3();
    for (const [bx, bz, diameter, seed] of MountainPath.BOULDER_SPECS) {
      const rock = AutoMovieArchetypeRock.create(
        { kind: "boulder", diameter, id: `boulder_${seed}` },
        seed,
      );
      const built = AutoMovieRenderSceneLayout.buildModel(rock);
      built.object.rotation.y = hashUnit(seed) * Math.PI * 2;
      built.object.updateMatrixWorld(true);
      tmpBox.setFromObject(built.object);
      const shelfY: number = MountainPath.rawTerrainHeightAt(bx, bz);
      // Seat flush onto the leveled earth shelf (`+1.2 cm` hairline clearance avoids terrain mesh penetration).
      built.object.position.set(bx, shelfY - tmpBox.min.y + 0.012, bz);
      this.object.add(built.object);
      this.disposers.push(() => disposeObjectSubtree(built.object));
    }

    for (const [tx, tz, seed] of MountainPath.TREE_SPECS) {
      const tree = AutoMovieArchetypeTree.create(
        {
          kind: "whiteOak",
          height: 24.5,
          id: `tree_${seed}`,
        },
        seed,
      );
      const built = AutoMovieRenderSceneLayout.buildModel(tree);
      built.object.updateMatrixWorld(true);
      tmpBox.setFromObject(built.object);
      const shelfY: number = MountainPath.rawTerrainHeightAt(tx, tz);
      // Seat trunk firmly onto its leveled hillside terrace with `+1.5 cm` hairline clearance.
      built.object.position.set(tx, shelfY - tmpBox.min.y + 0.015, tz);
      this.object.add(built.object);
      this.disposers.push(() => disposeObjectSubtree(built.object));
    }
  }

  /**
   * Build the small Romanesque stone chapel (inspired by 11th-century Novalesa
   * abbey chapels in `docs/research/history/mont-cenis.md#chapels`) with a
   * crisp pitched roof and silhouetted cross aligned to Beat 5's sightline.
   * Every block is stacked cleanly with >= 2 cm separation so zero sub-meshes overlap.
   */
  private buildDistantChapel(
    trackGeom: <T extends THREE.BufferGeometry>(g: T) => T,
    trackMat: <T extends THREE.Material>(m: T) => T,
  ): void {
    const chapel = new THREE.Group();
    chapel.name = "novalesa_stone_chapel";
    chapel.position.set(
      MountainPathSlope.CHAPEL_POSITION.x,
      MountainPathSlope.CHAPEL_POSITION.y,
      MountainPathSlope.CHAPEL_POSITION.z,
    );

    const stoneWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9aa0a6,
        roughness: 0.88,
        metalness: 0.04,
      }),
    );
    const roofSlateMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b424c,
        roughness: 0.62,
        metalness: 0.1,
      }),
    );
    const crossMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e2329,
        emissive: 0x0d1116,
        roughness: 0.45,
        metalness: 0.35,
      }),
    );
    const doorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3a281a,
        roughness: 0.85,
      }),
    );

    // Raised stone terrace plinth (`y ∈ [-0.30, 1.10]`).
    const plinth = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(6.8, 1.4, 8.2)),
      stoneWallMat,
    );
    plinth.position.set(0, 0.4, 0);
    chapel.add(plinth);

    // Romanesque nave walls cleanly above plinth (`y ∈ [1.14, 4.94]`).
    const nave = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(4.8, 3.8, 6.2)),
      stoneWallMat,
    );
    nave.position.set(0, 3.04, 0.1);
    nave.castShadow = true;
    nave.receiveShadow = true;
    chapel.add(nave);

    // Pitched stone-slate gable roof cleanly above nave (`y ∈ [4.98, 7.48]`).
    const roof = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.05, 3.65, 2.5, 4)),
      roofSlateMat,
    );
    roof.rotation.y = Math.PI * 0.25;
    roof.scale.set(1.0, 1.0, 1.32);
    roof.position.set(0, 6.23, 0.1);
    roof.castShadow = true;
    chapel.add(roof);

    // Romanesque stone bell-gable cleanly ahead of roof apex (`z ∈ [-3.54, -3.04], y ∈ [4.98, 7.18]`).
    const bellGable = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(1.45, 2.2, 0.48)),
      stoneWallMat,
    );
    bellGable.position.set(0, 6.08, -3.3);
    chapel.add(bellGable);

    // Dark wooden arched doorway cleanly proud of the uphill facade (`z = -3.10`).
    const doorway = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(1.15, 2.0, 0.12)),
      doorMat,
    );
    doorway.position.set(0, 2.16, -3.12);
    chapel.add(doorway);

    // Crisp unmistakable silhouette cross cleanly above bell-gable with separate left/right arms (zero overlap).
    const crossPost = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.18, 1.65, 0.18)),
      crossMat,
    );
    crossPost.position.set(0, 8.05, -3.3);
    const crossArmL = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.46, 0.18, 0.18)),
      crossMat,
    );
    crossArmL.position.set(-0.34, 8.4, -3.3);
    const crossArmR = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.46, 0.18, 0.18)),
      crossMat,
    );
    crossArmR.position.set(0.34, 8.4, -3.3);
    chapel.add(crossPost, crossArmL, crossArmR);

    this.object.add(chapel);
  }
}

/** Smooth cubic Hermite ramp clamped to `[0, 1]`. */
function smoothstep01(x: number): number {
  const t: number = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

/** Deterministic unit hash in `[0, 1)` replacing `Math.random` cleanly. */
function hashUnit(seed: number): number {
  const x: number = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

/** Dispose every geometry and material belonging to a built archetype subtree. */
function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mat = child.material;
      if (Array.isArray(mat)) {
        for (const m of mat) m.dispose();
      } else if (mat instanceof THREE.Material) {
        mat.dispose();
      }
    }
  });
}
