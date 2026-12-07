import * as THREE from "three";

/**
 * Small folded rag-paper pledge note tucked inside the dry inner linen fold of
 * the Madonna-and-Child panel (`docs/body/brief/props/pledge-note.md#fold`,
 * `docs/research/history/mont-cenis.md#paper`).
 *
 * Mounted on the panel's inner-fold anchor so it stays sheltered inside the
 * dry linen while closed and becomes cleanly visible beside the painting when
 * the knight lifts the upper cloth corner in Beat 2.
 *
 * @evidence docs/body/brief/props/pledge-note.md Realizes the small folded handwritten paper slip tucked inside the dry inner cloth fold of the panel.
 * @evidence contracts/development/common.md#meaningful-documentation States physical slip size in metres (`0.13 × 0.085 m`), sepia ink texture, and disposal contract.
 * @evidence contracts/development/design.md#principled-representation Encapsulates immutable rag-paper geometry and visibility toggle with no external dependencies.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only its Three.js group and disposal method.
 * @evidence contracts/development/entities.md#settings-realization Matches medieval rag-paper color, fold crease, and iron-gall ink handwriting lines from `docs/research/history/mont-cenis.md#paper`.
 * @evidence contracts/development/entities.md#object-shape Immutable geometry with zero imports of other entities.
 * @evidence contracts/development/entities.md#controls-and-source Deterministic procedural canvas handwriting texture with pure-Node fallback.
 */
export class PledgeNote {
  /** Note width in metres (`13 cm`). */
  public static readonly WIDTH: number = 0.13;

  /** Note height in metres (`8.5 cm`). */
  public static readonly HEIGHT: number = 0.085;

  /** Root Three.js group mounted onto the panel's inner linen fold anchor. */
  public readonly object: THREE.Group;

  /** Owned GPU resources retired on {@link dispose}. */
  private readonly geometry: THREE.BufferGeometry;

  /** Owned material retired on {@link dispose}. */
  private readonly material: THREE.Material;

  /** Owned texture retired on {@link dispose}. */
  private readonly texture: THREE.Texture | null;

  /**
   * Construct the folded rag-paper pledge note and its procedural sepia ink
   * handwriting texture once.
   */
  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "pledge_note";

    this.texture = this.buildScriptTexture();
    this.geometry = new THREE.PlaneGeometry(
      PledgeNote.WIDTH,
      PledgeNote.HEIGHT,
    );
    this.material = new THREE.MeshStandardMaterial({
      color: this.texture === null ? 0xeadcc0 : 0xffffff,
      ...(this.texture === null ? {} : { map: this.texture }),
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.name = "pledge_note_sheet";
    this.object.add(mesh);
  }

  /**
   * Dispose owned geometry, material, and texture.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Releases all GPU buffers owned by the pledge note.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes texture, material, and geometry cleanly.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time cleanup.
   * @evidence contracts/development/entities.md#settings-realization Retires the rag-paper slip and sepia handwriting texture cleanly.
   * @evidence contracts/development/entities.md#object-shape Releases only buffers owned by `PledgeNote`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic single-pass teardown.
   */
  public dispose(): void {
    this.texture?.dispose();
    this.material.dispose();
    this.geometry.dispose();
  }

  /**
   * Draw warm rag-paper tone, horizontal crease, and iron-gall medieval
   * cursive script lines onto a deterministic canvas texture.
   */
  private buildScriptTexture(): THREE.Texture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 336;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    // Warm medieval rag-paper base with lightly aged deckled edges.
    ctx.fillStyle = "#efe2c2";
    ctx.fillRect(0, 0, 512, 336);
    ctx.strokeStyle = "#b89c72";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 326);

    // Subtle centre fold shadow.
    ctx.strokeStyle = "rgba(110, 82, 48, 0.28)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 168);
    ctx.lineTo(498, 168);
    ctx.stroke();

    // Sepia iron-gall handwritten medieval Latin/Italian script strokes.
    ctx.strokeStyle = "#3a2517";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    const lines: readonly number[] = [72, 126, 206, 258];
    for (let li = 0; li < lines.length; li++) {
      const baseY: number = lines[li]!;
      const endX: number = li === lines.length - 1 ? 350 : 458;
      ctx.beginPath();
      ctx.moveTo(48, baseY);
      for (let x = 56; x <= endX; x += 14) {
        const wave: number =
          Math.sin(x * 0.13 + li * 2.1) * 7 + Math.cos(x * 0.29 + li) * 4;
        ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }

    // Small red wax seal impression in lower-right corner for quick visual legibility.
    ctx.fillStyle = "#8d261f";
    ctx.beginPath();
    ctx.arc(432, 266, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5c1712";
    ctx.lineWidth = 3;
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
}
