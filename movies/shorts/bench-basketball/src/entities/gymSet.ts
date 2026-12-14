import {
  AutoMovieArchetypeBasketballHoop,
  AutoMovieArchetypeSeat,
  AutoMovieArchetypeTable,
} from "@automovie/archetypes";
import type { IAutoMovieModel } from "@automovie/interface";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderPreparedModel,
  type IAutoMovieRenderModelInstance,
  type IAutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

import {
  COURT_GEOMETRY,
  ONE_STEP_TIMING,
  readScoreboardState,
  type IScoreboardState,
} from "../laws/courtLayout";

/** Mounted Shohoku High School gym set, `@automovie/archetypes` hoop/bench/table, and live scoreboard/LED. */
export interface IGymSetVisual {
  readonly root: THREE.Group;
  /** Exact world position of the `@automovie/archetypes` rim opening center. */
  readonly rimCenterWorld: THREE.Vector3;
  /** Update scoreboard clock/score, crimson backboard LED border, and nylon net whip at film second `t`. */
  updateAt(filmSeconds: number): void;
  dispose(): void;
}

interface IPreparedArchetypeEntry {
  readonly prepared: IAutoMovieRenderPreparedModel;
  readonly instance: IAutoMovieRenderModelInstance;
}

/** Paint crisp warm Japanese high-school maple hardwood floor texture. */
function createHardwoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx !== null) {
    ctx.fillStyle = "#c88d52";
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 16;
    const plankW = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const x = i * plankW;
      const tones = ["#c88e50", "#be8145", "#d1985c", "#c38649", "#cb9155"];
      const joints = [0, 140 + ((i * 73) % 180), 340 + ((i * 41) % 140), 512];
      for (let j = 0; j < joints.length - 1; j++) {
        ctx.fillStyle = tones[(i + j * 2) % tones.length]!;
        ctx.fillRect(x, joints[j]!, plankW - 1, joints[j + 1]! - joints[j]! - 1);
      }
      ctx.fillStyle = "rgba(74, 42, 16, 0.22)";
      ctx.fillRect(x + plankW - 1, 0, 1, 512);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 10);
  tex.needsUpdate = true;
  return tex;
}

/** Paint the gym scoreboard (`4쿼터  북산 58  10.0  59 상대`) onto a shared high-contrast canvas. */
function drawScoreboardCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: IScoreboardState,
): void {
  // Deep matte slate scoreboard cabinet
  ctx.fillStyle = "#121822";
  ctx.fillRect(0, 0, width, height);

  // Outer brass-grey metallic bezel
  ctx.strokeStyle = state.buzzerLit ? "#ff2a2a" : "#445268";
  ctx.lineWidth = state.buzzerLit ? 14 : 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Top header bar: "4쿼터"
  ctx.fillStyle = "#1d2738";
  ctx.fillRect(22, 20, width - 44, 58);
  ctx.fillStyle = "#f2c94c";
  ctx.font = "bold 40px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${state.quarter}쿼터`, width / 2, 50);

  // Team labels
  ctx.font = "bold 48px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.fillStyle = "#ff5a4f";
  ctx.fillText("북산", width * 0.2, 128);
  ctx.fillStyle = "#7fb4ff";
  ctx.fillText("상대", width * 0.8, 128);

  // Score digit boxes
  ctx.fillStyle = "#080b10";
  ctx.fillRect(46, 164, 240, 152);
  ctx.fillRect(width - 286, 164, 240, 152);
  ctx.fillRect(width / 2 - 150, 120, 300, 196);

  // Highlight borders for buzzer (`0.0`) or winning score flip (`60`)
  if (state.buzzerLit) {
    ctx.strokeStyle = "#ff2b2b";
    ctx.lineWidth = 8;
    ctx.strokeRect(width / 2 - 150, 120, 300, 196);
  }
  if (state.scoreHighlighted) {
    ctx.strokeStyle = "#ffca3a";
    ctx.lineWidth = 8;
    ctx.strokeRect(46, 164, 240, 152);
  }

  // Digital numbers
  ctx.font = "bold 124px 'Consolas', 'Courier New', monospace";
  ctx.fillStyle = state.scoreHighlighted ? "#ffdd4a" : "#ff4438";
  ctx.fillText(String(state.shohokuScore), 166, 248);

  ctx.fillStyle = "#ff9933";
  ctx.fillText(String(state.opponentScore), width - 166, 248);

  ctx.font = "bold 132px 'Consolas', 'Courier New', monospace";
  ctx.fillStyle = state.buzzerLit ? "#ff2929" : "#ffe169";
  ctx.fillText(state.clockText, width / 2, 226);

  // Handwritten paper sign taped beneath: "연습 경기"
  ctx.fillStyle = "#f4efe1";
  ctx.fillRect(width / 2 - 190, height - 86, 380, 68);
  ctx.strokeStyle = "#b8ae96";
  ctx.lineWidth = 3;
  ctx.strokeRect(width / 2 - 190, height - 86, 380, 68);
  // Masking tape strips at top corners
  ctx.fillStyle = "#ded5bc";
  ctx.fillRect(width / 2 - 180, height - 92, 46, 16);
  ctx.fillRect(width / 2 + 134, height - 92, 46, 16);

  ctx.fillStyle = "#1d222b";
  ctx.font = "bold 40px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.fillText("연습 경기", width / 2, height - 50);
}

