import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieMotionHumanBody,
  IAutoMoviePose,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import {
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import * as THREE from "three";

import { BasketballHumanSpecs } from "./BasketballHumanSpecs";

const canonicalCache: Map<
  BasketballHumanSpecs.RoleId,
  IAutoMovieHumanCanonicalBody.IBody
> = new Map();

function getCanonicalBody(
  role: BasketballHumanSpecs.RoleId,
): IAutoMovieHumanCanonicalBody.IBody {
  const cached: IAutoMovieHumanCanonicalBody.IBody | undefined =
    canonicalCache.get(role);
  if (cached !== undefined) return cached;
  const spec: BasketballHumanSpecs.IHumanSpec = BasketballHumanSpecs.SPECS[role];
  const body: IAutoMovieHumanCanonicalBody.IBody =
    AutoMovieHumanCanonicalBody.prepare(spec.params, {
      mass: spec.mass,
      id: role,
    });
  canonicalCache.set(role, body);
  return body;
}

function createNumberTexture(
  text: string,
  color: string,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "900 176px 'Arial Black', Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 134);
  const texture: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Build a canonical Polygon Man actor rig with fitted uniform palette, hair cap and jersey numbers.
 *
 * @param id Unique scene-graph root name and performer id (e.g. `"cast.miyagi"`).
 * @param role Closed `BasketballHumanSpecs.RoleId` selecting body stature, mass, and uniform palette.
 * @param jerseyNumberOverride Optional jersey number string overriding `spec.jerseyNumber` (used for perimeter players `#4`, `#5`, `#8`, `#9`, `#11`, `#14`).
 * @returns Prepared `BasketballPolygonRig.IActorRig` ready for motion binding and rendering.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the `id`, `role`, optional `jerseyNumberOverride`, canonical reflection wrapper (`AutoMovieHumanCanonicalBody.REFLECTION`), and returned rig handles (`motionBody`, `root`, `applyPose`, `dispose`).
 * @evidence contracts/development/implementation.md#principled-implementation Prepares one canonical `@automovie/human` body per role (`AutoMovieHumanCanonicalBody.prepare`), derives both `AutoMovieMotionHumanBody.create` and `AutoMovieRenderHumanPolygon.build` from that same body so skeleton and mesh dimensions match identically, fits the cranial hair cap and front/back jersey decals from actual head/chest bounding boxes, and applies `AutoMovieHumanCanonicalBody.REFLECTION` at the root.
 * @evidence contracts/development/implementation.md#efficient-algorithms Reuses the immutable `AutoMovieHumanCanonicalBody.IBody` across actors of the same role via `canonicalCache` (bounded to the 8 closed `RoleId` entries, populated deterministically from static `SPECS[role]`) and tracks all created geometries/materials/textures for complete release in `dispose()`.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes the canonical Polygon Man representation required by `PROJECT.md` and the stature/uniform/jersey specifications from `docs/body/brief/cast/*.md` and `docs/body/brief/crowds/players.md`.
 * @evidence contracts/development/behaviors.md#relational-goals Binds `motionBody` and `drawing` to the exact same canonical skeleton and profile so reach, ground contact, and hand-to-ball alignment verified by `@automovie/motions` match the rendered 3D actor.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Produces identical skeleton, hair cap, jersey decals, and reflection transforms from fixed `(id, role, jerseyNumberOverride)` inputs across runs and seeks.
 */
export function createBasketballPolygonRig(
  id: string,
  role: BasketballHumanSpecs.RoleId,
  jerseyNumberOverride?: string,
): BasketballPolygonRig.IActorRig {
  const spec: BasketballHumanSpecs.IHumanSpec = BasketballHumanSpecs.SPECS[role];
  const canonical: IAutoMovieHumanCanonicalBody.IBody = getCanonicalBody(role);
  const motionBody: IAutoMovieMotionHumanBody = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display: IAutoMovieHumanCanonicalBody.IDisplay =
    AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  const restOutput = AutoMovieHumanCanonicalBody.display(canonical);
  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => restOutput,
      partColors: spec.partColors,
      profile: canonical.profile,
    });
  const drawing: AutoMovieRenderHumanPolygon.IDrawing = figure.drawing;

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const ownedTextures: THREE.Texture[] = [];

  if (spec.hairCapColor !== undefined) {
    const headMesh: THREE.Mesh | undefined = drawing.parts.get("head");
    if (headMesh !== undefined) {
      headMesh.geometry.computeBoundingBox();
      const box: THREE.Box3 | null = headMesh.geometry.boundingBox;
      if (box !== null) {
        const size: THREE.Vector3 = new THREE.Vector3();
        const center: THREE.Vector3 = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const capGeom: THREE.SphereGeometry = new THREE.SphereGeometry(
          1,
          16,
          10,
          0,
          Math.PI * 2,
          0,
          Math.PI * 0.58,
        );
        const capMat: THREE.MeshStandardMaterial =
          new THREE.MeshStandardMaterial({
            color: spec.hairCapColor,
            roughness: 0.78,
            flatShading: true,
            side: THREE.DoubleSide,
          });
        const capMesh: THREE.Mesh = new THREE.Mesh(capGeom, capMat);
        capMesh.name = `${id}.hairCap`;
        const rx: number = size.x * 0.51;
        const ry: number = size.y * 0.42;
        const rz: number = size.z * 0.51;
        capMesh.scale.set(rx, ry, rz);
        capMesh.position.set(
          center.x - size.x * 0.08,
          center.y + size.y * 0.19,
          center.z,
        );
        capMesh.rotation.z = 0.28;
        drawing.head.object.add(capMesh);
        ownedGeometries.push(capGeom);
        ownedMaterials.push(capMat);
      }
    }
  }

  const jerseyNum: string | undefined =
    jerseyNumberOverride ?? spec.jerseyNumber;
  if (jerseyNum !== undefined) {
    const chestMesh: THREE.Mesh | undefined = drawing.parts.get("chest");
    const chestGroup: THREE.Group | undefined = drawing.bones.get("chest");
    if (chestMesh !== undefined && chestGroup !== undefined) {
      chestMesh.geometry.computeBoundingBox();
      const cbox: THREE.Box3 | null = chestMesh.geometry.boundingBox;
      const tex: THREE.CanvasTexture | null = createNumberTexture(
        jerseyNum,
        spec.numberColor ?? "#C6242D",
      );
      if (cbox !== null && tex !== null) {
        const csize: THREE.Vector3 = new THREE.Vector3();
        const ccenter: THREE.Vector3 = new THREE.Vector3();
        cbox.getSize(csize);
        cbox.getCenter(ccenter);
        const decalSize: number = Math.min(csize.y * 0.56, csize.z * 0.52);
        const decalGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(
          decalSize,
          decalSize,
        );
        const decalMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.2,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -4,
        });
        const frontMesh: THREE.Mesh = new THREE.Mesh(decalGeom, decalMat);
        frontMesh.name = `${id}.frontNumber`;
        frontMesh.position.set(
          cbox.max.x - csize.x * 0.09,
          ccenter.y + csize.y * 0.04,
          ccenter.z,
        );
        frontMesh.rotation.y = Math.PI / 2;
        frontMesh.scale.set(-1, 1, 1);

        const backMesh: THREE.Mesh = new THREE.Mesh(decalGeom, decalMat);
        backMesh.name = `${id}.backNumber`;
        backMesh.position.set(
          cbox.min.x + csize.x * 0.06,
          ccenter.y + csize.y * 0.04,
          ccenter.z,
        );
        backMesh.rotation.y = -Math.PI / 2;
        backMesh.scale.set(-1, 1, 1);

        chestGroup.add(frontMesh, backMesh);
        ownedGeometries.push(decalGeom);
        ownedMaterials.push(decalMat);
        ownedTextures.push(tex);
      }
    }
  }

  const reflected: THREE.Group = new THREE.Group();
  reflected.name = `${id}.canonicalReflection`;
  reflected.matrixAutoUpdate = false;
  reflected.matrix.fromArray(AutoMovieHumanCanonicalBody.REFLECTION);
  reflected.add(figure.object);

  const root: THREE.Group = new THREE.Group();
  root.name = id;
  root.add(reflected);

  function applyPose(
    pose: IAutoMoviePose,
    head?: AutoMovieRenderHumanCartoon.IHeadPose,
    expression?: AutoMovieRenderHumanCartoon.IExpression,
  ): void {
    figure.place({ posed: display.posed(pose) }, head, expression);
  }

  function dispose(): void {
    figure.dispose();
    for (const geom of ownedGeometries) geom.dispose();
    for (const mat of ownedMaterials) mat.dispose();
    for (const tex of ownedTextures) tex.dispose();
  }

  return {
    id,
    canonical,
    motionBody,
    root,
    drawing,
    figure,
    applyPose,
    dispose,
  };
}

