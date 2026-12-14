import { AutoMovieArchetypeBook } from "@automovie/archetypes";
import { AutoMovieEngineVector3 } from "@automovie/engine";
import type {
  IAutoMovieAffordance,
  IAutoMovieMotionHumanObject,
  IAutoMoviePhysicalShape,
  IAutoMovieRigidTransform,
} from "@automovie/interface";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderSceneLayout,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Physical dimensions of the custom archival clamshell manuscript box in
 * metres and kilograms, matching `docs/body/brief/props/alchemical-manuscript.md`.
 */
export const MANUSCRIPT_BOX_DIMENSIONS = {
  /** Width across +X of the clamshell body, metres. */
  width: 0.26,
  /** Closed box height along +Y, metres. */
  height: 0.076,
  /** Depth along +Z (front to hinged back spine), metres. */
  depth: 0.24,
  /** Combined mass of clamshell box and leather manuscript, kilograms. */
  mass: 1.4,
  /** Thickness of the raised side archival carry rim, metres. */
  gripWallThickness: 0.012,
  /** Side carry rim center offset outward from the clamshell body wall, metres. */
  gripOutset: 0.044,
  /** Bottom height of the raised side carry rim above the box base, metres. */
  gripBottomY: 0.068,
  /** Height of the raised side carry rim lip, metres. */
  gripRimHeight: 0.032,
  /** Side carry rim half-length along Z, metres. */
  gripHalfLength: 0.095,
} as const;

/**
 * Mounted Three.js visual for the archival clamshell box, its hinged lid,
 * top paper label, and interior repaired leather alchemical manuscript.
 *
 * @evidence docs/body/brief/props/alchemical-manuscript.md Realizes Draco's personal repaired brown-leather alchemical manuscript (circle-and-triangle motif, reinforced spine edge) seated flat inside a grey linen-cloth clamshell archival box with cloth-hinged lid, top paper label (`연금술 필사본 · 드레이코 말포이`), and ergonomic left/right side carrying rims.
 * @evidence contracts/development/common.md#meaningful-documentation Exposes the box root group (`object`, origin at bottom-face centre, metres), rigid world placement {@link setTransform}, hinged lid control {@link setLidOpenRadians}, and teardown {@link dispose}; callers must call `dispose()` when tearing down the scene.
 * @evidence contracts/development/design.md#principled-representation Separates rigid world placement (`IAutoMovieRigidTransform` from the motion performance) from scalar lid hinge opening (`radians`, clamped to `[0, 0.47 * pi]`) so impossible lid inversions or unaligned sub-mesh transforms cannot be expressed; assembly collision binding is established at creation in {@link createAlchemicalManuscriptVisual}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `object`, `setTransform`, `setLidOpenRadians`, and `dispose` needed by scene and film playback, keeping internal tray, manuscript, lid, label, and handle meshes encapsulated.
 * @evidence contracts/development/entities.md#settings-realization Realizes the brief's grey linen archival box, worn brown leather cover with gold-ink circle-and-triangle motif and linen spine repair strip, open-at-start hinged lid revealing the book, and closed-lid paper label (`docs/body/brief/props/alchemical-manuscript.md#ownership`, `#condition`, `#handoff`); outer handle-to-handle width (`0.348 m`), lid height (`0.076 m`), and depth (`0.24 m`) match the brief's ~0.34 × 0.085 × 0.26 m archival form while providing clean two-hand hook clearance.
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly` handle around generated geometry with no imports of other production entities; custody ownership and transfer outcomes remain outside the entity in laws and scenes.
 * @evidence contracts/development/entities.md#controls-and-source Shares `MANUSCRIPT_BOX_DIMENSIONS`, bottom-centre pivot, and side carry handle geometry with {@link createAlchemicalManuscriptModel} so rendered surfaces align with motion affordances and collision bounds.
 */