/** Build the crisp court line geometry on the hardwood surface (`y = 0.004 m`). */
function buildCourtMarkings(
  lineMaterial: THREE.MeshBasicMaterial,
  paintMaterial: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.name = "court.markings";
  const lineY = 0.005;
  const lineWidth = 0.055;

  const addBar = (w: number, d: number, x: number, z: number): void => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, lineY, z);
    group.add(mesh);
  };

  // Warm crimson-tinted Shohoku paint key (`x ∈ [-2.45, +2.45]`, `z ∈ [1.20, 7.00]`)
  const paintDepth = COURT_GEOMETRY.baselineZ - COURT_GEOMETRY.freeThrowZ;
  const paintMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_GEOMETRY.paintHalfWidth * 2, paintDepth),
    paintMaterial,
  );
  paintMesh.rotation.x = -Math.PI / 2;
  paintMesh.position.set(
    0,
    0.002,
    (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.freeThrowZ) / 2,
  );
  paintMesh.receiveShadow = true;
  group.add(paintMesh);

  // Outer boundaries (baseline + sidelines + half-court line)
  const courtDepth = COURT_GEOMETRY.baselineZ - COURT_GEOMETRY.halfCourtZ;
  const midZ = (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.halfCourtZ) / 2;
  addBar(COURT_GEOMETRY.halfWidth * 2 + lineWidth, lineWidth, 0, COURT_GEOMETRY.baselineZ);
  addBar(COURT_GEOMETRY.halfWidth * 2 + lineWidth, lineWidth, 0, COURT_GEOMETRY.halfCourtZ);
  addBar(lineWidth, courtDepth, -COURT_GEOMETRY.halfWidth, midZ);
  addBar(lineWidth, courtDepth, COURT_GEOMETRY.halfWidth, midZ);

  // Paint key boundary lines
  addBar(COURT_GEOMETRY.paintHalfWidth * 2 + lineWidth, lineWidth, 0, COURT_GEOMETRY.freeThrowZ);
  addBar(lineWidth, paintDepth, -COURT_GEOMETRY.paintHalfWidth, (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.freeThrowZ) / 2);
  addBar(lineWidth, paintDepth, COURT_GEOMETRY.paintHalfWidth, (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.freeThrowZ) / 2);

  // Low-block hash marks on paint sides (visually anchors the left & right blocks!)
  for (const side of [-1, 1] as const) {
    const hx = side * (COURT_GEOMETRY.paintHalfWidth + 0.14);
    for (const hz of [4.85, 3.95, 3.05, 2.15]) {
      addBar(0.24, 0.08, hx, hz);
    }
  }

  // Free-throw circle (`radius = 1.80 m`)
  const ftRing = new THREE.Mesh(
    new THREE.RingGeometry(
      COURT_GEOMETRY.freeThrowRadius - lineWidth * 0.5,
      COURT_GEOMETRY.freeThrowRadius + lineWidth * 0.5,
      48,
    ),
    lineMaterial,
  );
  ftRing.rotation.x = -Math.PI / 2;
  ftRing.position.set(0, lineY, COURT_GEOMETRY.freeThrowZ);
  group.add(ftRing);

  // Restricted area arc under rim (`radius = 1.25 m`)
  const restrictedArc = new THREE.Mesh(
    new THREE.RingGeometry(1.22, 1.275, 32, 1, 0, Math.PI),
    lineMaterial,
  );
  restrictedArc.rotation.x = -Math.PI / 2;
  restrictedArc.position.set(0, lineY, COURT_GEOMETRY.rimZ);
  group.add(restrictedArc);

  // 3-point arc (`radius = 6.25 m` centered at rim) + straight corner lines
  const cornerX = 6.25;
  const threeArc = new THREE.Mesh(
    new THREE.RingGeometry(
      COURT_GEOMETRY.threePointRadius - lineWidth * 0.5,
      COURT_GEOMETRY.threePointRadius + lineWidth * 0.5,
      64,
      1,
      0,
      Math.PI,
    ),
    lineMaterial,
  );
  threeArc.rotation.x = -Math.PI / 2;
  threeArc.position.set(0, lineY, COURT_GEOMETRY.rimZ);
  group.add(threeArc);
  const cornerLen = COURT_GEOMETRY.baselineZ - COURT_GEOMETRY.rimZ;
  addBar(lineWidth, cornerLen, -cornerX, (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.rimZ) / 2);
  addBar(lineWidth, cornerLen, cornerX, (COURT_GEOMETRY.baselineZ + COURT_GEOMETRY.rimZ) / 2);

  // Center circle semicircle at half-court
  const centerCircle = new THREE.Mesh(
    new THREE.RingGeometry(1.77, 1.83, 48, 1, Math.PI, Math.PI),
    lineMaterial,
  );
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(0, lineY, COURT_GEOMETRY.halfCourtZ);
  group.add(centerCircle);

  return group;
}

