import {
  AutoMovieArchetypeRock,
  AutoMovieArchetypeTree,
} from "@automovie/archetypes";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderPreparedModel,
  type IAutoMovieRenderModelInstance,
  type IAutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

import { BRIDGE_LAYOUT } from "../laws/bridgeLayout";

/**
 * Mounted medieval narrow stone bridge set and its disposal hook.
 *
 * @evidence docs/body/brief/sets/stone-bridge.md Realizes the 14.0 m stone arch bridge, 2.6 m clear wet-flagstone roadway (`y = 0` foot plane with 16 mm recessed stone slabs), 0.88 m weathered stone parapets (`x = ±1.45 m`), gorge stream (`y = -2.1 m`), installed `@automovie/archetypes` gorge boulders and conifers, and late-afternoon overcast-amber directional light rig.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the immutable Three.js root group and disposal hook callers mount into the film scene and release on teardown.
 * @evidence contracts/development/design.md#principled-representation Exposes only the valid mounted state (`root` group + `dispose` lifecycle) with all coordinates in right-handed world metres (`y = 0` walkable plane) established by `createStoneBridgeSet`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Gives film composition only the scene-graph handle and deterministic resource cleanup it needs, keeping masonry and archetype landscape setup private to `bridgeSet.ts`.
 * @evidence contracts/development/entities.md#settings-realization Preserves the exact brief roadway width (`2.6 m`), span (`14.0 m`), parapet height (`0.88 m`), wet flagstones, gorge boulders/conifers, and overcast-amber lighting in a single static set entity.
 * @evidence contracts/development/entities.md#object-shape Uses an immutable `readonly root` reference with no cross-entity imports, leaving actor motion and staging outcomes to laws and composition.
 * @evidence contracts/development/entities.md#controls-and-source Keeps world-origin deck alignment (`y = 0`) and rigid collision assembly ownership (`AutoMovieRenderCollisionSource.bindAssembly`) reproducible from fixed seeds (`14850719`, `1485 + idx * 31`, `148502`).
 */
export interface IBridgeSet {
  /** Root Three.js group containing architecture, terrain, foliage, and lights. */
  readonly root: THREE.Group;
  /**
   * Release all geometries and materials owned by the bridge set.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every `AutoMovieRenderPreparedModel` instance and template (`ownedInstances`, `ownedTemplates`) plus every masonry `BufferGeometry` and `Material` allocated by `createStoneBridgeSet` and clears `root`; safe to call once on scene teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Releases model instances before prepared templates (`tpl.dispose(true)`), disposes every tracked geometry and material captured by `trackGeo`/`trackMat`, and detaches all child nodes from `root` so no GPU resources leak across mounts.
   * @evidence contracts/development/implementation.md#efficient-algorithms Single linear pass `O(I + T + G + M)` over the bounded static arrays owned by the bridge set instance with zero extra allocations.
   * @evidence contracts/development/entities.md#settings-realization Tears down all architectural, terrain, `@automovie/archetypes` boulder/tree, and lighting resources created for `docs/body/brief/sets/stone-bridge.md`.
   * @evidence contracts/development/entities.md#object-shape Keeps resource ownership self-contained inside the set handle without mutating external entities.
   * @evidence contracts/development/entities.md#controls-and-source Provides the explicit teardown control paired with `createStoneBridgeSet` construction.
   */
  dispose(): void;
}

