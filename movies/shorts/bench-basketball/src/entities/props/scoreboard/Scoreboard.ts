import * as THREE from "three";

import { BasketballCourtLayout } from "../../../laws/basketball/BasketballCourtLayout";

/**
 * High-contrast Buksan High gymnasium wall scoreboard displaying quarter,
 * Buksan vs Opponent scores, live digital game clock, buzzer highlight state,
 * and the handwritten `연습 경기` paper sign mounted directly beneath it.
 *
 * @evidence docs/body/brief/props/scoreboard.md Realizes the wall scoreboard with left `북산` score, right `상대` score, center `4쿼터` game clock, `0.0` buzzer highlight, `60–59` final score update, and taped `연습 경기` sign underneath.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the north-wall mounting (`BasketballCourtLayout.SCOREBOARD_POSITION`, facing `-Z`), default initial readout (`4쿼터`, `58–59`, `6.2`), `update(state)`, `Scoreboard.formatClock(seconds)`, and `dispose()`.
 * @evidence contracts/development/design.md#principled-representation Uses an explicit `Scoreboard.IState` snapshot (`quarter`, `buksanScore`, `opponentScore`, `clockText`, `buzzerLit`) rendered onto a `1024x352` sRGB canvas texture plus a separate `512x128` handwritten `연습 경기` sign plane.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `object`, `update`, `Scoreboard.formatClock`, `dispose`, and `Scoreboard.IState`, keeping Three.js buffers and canvas context private.
 * @evidence contracts/development/entities.md#settings-realization Positions the scoreboard and `연습 경기` sign on the north gymnasium wall using `BasketballCourtLayout` dimensions (`3.6 m x 1.24 m`) so quarter, scores, live countdown, and crimson `0.0` buzzer state remain readable in silent 3D frames across both shorts.
 * @evidence contracts/development/entities.md#object-shape Immutable prop structure (`readonly object` and private GPU arrays) with no cross-entity imports; scenes supply deterministic `Scoreboard.IState` snapshots at each seek time.
 * @evidence contracts/development/entities.md#controls-and-source Deterministically redraws from `Scoreboard.IState` (with headless null-document fallback) and releases all owned geometries, materials, and textures in `dispose()`.
 */
export class Scoreboard {
  /** Root Three.js group mounted on the north gymnasium wall. */
  public readonly object: THREE.Group;

  private readonly canvas: HTMLCanvasElement | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly texture: THREE.CanvasTexture | null;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly extraTextures: THREE.Texture[] = [];
  private lastKey: string = "";

  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "prop.scoreboard";
    this.object.position.set(
      BasketballCourtLayout.SCOREBOARD_POSITION.x,
      BasketballCourtLayout.SCOREBOARD_POSITION.y,
      BasketballCourtLayout.SCOREBOARD_POSITION.z,
    );
    // Face -Z toward the court.
    this.object.rotation.y = Math.PI;

    if (typeof document !== "undefined") {
      this.canvas = document.createElement("canvas");
      this.canvas.width = 1024;
      this.canvas.height = 352;
      this.ctx = this.canvas.getContext("2d");
      this.texture = new THREE.CanvasTexture(this.canvas);
      this.texture.colorSpace = THREE.SRGBColorSpace;
    } else {
      this.canvas = null;
      this.ctx = null;
      this.texture = null;
    }