/** Build the procedural crimson backboard LED frame that flashes bright red at `0.0`. */
function buildBackboardLedBorder(
  width: number,
  height: number,
  bottomY: number,
  frontZ: number,
): {
  readonly group: THREE.Group;
  readonly material: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  group.name = "backboard.crimsonLedBorder";
  const material = new THREE.MeshStandardMaterial({
    color: 0x3b1214,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
    roughness: 0.35,
    metalness: 0.25,
  });
  const barThickness = 0.055;
  const barDepth = 0.045;
  const centerY = bottomY + height / 2;
  const z = frontZ - 0.008;

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(width + barThickness * 2, barThickness, barDepth),
    material,
  );
  top.position.set(0, bottomY + height + barThickness * 0.5, z);
  const bottom = new THREE.Mesh(
    new THREE.BoxGeometry(width + barThickness * 2, barThickness, barDepth),
    material,
  );
  bottom.position.set(0, bottomY - barThickness * 0.5, z);
  const left = new THREE.Mesh(
    new THREE.BoxGeometry(barThickness, height, barDepth),
    material,
  );
  left.position.set(-width / 2 - barThickness * 0.5, centerY, z);
  const right = new THREE.Mesh(
    new THREE.BoxGeometry(barThickness, height, barDepth),
    material,
  );
  right.position.set(width / 2 + barThickness * 0.5, centerY, z);

  // Crisp inner red shooter's square on backboard face (`0.59 m x 0.45 m`)
  const sqMat = new THREE.MeshBasicMaterial({ color: 0xcc2929 });
  const sqW = 0.59;
  const sqH = 0.45;
  const sqBottom = COURT_GEOMETRY.rimHeight - 0.02;
  const sqBar = 0.032;
  const sqZ = frontZ - 0.004;
  const sqParts = [
    [sqW, sqBar, 0, sqBottom + sqH],
    [sqW, sqBar, 0, sqBottom],
    [sqBar, sqH, -sqW / 2, sqBottom + sqH / 2],
    [sqBar, sqH, sqW / 2, sqBottom + sqH / 2],
  ] as const;
  for (const [w, h, sx, sy] of sqParts) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sqMat);
    m.rotation.y = Math.PI; // Face -Z toward the court
    m.position.set(sx, sy, sqZ);
    group.add(m);
  }

  group.add(top, bottom, left, right);
  return { group, material };
}