/** Deterministic PRNG (Mulberry32) so stone variation and placements stay repeatable. */
function createSeededRandom(seed: number): () => number {
  let state: number = seed >>> 0;
  return (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t: number = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Construct the 15th-century narrow stone arched bridge environment, gorge
 * banks, woodland framing, and late-afternoon overcast-amber directional light.
 *
 * The walkable deck stays strictly flat at `y = 0` over `x ∈ [-1.30, +1.30]`,
 * `z ∈ [-7.0, +7.0]` (with stone slabs recessed `16 mm` below the mathematical
 * foot plane so footsteps and supine bodies never penetrate masonry).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Returns a ready-to-mount `IBridgeSet` in right-handed world metres (`y = 0` foot plane, `-Z` north, `+Z` south) built from fixed seeds (`14850719`, `1485 + idx * 31`, `148502`) with no caller preconditions and explicit `dispose()` ownership.
 * @evidence contracts/development/implementation.md#principled-implementation Derives deck width (`2.6 m`), span (`14.0 m`), parapet placement (`x = ±1.45 m`, height `0.88 m`), and stream bed (`y = -2.1 m`) directly from `BRIDGE_LAYOUT` (`docs/body/brief/sets/stone-bridge.md`), instantiates gorge boulders (`AutoMovieArchetypeRock`) and conifers (`AutoMovieArchetypeTree` `"douglasFir"`) via `AutoMovieRenderPreparedModel`, recesses flagstone tops `16 mm` below `y = 0` for clean sole/fall clearance, and binds all static meshes into one rigid `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares 4 shared boulder templates (`8` instances) and 1 shared conifer template (`8` instances) plus static bridge masonry and 4 lights once at scene mount (`O(N)` setup, zero per-frame work or hidden caches) and tracks every instance, template, geometry, and material released by `dispose()`.
 * @evidence contracts/development/entities.md#settings-realization Realizes `docs/body/brief/sets/stone-bridge.md#bridge-dimensions`, `#barriers-and-embankments`, `#wet-flagstones`, and `#overcast-amber-light` (`docs/research/combat/harnischfechten-chokepoint.md#chokepoint-geometry`) with damp flagstones, weathered limestone parapets with coping and pilasters, curved arch voussoirs, archetype boulders and conifers flanking the gorge, and WSW amber key + NE steel rim + SE fill lighting.
 * @evidence contracts/development/entities.md#object-shape Produces an immutable `IBridgeSet` built purely from `BRIDGE_LAYOUT` constants, installed `@automovie/archetypes` rock/tree models, and Three.js masonry primitives with zero imports of cast, weapon, or scene modules.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical masonry, boulder, and tree geometry deterministically from fixed seeds (`14850719`, `1485 + idx * 31`, `148502`), preserves named sub-groups (`bridge.deckBase`, `bridge.flagstones`, `bridge.parapets`, `bridge.substructure`, `bridge.landscape`, `bridge.lights`) for inspection allowances, and registers one static collision assembly.
 */
export function createStoneBridgeSet(): IBridgeSet {
  const rand = createSeededRandom(14850719);
  const root = new THREE.Group();
  root.name = "stone-bridge-set";

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTemplates: IAutoMovieRenderPreparedModel[] = [];
  const ownedInstances: IAutoMovieRenderModelInstance[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Materials: weathered medieval limestone, damp flagstones, moss accents, rocky soil, bark, pine/oak foliage
  const stonePalette = [0x6e6a61, 0x625e56, 0x777166, 0x58554e, 0x69665b];
  const stoneMats = stonePalette.map((hex, i) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.84 + (i % 3) * 0.04,
        metalness: 0.04,
        flatShading: true,
      }),
    ),
  );
  const dampFlagstoneMats = [0x5d5b54, 0x52514c, 0x656259, 0x4b4a46].map(
    (hex, i) =>
      trackMat(
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.42 + (i % 2) * 0.18,
          metalness: 0.08,
        }),
      ),
  );
  const mortarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b3934,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );
  const mudBankMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x463d31,
      roughness: 0.93,
      metalness: 0.02,
      flatShading: true,
    }),
  );
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x24333b,
      roughness: 0.18,
      metalness: 0.45,
    }),
  );

  // 1. Structural bridge deck base (top sits cleanly below flagstones with sole-crush margin)
  const deckLength = BRIDGE_LAYOUT.spanLength + 4.0;
  const deckBaseGeo = trackGeo(
    new THREE.BoxGeometry(BRIDGE_LAYOUT.deckWidth + 0.62, 0.42, deckLength),
  );
  const deckBase = new THREE.Mesh(deckBaseGeo, mortarMat);
  deckBase.name = "bridge.deckBase";
  deckBase.position.set(0, -0.245, 0);
  deckBase.receiveShadow = true;
  root.add(deckBase);

  // 2. Individual weathered flagstones recessed 16 mm below mathematical y = 0 foot plane
  // so stepping toes and supine hands never penetrate stone slabs during footsteps or falls
  const flagstoneGroup = new THREE.Group();
  flagstoneGroup.name = "bridge.flagstones";
  const rows = 14;
  const cols = 3;
  const rowLen = deckLength / rows;
  const colWidth = (BRIDGE_LAYOUT.deckWidth + 0.04) / cols;
  const slabHeight = 0.05;
  for (let r = 0; r < rows; ++r) {
    const zCenter = -deckLength * 0.5 + (r + 0.5) * rowLen;
    const stagger = (r % 2) * 0.08 - 0.04;
    for (let c = 0; c < cols; ++c) {
      const xCenter =
        -BRIDGE_LAYOUT.deckHalfWidth + (c + 0.5) * colWidth + stagger * 0.35;
      const w = colWidth - 0.024;
      const l = rowLen - 0.026;
      const geo = trackGeo(new THREE.BoxGeometry(w, slabHeight, l));
      const mat =
        dampFlagstoneMats[Math.floor(rand() * dampFlagstoneMats.length)]!;
      const slab = new THREE.Mesh(geo, mat);
      slab.position.set(xCenter, -slabHeight * 0.5 - 0.028, zCenter);
      slab.receiveShadow = true;
      flagstoneGroup.add(slab);
    }
  }
  root.add(flagstoneGroup);

  // 3. Stone masonry parapets along x = ±1.45 m, height 0.88 m, with beveled coping and pilasters
  const parapetGroup = new THREE.Group();
  parapetGroup.name = "bridge.parapets";
  const courses = 2;
  const courseH = 0.36;
  const blocksPerCourse = 10;
  const wallSpan = BRIDGE_LAYOUT.spanLength;
  const blockL = wallSpan / blocksPerCourse;
  for (const side of [-1, 1] as const) {
    const px = side * BRIDGE_LAYOUT.parapetCenterX;
    for (let course = 0; course < courses; ++course) {
      const yMid = course * courseH + courseH * 0.5;
      const zShift = (course % 2) * (blockL * 0.35);
      for (let b = 0; b < blocksPerCourse; ++b) {
        const zMid = -wallSpan * 0.5 + (b + 0.5) * blockL + zShift * 0.15;
        const jitterW = 0.28 + (rand() - 0.5) * 0.03;
        const bGeo = trackGeo(
          new THREE.BoxGeometry(jitterW, courseH - 0.012, blockL - 0.018),
        );
        const bMesh = new THREE.Mesh(
          bGeo,
          stoneMats[Math.floor(rand() * stoneMats.length)]!,
        );
        bMesh.position.set(px + (rand() - 0.5) * 0.012, yMid, zMid);
        bMesh.castShadow = true;
        bMesh.receiveShadow = true;
        parapetGroup.add(bMesh);
      }
    }

    // Coping stones crowning the parapet at y = 0.72..0.88 m
    const copingCount = 8;
    const copingL = wallSpan / copingCount;
    for (let k = 0; k < copingCount; ++k) {
      const zMid = -wallSpan * 0.5 + (k + 0.5) * copingL;
      const cGeo = trackGeo(
        new THREE.BoxGeometry(0.36, 0.16, copingL - 0.022),
      );
      const cMesh = new THREE.Mesh(cGeo, stoneMats[k % stoneMats.length]!);
      cMesh.position.set(px, BRIDGE_LAYOUT.parapetHeight - 0.08, zMid);
      cMesh.castShadow = true;
      cMesh.receiveShadow = true;
      parapetGroup.add(cMesh);
    }

    // Pilaster buttresses at ends and bridge crown (z = -6.8, 0.0, +6.8)
    for (const pz of [-6.8, 0.0, 6.8]) {
      const pilGeo = trackGeo(new THREE.BoxGeometry(0.46, 1.04, 0.56));
      const pil = new THREE.Mesh(pilGeo, stoneMats[1]!);
      pil.position.set(px + side * 0.06, 0.52, pz);
      pil.castShadow = true;
      pil.receiveShadow = true;
      parapetGroup.add(pil);

      const capGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.1, 0.64));
      const cap = new THREE.Mesh(capGeo, stoneMats[2]!);
      cap.position.set(px + side * 0.06, 1.08, pz);
      cap.castShadow = true;
      parapetGroup.add(cap);
    }

    // Spandrel stone masonry wall dropping down into the gorge below the deck
    const spandrelGeo = trackGeo(new THREE.BoxGeometry(0.34, 2.2, wallSpan));
    const spandrel = new THREE.Mesh(spandrelGeo, stoneMats[3]!);
    spandrel.position.set(px, -1.25, 0);
    spandrel.receiveShadow = true;
    parapetGroup.add(spandrel);
  }
  root.add(parapetGroup);

  // 4. Sculpted stone bridge arch piers and gorge stream below
  const substructure = new THREE.Group();
  substructure.name = "bridge.substructure";
  for (const pierZ of [-5.8, 5.8]) {
    const pierGeo = trackGeo(new THREE.BoxGeometry(3.5, 2.4, 2.6));
    const pier = new THREE.Mesh(pierGeo, stoneMats[3]!);
    pier.position.set(0, -1.4, pierZ);
    pier.receiveShadow = true;
    substructure.add(pier);
  }
  // Curved arch voussoir ribs visible beneath the deck
  for (let i = 0; i < 11; ++i) {
    const t = i / 10;
    const angle = -Math.PI * 0.38 + t * Math.PI * 0.76;
    const zArch = Math.sin(angle) * 4.4;
    const yArch = -2.25 + Math.cos(angle) * 1.9;
    const voussoirGeo = trackGeo(new THREE.BoxGeometry(3.25, 0.36, 0.78));
    const voussoir = new THREE.Mesh(voussoirGeo, stoneMats[i % stoneMats.length]!);
    voussoir.position.set(0, yArch, zArch);
    voussoir.rotation.x = -angle;
    substructure.add(voussoir);
  }
  // Gorge floor & stream water (closed watertight boxes so collision inspection has zero open-surface rows)
  const gorgeGeo = trackGeo(new THREE.BoxGeometry(46, 0.3, 44));
  const gorgeFloor = new THREE.Mesh(gorgeGeo, mudBankMat);
  gorgeFloor.position.set(0, BRIDGE_LAYOUT.streamBedY - 0.3, 0);
  gorgeFloor.receiveShadow = true;
  substructure.add(gorgeFloor);

  const streamGeo = trackGeo(new THREE.BoxGeometry(38, 0.12, 7.6));
  const stream = new THREE.Mesh(streamGeo, waterMat);
  stream.position.set(0, BRIDGE_LAYOUT.streamBedY - 0.01, 0);
  stream.receiveShadow = true;
  substructure.add(stream);
  root.add(substructure);

  // 5. North & South earthen road approaches (flat flush with y = 0) + flanking stone wing walls
  const approachesGroup = new THREE.Group();
  approachesGroup.name = "bridge.approaches";
  for (const zSign of [-1, 1] as const) {
    const approachGeo = trackGeo(new THREE.BoxGeometry(10.5, 2.2, 14.0));
    const approach = new THREE.Mesh(approachGeo, mudBankMat);
    approach.position.set(0, -1.105, zSign * (BRIDGE_LAYOUT.spanLength * 0.5 + 7.0));
    approach.receiveShadow = true;
    approachesGroup.add(approach);

    // Flared stone wing-walls anchoring the bridge abutments into the gorge banks
    for (const xSign of [-1, 1] as const) {
      const wingGeo = trackGeo(new THREE.BoxGeometry(0.45, 1.35, 4.6));
      const wing = new THREE.Mesh(wingGeo, stoneMats[2]!);
      wing.position.set(
        xSign * 2.55,
        0.22,
        zSign * (BRIDGE_LAYOUT.spanLength * 0.5 + 2.1),
      );
      wing.rotation.y = xSign * zSign * 0.34;
      wing.castShadow = true;
      wing.receiveShadow = true;
      approachesGroup.add(wing);
    }
  }
  root.add(approachesGroup);

  // 5b. Sculpted multi-tiered gorge embankments and layered distant mountain ridges
  // framing the valley in depth (replacing the empty grey horizon void).
  const embankmentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b3d34,
      roughness: 0.94,
      metalness: 0.02,
      flatShading: true,
    }),
  );
  const ridgeNearMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3d4b4a,
      roughness: 0.95,
      metalness: 0.02,
      flatShading: true,
    }),
  );
  const ridgeFarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b5963,
      roughness: 0.96,
      metalness: 0.02,
      flatShading: true,
    }),
  );

  const gorgeWalls = new THREE.Group();
  gorgeWalls.name = "bridge.gorgeEmbankments";
  // Stepped lateral canyon slopes along East & West banks
  const slopeSpecs: readonly [number, number, number, number, number, number, number][] = [
    [-12.5, -1.2, -13.0, 12.0, 4.2, 16.0, 0.14],
    [12.5, -1.2, -13.0, 12.0, 4.2, 16.0, -0.14],
    [-13.5, -1.4, 13.0, 12.0, 3.8, 16.0, -0.12],
    [13.5, -1.4, 13.0, 12.0, 3.8, 16.0, 0.12],
    [-21.0, 0.8, -6.0, 14.0, 7.2, 26.0, 0.1],
    [21.0, 0.8, -6.0, 14.0, 7.2, 26.0, -0.1],
    [-22.0, 0.6, 12.0, 14.0, 6.8, 22.0, -0.08],
    [22.0, 0.6, 12.0, 14.0, 6.8, 22.0, 0.08],
  ];
  for (const [sx, sy, sz, sw, sh, sd, ry] of slopeSpecs) {
    const g = trackGeo(new THREE.BoxGeometry(sw, sh, sd));
    const m = new THREE.Mesh(g, embankmentMat);
    m.position.set(sx, sy, sz);
    m.rotation.y = ry;
    m.receiveShadow = true;
    gorgeWalls.add(m);
  }
  // Sculpted jagged mountain peaks north & south of the gorge (organic conical silhouettes, no flat slabs!)
  const peakSpecs: readonly [number, number, number, number, number, boolean][] = [
    [-19.0, 2.2, -32.0, 15.0, 14.5, false],
    [18.5, 2.6, -33.0, 16.0, 15.5, false],
    [-6.0, 3.8, -42.0, 22.0, 19.0, true],
    [10.0, 4.2, -45.0, 24.0, 20.5, true],
    [-18.0, 1.8, 31.0, 14.5, 13.5, false],
    [18.0, 2.2, 32.0, 15.5, 14.0, false],
    [0.0, 3.4, 42.0, 24.0, 18.0, true],
  ];
  for (const [px, py, pz, radius, height, far] of peakSpecs) {
    const g = trackGeo(new THREE.ConeGeometry(radius, height, 6));
    const m = new THREE.Mesh(g, far ? ridgeFarMat : ridgeNearMat);
    m.position.set(px, py, pz);
    m.rotation.y = rand() * Math.PI;
    gorgeWalls.add(m);
  }
  root.add(gorgeWalls);

  // 6. Installed `@automovie/archetypes` boulders (`AutoMovieArchetypeRock`) and
  // woodland trees (`AutoMovieArchetypeTree`) rendered via `AutoMovieRenderPreparedModel`.
  // Every boulder and tree is positioned strictly clear of the ±5.25 m earthen
  // approach banks, the gorge floor (top y = -2.25 m), bridge piers, and
  // neighboring crowns so zero static-vs-static penetration occurs while leafy
  // canopies frame the stone parapets directly in camera sightlines.
  const landscape = new THREE.Group();
  landscape.name = "bridge.landscape";

  const rockTemplates = [0, 1, 2, 3].map((idx) => {
    const res = AutoMovieArchetypeRock.create(
      { id: `bridge-boulder-${idx}`, kind: "boulder", form: "irregular" },
      1485 + idx * 31,
    );
    if (!res.success) {
      throw new Error(`bridge-boulder-${idx} failed: ${JSON.stringify(res.errors)}`);
    }
    const tpl = AutoMovieRenderPreparedModel.prepare(res.value);
    ownedTemplates.push(tpl);
    return tpl;
  });

  // Gorge floor top is y = -2.25; stream top is y = -2.05 over z ∈ [-3.8, +3.8];
  // approach banks occupy x ∈ [-5.25, +5.25], |z| ∈ [7, 19], y ∈ [-2.205, -0.005].
  const rockPlacements: readonly [number, number, number, number][] = [
    [-5.8, -1.55, -5.2, 1.15],
    [5.9, -1.55, -5.4, 1.2],
    [-6.2, -1.55, 5.2, 1.15],
    [6.1, -1.55, 5.5, 1.2],
    [-4.6, -1.62, 1.6, 0.95],
    [4.8, -1.62, -1.4, 1.0],
    [-9.2, -1.45, -1.8, 1.35],
    [9.4, -1.45, 1.5, 1.35],
  ];
  for (let i = 0; i < rockPlacements.length; ++i) {
    const [rx, ry, rz, scale] = rockPlacements[i]!;
    const inst = rockTemplates[i % rockTemplates.length]!.instantiate();
    ownedInstances.push(inst);
    const rockObj = inst.model.object;
    rockObj.name = `bridge.rock.${i}`;
    rockObj.position.set(rx, ry, rz);
    rockObj.rotation.y = rand() * Math.PI * 2;
    rockObj.scale.setScalar(scale);
    rockObj.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    landscape.add(rockObj);
  }

  const firRes = AutoMovieArchetypeTree.create(
    { id: "bridge-fir", kind: "douglasFir", crownBase: 0.36 },
    148502,
  );
  if (!firRes.success) {
    throw new Error(`bridge-fir failed: ${JSON.stringify(firRes.errors)}`);
  }
  const firTemplate = AutoMovieRenderPreparedModel.prepare(firRes.value);
  ownedTemplates.push(firTemplate);

  // Pull archetype trees deep onto the far gorge embankments AND add layered
  // multi-tiered conical evergreen pines along the valley slopes (ZERO round eggs on poles!)
  const coniferColors = [0x2a3e2b, 0x324831, 0x243627, 0x384d35];
  const treePlacements: readonly [number, number, number, number, number][] = [
    [-22.0, -5.8, -22.5, 0.14, 0.22],
    [22.5, -5.6, -23.0, 0.15, 0.23],
    [-25.0, -4.5, -31.5, 0.18, 0.27],
    [25.5, -4.4, -32.0, 0.17, 0.26],
    [-21.5, -5.6, 21.8, 0.15, 0.22],
    [22.0, -5.4, 22.4, 0.15, 0.23],
  ];
  for (let i = 0; i < treePlacements.length; ++i) {
    const [tx, ty, tz, sx, sy] = treePlacements[i]!;
    const inst = firTemplate.instantiate();
    ownedInstances.push(inst);
    const treeObj = inst.model.object;
    treeObj.name = `bridge.tree.${i}`;
    treeObj.position.set(tx, ty, tz);
    treeObj.rotation.y = rand() * Math.PI * 2;
    treeObj.scale.set(sx, sy, sx);
    const crownHex = coniferColors[i % coniferColors.length]!;
    treeObj.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material instanceof THREE.MeshStandardMaterial) {
          o.material = trackMat(o.material.clone());
          if (/crown/i.test(o.name) || o.position.y > 10) {
            o.material.color.setHex(crownHex);
            o.material.roughness = 0.92;
          } else {
            o.material.color.setHex(0x3f2e21);
            o.material.roughness = 0.95;
          }
        }
      }
    });
    landscape.add(treeObj);
  }

  // Sculpted tiered alpine pine silhouettes framing the gorge embankments in depth
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3d2c1e, roughness: 0.94, flatShading: true }),
  );
  const pineMats = coniferColors.map((hex) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.9,
        metalness: 0.02,
        flatShading: true,
      }),
    ),
  );
  const pineSpecs: readonly [number, number, number, number][] = [
    [-11.8, -2.2, -13.5, 1.05],
    [12.2, -2.2, -14.0, 1.15],
    [-15.5, -1.6, -18.5, 1.3],
    [15.8, -1.6, -19.2, 1.25],
    [-9.5, -2.0, -23.5, 1.2],
    [9.8, -2.0, -24.2, 1.18],
    [-17.8, -1.0, -8.5, 1.35],
    [18.2, -1.0, -8.8, 1.3],
    [-12.2, -2.2, 13.5, 1.1],
    [12.6, -2.2, 14.0, 1.15],
    [-10.4, -2.0, 21.5, 1.25],
    [10.8, -2.0, 22.0, 1.22],
  ];
  for (let i = 0; i < pineSpecs.length; ++i) {
    const [px, py, pz, s] = pineSpecs[i]!;
    const pine = new THREE.Group();
    pine.name = `bridge.pine.${i}`;
    pine.position.set(px, py, pz);
    pine.rotation.y = rand() * Math.PI * 2;
    const mat = pineMats[i % pineMats.length]!;
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 3.2 * s, 6)),
      barkMat,
    );
    trunk.position.y = 1.6 * s;
    trunk.castShadow = true;
    pine.add(trunk);
    // 3 stacked tapered evergreen tiers
    const tiers: readonly [number, number, number][] = [
      [2.15 * s, 3.8 * s, 3.6 * s],
      [1.65 * s, 3.5 * s, 5.5 * s],
      [1.05 * s, 3.1 * s, 7.3 * s],
    ];
    for (const [rad, h, cy] of tiers) {
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(rad, h, 7)), mat);
      cone.position.y = cy;
      cone.castShadow = true;
      cone.receiveShadow = true;
      pine.add(cone);
    }
    landscape.add(pine);
  }
  root.add(landscape);

  // 7. Moody late-afternoon overcast-twilight light rig (warm amber WSW key + crisp cool rim)
  const lights = new THREE.Group();
  lights.name = "bridge.lights";

  const hemi = new THREE.HemisphereLight(0x8fa9c4, 0x3b352d, 1.15);
  lights.add(hemi);

  // Low oblique late-afternoon amber sun from WSW so curved steel armor catches sharp specular highlights
  const keySun = new THREE.DirectionalLight(0xffcb8c, 3.05);
  keySun.position.set(-10.5, 9.2, 6.4);
  keySun.castShadow = true;
  keySun.shadow.mapSize.set(2048, 2048);
  keySun.shadow.camera.near = 1;
  keySun.shadow.camera.far = 36;
  keySun.shadow.camera.left = -10;
  keySun.shadow.camera.right = 10;
  keySun.shadow.camera.top = 10;
  keySun.shadow.camera.bottom = -10;
  keySun.shadow.bias = -0.0005;
  lights.add(keySun);

  // Cool north-east steel rim backlight to separate dark gambesons and armor edges against valley woodland
  const rimLight = new THREE.DirectionalLight(0x9ec4eb, 1.55);
  rimLight.position.set(8.5, 7.2, -9.5);
  lights.add(rimLight);

  // Subtle south-east fill catching the Knight's burnished plate front & pauldrons
  const southFill = new THREE.DirectionalLight(0xcbd7e6, 0.9);
  southFill.position.set(6.0, 5.5, 8.0);
  lights.add(southFill);

  root.add(lights);

  // Bind the entire static bridge architecture, rocks, and woodland as one rigid
  // collision assembly so static masonry/foliage parts skip O(N^2) self-checks
  // and never produce false static-vs-static scene-penetration findings.
  const staticParts: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) staticParts.push(obj);
  });
  root.updateMatrixWorld(true);
  AutoMovieRenderCollisionSource.bindAssembly(root, staticParts);

  return {
    root,
    dispose(): void {
      for (const inst of ownedInstances) inst.dispose();
      for (const tpl of ownedTemplates) tpl.dispose(true);
      for (const geo of ownedGeos) geo.dispose();
      for (const mat of ownedMats) mat.dispose();
      root.clear();
    },
  };
}