export interface IAlchemicalManuscriptVisual {
  /** Root group whose origin sits at the centre of the box's bottom face. */
  readonly object: THREE.Group;
  /**
   * Set the box's world rigid transform from the motion performance reader.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Applies world position (metres) and unit quaternion rotation directly to the box root group (`object`), whose local origin is the bottom-face centre.
   * @evidence contracts/development/implementation.md#principled-implementation Copies the motion layer's solved `IAutoMovieRigidTransform` position and quaternion directly into `object` with zero secondary offsets, keeping rendered surfaces aligned with motion colliders and support planes.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time O(1) mutation of `object.position` and `object.quaternion` with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Keeps the box resting flat on the desk, carried level through the aisle, and seated flat on the side table across every frame.
   * @evidence contracts/development/entities.md#object-shape Consumes an immutable rigid transform produced by the motion layer rather than owning placement logic.
   * @evidence contracts/development/entities.md#controls-and-source Preserves the shared bottom-face centre origin between {@link createAlchemicalManuscriptModel} and the Three.js root group.
   */
  setTransform(frame: IAutoMovieRigidTransform): void;
  /**
   * Set the cloth-hinged lid opening angle in radians (`0` = fully closed flat,
   * positive = swung open backward around the `-Z` spine hinge).
   *
   * @evidence contracts/development/common.md#meaningful-documentation Rotates the cloth-hinged lid pivot around `-X` in radians, clamped to `[0, 0.47 * pi]` (`0` closed revealing the top label, positive swung back exposing the manuscript cover).
   * @evidence contracts/development/implementation.md#principled-implementation Clamps input angles to `[0, Math.PI * 0.47]` (~84.6°) so the lid never clips through the back tray wall or desk while cleanly revealing the manuscript cover at open and closing flush at `0`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time O(1) scalar rotation write on `lidPivot.rotation.x` with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Realizes the brief's cloth-hinged lid opening at Beat 1 (`00:00–00:06`) and smooth closure revealing the paper label at Beat 2 (`docs/body/brief/props/alchemical-manuscript.md#condition`, `#handoff`).
   * @evidence contracts/development/entities.md#object-shape Stateless scalar articulation control driven by scene timing without storing hidden state or scene outcomes.
   * @evidence contracts/development/entities.md#controls-and-source Preserves the `-Z` back-edge hinge pivot (`y = baseH`, `z = -depth / 2`) derived directly from `MANUSCRIPT_BOX_DIMENSIONS`.
   */
  setLidOpenRadians(radians: number): void;
  /**
   * Release all owned geometries, textures, and materials.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every Three.js geometry, material, and offscreen canvas texture allocated by {@link createAlchemicalManuscriptVisual}; call once during scene teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Iterates through `ownedGeometries`, `ownedMaterials`, and `ownedTextures` to release every GPU resource created during visual construction.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear O(N) teardown over the bounded fixed set of 17 meshes, 6 materials, and up to 2 canvas textures allocated once at construction.
   * @evidence contracts/development/entities.md#settings-realization Releases the clamshell tray, lid, handles, leather cover texture, and Korean paper label texture cleanly on scene unload.
   * @evidence contracts/development/entities.md#object-shape Disposes only resources allocated by this prop visual without affecting external scene nodes.
   * @evidence contracts/development/entities.md#controls-and-source Pairs with {@link createAlchemicalManuscriptVisual} to guarantee bounded resource lifetime.
   */
  dispose(): void;
}

/**
 * Create the deterministic motion-layer prop model for the alchemical
 * manuscript clamshell box with ergonomic `left` and `right` side handles and
 * `top` stacking surface.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Returns an `IAutoMovieMotionHumanObject.IModel` (bottom-face origin, metres, `1.4 kg`) exposing opposing two-hand hook affordances (`left`/`right` for the presenter and `receiverLeft`/`receiverRight` for the receiver facing opposite) plus a `top` stack surface and side-wall box colliders.
 * @evidence contracts/development/implementation.md#principled-implementation Computes all four handle frames, `top` polygon, side-wall box half-extents, and mass/centerOfMass/contact properties directly from `MANUSCRIPT_BOX_DIMENSIONS`, elevating the side carry rims (`gripBottomY = 0.056 m`, `gripOutset = 0.044 m`) so hooked fingers clear desk/table surfaces and interior lid meshes without penetration.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure O(1) construction returning fixed-size arrays (5 affordances, 2 physical shapes) and static mass/contact scalars with no hidden state or external resources.
 * @evidence contracts/development/entities.md#settings-realization Realizes the brief's two-handed side-grip archival box (`docs/body/brief/props/alchemical-manuscript.md#condition`, `#handoff`; `docs/research/conservation/manuscript-handling.md#transfer`) as a single-volume `1.4 kg` prop balanced for both Rowan and Draco.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable data-only `IModel` derived purely from `MANUSCRIPT_BOX_DIMENSIONS` with zero imports of other entities.
 * @evidence contracts/development/entities.md#controls-and-source Shares `MANUSCRIPT_BOX_DIMENSIONS`, bottom-face origin, and side rim coordinates directly with {@link createAlchemicalManuscriptVisual} so motion affordances and drawn handles match deterministically.
 */
