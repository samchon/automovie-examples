import { AutoMovieArchetypeSphericalBall } from "@automovie/archetypes";
import type { IAutoMovieVector3 } from "@automovie/interface";
import { AutoMovieRenderSceneLayout } from "@automovie/render";
import * as THREE from "three";

/**
 * Standard FIBA Size 7 men's basketball radius in metres (0.24 m diameter / 2,
 * matching `AutoMovieArchetypeSphericalBall` `kind: "basketball"` band).
 *
 * @evidence contracts/development/common.md#meaningful-documentation States FIBA Size 7 radius in metres for bounce and rim clearance calculations.
 * @evidence contracts/development/design.md#principled-representation Exact physical radius derived from the archetype diameter.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Shared geometry constant owned by the ball entity module.
 * @evidence contracts/development/entities.md#settings-realization Realizes the single orange game ball from `docs/body/brief/props/ball.md#continuity`.
 * @evidence contracts/development/entities.md#object-shape Immutable numeric constant.
 * @evidence contracts/development/entities.md#controls-and-source Synchronizes rendered sphere size with trajectory floor contact height `Y = radius`.
 */
export type BasketballDiameterSpec = {
  /** Ball diameter in metres (FIBA Size 7 = 0.24 m). */
  readonly diameterMeters: number;
  /** Ball radius in metres (`diameterMeters / 2`). */
  readonly radiusMeters: number;
  /** Ball mass in kilograms (FIBA Size 7 = 0.62 kg). */
  readonly massKg: number;
};

/**
 * Game basketball prop built from `@automovie/archetypes`'s canonical
 * `AutoMovieArchetypeSphericalBall` (`kind: "basketball"`) with high-contrast
 * black basketball channel seams so ball spin and flight remain legible at
 * 720p (`docs/body/brief/props/ball.md#continuity`).
 *
 * Local origin lies at the bottom contact point (`Y = 0`), with the sphere
 * center at `Y = radius` (`0.12 m`), matching the archetype's native frame.
 *
 * @evidence docs/body/brief/props/ball.md Realizes the single orange game basketball used from dribble through bank, rim, net and floor roll.
 * @evidence contracts/development/common.md#meaningful-documentation Documents archetype origin convention (`Y = 0` bottom, center at `Y = radius`) and spin-placement helper.
 * @evidence contracts/development/design.md#principled-representation Wraps the archetype model object and seam rings under one rigid group with explicit disposal.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes `spec`, `archetype`, `object`, `placeCenter`, and `dispose`.
 * @evidence contracts/development/entities.md#settings-realization Realizes the orange basketball from `docs/body/brief/props/ball.md#continuity` with FIBA Size 7 diameter (0.24 m) and mass (0.62 kg).
 * @evidence contracts/development/entities.md#object-shape Immutable construction from archetype parameters with no cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Preserves archetype affordances (`grip`, `top`) and deterministic `placeCenter` world placement.
 */
export class BasketballProp {
  /** Physical FIBA Size 7 dimensions used for contact and flight math. */
  public readonly spec: BasketballDiameterSpec;

  /** Underlying `@automovie/archetypes` basketball definition for motion props. */
  public readonly archetype: ReturnType<
    typeof AutoMovieArchetypeSphericalBall.create
  >;

  /** Root Three.js group mounted in the scene. */
  public readonly object: THREE.Group;

  /** Spin pivot centered at the ball's geometric center (`0, radius, 0`). */
  private readonly spinGroup: THREE.Group;

  /** Built archetype render handle owned for disposal. */
  private readonly builtModel: ReturnType<
    typeof AutoMovieRenderSceneLayout.buildModel
  >;

  /** Owned canvas textures disposed on teardown. */
  private readonly extraTextures: THREE.Texture[];

