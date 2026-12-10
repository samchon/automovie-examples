import { AutoMovieArchetypeBall } from "@automovie/archetypes";
import { AutoMovieRenderPreparedModel } from "@automovie/render";
import * as THREE from "three";

import { BasketballBallFlight } from "../../../laws/basketball/BasketballBallFlight";
import { BasketballCourtLayout } from "../../../laws/basketball/BasketballCourtLayout";

/**
 * Official size-7 game basketball backed by `@automovie/archetypes`
 * (`AutoMovieArchetypeBall.create({ kind: "basketball" })`) prepared via
 * `AutoMovieRenderPreparedModel.prepare` with ribbed seam surface graphics and
 * deterministic centre-pivot spin/position placement.
 *
 * @evidence docs/body/brief/props/ball.md Realizes the single orange size-7 practice-game basketball (`radius = 0.12 m`) tracked continuously from dribble through gather, shot flight, backboard kiss, rim passage, and floor bounce.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the default id (`"prop.ball"`), world-metre `radius` (`BasketballCourtLayout.BALL_RADIUS = 0.12 m`), `@automovie/archetypes` backing model, `place(sample)` placement, and `dispose()` cleanup.
 * @evidence contracts/development/design.md#principled-representation Pairs the canonical `AutoMovieArchetypeBall` prepared via `AutoMovieRenderPreparedModel.prepare` with a centre-pivoted `THREE.Group` root in world metres and a deterministic leather/seam canvas texture (`SRGBColorSpace`).
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `object`, `archetype`, `radius`, `place`, and `dispose`, hiding prepared render instances and texture handles as private fields.
 * @evidence contracts/development/entities.md#settings-realization Sizes the basketball from `BasketballCourtLayout.BALL_RADIUS` (`0.12 m`, FIBA size-7 diameter `0.24 m`) via `AutoMovieArchetypeBall.create` with seed `7` and high-contrast orange panels and black seams so it reads clearly at both wide court and rim close-ups.
 * @evidence contracts/development/entities.md#object-shape Uses `readonly` fields, imports no other entities, and leaves trajectory/contact computation to `BasketballBallFlight` and scene compositions.
 * @evidence contracts/development/entities.md#controls-and-source Preserves a shared ball-centre pivot across `archetype` and Three.js rendering, paints its seam texture deterministically without randomness, and disposes prepared model instances and texture in `dispose()`.
 */
export class Ball {
  /** Root Three.js group placed at the basketball centre in world metres. */
  public readonly object: THREE.Group;

  /** Canonical `@automovie/archetypes` basketball model and physical specs. */
  public readonly archetype: ReturnType<typeof AutoMovieArchetypeBall.create>;

  /** Ball radius in world metres. */
  public readonly radius: number;

  private readonly spinPivot: THREE.Group;
  private readonly texture: THREE.CanvasTexture | null;
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly preparedDisposers: (() => void)[] = [];