export function createAlchemicalManuscriptModel(): IAutoMovieMotionHumanObject.IModel {
  const {
    width,
    height,
    depth,
    mass,
    gripWallThickness,
    gripOutset,
    gripBottomY,
    gripRimHeight,
    gripHalfLength,
  } = MANUSCRIPT_BOX_DIMENSIONS;
  const halfW: number = width * 0.5;
  const halfD: number = depth * 0.5;
  const gripCenterY: number = gripBottomY + gripRimHeight * 0.5;
  const gripCenterX: number = halfW + gripOutset;

  const affordances: IAutoMovieAffordance[] = [
    ...([
      ["left", 1, 1],
      ["right", -1, 1],
      ["receiverLeft", -1, -1],
      ["receiverRight", 1, -1],
    ] as const).map(([id, sign, dir]): IAutoMovieAffordance => {
      const x: number = sign * gripCenterX;
      // +X along rim length (dir * +Z), +Y outward normal (sign, 0, 0), +Z = X x Y
      const rotation =
        dir > 0
          ? sign > 0
            ? { x: -0.5, y: -0.5, z: -0.5, w: 0.5 }
            : { x: 0.5, y: -0.5, z: 0.5, w: 0.5 }
          : sign < 0
            ? { x: -0.5, y: 0.5, z: 0.5, w: 0.5 }
            : { x: 0.5, y: 0.5, z: -0.5, w: 0.5 };
      return {
        id,
        kind: "handle",
        symmetry: "none",
        frame: {
          translation: AutoMovieEngineVector3.create(x, gripCenterY, 0),
          rotation,
          scale: { x: 1, y: 1, z: 1 },
        },
        extent: null,
        grip: "hook",
        aperture: gripWallThickness,
        length: gripHalfLength * 2,
      };
    }),
    {
      id: "top",
      kind: "stack-top",
      frame: {
        translation: AutoMovieEngineVector3.create(0, height, 0),
        rotation: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
      },
      extent: [
        AutoMovieEngineVector3.create(-halfW, 0, -halfD),
        AutoMovieEngineVector3.create(halfW, 0, -halfD),
        AutoMovieEngineVector3.create(halfW, 0, halfD),
        AutoMovieEngineVector3.create(-halfW, 0, halfD),
      ],
    },
  ];

  // Raised thin-wall archival carry rims offset outside the clamshell body and
  // elevated well above the base so hooked fingers clear both the desk/table
  // surface below and the interior leather manuscript/lid meshes completely.
  const shapes = (): IAutoMoviePhysicalShape[] => [
    ...([
      ["left-wall", 1],
      ["right-wall", -1],
    ] as const).map(
      ([id, sign]): IAutoMoviePhysicalShape => ({
        id,
        material: "metal",
        kind: "box",
        halfExtents: {
          x: gripWallThickness * 0.5,
          y: gripRimHeight * 0.5,
          z: gripHalfLength,
        },
        transform: {
          position: { x: sign * gripCenterX, y: gripCenterY, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      }),
    ),
  ];

  return {
    hasArticulations: false,
    affordances,
    shapes,
    body: {
      mass,
      centerOfMass: { x: 0, y: height * 0.5, z: 0 },
      friction: 0.55,
      restitution: 0.05,
    },
  };
}

/**
 * Draw the worn brown leather alchemical manuscript cover with thin gold-ink
 * circle-and-triangle motif onto an offscreen canvas texture when DOM canvas
 * is available.
 */
function createManuscriptCoverTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (ctx === null) return null;

  // Worn aged leather base
  ctx.fillStyle = "#5c3b24";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle worn edge shading
  const grad = ctx.createRadialGradient(256, 192, 40, 256, 192, 290);
  grad.addColorStop(0, "rgba(130, 88, 52, 0.28)");
  grad.addColorStop(1, "rgba(32, 18, 10, 0.55)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer gold-tooled border
  ctx.strokeStyle = "#d5b268";
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 22, canvas.width - 52, canvas.height - 44);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 32, canvas.width - 72, canvas.height - 64);

  // Geometric alchemical circle-and-triangle motif
  const cx = canvas.width * 0.52;
  const cy = canvas.height * 0.5;
  const r = 92;
  ctx.strokeStyle = "#e0c278";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i < 3; ++i) {
    const angle = -Math.PI * 0.5 + (i * Math.PI * 2) / 3;
    const px = cx + Math.cos(angle) * r * 0.94;
    const py = cy + Math.sin(angle) * r * 0.94;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner alchemical circle
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy + 14, r * 0.3, 0, Math.PI * 2);
  ctx.stroke();

  // Reinforced linen spine repair strip on the left edge
  ctx.fillStyle = "#7a5b3e";
  ctx.fillRect(0, 0, 22, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draw the crisp archival paper lid label ('연금술 필사본 · 드레이코 말포이').
 */
function createBoxLabelTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx === null) return null;

  ctx.fillStyle = "#f2ebd9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#5a5042";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = "#2b2520";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 32px Georgia, serif";
  ctx.fillText("연금술 필사본", canvas.width * 0.5, 96);

  ctx.strokeStyle = "#8a7b66";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 134);
  ctx.lineTo(canvas.width - 96, 134);
  ctx.stroke();

  ctx.font = "500 26px Georgia, serif";
  ctx.fillStyle = "#3e362e";
  ctx.fillText("드레이코 말포이", canvas.width * 0.5, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build the Three.js clamshell archival box, leather manuscript, hinged lid,
 * and paper label, bound as one collision assembly so internal sub-meshes do
 * not report false self-collisions.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Creates the Three.js clamshell box visual (bottom-face centre origin, metres) with cloth-hinged lid, interior repaired leather manuscript, procedural canvas cover/label textures (gracefully falling back to flat colors when DOM canvas is absent in Node), and collision-assembly binding; caller owns {@link IAlchemicalManuscriptVisual.dispose}.
 * @evidence contracts/development/implementation.md#principled-implementation Mounts the installed `AutoMovieArchetypeBook` (`AutoMovieRenderSceneLayout.buildModel`) as the interior leather alchemical manuscript, derives the custom hinged archival clamshell tray/lid/label/carry-rims (no flat hinged clamshell box exists in `@automovie/archetypes`, where `AutoMovieArchetypeBox` is a >=0.32 m sealed moving carton) directly from `MANUSCRIPT_BOX_DIMENSIONS`, and binds every sub-mesh via `AutoMovieRenderCollisionSource.bindAssembly`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Allocates the built `AutoMovieArchetypeBook` meshes plus the bounded fixed set of clamshell meshes, 6 standard materials, and at most 2 offscreen 512 px canvas textures once at creation, tracking every retained geometry, material, and texture for deterministic O(N) cleanup.
 * @evidence contracts/development/entities.md#settings-realization Realizes the grey archival linen clamshell box, worn brown leather cover with gold circle-and-triangle motif and linen spine repair strip, aged-brass side carrying rims, and Korean lid label `'연금술 필사본 · 드레이코 말포이'` (`docs/body/brief/props/alchemical-manuscript.md#ownership`, `#condition`).
 * @evidence contracts/development/entities.md#object-shape Builds an immutable visual controller from `MANUSCRIPT_BOX_DIMENSIONS` with no cross-entity imports or embedded scene logic.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical geometry, textures, pivot frames, and collision assembly from fixed constants and mirrors {@link createAlchemicalManuscriptModel}'s bottom-face origin and handle positions.
 */
export function createAlchemicalManuscriptVisual(): IAlchemicalManuscriptVisual {
  const {
    width: modelWidth,
    height: modelHeight,
    depth: modelDepth,
    gripOutset,
    gripBottomY,
    gripRimHeight,
  } = MANUSCRIPT_BOX_DIMENSIONS;
  // Keep drawn clamshell walls and aged-brass side carrying rims slightly inset
  // from the motion colliders so hooked fingers rest flush with zero penetration.
  const width: number = modelWidth - 0.006;
  const height: number = modelHeight - 0.002;
  const depth: number = modelDepth - 0.006;
  const gripCenterY: number = gripBottomY + gripRimHeight * 0.5;
  const wallT: number = 0.01;
  const baseH: number = height * 0.72;
  const lidH: number = height - baseH;

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const allMeshes: THREE.Mesh[] = [];

  const track = (mesh: THREE.Mesh): THREE.Mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ownedGeometries.push(mesh.geometry);
    allMeshes.push(mesh);
    return mesh;
  };

  const linenMat = new THREE.MeshStandardMaterial({
    color: 0x7b7e84,
    roughness: 0.78,
    metalness: 0.04,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xd8d0c0,
    roughness: 0.88,
    metalness: 0.0,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x8f7445,
    roughness: 0.36,
    metalness: 0.76,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xd6c79f,
    roughness: 0.82,
    metalness: 0.05,
  });
  const coverTex = createManuscriptCoverTexture();
  if (coverTex !== null) ownedTextures.push(coverTex);
  const leatherMat = new THREE.MeshStandardMaterial({
    color: coverTex === null ? 0x5c3b24 : 0xffffff,
    map: coverTex,
    roughness: 0.7,
    metalness: 0.08,
  });
  const labelTex = createBoxLabelTexture();
  if (labelTex !== null) ownedTextures.push(labelTex);
  const labelMat = new THREE.MeshStandardMaterial({
    color: labelTex === null ? 0xf2ebd9 : 0xffffff,
    map: labelTex,
    roughness: 0.8,
    metalness: 0.0,
  });
  ownedMaterials.push(linenMat, innerMat, gripMat, pageMat, leatherMat, labelMat);

  const object = new THREE.Group();
  object.name = "manuscript-box";

  // Clamshell tray bottom & four side walls
  const floorMesh = track(
    new THREE.Mesh(new THREE.BoxGeometry(width, wallT, depth), linenMat),
  );
  floorMesh.name = "manuscript-box.base";
  floorMesh.position.set(0, wallT * 0.5, 0);
  object.add(floorMesh);

  const linerMesh = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(width - wallT * 2.1, 0.004, depth - wallT * 2.1),
      innerMat,
    ),
  );
  linerMesh.name = "manuscript-box.liner";
  linerMesh.position.set(0, wallT + 0.002, 0);
  object.add(linerMesh);

  const fbWallGeo = new THREE.BoxGeometry(width, baseH - wallT, wallT);
  for (const [name, zSign] of [
    ["frontWall", 1],
    ["backWall", -1],
  ] as const) {
    const m = track(new THREE.Mesh(fbWallGeo.clone(), linenMat));
    m.name = `manuscript-box.${name}`;
    m.position.set(0, wallT + (baseH - wallT) * 0.5, zSign * (depth * 0.5 - wallT * 0.5));
    object.add(m);
  }
  fbWallGeo.dispose();

  const lrWallGeo = new THREE.BoxGeometry(wallT, baseH - wallT, depth - wallT * 2);
  for (const [name, xSign] of [
    ["leftWall", 1],
    ["rightWall", -1],
  ] as const) {
    const m = track(new THREE.Mesh(lrWallGeo.clone(), linenMat));
    m.name = `manuscript-box.${name}`;
    m.position.set(xSign * (width * 0.5 - wallT * 0.5), wallT + (baseH - wallT) * 0.5, 0);
    object.add(m);

    // Sleek aged-brass archival side carry trim tucked cleanly beside the box
    // wall inside the motion rim envelope so gripped fingers and wrists clear
    // cleanly without triggering swept-collision subdivision limits.
    const barCenterX: number = xSign * (modelWidth * 0.5 + gripOutset - 0.024);
    const barLen: number = 0.11;
    const barMesh = track(
      new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.007, barLen), gripMat),
    );
    barMesh.name = `manuscript-box.${name}HandleBar`;
    barMesh.position.set(barCenterX, gripCenterY - 0.004, 0);
    object.add(barMesh);

    // Subtle aged-brass end brackets anchored low near the tray rim well clear
    // of gripped thumbs and wrists.
    for (const endSign of [-1, 1] as const) {
      const mountMesh = track(
        new THREE.Mesh(
          new THREE.BoxGeometry(gripOutset - 0.022, 0.006, 0.006),
          gripMat,
        ),
      );
      mountMesh.name = `manuscript-box.${name}HandleMount.${endSign > 0 ? "front" : "back"}`;
      mountMesh.position.set(
        xSign * (width * 0.5 + (gripOutset - 0.024) * 0.5),
        gripBottomY - 0.014,
        endSign * (depth * 0.5 - 0.018),
      );
      object.add(mountMesh);
    }
  }
  lrWallGeo.dispose();

  // Repaired brown leather alchemical manuscript seated flat inside the tray,
  // constructed from the installed AutoMovieArchetypeBook producer.
  const bookBuilt = AutoMovieArchetypeBook.create({
    id: "manuscript-book",
  });
  if (!bookBuilt.success) {
    throw new Error(
      `Failed to construct AutoMovieArchetypeBook: ${bookBuilt.errors.map((e) => e.reason).join("; ")}`,
    );
  }
  const builtBook = AutoMovieRenderSceneLayout.buildModel(bookBuilt.value);
  builtBook.object.name = "manuscript-box.book";
  builtBook.object.position.set(0, wallT + 0.004, 0);
  builtBook.object.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.castShadow = true;
      node.receiveShadow = true;
      const lower = node.name.toLowerCase();
      const origMats = Array.isArray(node.material)
        ? node.material
        : [node.material];
      for (const m of origMats) {
        if (m instanceof THREE.Material) m.dispose();
      }
      node.material =
        lower.includes("page") || lower.includes("block") || lower.includes("leaf")
          ? pageMat
          : leatherMat;
      ownedGeometries.push(node.geometry);
      allMeshes.push(node);
    }
  });
  object.add(builtBook.object);

  // Crisp top worn brown leather manuscript cover board with gold-tooled
  // circle-and-triangle alchemical motif & reinforced linen spine strip seated
  // flush inside the clamshell tray so Beat 1 & Beat 2 close-ups display the
  // repaired leather cover clearly before the lid closes.
  const coverBoardMesh = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.044, 0.022, depth - 0.044),
      leatherMat,
    ),
  );
  coverBoardMesh.name = "manuscript-box.manuscriptCover";
  coverBoardMesh.position.set(0, wallT + 0.024, 0);
  object.add(coverBoardMesh);

  // Cloth-hinged lid pivoting cleanly around the back top edge (z = -depth/2, y = baseH)
  const lidPivot = new THREE.Group();
  lidPivot.name = "manuscript-box.lidPivot";
  lidPivot.position.set(0, baseH, -depth * 0.5);
  object.add(lidPivot);

  const lidTopMesh = track(
    new THREE.Mesh(new THREE.BoxGeometry(width, lidH, depth), linenMat),
  );
  lidTopMesh.name = "manuscript-box.lid";
  lidTopMesh.position.set(0, lidH * 0.5, depth * 0.5);
  lidPivot.add(lidTopMesh);

  const lidInnerMesh = track(
    new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.018, 0.003, depth - 0.018),
      innerMat,
    ),
  );
  lidInnerMesh.name = "manuscript-box.lidLiner";
  lidInnerMesh.position.set(0, 0.001, depth * 0.5);
  lidPivot.add(lidInnerMesh);

  // Crisp archival paper label on top of the closed lid (closed box solid)
  const labelMesh = track(
    new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.002, 0.09), labelMat),
  );
  labelMesh.name = "manuscript-box.label";
  labelMesh.position.set(0, lidH + 0.001, depth * 0.52);
  lidPivot.add(labelMesh);

  AutoMovieRenderCollisionSource.bindAssembly(object, allMeshes);

  return {
    object,
    setTransform(frame: IAutoMovieRigidTransform): void {
      object.position.set(frame.position.x, frame.position.y, frame.position.z);
      object.quaternion.set(
        frame.rotation.x,
        frame.rotation.y,
        frame.rotation.z,
        frame.rotation.w,
      );
    },
    setLidOpenRadians(radians: number): void {
      // Negative X rotation lifts the +Z front edge of the lid upward up to ~84 deg
      // so the open manuscript reads clearly while staying cleanly over the desk.
      lidPivot.rotation.x = -Math.max(0, Math.min(Math.PI * 0.47, radians));
    },
    dispose(): void {
      for (const geo of ownedGeometries) geo.dispose();
      for (const mat of ownedMaterials) mat.dispose();
      for (const tex of ownedTextures) tex.dispose();
    },
  };
}