  /**
   * Construct the canonical orange game basketball.
   *
   * @param id Unique scene model id (defaults to `"game-ball"`).
   */
  public constructor(id: string = "game-ball") {
    this.spec = {
      diameterMeters: 0.24,
      radiusMeters: 0.12,
      massKg: 0.62,
    };
    this.archetype = AutoMovieArchetypeSphericalBall.create({
      id,
      kind: "basketball",
      diameter: this.spec.diameterMeters,
      mass: this.spec.massKg,
    });
    this.builtModel = AutoMovieRenderSceneLayout.buildModel(this.archetype);
    this.extraTextures = [];

    // Paint rich leather-orange + classic black basketball channel seams directly on canvas texture (zero intersecting seam geometry!).
    const seamTex: THREE.CanvasTexture | null = createBasketballSeamTexture();
    if (seamTex !== null) this.extraTextures.push(seamTex);

    this.builtModel.object.traverse((child: THREE.Object3D): void => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.color.setHex(seamTex !== null ? 0xffffff : 0xe8641c);
          if (seamTex !== null) {
            mat.map = seamTex;
            mat.needsUpdate = true;
          }
          mat.roughness = 0.58;
          mat.metalness = 0.04;
        }
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.object = new THREE.Group();
    this.object.name = id;

    this.spinGroup = new THREE.Group();
    this.spinGroup.name = `${id}.spin`;
    this.spinGroup.position.set(0, this.spec.radiusMeters, 0);
    this.object.add(this.spinGroup);

    // Offset archetype model by -radius so its center sits at spinGroup origin.
    this.builtModel.object.position.set(0, -this.spec.radiusMeters, 0);
    this.spinGroup.add(this.builtModel.object);
  }

  /**
   * Place the ball's geometric center at a world position with deterministic
   * backspin / roll Euler angles (radians).
   *
   * @param center World-space ball center in metres (floor contact has `y = radiusMeters`).
   * @param spinX Rotation around world X (backspin during `+Z` shot), radians.
   * @param spinZ Rotation around world Z (lateral roll), radians.
   * @evidence contracts/development/common.md#meaningful-documentation Documents center-position semantics vs bottom-origin archetype frame.
   * @evidence contracts/development/implementation.md#principled-implementation Converts center height to bottom-origin root Y so floor contact sits at `center.y === radiusMeters`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time position and Euler updates with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Drives continuous dribble, layup flight and floor bounce from `docs/body/brief/props/ball.md#continuity`.
   * @evidence contracts/development/entities.md#object-shape Updates only owned scene transform nodes.
   * @evidence contracts/development/entities.md#controls-and-source Pure function of inputs for exact frame-to-frame seeking.
   */
  public placeCenter(
    center: IAutoMovieVector3,
    spinX: number = 0,
    spinZ: number = 0,
  ): void {
    this.object.position.set(
      center.x,
      center.y - this.spec.radiusMeters,
      center.z,
    );
    this.spinGroup.rotation.set(spinX, 0, spinZ);
  }

  /**
   * Dispose the built archetype resources and seam meshes.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States complete GPU resource teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes archetype model handle plus added seam geometry and material.
   * @evidence contracts/development/implementation.md#efficient-algorithms Bounded disposal over fixed resource lists.
   * @evidence contracts/development/entities.md#settings-realization Clean lifecycle for repeated captures.
   * @evidence contracts/development/entities.md#object-shape Releases only self-owned GPU resources.
   * @evidence contracts/development/entities.md#controls-and-source Supports deterministic mount/dispose cycles.
   */
  public dispose(): void {
    this.builtModel.object.traverse((child: THREE.Object3D): void => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          for (const mat of child.material) mat.dispose();
        } else if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    for (const tex of this.extraTextures) tex.dispose();
  }
}

function createBasketballSeamTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const w: number = 512;
  const h: number = 256;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;

  ctx.fillStyle = "#e6631c";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(120, 40, 8, 0.18)";
  for (let y: number = 4; y < h; y += 8) {
    for (let x: number = 4; x < w; x += 8) {
      const jitter: number = ((x * 13 + y * 29) % 5) - 2;
      ctx.fillRect(x + jitter, y, 2, 2);
    }
  }

  ctx.strokeStyle = "#1c1410";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.moveTo(w * 0.25, 0);
  ctx.lineTo(w * 0.25, h);
  ctx.moveTo(w * 0.75, 0);
  ctx.lineTo(w * 0.75, h);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, h * 0.36, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, h * 0.5, h * 0.36, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();

  const tex: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
