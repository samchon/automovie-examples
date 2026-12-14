import {
  AutoMovieArchetypeBook,
  AutoMovieArchetypeBookcase,
  AutoMovieArchetypeDoor,
  AutoMovieArchetypeLight,
  AutoMovieArchetypeRopeStanchions,
  AutoMovieArchetypeSeat,
  AutoMovieArchetypeTable,
} from "@automovie/archetypes";
import { AutoMovieEngineRandom } from "@automovie/engine";
import type {
  IAutoMovieModel,
  IAutoMovieMotionHumanSeated,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderSceneLayout,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Authoritative metric landmarks and furniture dimensions of the nocturnal
 * Hogwarts Library set (`docs/body/brief/sets/hogwarts-library.md`), derived
 * directly from the installed `@automovie/archetypes` producers (`counter`
 * desk, `pupilDesk` side table, `bench` seat, `bookcase`, `tableLamp`,
 * `ropeStanchions`, `door`, `window`, and `book`).
 *
 * Coordinate convention: +Y up, +Z toward the primary audience camera side,
 * +X right (east toward the lit corridor doorway).
 */
export const LIBRARY_LAYOUT = {
  room: {
    width: 9.6,
    depth: 8.2,
    height: 5.2,
  },
  /** Standing wooden conservation desk (`AutoMovieArchetypeTable` kind `"counter"`). */
  desk: {
    center: { x: -0.78, y: 0, z: -0.36 } as IAutoMovieVector3,
    width: 1.36,
    depth: 0.56,
    height: 0.914,
  },
  /** Rowan's standing mark behind the conservation desk (facing +Z, 30 cm clear of desk back edge). */
  rowanDeskMark: { x: -0.78, y: 0, z: -0.94 } as IAutoMovieVector3,
  /** Rowan's stepped-back mark after completing formal handover (facing +Z). */
  rowanSteppedBackMark: { x: -0.78, y: 0, z: -1.16 } as IAutoMovieVector3,
  /** Rowan's shifted mark near the open east end of the desk during Beat 3-5 (clear of the aisle, facing window/doorway). */
  rowanDeskEndMark: { x: -0.34, y: 0, z: -1.08 } as IAutoMovieVector3,
  /** Draco's pre-roll entry start inside the warm-lit east corridor doorway so Frame 0 catches her mid-stride. */
  dracoEntryStart: { x: 3.1, y: 0, z: 0.55 } as IAutoMovieVector3,
  /** Draco's standing mark in front of the conservation desk (facing -Z, 27 cm clear of desk front edge). */
  dracoDeskMark: { x: -0.78, y: 0, z: 0.19 } as IAutoMovieVector3,
  /** Manuscript box start position on Rowan's side of the desk top. */
  boxStartMark: { x: -0.78, y: 0.916, z: -0.44 } as IAutoMovieVector3,
  /** Manuscript box handover position on Draco's side of the desk top. */
  boxHandoffMark: { x: -0.78, y: 0.916, z: -0.22 } as IAutoMovieVector3,
  /** Unobstructed doorway halt mark where warm corridor gold meets cool silver moonlight. */
  doorwayHaltMark: { x: 1.45, y: 0, z: 0.36 } as IAutoMovieVector3,
  /** East corridor doorway threshold on the +X wall. */
  doorwayThreshold: { x: 2.85, y: 0, z: 0.55 } as IAutoMovieVector3,
  /** Flat wooden side table beside the window bench (`AutoMovieArchetypeTable` `"pupilDesk"` `height30`). */
  sideTable: {
    center: { x: 1.78, y: 0, z: -1.16 } as IAutoMovieVector3,
    width: 0.6096,
    depth: 0.4572,
    height: 0.762,
  },
  /** Draco's standing mark south of the side table facing straight north (-Z, 21 cm clear of table front edge). */
  dracoSideTableMark: { x: 1.74, y: 0, z: -0.72 } as IAutoMovieVector3,
  /** Flat resting position of the manuscript box on the side table. */
  boxSideTableMark: { x: 1.74, y: 0.764, z: -1.1 } as IAutoMovieVector3,
  /** Timber window bench (`AutoMovieArchetypeSeat` kind `"bench"`, 2 places) ~1.96 m from the desk. */
  bench: {
    center: { x: 0.72, y: 0, z: -1.62 } as IAutoMovieVector3,
    width: 1.22,
    depth: 0.51,
    seatHeight: 0.44,
    /** Front edge Z of the bench seat (`center.z + depth / 2`). */
    frontEdgeZ: -1.365,
  },
  /** Draco's seat on the right (+X) side of the window bench (0.52 m hip center spacing -> ~15-18 cm shoulder gap). */
  dracoBenchStandMark: { x: 0.98, y: 0, z: -1.06 } as IAutoMovieVector3,
  /** Empty seat on the left (-X, desk-facing) side of the bench (0.52 m hip center spacing -> ~15-18 cm shoulder gap). */
  rowanBenchStandMark: { x: 0.46, y: 0, z: -1.06 } as IAutoMovieVector3,
  /** Exact world point on the open empty bench seat surface where Draco rests and pats her flat palm twice. */
  emptySeatPatTarget: { x: 0.56, y: 0.462, z: -1.48 } as IAutoMovieVector3,
  /** Tall Gothic mullioned window center on the north wall directly behind the bench. */
  windowCenter: { x: 0.72, y: 2.25, z: -2.14 } as IAutoMovieVector3,
} as const;

/**
 * Resolve the `IAutoMovieMotionHumanSeated.ISeat` contract for either place on
 * the timber window bench (`draco` on the right, `rowan` on the left).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Maps `"draco"` (`x = 1.355 m`) or `"rowan"` (`x = 0.745 m`) to the `AutoMovieArchetypeSeat` bench's seated contact contract (`y = 0.44 m`, front edge `z = -1.665 m`, `yaw = 0` facing `+Z`, `depth = 0.51 m`) derived from `LIBRARY_LAYOUT`.
 * @evidence contracts/development/implementation.md#principled-implementation Reads `seatX`, `seatHeight`, `frontEdgeZ`, and `depth` directly from `LIBRARY_LAYOUT.bench` and bench stand marks so seated motion planning and the `AutoMovieArchetypeSeat` geometry share one source of truth; the `0.61 m` seat-center spacing places Draco and Rowan a respectful hand's-breadth apart.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time O(1) pure lookup returning a fresh plain object with zero allocations beyond the result and no hidden state.
 * @evidence contracts/development/entities.md#settings-realization Realizes the brief's timber window bench wide enough for two adults to sit side by side with a respectful hand's-breadth gap (`docs/body/brief/sets/hogwarts-library.md#work-and-window`, `docs/body/brief/cast/rowan-reed.md#restraint`).
 * @evidence contracts/development/entities.md#object-shape Pure read-only helper over `LIBRARY_LAYOUT` without importing actor entities or encoding scene timing.
 * @evidence contracts/development/entities.md#controls-and-source Keeps seated motion targets synchronized with the rendered `AutoMovieArchetypeSeat` bench in {@link createHogwartsLibrarySet} from fixed `LIBRARY_LAYOUT` coordinates.
 */
export function resolveLibraryBenchSeat(
  place: "draco" | "rowan",
): IAutoMovieMotionHumanSeated.ISeat {
  const seatX: number =
    place === "draco"
      ? LIBRARY_LAYOUT.dracoBenchStandMark.x
      : LIBRARY_LAYOUT.rowanBenchStandMark.x;
  return {
    at: {
      x: seatX,
      y: LIBRARY_LAYOUT.bench.seatHeight,
      z: LIBRARY_LAYOUT.bench.frontEdgeZ,
    },
    yaw: 0,
    depth: LIBRARY_LAYOUT.bench.depth,
  };
}

/**
 * Mounted Three.js Hogwarts Library environment, practical lights, and named
 * support surfaces for render inspection.
 *
 * @evidence docs/body/brief/sets/hogwarts-library.md Realizes the nocturnal Hogwarts Library reading room using installed `@automovie/archetypes` (`Bookcase`, `Table`, `Seat`, `Light`, `RopeStanchions`, `Door`, `Window`, `Book`) inside a custom stone Gothic room shell with amber-lit conservation desk, unobstructed stone aisle to the warm-lit open corridor doorway, moonlit window bench, and flat wooden side table.
 * @evidence contracts/development/common.md#meaningful-documentation Exposes the library scene `root`, named support meshes (`floor`, `benchTop`, `deskTop`, `sideTableTop`), and cleanup {@link dispose}; callers must invoke `dispose()` on scene teardown.
 * @evidence contracts/development/design.md#principled-representation Exposes typed `readonly` Three.js handles for the root group and the four authoritative support surfaces alongside explicit teardown (`dispose`), with all layout coordinates and rigid collision-assembly invariants established inside {@link createHogwartsLibrarySet}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `root`, the four support meshes needed by scene/inspection consumers, and `dispose`, keeping internal walls, archetype assemblies, and lights encapsulated.
 * @evidence contracts/development/entities.md#settings-realization Realizes the nocturnal library architecture, warm amber desk lamp + warm corridor spill vs. cool silver-blue moonlight (`docs/body/brief/sets/hogwarts-library.md#reading-room`, `#work-and-window`, `#light-and-sound`, `docs/research/world/hogwarts.md#library`) built from `@automovie/archetypes` furniture and fixture producers (`counter` 0.914 m, `pupilDesk` 0.762 m, `bench` 0.44 m, `bookcase`, `tableLamp`, `ropeStanchions`, `door`, `window`, `book`).
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly` set handle derived solely from `LIBRARY_LAYOUT`, `@automovie/archetypes`, and seeded deterministic variation with no imports of cast or prop entities.
 * @evidence contracts/development/entities.md#controls-and-source Preserves shared `LIBRARY_LAYOUT` support surfaces, deterministic seeded book/flagstone generation, and rigid static collision binding cleanly across all views.
 */
export interface IHogwartsLibrarySet {
  /** Root scene group containing architecture, archetype furniture, and lights. */
  readonly root: THREE.Group;
  /** Walkable stone flagstone floor object for support inspection checks. */
  readonly floor: THREE.Mesh;
  /** Timber window bench seat mesh for seated support inspection checks. */
  readonly benchTop: THREE.Mesh;
  /** Standing wooden conservation desk top surface mesh. */
  readonly deskTop: THREE.Mesh;
  /** Side table top surface mesh beside the window bench. */
  readonly sideTableTop: THREE.Mesh;
  /**
   * Release all owned geometries, textures, and materials.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every Three.js geometry, material, and procedural texture allocated by {@link createHogwartsLibrarySet} (including built `@automovie/archetypes` meshes); invoke once during scene teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Releases every entry accumulated in `ownedGeometries`, `ownedMaterials`, and `ownedTextures` so repeated captures or renders never leak GPU resources.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear O(N) teardown over the bounded fixed set of architectural/archetype geometries, shared materials, and procedural canvas textures built once at mount time.
   * @evidence contracts/development/entities.md#settings-realization Releases all library room, archetype bookcase/desk/bench/table/lamp/stanchion/door/window/book visual assets cleanly on unload.
   * @evidence contracts/development/entities.md#object-shape Releases only resources owned by this set instance without disturbing external actors or props.
   * @evidence contracts/development/entities.md#controls-and-source Completes the deterministic acquire/release lifecycle paired with {@link createHogwartsLibrarySet}.
   */
  dispose(): void;
}

/**
 * Generate a subtle stone flagstone texture deterministically from a seed.
 */
function createStoneFloorTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx === null) return null;

  const rng = AutoMovieEngineRandom.createRandom(
    AutoMovieEngineRandom.deriveSeed("night-margin", "flagstones"),
  );
  let rngIdx = 0;
  ctx.fillStyle = "#22262e";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const tileH = 512 / rows;
  const tileW = 512 / cols;
  for (let r = 0; r < rows; ++r) {
    const offset = (r % 2) * (tileW * 0.5);
    for (let c = -1; c <= cols; ++c) {
      const shade = Math.round(34 + rng.float(rngIdx++) * 14);
      const blue = shade + 6;
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${blue})`;
      ctx.fillRect(
        c * tileW + offset + 2,
        r * tileH + 2,
        tileW - 4,
        tileH - 4,
      );
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build the nocturnal Hogwarts Library Three.js environment using installed
 * `@automovie/archetypes` producers for all furniture, bookcases, books,
 * banker's lamp, roped stanchions, corridor door, and window frame, enclosed
 * inside a custom Gothic stone room shell (no enclosed room/vault archetype
 * exists in `@automovie/archetypes`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Constructs the Hogwarts Library Three.js scene graph from `@automovie/archetypes` (`Bookcase`, `Table`, `Seat`, `Light`, `RopeStanchions`, `Door`, `Window`, `Book`) built via `AutoMovieRenderSceneLayout.buildModel`, custom stone room envelope/vault ribs, rigid static collision assembly, and dual-temperature nocturnal lighting; caller owns {@link IHogwartsLibrarySet.dispose}.
 * @evidence contracts/development/implementation.md#principled-implementation Mounts every bookcase, conservation counter desk, side table, 2-place window bench, banker's lamp, roped stanchion barrier, open hinged corridor door, casement window, and shelf books from `@automovie/archetypes` at `LIBRARY_LAYOUT` coordinates, keeps the floor 22 mm below nominal `y = 0` for clean turn toe-off clearance, and binds all static meshes into one collision assembly via `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Builds all archetype and architectural geometry, shared PBR materials, and deterministic seeded book/flagstone canvas textures once at mount time with O(N) bounded resource tracking and zero per-frame work.
 * @evidence contracts/development/entities.md#settings-realization Realizes every architectural, furniture, prop-dressing, and lighting requirement of `docs/body/brief/sets/hogwarts-library.md#reading-room`, `#work-and-window`, and `#light-and-sound` plus `docs/research/world/hogwarts.md#library`.
 * @evidence contracts/development/entities.md#object-shape Pure factory driven by `LIBRARY_LAYOUT`, installed `@automovie/archetypes`, and deterministic seeds with no imports of cast or prop entities.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical archetype assemblies, seeded book/flagstone variation, support surfaces, and collision assembly from fixed constants and exposes `floor`, `benchTop`, `deskTop`, and `sideTableTop` directly for render inspection.
 */
export function createHogwartsLibrarySet(): IHogwartsLibrarySet {
  const rng = AutoMovieEngineRandom.createRandom(
    AutoMovieEngineRandom.deriveSeed("night-margin", "bookcases"),
  );
  let rngIdx = 0;
  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const staticMeshes: THREE.Mesh[] = [];

  const track = (mesh: THREE.Mesh, shadowCast = true): THREE.Mesh => {
    mesh.castShadow = shadowCast;
    mesh.receiveShadow = true;
    ownedGeometries.push(mesh.geometry);
    staticMeshes.push(mesh);
    return mesh;
  };

  const unwrapArchetype = <T extends IAutoMovieModel>(
    built: { readonly success: boolean; readonly value: T | null; readonly errors?: readonly { readonly reason: string }[] },
    label: string,
  ): T => {
    if (!built.success || built.value === null) {
      throw new Error(
        `Failed to construct archetype ${label}: ${(built.errors ?? []).map((e) => e.reason).join("; ")}`,
      );
    }
    return built.value;
  };

  /**
   * Mount an installed `@automovie/archetypes` model via
   * `AutoMovieRenderSceneLayout.buildModel`, replacing generated placeholder
   * materials with our nocturnal library PBR palette and registering every mesh
   * for shadow casting, rigid assembly collision binding, and clean disposal.
   */
  const mountArchetype = (
    model: IAutoMovieModel,
    name: string,
    materialForPart: (partName: string) => THREE.Material,
    shadowCast = true,
  ): {
    readonly object: THREE.Group;
    readonly parts: ReadonlyMap<string, THREE.Object3D>;
  } => {
    const built = AutoMovieRenderSceneLayout.buildModel(model);
    built.object.name = name;
    built.object.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        const origMats = Array.isArray(node.material)
          ? node.material
          : [node.material];
        for (const m of origMats) {
          if (m instanceof THREE.Material) m.dispose();
        }
        node.material = materialForPart(node.name);
        node.castShadow = shadowCast;
        node.receiveShadow = true;
        ownedGeometries.push(node.geometry);
        staticMeshes.push(node);
      }
    });
    return built;
  };

  const findFirstMesh = (group: THREE.Object3D, preferredName?: string): THREE.Mesh => {
    let found: THREE.Mesh | undefined;
    group.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        if (preferredName !== undefined && node.name === preferredName) {
          found = node;
        } else if (found === undefined) {
          found = node;
        }
      }
    });
    if (found === undefined) {
      throw new Error(`Expected at least one mesh inside ${group.name}`);
    }
    return found;
  };

  const root = new THREE.Group();
  root.name = "hogwarts-library";

  // Materials
  const floorTex = createStoneFloorTexture();
  if (floorTex !== null) ownedTextures.push(floorTex);
  const stoneFloorMat = new THREE.MeshStandardMaterial({
    color: floorTex === null ? 0x2c313b : 0xffffff,
    map: floorTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  const stoneWallMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d35,
    roughness: 0.88,
    metalness: 0.02,
  });
  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0x3b404c,
    roughness: 0.8,
    metalness: 0.05,
  });
  const darkOakMat = new THREE.MeshStandardMaterial({
    color: 0x3f2b1d,
    roughness: 0.68,
    metalness: 0.04,
  });
  const warmTimberMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e28,
    roughness: 0.62,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4a,
    roughness: 0.28,
    metalness: 0.82,
  });
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0x2c6e49,
    emissive: 0x1a422b,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.1,
  });
  const createMoonlitWindowTexture = (): THREE.CanvasTexture | null => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext("2d");
    if (ctx === null) return null;

    // Deep nocturnal midnight-indigo sky gradient (dark indigo horizon to deep night zenith)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 768);
    skyGrad.addColorStop(0, "#0a1124");
    skyGrad.addColorStop(0.45, "#121e3a");
    skyGrad.addColorStop(1, "#0d162c");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 768);

    // Soft silver-blue moonlight halo glowing through upper Gothic panes
    const moonGlow = ctx.createRadialGradient(310, 230, 18, 310, 230, 320);
    moonGlow.addColorStop(0, "rgba(182, 208, 244, 0.72)");
    moonGlow.addColorStop(0.28, "rgba(116, 148, 200, 0.42)");
    moonGlow.addColorStop(0.62, "rgba(44, 68, 118, 0.2)");
    moonGlow.addColorStop(1, "rgba(12, 20, 42, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle distant nocturnal starlight pinpoints in the upper sky
    const starRng = AutoMovieEngineRandom.createRandom(
      AutoMovieEngineRandom.deriveSeed("night-margin", "night-sky"),
    );
    let sIdx = 0;
    for (let i = 0; i < 42; ++i) {
      const sx = starRng.float(sIdx++) * 512;
      const sy = starRng.float(sIdx++) * 440;
      const sr = 0.8 + starRng.float(sIdx++) * 1.4;
      const alpha = 0.25 + starRng.float(sIdx++) * 0.45;
      ctx.fillStyle = `rgba(218, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine Gothic leaded diamond lattice across the glazed panes
    ctx.strokeStyle = "rgba(18, 24, 38, 0.42)";
    ctx.lineWidth = 2;
    const step = 48;
    for (let d = -768; d < 1280; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + 512, 768);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d + 512, 0);
      ctx.lineTo(d, 768);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const moonlitWindowTex = createMoonlitWindowTexture();
  if (moonlitWindowTex !== null) ownedTextures.push(moonlitWindowTex);
  const moonlightGlassMat = new THREE.MeshStandardMaterial({
    color: moonlitWindowTex === null ? 0x162442 : 0xffffff,
    map: moonlitWindowTex,
    emissive: 0x6280b2,
    emissiveMap: moonlitWindowTex,
    emissiveIntensity: 0.52,
    roughness: 0.34,
    metalness: 0.08,
  });
  const corridorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf0b56d,
    emissive: 0xd98a3c,
    emissiveIntensity: 0.95,
    roughness: 0.6,
  });
  const velvetRopeMat = new THREE.MeshStandardMaterial({
    color: 0x7b1e26,
    roughness: 0.82,
    metalness: 0.04,
  });
  const shelfBookMats = [0x5d2324, 0x223b2c, 0x1e2d45, 0x6b4b27, 0x4a2f22].map(
    (hex) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.72,
        metalness: 0.06,
      });
      ownedMaterials.push(m);
      return m;
    },
  );
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xd6c79f,
    roughness: 0.84,
    metalness: 0.02,
  });

  ownedMaterials.push(
    stoneFloorMat,
    stoneWallMat,
    stoneTrimMat,
    darkOakMat,
    warmTimberMat,
    brassMat,
    lampShadeMat,
    moonlightGlassMat,
    corridorGlowMat,
    velvetRopeMat,
    pageMat,
  );

  // Canvas-textured gold-tooled leather book-spine blocks for upper bookcase
  // gallery shelves (paired with real AutoMovieArchetypeBook volumes on lower
  // hero shelves so bookcases read richly stocked while staying fast to inspect).
  const createBookRowTexture = (variant: number): THREE.CanvasTexture | null => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx === null) return null;

    ctx.fillStyle = "#1d140e";
    ctx.fillRect(0, 0, 512, 128);

    const rowRng = AutoMovieEngineRandom.createRandom(
      AutoMovieEngineRandom.deriveSeed("night-margin", `bookrow-${variant}`),
    );
    let idx = 0;
    const hexPalette = [
      "#5d2324",
      "#223b2c",
      "#1e2d45",
      "#6b4b27",
      "#4a2f22",
      "#3b3346",
      "#7a684a",
      "#4d1f2a",
    ];
    let x = 2;
    while (x < 508) {
      const w = Math.round(12 + rowRng.float(idx++) * 16);
      if (x + w > 510) break;
      if (rowRng.float(idx++) > 0.08) {
        const h = Math.round(86 + rowRng.float(idx++) * 38);
        const y = 128 - h;
        const color =
          hexPalette[
            Math.floor(rowRng.float(idx++) * hexPalette.length) %
              hexPalette.length
          ]!;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w - 2, h);

        ctx.fillStyle = "rgba(255, 235, 200, 0.12)";
        ctx.fillRect(x + 1, y, 2, h);
        ctx.fillStyle = "rgba(214, 178, 102, 0.55)";
        ctx.fillRect(x + 1, y + 12, w - 4, 2);
        ctx.fillRect(x + 1, y + h - 18, w - 4, 2);
        if (rowRng.float(idx++) > 0.45) {
          ctx.fillRect(x + 2, y + Math.round(h * 0.42), w - 6, 4);
        }
      }
      x += w;
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const bookRowMats: THREE.MeshStandardMaterial[] = [0, 1, 2, 3].map((v) => {
    const tex = createBookRowTexture(v);
    if (tex !== null) ownedTextures.push(tex);
    const mat = new THREE.MeshStandardMaterial({
      color: tex === null ? 0x4a2f22 : 0xffffff,
      map: tex,
      roughness: 0.76,
      metalness: 0.06,
    });
    ownedMaterials.push(mat);
    return mat;
  });

  // 1. Stone flagstone floor (custom architectural shell; 22 mm below nominal y = 0 for clean turn toe-off clearance)
  const floor = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(LIBRARY_LAYOUT.room.width, 0.1, LIBRARY_LAYOUT.room.depth),
      stoneFloorMat,
    ),
    false,
  );
  floor.name = "library.floor";
  floor.position.set(0, -0.072, 0.5);
  root.add(floor);

  // 2. North wall (z = -2.25) split around the tall Gothic mullioned window bay
  const northZ = -2.25;
  const wallH = LIBRARY_LAYOUT.room.height;
  const winCenterX = LIBRARY_LAYOUT.windowCenter.x;
  const winW = 1.85;
  const winSillY = 0.88;
  const winTopY = 4.15;

  const leftNorthW = winCenterX - winW * 0.5 - -4.8;
  const leftNorthWall = track(
    new THREE.Mesh(new THREE.BoxGeometry(leftNorthW, wallH, 0.28), stoneWallMat),
    false,
  );
  leftNorthWall.name = "library.wall.northLeft";
  leftNorthWall.position.set(-4.8 + leftNorthW * 0.5, wallH * 0.5, northZ);
  root.add(leftNorthWall);

  const rightNorthX0 = winCenterX + winW * 0.5;
  const rightNorthW = 4.8 - rightNorthX0;
  const rightNorthWall = track(
    new THREE.Mesh(new THREE.BoxGeometry(rightNorthW, wallH, 0.28), stoneWallMat),
    false,
  );
  rightNorthWall.name = "library.wall.northRight";
  rightNorthWall.position.set(rightNorthX0 + rightNorthW * 0.5, wallH * 0.5, northZ);
  root.add(rightNorthWall);

  // Solid continuous stone lower wall below the Gothic window sill (no doorway recess behind bench)
  const windowApron = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(winW, winSillY, 0.28),
      stoneWallMat,
    ),
    false,
  );
  windowApron.name = "library.wall.windowApron";
  windowApron.position.set(winCenterX, winSillY * 0.5, northZ);
  root.add(windowApron);

  const aboveWinWall = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(winW, wallH - winTopY, 0.28),
      stoneWallMat,
    ),
    false,
  );
  aboveWinWall.name = "library.wall.windowHeader";
  aboveWinWall.position.set(winCenterX, winTopY + (wallH - winTopY) * 0.5, northZ);
  root.add(aboveWinWall);

  // Projecting carved stone sill, outer jambs, and header framing the Gothic mullioned window
  const windowSill = track(
    new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, 0.08, 0.34), stoneTrimMat),
    false,
  );
  windowSill.name = "library.window.sill";
  windowSill.position.set(winCenterX, winSillY + 0.02, northZ + 0.03);
  root.add(windowSill);

  const winSpanH = winTopY - winSillY;
  for (const s of [-1, 1] as const) {
    const jamb = track(
      new THREE.Mesh(new THREE.BoxGeometry(0.09, winSpanH, 0.24), stoneTrimMat),
      false,
    );
    jamb.name = s < 0 ? "library.window.jambLeft" : "library.window.jambRight";
    jamb.position.set(
      winCenterX + s * (winW * 0.5 - 0.02),
      winSillY + winSpanH * 0.5,
      northZ + 0.02,
    );
    root.add(jamb);
  }

  const headTrim = track(
    new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.09, 0.24), stoneTrimMat),
    false,
  );
  headTrim.name = "library.window.headTrim";
  headTrim.position.set(winCenterX, winTopY - 0.02, northZ + 0.02);
  root.add(headTrim);

  // Deep nocturnal midnight-indigo glazed window pane with soft silver moonlight glow
  const glassPane = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(winW - 0.06, winSpanH - 0.06, 0.02),
      moonlightGlassMat,
    ),
    false,
  );
  glassPane.name = "library.window.glass";
  glassPane.position.set(winCenterX, winSillY + winSpanH * 0.5, northZ - 0.08);
  root.add(glassPane);

  // Full-height Gothic stone mullions and transoms (pure library window, no door/handle)
  for (const offset of [-0.52, 0, 0.52]) {
    const mullion = track(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.06, winSpanH - 0.06, 0.11),
        stoneTrimMat,
      ),
    );
    mullion.name = `library.window.mullionV.${offset}`;
    mullion.position.set(
      winCenterX + offset,
      winSillY + winSpanH * 0.5,
      northZ + 0.01,
    );
    root.add(mullion);
  }
  for (const ty of [1.72, 2.52, 3.35]) {
    const transom = track(
      new THREE.Mesh(new THREE.BoxGeometry(winW - 0.04, 0.055, 0.11), stoneTrimMat),
    );
    transom.name = `library.window.transom.${ty}`;
    transom.position.set(winCenterX, ty, northZ + 0.01);
    root.add(transom);
  }

  // West wall (x = -3.7)
  const westWall = track(
    new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, 8.2), stoneWallMat),
    false,
  );
  westWall.name = "library.wall.west";
  westWall.position.set(-3.7, wallH * 0.5, 0.4);
  root.add(westWall);

  // East wall (x = +2.85) with open warm-lit corridor doorway at z = 0.55
  const eastX = LIBRARY_LAYOUT.doorwayThreshold.x;
  const doorCenterZ = LIBRARY_LAYOUT.doorwayThreshold.z;
  const doorW = 1.1;
  const doorH = 2.22;

  const eastNorthLen = doorCenterZ - doorW * 0.5 - -2.35;
  const eastNorthWall = track(
    new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, eastNorthLen), stoneWallMat),
    false,
  );
  eastNorthWall.name = "library.wall.eastNorth";
  eastNorthWall.position.set(eastX, wallH * 0.5, -2.35 + eastNorthLen * 0.5);
  root.add(eastNorthWall);

  const eastSouthZ0 = doorCenterZ + doorW * 0.5;
  const eastSouthLen = 4.6 - eastSouthZ0;
  const eastSouthWall = track(
    new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, eastSouthLen), stoneWallMat),
    false,
  );
  eastSouthWall.name = "library.wall.eastSouth";
  eastSouthWall.position.set(eastX, wallH * 0.5, eastSouthZ0 + eastSouthLen * 0.5);
  root.add(eastSouthWall);

  const doorHeader = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.28, wallH - doorH, doorW),
      stoneWallMat,
    ),
    false,
  );
  doorHeader.name = "library.wall.doorHeader";
  doorHeader.position.set(eastX, doorH + (wallH - doorH) * 0.5, doorCenterZ);
  root.add(doorHeader);

  // Installed AutoMovieArchetypeDoor articulated open 90 deg into the warm corridor
  const doorModel = unwrapArchetype(
    AutoMovieArchetypeDoor.create({
      id: "library.door",
      kind: "hinged",
    }),
    "library.door",
  );
  const doorArchetype = unwrapArchetype(
    doorModel.articulate({ hinge: 90 }),
    "library.door.articulate",
  );
  const builtDoor = mountArchetype(
    doorArchetype,
    "library.door",
    (part) =>
      part.toLowerCase().includes("lever") ||
      part.toLowerCase().includes("handle") ||
      part.toLowerCase().includes("knob")
        ? brassMat
        : darkOakMat,
  );
  builtDoor.object.position.set(eastX, 0, doorCenterZ);
  // Rotate +PI/2 so the door's +Z opening side swings cleanly outward (+X) into the corridor
  builtDoor.object.rotation.y = Math.PI * 0.5;
  root.add(builtDoor.object);

  const corridorBack = track(
    new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.2, 2.2), corridorGlowMat),
    false,
  );
  corridorBack.name = "library.corridor.backdrop";
  corridorBack.position.set(eastX + 1.45, 1.6, doorCenterZ);
  root.add(corridorBack);

  // Overhead Gothic oak ceiling ribs (custom vaulted library ceiling architecture)
  for (const bx of [-2.4, -0.7, 1.0, 2.4]) {
    const beam = track(
      new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 7.2), darkOakMat),
      false,
    );
    beam.name = `library.ceilingBeam.${bx}`;
    beam.position.set(bx, 4.6, 0.3);
    root.add(beam);
  }

  // 3. Towering library bookcases built from installed AutoMovieArchetypeBookcase
  //    (paired lower + upper gallery tiers) stocked with AutoMovieArchetypeBook
  //    volumes on visible shelves and gold-tooled book-spine rows above.
  const placeArchetypeBookcase = (
    id: string,
    x: number,
    y: number,
    z: number,
    yaw: number,
    withHeroBooks: boolean,
  ): void => {
    const bcArchetype = unwrapArchetype(
      AutoMovieArchetypeBookcase.create({ id }),
      id,
    );
    const builtBc = mountArchetype(
      bcArchetype,
      id,
      (part) =>
        part.toLowerCase().includes("shelf") ? warmTimberMat : darkOakMat,
    );
    builtBc.object.position.set(x, y, z);
    builtBc.object.rotation.y = yaw;
    root.add(builtBc.object);

    // Populate the 5 open shelves (AutoMovieArchetypeBookcase 0.80 x 0.28 x 2.02 m)
    const shelfStep = 2.02 / 6;
    for (let s = 0; s < 5; ++s) {
      const shelfY = shelfStep * (s + 1);
      if (withHeroBooks && (s === 2 || s === 3)) {
        // Place genuine AutoMovieArchetypeBook volumes standing upright on hero shelves
        for (let b = 0; b < 3; ++b) {
          const bookModel = unwrapArchetype(
            AutoMovieArchetypeBook.create({
              id: `${id}.heroBook.${s}.${b}`,
            }),
            `${id}.heroBook.${s}.${b}`,
          );
          const coverMat =
            shelfBookMats[(s * 3 + b + Math.floor(rng.float(rngIdx++) * 5)) % shelfBookMats.length]!;
          const builtVol = mountArchetype(
            bookModel,
            `${id}.heroBook.${s}.${b}`,
            (p) =>
              p.toLowerCase().includes("page") || p.toLowerCase().includes("leaf")
                ? pageMat
                : coverMat,
            false,
          );
          builtVol.object.position.set(-0.22 + b * 0.21, shelfY + 0.015, 0.01);
          builtVol.object.rotation.y = (b - 1) * 0.14;
          builtBc.object.add(builtVol.object);
        }
      } else {
        const rowMat =
          bookRowMats[
            Math.floor(rng.float(rngIdx++) * bookRowMats.length) %
              bookRowMats.length
          ]!;
        const rowH = shelfStep - 0.075;
        const bookRow = track(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.72, rowH, 0.18),
            rowMat,
          ),
          false,
        );
        bookRow.name = `${id}.bookRow.${s}`;
        bookRow.position.set(0, shelfY + 0.015 + rowH * 0.5, 0.01);
        builtBc.object.add(bookRow);
      }
    }
  };

  // North wall bookcases (lower + upper gallery tiers left of the Gothic window,
  // positioned cleanly clear of the carved stone window sill left overhang)
  placeArchetypeBookcase("library.bookcase.northA", -3.18, 0, -1.96, 0, true);
  placeArchetypeBookcase("library.bookcase.northA.upper", -3.18, 2.02, -1.96, 0, false);
  placeArchetypeBookcase("library.bookcase.northB", -2.36, 0, -1.96, 0, true);
  placeArchetypeBookcase("library.bookcase.northB.upper", -2.36, 2.02, -1.96, 0, false);
  placeArchetypeBookcase("library.bookcase.northC", -1.54, 0, -1.96, 0, true);
  placeArchetypeBookcase("library.bookcase.northC.upper", -1.54, 2.02, -1.96, 0, false);
  placeArchetypeBookcase("library.bookcase.northD", -0.72, 0, -1.96, 0, false);
  placeArchetypeBookcase("library.bookcase.northD.upper", -0.72, 2.02, -1.96, 0, false);
  // West wall bookcases framing the Restricted Section alcove
  placeArchetypeBookcase("library.bookcase.westA", -3.4, 0, -1.1, Math.PI * 0.5, true);
  placeArchetypeBookcase("library.bookcase.westA.upper", -3.4, 2.02, -1.1, Math.PI * 0.5, false);
  placeArchetypeBookcase("library.bookcase.westB", -3.4, 0, -0.24, Math.PI * 0.5, false);
  placeArchetypeBookcase("library.bookcase.westB.upper", -3.4, 2.02, -0.24, Math.PI * 0.5, false);
  placeArchetypeBookcase("library.bookcase.westC", -3.4, 0, 0.62, Math.PI * 0.5, false);
  // East-north corner bookcase beside the window bay
  placeArchetypeBookcase("library.bookcase.eastNorthA", 2.55, 0, -1.62, -Math.PI * 0.5, true);
  placeArchetypeBookcase("library.bookcase.eastNorthA.upper", 2.55, 2.02, -1.62, -Math.PI * 0.5, false);
  placeArchetypeBookcase("library.bookcase.eastNorthB", 2.55, 0, -0.78, -Math.PI * 0.5, false);

  // 4. Roped Restricted Section boundary built from AutoMovieArchetypeRopeStanchions
  //    placed cleanly clear of west wall bookcases and conservation desk.
  const stanchionsArchetype = unwrapArchetype(
    AutoMovieArchetypeRopeStanchions.create({
      id: "library.restricted",
    }),
    "library.restricted",
  );
  const builtStanchions = mountArchetype(
    stanchionsArchetype,
    "library.restricted",
    (part) => (part.toLowerCase().includes("rope") ? velvetRopeMat : brassMat),
  );
  builtStanchions.object.position.set(-2.35, 0, -0.88);
  builtStanchions.object.rotation.y = -0.86;
  root.add(builtStanchions.object);

  // 5. Standing wooden conservation desk built from AutoMovieArchetypeTable ("counter")
  const desk = LIBRARY_LAYOUT.desk;
  const deskArchetype = unwrapArchetype(
    AutoMovieArchetypeTable.create({
      id: "library.desk",
      kind: "counter",
      length: desk.width,
      depth: desk.depth,
    }),
    "library.desk",
  );
  const builtDesk = mountArchetype(
    deskArchetype,
    "library.desk",
    (part) => (part === "top" ? warmTimberMat : darkOakMat),
  );
  builtDesk.object.position.set(desk.center.x, 0, desk.center.z);
  root.add(builtDesk.object);
  const deskTop = findFirstMesh(builtDesk.object, "top");

  // Warm amber desk lamp built from AutoMovieArchetypeLight ("tableLamp"),
  // positioned on the west (-X) end of the desk so it casts rich warm amber
  // across the manuscript and faces without occluding Rowan's east-end gesture.
  const lampArchetype = unwrapArchetype(
    AutoMovieArchetypeLight.create({
      id: "library.desk.lamp",
      kind: "tableLamp",
    }),
    "library.desk.lamp",
  );
  const builtLamp = mountArchetype(
    lampArchetype,
    "library.desk.lamp",
    (part) => (part.toLowerCase().includes("shade") ? lampShadeMat : brassMat),
  );
  const lampWorldX = desk.center.x - desk.width * 0.34;
  const lampWorldZ = desk.center.z - 0.1;
  builtLamp.object.position.set(lampWorldX, desk.height, lampWorldZ);
  root.add(builtLamp.object);

  // 6. Timber window bench built from AutoMovieArchetypeSeat ("bench", 2 places)
  const bench = LIBRARY_LAYOUT.bench;
  const benchArchetype = unwrapArchetype(
    AutoMovieArchetypeSeat.create({
      id: "library.bench",
      kind: "bench",
      places: 2,
      seatHeight: bench.seatHeight,
      seatDepth: bench.depth,
    }),
    "library.bench",
  );
  const builtBench = mountArchetype(
    benchArchetype,
    "library.bench",
    (part) => (part === "seat" ? warmTimberMat : darkOakMat),
  );
  builtBench.object.position.set(bench.center.x, 0, bench.center.z);
  root.add(builtBench.object);
  const benchTop = findFirstMesh(builtBench.object, "seat");

  // 7. Flat wooden side table built from AutoMovieArchetypeTable ("pupilDesk", height30)
  const sideTable = LIBRARY_LAYOUT.sideTable;
  const sideTableArchetype = unwrapArchetype(
    AutoMovieArchetypeTable.create({
      id: "library.sideTable",
      kind: "pupilDesk",
      size: "height30",
    }),
    "library.sideTable",
  );
  const builtSideTable = mountArchetype(
    sideTableArchetype,
    "library.sideTable",
    (part) => (part === "top" ? warmTimberMat : darkOakMat),
  );
  builtSideTable.object.position.set(sideTable.center.x, 0, sideTable.center.z);
  root.add(builtSideTable.object);
  const sideTableTop = findFirstMesh(builtSideTable.object, "top");

  // Bind the entire static set as one rigid assembly so architectural seams
  // never report spurious self-collisions.
  AutoMovieRenderCollisionSource.bindAssembly(root, staticMeshes);

  // 8. Cinema lighting: distinct warm-amber brass desk lamp & golden corridor
  // spill contrasted against cool silver-blue moonlight pouring through the
  // Gothic window bay.
  const ambientHemi = new THREE.HemisphereLight(0x6484bc, 0x201812, 0.48);
  ambientHemi.name = "library.light.ambient";
  root.add(ambientHemi);

  // Warm amber key anchored at the AutoMovieArchetypeLight tableLamp emitter
  const lampEmitter = lampArchetype.affordance("light").frame.translation;
  const deskLampLight = new THREE.PointLight(0xff9636, 6.4, 4.6, 1.75);
  deskLampLight.name = "library.light.deskLamp";
  deskLampLight.position.set(
    lampWorldX + lampEmitter.x,
    desk.height + lampEmitter.y + 0.14,
    lampWorldZ + lampEmitter.z + 0.12,
  );
  deskLampLight.castShadow = true;
  deskLampLight.shadow.mapSize.set(1024, 1024);
  deskLampLight.shadow.bias = -0.0005;
  root.add(deskLampLight);

  // Focused warm amber face fill over the conservation desk so both faces and silver badges gleam cleanly
  const deskFaceFill = new THREE.PointLight(0xffb562, 1.85, 3.4, 1.75);
  deskFaceFill.name = "library.light.deskFaceFill";
  deskFaceFill.position.set(desk.center.x + 0.18, 1.78, desk.center.z + 0.72);
  root.add(deskFaceFill);

  // Warm golden corridor spill pouring through the open east doorway onto the aisle
  const corridorLight = new THREE.SpotLight(
    0xff9e40,
    11.5,
    6.2,
    Math.PI * 0.32,
    0.62,
    1.45,
  );
  corridorLight.name = "library.light.corridor";
  corridorLight.position.set(eastX + 0.85, 2.08, doorCenterZ);
  corridorLight.target.position.set(0.65, 0.0, doorCenterZ - 0.1);
  root.add(corridorLight, corridorLight.target);

  // Cool silver-blue moonlight streaming through the Gothic mullioned window
  // onto the timber bench, stone flagstones, side table, and seated faces.
  const moonKey = new THREE.DirectionalLight(0x7eb6ff, 2.65);
  moonKey.name = "library.light.moonKey";
  moonKey.position.set(winCenterX + 0.35, 3.7, northZ - 2.4);
  moonKey.target.position.set(winCenterX - 0.05, 0.4, -0.35);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(1024, 1024);
  moonKey.shadow.camera.left = -4.2;
  moonKey.shadow.camera.right = 4.2;
  moonKey.shadow.camera.top = 3.8;
  moonKey.shadow.camera.bottom = -2.0;
  moonKey.shadow.bias = -0.0005;
  root.add(moonKey, moonKey.target);

  // Crisp cool silver-blue bounce right in the window bay so seated expressions & smiles glow clearly
  const windowBounce = new THREE.PointLight(0x88bfff, 3.0, 4.0, 1.65);
  windowBounce.name = "library.light.windowBounce";
  windowBounce.position.set(winCenterX, 1.56, -0.68);
  root.add(windowBounce);

  return {
    root,
    floor,
    benchTop,
    deskTop,
    sideTableTop,
    dispose(): void {
      for (const geo of ownedGeometries) geo.dispose();
      for (const mat of ownedMaterials) mat.dispose();
      for (const tex of ownedTextures) tex.dispose();
    },
  };
}