  public constructor(id: string = "prop.ball") {
    this.archetype = AutoMovieArchetypeBall.create(
      {
        id,
        kind: "basketball",
        diameter: BasketballCourtLayout.BALL_RADIUS * 2,
      },
      7,
    );
    this.radius = BasketballCourtLayout.BALL_RADIUS;
    this.object = new THREE.Group();
    this.object.name = id;

    this.spinPivot = new THREE.Group();
    this.spinPivot.name = `${id}.pivot`;
    this.object.add(this.spinPivot);

    this.texture = createBasketballTexture();
    const prepared = AutoMovieRenderPreparedModel.prepare(this.archetype);
    const inst = prepared.instantiate();
    inst.model.object.name = `${id}.archetype`;
    // `AutoMovieArchetypeBall` rests with its bottom at local y = 0 (centre at
    // y = radius). Shift by -radius inside `spinPivot` so rotations spin cleanly
    // around the exact ball centre and `this.object.position` places the centre.
    inst.model.object.position.set(0, -this.radius, 0);
    inst.model.object.traverse((node: THREE.Object3D): void => {
      if (!(node instanceof THREE.Mesh)) return;
      node.castShadow = true;
      node.receiveShadow = true;
      if (this.texture !== null) {
        const seamMat: THREE.MeshStandardMaterial =
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: this.texture,
            roughness: 0.56,
            metalness: 0.04,
          });
        node.material = seamMat;
        this.ownedMaterials.push(seamMat);
      }
    });
    this.spinPivot.add(inst.model.object);
    this.preparedDisposers.push(() => {
      inst.dispose();
      prepared.dispose();
    });
  }

  /**
   * Place the basketball from a sampled `BasketballBallFlight` state.
   *
   * @param sample Closed-form world position (metres) and spin angles (radians).
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies that `sample.position` sets the ball centre in world metres and `sample.spinX`/`sample.spinY` set mesh rotation in radians.
   * @evidence contracts/development/implementation.md#principled-implementation Applies `sample.position` directly to `this.object.position` and `spinX`/`spinY` (or quaternion) to `this.spinPivot`, keeping world translation and visual ball spin decoupled cleanly.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` in-place coordinate and Euler updates with zero allocations or hidden state.
   * @evidence contracts/development/entities.md#settings-realization Keeps the single game ball visually synchronized with dribble, pass, rebound, and buzzer-beater bank-shot trajectories.
   * @evidence contracts/development/entities.md#object-shape Purely reflects the caller-supplied `BasketballBallFlight.IBallSample` snapshot without deciding outcomes or importing other entities.
   * @evidence contracts/development/entities.md#controls-and-source Provides deterministic frame-by-frame placement reproducible on arbitrary seek times.
   */
  public place(sample: BasketballBallFlight.IBallSample): void {
    this.object.position.set(
      sample.position.x,
      sample.position.y,
      sample.position.z,
    );
    if (sample.rotation !== undefined) {
      this.spinPivot.quaternion.set(
        sample.rotation.x,
        sample.rotation.y,
        sample.rotation.z,
        sample.rotation.w,
      );
    } else {
      this.spinPivot.rotation.set(sample.spinX, sample.spinY, 0);
    }
  }

  /**
   * Release GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `dispose()` frees the prepared archetype model, seam material, and optional canvas texture.
   * @evidence contracts/development/implementation.md#principled-implementation Runs every disposer in `preparedDisposers` and disposes owned seam materials and texture so no Three.js GPU buffers leak after scene disposal.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` cleanup releasing the prepared basketball resources acquired in the constructor.
   * @evidence contracts/development/entities.md#settings-realization Tears down the basketball render instance cleanly at scene end.
   * @evidence contracts/development/entities.md#object-shape Operates only on `Ball`'s private `readonly` GPU handles.
   * @evidence contracts/development/entities.md#controls-and-source Completes the deterministic resource lifecycle for the prepared archetype basketball visual.
   */
  public dispose(): void {
    for (const fn of this.preparedDisposers) fn();
    for (const m of this.ownedMaterials) m.dispose();
    this.texture?.dispose();
  }
}

/** Paint a realistic orange leather basketball texture with dark seams. */
function createBasketballTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const W: number = 512;
  const H: number = 256;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;

  ctx.fillStyle = "#d95d18";
  ctx.fillRect(0, 0, W, H);

  // Subtle pebble texture lines.
  ctx.fillStyle = "rgba(120, 42, 8, 0.14)";
  for (let y: number = 4; y < H; y += 8) {
    for (let x: number = (y % 16 === 0 ? 0 : 4); x < W; x += 8) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Classic black basketball channel seams.
  ctx.strokeStyle = "#1a1410";
  ctx.lineWidth = 7;
  // Equator seam.
  ctx.beginPath();
  ctx.moveTo(0, H / 2);
  ctx.lineTo(W, H / 2);
  ctx.stroke();
  // Vertical meridian seams.
  for (const x of [W * 0.25, W * 0.75]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // Curved side panel ribs.
  ctx.beginPath();
  for (let x: number = 0; x <= W; x += 8) {
    const y: number = H / 2 + Math.sin((x / W) * Math.PI * 2) * (H * 0.34);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