    const faceGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      BasketballCourtLayout.SCOREBOARD_WIDTH,
      BasketballCourtLayout.SCOREBOARD_HEIGHT,
    );
    const faceMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: this.texture === null ? 0x161c24 : 0xffffff,
      map: this.texture,
      side: THREE.DoubleSide,
    });
    const faceMesh: THREE.Mesh = new THREE.Mesh(faceGeom, faceMat);
    faceMesh.name = "prop.scoreboard.face";
    this.object.add(faceMesh);
    this.geometries.push(faceGeom);
    this.materials.push(faceMat);

    // Handwritten `연습 경기` paper sign taped below the scoreboard.
    const signTex: THREE.CanvasTexture | null = createPracticeSignTexture();
    const signGeom: THREE.PlaneGeometry = new THREE.PlaneGeometry(1.75, 0.44);
    const signMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: signTex === null ? 0xf5f1e6 : 0xffffff,
      map: signTex,
      side: THREE.DoubleSide,
    });
    const signMesh: THREE.Mesh = new THREE.Mesh(signGeom, signMat);
    signMesh.name = "prop.scoreboard.practiceSign";
    signMesh.position.set(
      0,
      -BasketballCourtLayout.SCOREBOARD_HEIGHT / 2 - 0.28,
      0.01,
    );
    this.object.add(signMesh);
    this.geometries.push(signGeom);
    this.materials.push(signMat);
    if (signTex !== null) this.extraTextures.push(signTex);

    this.update({
      quarter: "4쿼터",
      buksanScore: 58,
      opponentScore: 59,
      clockText: "6.2",
      buzzerLit: false,
    });
  }

  /**
   * Update the displayed scoreboard numbers and buzzer glow when state changes.
   *
   * @param state Complete scoreboard readout snapshot for the current frame.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `update` redraws the scoreboard LED cabinet canvas whenever any field of `Scoreboard.IState` changes and is a safe no-op in headless environments without `document`.
   * @evidence contracts/development/implementation.md#principled-implementation Maps every field of `state` (`quarter`, `buksanScore`, `opponentScore`, `clockText`, `buzzerLit`) onto fixed high-contrast layout coordinates and switches the border and clock box to crimson when `buzzerLit` is true.
   * @evidence contracts/development/implementation.md#efficient-algorithms Compares a compact string key against `lastKey` to skip redundant `1024x352` canvas redraws and GPU texture uploads when the visible readout is unchanged across frames.
   * @evidence contracts/development/entities.md#settings-realization Realizes live clock countdown, `0.0` buzzer emphasis, and post-swish `60–59` score flip directly on the north-wall scoreboard.
   * @evidence contracts/development/entities.md#object-shape Accepts an immutable `Scoreboard.IState` snapshot and never computes game-clock or scoring outcomes internally.
   * @evidence contracts/development/entities.md#controls-and-source Deterministically reflects any seeked state without history dependence (`lastKey` only suppresses identical repaints).
   */
  public update(state: Scoreboard.IState): void {
    const key: string = `${state.quarter}|${state.buksanScore}|${state.opponentScore}|${state.clockText}|${state.buzzerLit ? 1 : 0}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    if (this.ctx === null || this.canvas === null || this.texture === null) {
      return;
    }

    const ctx: CanvasRenderingContext2D = this.ctx;
    const W: number = this.canvas.width;
    const H: number = this.canvas.height;

    // Dark matte LED cabinet background.
    ctx.fillStyle = "#11161f";
    ctx.fillRect(0, 0, W, H);

    // Outer frame (flashes bright crimson when buzzer sounds at 0.0!).
    ctx.strokeStyle = state.buzzerLit ? "#ff242c" : "#3a475c";
    ctx.lineWidth = state.buzzerLit ? 20 : 12;
    ctx.strokeRect(10, 10, W - 20, H - 20);

    // Quarter header pill.
    ctx.fillStyle = "#222c3c";
    ctx.fillRect(W / 2 - 115, 24, 230, 56);
    ctx.fillStyle = "#f2c94c";
    ctx.font = "800 36px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.quarter, W / 2, 54);

    // Center digital clock box.
    ctx.fillStyle = state.buzzerLit ? "#3b0a0e" : "#0a0e14";
    ctx.fillRect(W / 2 - 165, 98, 330, 198);
    ctx.strokeStyle = state.buzzerLit ? "#ff2c34" : "#2f3a4d";
    ctx.lineWidth = 6;
    ctx.strokeRect(W / 2 - 165, 98, 330, 198);
    ctx.fillStyle = state.buzzerLit ? "#ff3b42" : "#ff6b4a";
    ctx.font = "900 132px 'Consolas', 'Courier New', monospace";
    ctx.fillText(state.clockText, W / 2, 204);

    // Left panel: 북산 (Home).
    ctx.fillStyle = "#f4f6fa";
    ctx.font = "800 50px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
    ctx.fillText("북산", 175, 76);
    ctx.fillStyle = "#0a0e14";
    ctx.fillRect(54, 114, 242, 182);
    ctx.fillStyle = "#ff4c4c";
    ctx.font = "900 138px 'Consolas', 'Courier New', monospace";
    ctx.fillText(String(state.buksanScore), 175, 212);

    // Right panel: 상대 (Guest).
    ctx.fillStyle = "#cbd6e8";
    ctx.font = "800 50px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
    ctx.fillText("상대", W - 175, 76);
    ctx.fillStyle = "#0a0e14";
    ctx.fillRect(W - 296, 114, 242, 182);
    ctx.fillStyle = "#f4c842";
    ctx.font = "900 138px 'Consolas', 'Courier New', monospace";
    ctx.fillText(String(state.opponentScore), W - 175, 212);

    this.texture.needsUpdate = true;
  }

  /**
   * Format a game clock value in seconds to `M:SS` or `S.t` under 10 seconds.
   *
   * @param seconds Remaining game clock in seconds (negative inputs clamp to `0`).
   * @returns Formatted digital clock string (`"0:52"`, `"6.2"`, `"0.0"`).
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the input unit (seconds), clamping at `0`, and the exact switch at `10.0 s` between `M:SS` (`>= 10 s`) and tenth-second `S.t` (`< 10 s`).
   * @evidence contracts/development/implementation.md#principled-implementation Follows basketball scoreboard convention (`docs/research/basketball/last-possession.md#game-clock`): clamps negatives to `0`, formats sub-10-second final-possession clocks to one decimal (`toFixed(1)`), and floors whole seconds into `M:SS` at or above `10 s`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Pure `O(1)` arithmetic and string formatting with zero state or external dependencies.
   * @evidence contracts/development/entities.md#settings-realization Matches the exact scoreboard readouts specified in both screenplays (`0:52`, `0:38`, `0:30`, `0:28`, `0:21`, `0:16`, `11.2` / `0:11`, `6.2`, `0.3`, `0.0`).
   * @evidence contracts/development/entities.md#object-shape Stateless utility on `Scoreboard` that converts numeric seconds to display text without mutating entity state.
   * @evidence contracts/development/entities.md#controls-and-source Pure deterministic formatter producing identical clock text on every seek and replay.
   */
  public static formatClock(seconds: number): string {
    const clamped: number = Math.max(0, seconds);
    if (clamped < 10) {
      return clamped.toFixed(1);
    }
    const whole: number = Math.floor(clamped);
    const mins: number = Math.floor(whole / 60);
    const secs: number = whole % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  /**
   * Release GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `dispose()` releases all scoreboard and practice-sign geometries, materials, and canvas textures.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes every entry in `geometries`, `materials`, `texture`, and `extraTextures` allocated in the constructor.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` cleanup over the fixed two-plane scoreboard assembly (2 geometries, 2 materials, <= 2 textures).
   * @evidence contracts/development/entities.md#settings-realization Cleanly disposes both the scoreboard face and the taped `연습 경기` sign on scene unmount.
   * @evidence contracts/development/entities.md#object-shape Touches only `Scoreboard`'s private GPU resource lists.
   * @evidence contracts/development/entities.md#controls-and-source Completes the deterministic acquire/release lifecycle for the procedural scoreboard prop.
   */
  public dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.texture?.dispose();
    for (const t of this.extraTextures) t.dispose();
  }
}

