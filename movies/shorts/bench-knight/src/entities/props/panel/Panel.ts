import type { IAutoMovieRigidTransform } from "@automovie/interface";
import * as THREE from "three";

/**
 * Framed 40 × 30 cm Madonna-and-Child tempera panel wrapped in bright cream
 * linen (`docs/body/brief/props/panel.md#image`, `#wrap`,
 * `docs/research/history/mont-cenis.md#devotional-objects`).
 *
 * The panel keeps its rigid dimensions (`0.30 m` wide × `0.40 m` tall × `0.032 m`
 * thick) in local model metres with `+Z` facing outward from the painted face
 * and `+Y` toward the top edge. An articulated upper-right cream-linen corner
 * flap rotates cleanly open during Beat 2 (`setFlapOpen(1)`) to reveal the gold
 * ground, blue-robed Madonna cradling the Child, and the tucked pledge note,
 * and pops slightly ajar at Beat 4's knee impact (`setFlapOpen(0.38)`).
 *
 * @evidence docs/body/brief/props/panel.md Realizes the 40 × 30 cm gold-ground Madonna-and-Child wooden panel wrapped in bright cream linen with an articulated upper corner fold.
 * @evidence contracts/development/common.md#meaningful-documentation States metre dimensions, local face orientation (+Z painted face, +Y top), flap range [0, 1], and resource disposal.
 * @evidence contracts/development/design.md#principled-representation Separates immutable physical dimensions and scene-graph hierarchy from time-sampled flap state.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only root placement, upper-flap control, painting anchor frame, and resource disposal.
 * @evidence contracts/development/entities.md#settings-realization Preserves exact 0.40 × 0.30 m dimensions, thick dark wooden frame, gold-and-blue Madonna iconography, and cream linen contrast.
 * @evidence contracts/development/entities.md#object-shape Immutable configuration with explicit readonly geometry dimensions and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Procedural deterministic CanvasTexture painting and articulated flap pivot shared across all views.
 */
export class Panel {
  /** Panel width in metres (`30 cm` per `docs/body/brief/props/panel.md#image`). */
  public static readonly WIDTH: number = 0.3;

  /** Panel height in metres (`40 cm` per `docs/body/brief/props/panel.md#image`). */
  public static readonly HEIGHT: number = 0.4;

  /** Thick wooden frame depth in metres (`3.2 cm`). */
  public static readonly DEPTH: number = 0.032;

  /** Root Three.js group placed in canonical world space. */
  public readonly object: THREE.Group;

  /** Pivot group carrying the hinged upper-right linen corner flap. */
  private readonly flapPivot: THREE.Group;

  /** Anchor group inside the dry inner upper-right linen fold where the pledge note sits. */
  public readonly noteAnchor: THREE.Group;

  /** Owned GPU resources retired on {@link dispose}. */
  private readonly geometries: THREE.BufferGeometry[] = [];

  /** Owned materials retired on {@link dispose}. */
  private readonly materials: THREE.Material[] = [];

  /** Owned textures retired on {@link dispose}. */
  private readonly textures: THREE.Texture[] = [];

  /**
   * Construct the wrapped Madonna-and-Child devotional panel (`0.30 × 0.40 m`)
   * with its procedural tempera painting and articulated upper linen flap.
   */
  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "panel";

    const w: number = Panel.WIDTH;
    const h: number = Panel.HEIGHT;
    const border: number = 0.028;