/** Build a lightweight procedural white nylon net hanging under the `@automovie/archetypes` rim. */
function buildHangingNet(rimCenter: THREE.Vector3): THREE.Group {
  const net = new THREE.Group();
  net.name = "hoop.nylonNet";
  net.position.copy(rimCenter);

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f2,
    roughness: 0.78,
    metalness: 0.0,
    wireframe: true,
  });
  const coneGeo = new THREE.CylinderGeometry(
    COURT_GEOMETRY.rimRadius * 0.96,
    COURT_GEOMETRY.rimRadius * 0.54,
    0.44,
    12,
    5,
    true,
  );
  const mesh = new THREE.Mesh(coneGeo, cordMat);
  mesh.position.y = -0.22;
  net.add(mesh);
  return net;
}

/**
 * Create the complete Shohoku High School gym environment:
 * - Procedural warm maple hardwood floor, FIBA court lines, sunlit high-window gym room,
 *   synchronized scoreboards (`4쿼터 북산 58 10.0 59 상대` + `연습 경기` -> `60 0.0 59`),
 *   and crimson backboard LED border.
 * - 100% `@automovie/archetypes` basketball hoop (`AutoMovieArchetypeBasketballHoop`),
 *   Shohoku bench (`AutoMovieArchetypeSeat` `kind: "bench"`), and scorer's table (`AutoMovieArchetypeTable`).
 */