/** Shared canonical Polygon Man rig builder for basketball performers. */
export const BasketballPolygonRig = {
  create: createBasketballPolygonRig,
} as const;

export namespace BasketballPolygonRig {
  /**
   * Prepared canonical Polygon Man actor rig bundling motion body, scene root, pose updater, and disposer.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents `id`, canonical `@automovie/human` body, `@automovie/motions` `motionBody`, reflected `THREE.Group` `root`, `drawing`, `applyPose`, and `dispose`.
   * @evidence contracts/development/design.md#principled-representation Pairs the motion skeleton (`motionBody`) and rendered Polygon Man (`drawing`, `root`) from one `canonical` body as `readonly` members so rendering and motion cannot diverge.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the six handles needed by entity wrappers, scene staging, and disposal, reusing installed `@automovie/*` types.
   */
  export interface IActorRig {
    readonly id: string;
    readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
    readonly motionBody: IAutoMovieMotionHumanBody;
    readonly root: THREE.Group;
    readonly drawing: AutoMovieRenderHumanPolygon.IDrawing;
    readonly figure: AutoMovieRenderHumanPolygon.IFigure;
    /**
     * Apply a solved `IAutoMoviePose` and optional cartoon face pose/expression to the rendered Polygon Man figure.
     *
     * @evidence contracts/development/common.md#meaningful-documentation States that `applyPose(pose, head, expression)` maps a solved motion pose through `display.posed(pose)` into `figure.place(...)` with optional `AutoMovieRenderHumanCartoon` eye gaze and FACS expression.
     * @evidence contracts/development/implementation.md#principled-implementation Converts the solved pose via the rig's prebuilt `AutoMovieHumanCanonicalBody.IDisplay` so bone transforms and cartoon facial marks match the canonical skeleton and reflection frame.
     * @evidence contracts/development/implementation.md#efficient-algorithms Constant-size `O(bones)` pose update; `figure.place` rebuilds cartoon face geometry only when `head` or `expression` changes by value.
     * @evidence contracts/development/behaviors.md#studied-laws Transfers solved basketball poses and beat expressions authored from `docs/research/basketball/last-possession.md` directly to the rendered Polygon Man figure.
     * @evidence contracts/development/behaviors.md#relational-goals Preserves exact bone alignment between `AutoMovieMotionHumanPerformance` contact checks and visible 3D limb/foot placement.
     * @evidence contracts/development/behaviors.md#deterministic-evaluation Purely determined by the input `(pose, head, expression)` snapshot; identical on forward playback and arbitrary seek.
     */
    readonly applyPose: (
      pose: IAutoMoviePose,
      head?: AutoMovieRenderHumanCartoon.IHeadPose,
      expression?: AutoMovieRenderHumanCartoon.IExpression,
    ) => void;
    /**
     * Release all GPU geometries, materials, and textures owned by this rig instance.
     *
     * @evidence contracts/development/common.md#meaningful-documentation States that `dispose()` frees the Polygon Man drawing and any attached hair-cap or jersey-number GPU resources.
     * @evidence contracts/development/implementation.md#principled-implementation Calls `drawing.dispose()` and disposes every tracked geometry, material, and canvas texture created in `createBasketballPolygonRig` without disturbing shared `canonicalCache` entries.
     * @evidence contracts/development/implementation.md#efficient-algorithms Fixed `O(ownedParts)` teardown releasing every GPU resource acquired for this actor instance.
     * @evidence contracts/development/behaviors.md#studied-laws Lifecycle cleanup helper for canonical Polygon Man basketball rigs; no basketball-study timing applies.
     * @evidence contracts/development/behaviors.md#relational-goals Guarantees clean release of per-actor GPU handles on scene teardown without affecting other actors.
     * @evidence contracts/development/behaviors.md#deterministic-evaluation Deterministic idempotent teardown over the actor's owned resource arrays.
     */
    readonly dispose: () => void;
  }
}