export namespace Scoreboard {
  /**
   * Snapshot of displayed scoreboard values.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents the five display fields (`quarter`, integer `buksanScore`, integer `opponentScore`, preformatted `clockText`, and `buzzerLit` flag).
   * @evidence contracts/development/design.md#principled-representation Captures the entire visible scoreboard state as five required `readonly` fields so no partial or ambiguous readout can be passed to `Scoreboard.update`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the exact five fields rendered on the Buksan gymnasium scoreboard cabinet.
   * @evidence contracts/development/entities.md#settings-realization Represents the quarter label, home/guest points, clock display, and `0.0` buzzer emphasis required by `docs/body/brief/props/scoreboard.md`.
   * @evidence contracts/development/entities.md#object-shape Immutable data-transfer interface with strictly `readonly` primitive fields.
   * @evidence contracts/development/entities.md#controls-and-source Defines the fixed state contract from which `Scoreboard.update` reproduces every frame's display deterministically.
   */
  export interface IState {
    readonly quarter: string;
    readonly buksanScore: number;
    readonly opponentScore: number;
    readonly clockText: string;
    readonly buzzerLit: boolean;
  }
}

/** Paint the taped handwritten `연습 경기` paper sign below the scoreboard. */
function createPracticeSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (ctx === null) return null;
  ctx.fillStyle = "#f4efe1";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#d2c8b0";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = "#22201d";
  ctx.font = "800 66px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("연습 경기", 256, 66);
  const tex: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