    const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // Thick dark walnut wooden panel back and recessed frame (#image), spaced with >= 2 mm clearance so zero sub-meshes self-penetrate.
    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b2618,
        roughness: 0.72,
        metalness: 0.06,
      }),
    );
    const backing = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w, h, 0.012)),
      woodMat,
    );
    backing.position.set(0, 0, -0.004);
    backing.castShadow = true;
    backing.receiveShadow = true;
    this.object.add(backing);

    // Raised wooden perimeter frame rails sitting cleanly in front of backing (`z ∈ [0.004, 0.014]`).
    const railDepth: number = 0.01;
    const railZ: number = 0.009;
    const topRail = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w, border, railDepth)),
      woodMat,
    );
    topRail.position.set(0, h * 0.5 - border * 0.5, railZ);
    const botRail = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w, border, railDepth)),
      woodMat,
    );
    botRail.position.set(0, -h * 0.5 + border * 0.5, railZ);
    const leftRail = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(border, h - border * 2 - 0.004, railDepth)),
      woodMat,
    );
    leftRail.position.set(-w * 0.5 + border * 0.5, 0, railZ);
    const rightRail = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(border, h - border * 2 - 0.004, railDepth)),
      woodMat,
    );
    rightRail.position.set(w * 0.5 - border * 0.5, 0, railZ);
    this.object.add(topRail, botRail, leftRail, rightRail);

    // Painted Madonna-and-Child tempera & gold-leaf face recessed cleanly inside frame rails (`z = 0.005`).
    const paintingTexture: THREE.Texture | null = this.buildPaintingTexture();
    const paintingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: paintingTexture === null ? 0xd9ad42 : 0xffffff,
        ...(paintingTexture === null ? {} : { map: paintingTexture }),
        roughness: 0.38,
        metalness: 0.28,
      }),
    );
    const painting = new THREE.Mesh(
      trackGeom(new THREE.PlaneGeometry(w - border * 2 - 0.004, h - border * 2 - 0.004)),
      paintingMat,
    );
    painting.position.set(0, 0, 0.005);
    painting.name = "panel_painting";
    this.object.add(painting);

    // Bright cream linen wrap covering back and lower front cleanly without overlapping wood or flap (#wrap).
    const linenWetMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd6cbb4,
        roughness: 0.88,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    );
    const linenDryMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xefe7d5,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );

    // Rear wrap slab cleanly behind wooden backing (`z ∈ [-0.018, -0.012]`).
    const backWrap = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w + 0.008, h + 0.008, 0.006)),
      linenWetMat,
    );
    backWrap.position.set(0, 0, -0.015);
    backWrap.castShadow = true;
    backWrap.receiveShadow = true;
    this.object.add(backWrap);

    // Lower front cloth wrap covering bottom 42% cleanly in front of frame rails (`z ∈ [0.017, 0.023]`).
    const lowerFrontWrap = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w + 0.008, h * 0.43, 0.006)),
      linenWetMat,
    );
    lowerFrontWrap.position.set(0, -h * 0.285, 0.02);
    lowerFrontWrap.castShadow = true;
    this.object.add(lowerFrontWrap);

    // Left vertical edge tuck cleanly outside left wooden edge (`x < -w/2 - 0.004`).
    const leftEdgeWrap = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.012, h + 0.008, 0.024)),
      linenWetMat,
    );
    leftEdgeWrap.position.set(-w * 0.5 - 0.012, 0, -0.001);
    this.object.add(leftEdgeWrap);

    // Hemp binding cord resting cleanly in front of lower front wrap (`z = 0.026`).
    const cordMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c6548,
        roughness: 0.9,
      }),
    );
    const cord = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(w + 0.012, 0.01, 0.004)),
      cordMat,
    );
    cord.position.set(0, -h * 0.14, 0.026);
    this.object.add(cord);

    // Inner dry linen pocket anchor sitting cleanly in front of the upper-right painting (`z = 0.011`).
    this.noteAnchor = new THREE.Group();
    this.noteAnchor.name = "panel_note_anchor";
    this.noteAnchor.position.set(w * 0.21, h * 0.16, 0.011);
    this.noteAnchor.rotation.set(0, 0, -0.1);
    this.object.add(this.noteAnchor);

    // Articulated upper front linen corner flap hinged cleanly above lowerFrontWrap (`y = -0.024, z = 0.026`).
    this.flapPivot = new THREE.Group();
    this.flapPivot.name = "panel_linen_flap";
    this.flapPivot.position.set(-w * 0.49, -0.022, 0.026);
    this.object.add(this.flapPivot);

    const flapWidth: number = w + 0.008;
    const flapHeight: number = h * 0.57;
    const flapOuter = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(flapWidth, flapHeight, 0.005)),
      linenDryMat,
    );
    flapOuter.position.set(flapWidth * 0.49, flapHeight * 0.5, 0.004);
    flapOuter.castShadow = true;
    this.flapPivot.add(flapOuter);
  }

  /**
   * Place the wrapped panel at an exact world rigid transform.
   *
   * @param transform World position (metres) and unit quaternion.
   * @evidence contracts/development/common.md#meaningful-documentation Copies world metre position and unit quaternion onto the root group.
   * @evidence contracts/development/implementation.md#principled-implementation Direct rigid-transform assignment keeps panel scale invariant.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time vector and quaternion copy.
   * @evidence contracts/development/entities.md#settings-realization Places the rigid 40 × 30 cm wrapped devotional panel without deforming its wooden frame.
   * @evidence contracts/development/entities.md#object-shape Updates only the root transform of `Panel`.
   * @evidence contracts/development/entities.md#controls-and-source Applies exact bone-driven world custody transforms deterministically.
   */
  public setTransform(transform: IAutoMovieRigidTransform): void {
    this.object.position.set(
      transform.position.x,
      transform.position.y,
      transform.position.z,
    );
    this.object.quaternion.set(
      transform.rotation.x,
      transform.rotation.y,
      transform.rotation.z,
      transform.rotation.w,
    );
  }

  /**
   * Set how far the upper cream-linen corner flap is folded open (`0` fully
   * closed, `1` wide open revealing painting and tucked note).
   *
   * @param amount Opening factor clamped to `[0, 1]`.
   * @evidence contracts/development/common.md#meaningful-documentation Maps normalized flap opening in `[0, 1]` to hinge pitch and peel rotation.
   * @evidence contracts/development/implementation.md#principled-implementation Rotates the flap pivot outward and down-left so it clears the painting completely without intersecting the frame.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time Euler write with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Reveals the recessed Madonna-and-Child painting and tucked pledge note when opened in Beat 2 or popped in Beat 4.
   * @evidence contracts/development/entities.md#object-shape Articulates only the owned `flapPivot` hinge group.
   * @evidence contracts/development/entities.md#controls-and-source Maps clamped `[0, 1]` scalar deterministically to hinge rotation.
   */
  public setFlapOpen(amount: number): void {
    const t: number = Math.max(0, Math.min(1, amount));
    this.flapPivot.rotation.set(t * 0.26, -t * 2.55, t * 0.16);
  }

  /**
   * Release all owned geometries, materials, and textures.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every GPU resource allocated by the panel.
   * @evidence contracts/development/implementation.md#principled-implementation Iterates tracked arrays without leaving stray WebGL buffers.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in the small fixed mesh count.
   * @evidence contracts/development/entities.md#settings-realization Retires the panel painting texture, linen wrap, and wooden frame meshes cleanly.
   * @evidence contracts/development/entities.md#object-shape Releases only buffers tracked by `Panel`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic teardown of all GPU handles.
   */
  public dispose(): void {
    for (const tex of this.textures) tex.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const geom of this.geometries) geom.dispose();
  }

  /**
   * Paint the late-medieval Italian Madonna-and-Child tempera panel on gold
   * leaf onto a deterministic 2D canvas when running in a browser/WebGL host.
   */
  private buildPaintingTexture(): THREE.Texture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 680;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    // Burnished gold-leaf tempera background with subtle warm radial vignette.
    const goldGrad = ctx.createRadialGradient(256, 260, 40, 256, 340, 420);
    goldGrad.addColorStop(0, "#f2cf68");
    goldGrad.addColorStop(0.55, "#d8a83b");
    goldGrad.addColorStop(1, "#9c7021");
    ctx.fillStyle = goldGrad;
    ctx.fillRect(0, 0, 512, 680);

    // Gothic pointed-arch tooling border in dark burnished gold.
    ctx.strokeStyle = "#6e4b12";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(32, 650);
    ctx.lineTo(32, 220);
    ctx.quadraticCurveTo(32, 54, 256, 28);
    ctx.quadraticCurveTo(480, 54, 480, 220);
    ctx.lineTo(480, 650);
    ctx.closePath();
    ctx.stroke();

    // Inner punched gold halo behind the Madonna's head.
    ctx.fillStyle = "#f9de7d";
    ctx.beginPath();
    ctx.arc(245, 200, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5f18";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Small gold halo behind the Christ Child.
    ctx.fillStyle = "#f7db77";
    ctx.beginPath();
    ctx.arc(335, 315, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5f18";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Ultramarine blue cloak & veil of the Madonna (#image: "금빛 바탕에 푸른 옷의 성모").
    const blueGrad = ctx.createLinearGradient(110, 150, 390, 660);
    blueGrad.addColorStop(0, "#24549c");
    blueGrad.addColorStop(0.5, "#193e7a");
    blueGrad.addColorStop(1, "#102854");
    ctx.fillStyle = blueGrad;
    ctx.beginPath();
    ctx.moveTo(82, 660);
    ctx.quadraticCurveTo(105, 360, 165, 220);
    ctx.quadraticCurveTo(210, 118, 255, 126);
    ctx.quadraticCurveTo(320, 138, 345, 260);
    ctx.quadraticCurveTo(410, 410, 430, 660);
    ctx.closePath();
    ctx.fill();

    // Crimson inner tunic peek at chest.
    ctx.fillStyle = "#8e2824";
    ctx.beginPath();
    ctx.moveTo(195, 290);
    ctx.lineTo(295, 290);
    ctx.lineTo(315, 480);
    ctx.lineTo(175, 480);
    ctx.closePath();
    ctx.fill();

    // Gold trim along the Madonna's blue veil and robe edge.
    ctx.strokeStyle = "#e8be52";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(155, 650);
    ctx.quadraticCurveTo(170, 380, 200, 240);
    ctx.quadraticCurveTo(235, 134, 278, 154);
    ctx.quadraticCurveTo(310, 215, 296, 330);
    ctx.stroke();

    // Madonna face (warm ivory-ochre tempera oval, gently inclined toward Child).
    ctx.fillStyle = "#e6c39c";
    ctx.beginPath();
    ctx.ellipse(244, 206, 40, 52, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5338";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Serene facial features (brows, downcast eyes, nose bridge, small mouth).
    ctx.strokeStyle = "#5c3b28";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(228, 202, 8, Math.PI * 0.15, Math.PI * 0.85);
    ctx.moveTo(252, 204);
    ctx.arc(260, 202, 8, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(244, 200);
    ctx.lineTo(243, 222);
    ctx.stroke();
    ctx.fillStyle = "#b55f52";
    ctx.beginPath();
    ctx.ellipse(243, 234, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Christ Child nestled in Madonna's arms (reddish-ochre robe & warm face).
    ctx.fillStyle = "#b8442f";
    ctx.beginPath();
    ctx.ellipse(324, 412, 62, 88, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e8be52";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#ebd0ad";
    ctx.beginPath();
    ctx.ellipse(332, 316, 28, 34, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5338";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Madonna's cradling hand supporting the Child.
    ctx.fillStyle = "#e3be96";
    ctx.beginPath();
    ctx.ellipse(268, 430, 38, 18, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5338";
    ctx.lineWidth = 2;
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }
}