export function createGymSetVisual(): IGymSetVisual {
  const root = new THREE.Group();
  root.name = "set.shohokuGym";

  const archetypes: IPreparedArchetypeEntry[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const mountArchetype = (
    model: IAutoMovieModel,
    name: string,
    position: THREE.Vector3,
    rotationY: number,
  ): THREE.Group => {
    const prepared = AutoMovieRenderPreparedModel.prepare(model);
    const instance = prepared.instantiate();
    archetypes.push({ prepared, instance });
    const wrapper = new THREE.Group();
    wrapper.name = name;
    wrapper.position.copy(position);
    wrapper.rotation.y = rotationY;
    wrapper.add(instance.model.object);
    const parts: THREE.Object3D[] = [];
    wrapper.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        parts.push(child);
      }
    });
    wrapper.updateMatrixWorld(true);
    AutoMovieRenderCollisionSource.bindAssembly(wrapper, parts);
    root.add(wrapper);
    return wrapper;
  };

  // 1. Hardwood floor & court markings
  const woodTex =
    typeof document !== "undefined" ? createHardwoodTexture() : null;
  if (woodTex !== null) disposableTextures.push(woodTex);
  const floorMat = new THREE.MeshStandardMaterial({
    color: woodTex !== null ? 0xffffff : 0xc88d52,
    map: woodTex,
    roughness: 0.44,
    metalness: 0.05,
  });
  const floorW = COURT_GEOMETRY.wallHalfWidth * 2;
  const floorD = COURT_GEOMETRY.endWallZ - COURT_GEOMETRY.backWallZ;
  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(floorW, floorD),
    floorMat,
  );
  floorMesh.name = "gym.hardwoodFloor";
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(
    0,
    0,
    (COURT_GEOMETRY.endWallZ + COURT_GEOMETRY.backWallZ) / 2,
  );
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf7f5ef });
  const paintMat = new THREE.MeshStandardMaterial({
    color: 0xa63932,
    roughness: 0.48,
    metalness: 0.04,
  });
  root.add(buildCourtMarkings(lineMat, paintMat));

  // 2. High-school gym walls, warm wood wainscoting, upper clerestory sunlit windows, ceiling beams
  const lowerWallMat = new THREE.MeshStandardMaterial({
    color: 0xb78b5e, // Warm gym timber wainscoting
    roughness: 0.72,
    metalness: 0.02,
  });
  const upperWallMat = new THREE.MeshStandardMaterial({
    color: 0xe6e0d2, // Bright warm cream plaster gym upper wall
    roughness: 0.85,
    metalness: 0.0,
  });
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: new THREE.Color(0xfff4d8),
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0xd9d4c9,
    roughness: 0.9,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x5c6470,
    roughness: 0.65,
    metalness: 0.3,
  });

  const wallHeight = COURT_GEOMETRY.ceilingHeight;
  const wainscotH = 2.6;
  const upperH = wallHeight - wainscotH;
  const midZ = (COURT_GEOMETRY.endWallZ + COURT_GEOMETRY.backWallZ) / 2;

  const addWall = (
    name: string,
    w: number,
    x: number,
    z: number,
    rotY: number,
  ): void => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const lower = new THREE.Mesh(
      new THREE.PlaneGeometry(w, wainscotH),
      lowerWallMat,
    );
    lower.position.y = wainscotH / 2;
    lower.receiveShadow = true;
    const upper = new THREE.Mesh(
      new THREE.PlaneGeometry(w, upperH),
      upperWallMat,
    );
    upper.position.y = wainscotH + upperH / 2;
    upper.receiveShadow = true;
    g.add(lower, upper);
    root.add(g);
  };

  // End wall behind hoop (`z = +9.6`), back wall (`z = -11.5`), +X bench wall, -X far wall
  addWall("gym.wall.end", floorW, 0, COURT_GEOMETRY.endWallZ, Math.PI);
  addWall("gym.wall.back", floorW, 0, COURT_GEOMETRY.backWallZ, 0);
  addWall(
    "gym.wall.sidelineBench",
    floorD,
    COURT_GEOMETRY.wallHalfWidth,
    midZ,
    -Math.PI / 2,
  );
  addWall(
    "gym.wall.sidelineFar",
    floorD,
    -COURT_GEOMETRY.wallHalfWidth,
    midZ,
    Math.PI / 2,
  );

  // High clerestory daytime windows along both side walls
  for (const side of [-1, 1] as const) {
    for (let wz = -7.5; wz <= 6.5; wz += 3.5) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 1.55),
        windowGlassMat,
      );
      win.position.set(side * (COURT_GEOMETRY.wallHalfWidth - 0.05), 6.25, wz);
      win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      root.add(win);
    }
  }

  // Ceiling & steel roof trusses with glowing fluorescent panels
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(floorW, floorD),
    ceilingMat,
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, wallHeight, midZ);
  root.add(ceiling);

  const fixtureMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfffaf0),
    emissiveIntensity: 1.4,
  });
  for (let bz = -8; bz <= 8; bz += 4) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(floorW, 0.24, 0.22),
      beamMat,
    );
    beam.position.set(0, wallHeight - 0.14, bz);
    root.add(beam);
    for (const fx of [-4.5, 0, 4.5]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.08, 0.42),
        fixtureMat,
      );
      panel.position.set(fx, wallHeight - 0.3, bz);
      root.add(panel);
    }
  }

  // 3. `@automovie/archetypes` Basketball Hoop (backboard faces `-Z` at `z = 5.80 m`)
  const hoopBuilt = AutoMovieArchetypeBasketballHoop.create({
    id: "shohoku-hoop",
    height: COURT_GEOMETRY.rimHeight,
  });
  if (!hoopBuilt.success) {
    throw new Error(
      `Failed to construct basketball hoop archetype: ${JSON.stringify(hoopBuilt.errors)}`,
    );
  }
  const hoopModel = hoopBuilt.value;
  mountArchetype(
    hoopModel,
    "prop.basketballHoop",
    new THREE.Vector3(0, 0, COURT_GEOMETRY.backboardZ),
    Math.PI,
  );

  // Structural steel wall-mount brace connecting the archetype backboard to the gym end wall
  const braceMat = new THREE.MeshStandardMaterial({
    color: 0x3b4450,
    roughness: 0.45,
    metalness: 0.65,
  });
  const braceLen = COURT_GEOMETRY.endWallZ - COURT_GEOMETRY.backboardZ - 0.08;
  for (const bx of [-0.55, 0.55]) {
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.11, braceLen),
      braceMat,
    );
    strut.position.set(
      bx,
      3.42,
      COURT_GEOMETRY.backboardZ + 0.08 + braceLen / 2,
    );
    strut.castShadow = true;
    root.add(strut);
  }
  const padMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x8f1f24, roughness: 0.72 }),
  );
  padMesh.position.set(0, 1.15, COURT_GEOMETRY.endWallZ - 0.35);
  padMesh.castShadow = true;
  padMesh.receiveShadow = true;
  root.add(padMesh);

  // Derive exact world rim center & backboard dimensions from the archetype affordances
  const rimAff = hoopModel.affordance("rimOpening");
  const boardAff = hoopModel.affordance("board");
  const rimCenterWorld = new THREE.Vector3(
    -rimAff.frame.translation.x,
    rimAff.frame.translation.y,
    COURT_GEOMETRY.backboardZ - rimAff.frame.translation.z,
  );
  const boardWidth = boardAff.width ?? 1.8;
  const boardHeight = boardAff.depth ?? 1.05;
  const boardBottom = boardAff.frame.translation.y - boardHeight / 2;

  const { group: ledBorder, material: ledMaterial } = buildBackboardLedBorder(
    boardWidth,
    boardHeight,
    boardBottom,
    COURT_GEOMETRY.backboardZ,
  );
  root.add(ledBorder);

  // Dedicated crimson point light near backboard that turns on ONLY at buzzer `0.0`
  const buzzerGlowLight = new THREE.PointLight(0xff2222, 0, 5.5, 1.8);
  buzzerGlowLight.position.set(0, 3.4, COURT_GEOMETRY.backboardZ - 0.35);
  root.add(buzzerGlowLight);

  const nylonNet = buildHangingNet(rimCenterWorld);
  root.add(nylonNet);

  // 4. `@automovie/archetypes` Shohoku Bench & Scorer's Table on `+X` sideline
  const benchBuilt = AutoMovieArchetypeSeat.create({
    id: "shohoku-bench",
    kind: "backlessBench",
    places: 4,
    seatHeight: 0.45,
    seatDepth: 0.55,
  });
  if (!benchBuilt.success) {
    throw new Error(
      `Failed to construct bench archetype: ${JSON.stringify(benchBuilt.errors)}`,
    );
  }
  mountArchetype(
    benchBuilt.value,
    "prop.shohokuBench",
    new THREE.Vector3(COURT_GEOMETRY.benchX, 0, 1.85),
    -Math.PI / 2, // Seat faces `-X` toward the court!
  );

  const tableBuilt = AutoMovieArchetypeTable.create({
    id: "scorers-table",
    kind: "dining",
  });
  if (!tableBuilt.success) {
    throw new Error(
      `Failed to construct scorer's table archetype: ${JSON.stringify(tableBuilt.errors)}`,
    );
  }
  mountArchetype(
    tableBuilt.value,
    "prop.scorersTable",
    new THREE.Vector3(COURT_GEOMETRY.scorerTableX, 0, -1.65),
    -Math.PI / 2,
  );

  // 5. Dynamic Synchronized Scoreboards (`4쿼터  북산 58  10.0  59 상대` + `연습 경기`)
  let scoreCanvas: HTMLCanvasElement | null = null;
  let scoreCtx: CanvasRenderingContext2D | null = null;
  let scoreTex: THREE.CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    scoreCanvas = document.createElement("canvas");
    scoreCanvas.width = 1024;
    scoreCanvas.height = 440;
    scoreCtx = scoreCanvas.getContext("2d");
    if (scoreCtx !== null) {
      drawScoreboardCanvas(scoreCtx, 1024, 440, readScoreboardState(0));
    }
    scoreTex = new THREE.CanvasTexture(scoreCanvas);
    scoreTex.colorSpace = THREE.SRGBColorSpace;
    scoreTex.needsUpdate = true;
    disposableTextures.push(scoreTex);
  }
  const scoreMat = new THREE.MeshStandardMaterial({
    color: scoreTex !== null ? 0xffffff : 0x161d29,
    map: scoreTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: scoreTex,
    emissiveIntensity: 0.65,
    roughness: 0.35,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x1a202c,
    roughness: 0.6,
    metalness: 0.3,
  });

  const mountScoreboard = (
    name: string,
    pos: { x: number; y: number; z: number },
    rotY: number,
    width: number,
    height: number,
  ): void => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(pos.x, pos.y, pos.z);
    g.rotation.y = rotY;
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.18),
      cabinetMat,
    );
    housing.position.z = -0.1;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      scoreMat,
    );
    g.add(housing, face);
    root.add(g);
  };

  // Main sideline-wall scoreboard above bench/scorer's table facing `-X` into the court
  mountScoreboard(
    "gym.scoreboard.sideline",
    COURT_GEOMETRY.scoreboardPos,
    -Math.PI / 2,
    4.6,
    1.98,
  );
  // Synchronized end-wall scoreboard above left baseline (`+X, +Z`) so court-axis views & hero rim-under two-shot frame it clearly!
  mountScoreboard(
    "gym.scoreboard.endWall",
    COURT_GEOMETRY.endWallScoreboardPos,
    Math.PI,
    4.4,
    1.9,
  );

  let lastScoreKey = "";
  const updateAt = (filmSeconds: number): void => {
    const state = readScoreboardState(filmSeconds);
    const key = `${state.shohokuScore}-${state.opponentScore}-${state.clockText}-${state.buzzerLit ? 1 : 0}`;
    if (key !== lastScoreKey && scoreCtx !== null && scoreTex !== null) {
      lastScoreKey = key;
      drawScoreboardCanvas(scoreCtx, 1024, 440, state);
      scoreTex.needsUpdate = true;
    }

    // Crimson backboard LED border flashes vivid bright red at `0.0` (`t >= 10.0 s`)
    if (state.buzzerLit) {
      const pulse = 1.0 + 0.18 * Math.sin((filmSeconds - ONE_STEP_TIMING.buzzerAt) * 14);
      ledMaterial.color.setHex(0xff2222);
      ledMaterial.emissive.setHex(0xff1414);
      ledMaterial.emissiveIntensity = 3.2 * pulse;
      buzzerGlowLight.intensity = 3.8 * pulse;
    } else {
      ledMaterial.color.setHex(0x3a181a);
      ledMaterial.emissive.setHex(0x000000);
      ledMaterial.emissiveIntensity = 0;
      buzzerGlowLight.intensity = 0;
    }

    // Dynamic net whip on clean swish (`10.72 -> 11.45 s`)
    const swishElapsed = filmSeconds - (ONE_STEP_TIMING.swishAt - 0.08);
    if (swishElapsed > 0 && swishElapsed < 0.9) {
      const env = Math.exp(-swishElapsed * 4.5);
      const wave = Math.sin(swishElapsed * 22);
      nylonNet.scale.set(1 + 0.24 * env * Math.abs(wave), 1 - 0.18 * env * Math.max(0, wave), 1 + 0.24 * env * Math.abs(wave));
      nylonNet.rotation.z = 0.16 * env * wave;
      nylonNet.rotation.x = -0.12 * env * Math.cos(swishElapsed * 18);
    } else {
      nylonNet.scale.set(1, 1, 1);
      nylonNet.rotation.set(0, 0, 0);
    }
  };

  updateAt(0);

  return {
    root,
    rimCenterWorld,
    updateAt,
    dispose(): void {
      for (const a of archetypes) {
        a.instance.dispose();
        a.prepared.dispose(true);
      }
      for (const tex of disposableTextures) {
        tex.dispose();
      }
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            for (const m of obj.material) m.dispose();
          } else {
            obj.material.dispose();
          }
        }
      });
      root.clear();
    },
  };
}
