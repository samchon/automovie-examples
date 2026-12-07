import type { IAutoMovieVector3 } from "@automovie/interface";
import type { IAutoMovieRenderDrawView } from "@automovie/render";
import * as THREE from "three";

import { MountainPathSlope } from "../../../laws/motion/MountainPathSlope";

/**
 * Seven-beat cinematic camera choreography, named inspection views, and Beat 2
 * Korean subtitle plate for "Toll"
 * (`docs/body/screenplay/toll/010-mountain-path.md`,
 * `docs/body/brief/props/pledge-note.md#fold`).
 *
 * Places the delivery `THREE.PerspectiveCamera` deterministically from film
 * seconds `t` and live performer/prop focus anchors across all seven beats:
 * 1. Beat 1 (0–7s): Three-quarter low-angle tracking shot downhill showing wet
 *    stepping stones, rain streaks, bright cream-linen bundle, and right-hip brown leather purse.
 * 2. Beat 2 (7–17s): Tight insert close-up framing the opened upper linen flap,
 *    gold-ground Madonna-and-Child painting, and tucked pledge note while
 *    displaying the Korean subtitle `약속대로 이 성모상을 예배당에 맡겨 주십시오.`
 *    cleanly in the lower safe-title bar without touching the painting.
 * 3. Beat 3 (17–27s): Abrupt-halt reaction into a wide/medium-wide framing
 *    where all five brigands are individually countable edge-to-edge across the
 *    bend, then medium two-shot emphasizing the brown-hooded leader pointing at
 *    the knight's purse and extending an open palm.
 * 4. Beat 4 (27–36s): Medium-low angle capturing the non-martial lunge, hard
 *    right-knee impact into muddy ground (splash + torn reddened knee mark +
 *    popped linen flap), rise off left foot, and right-knee buckle while the
 *    five brigands stand firm watching.
 * 5. Beat 5 (36–45s): Signature over-the-shoulder / POV framing aligning the
 *    distant stone chapel roof and cross directly over the five brigands'
 *    shoulders, shifting into a tight exchange shot of the brown leather purse
 *    transferring cleanly from the knight's right hip to the leader's open palm.
 * 6. Beat 6 (45–51s): Close-up on the leader opening the purse drawstring to
 *    reveal gleaming gold coins, then widening smoothly as all five brigands
 *    part to both edges, opening the wet dirt-and-stone corridor downhill.
 * 7. Beat 7 (51–60s): Medium tracking shot from downslope contrasting the
 *    knight's asymmetric injured right-knee limp against Beat 1's even gait,
 *    tightening onto his protective closing gesture pulling the dark wool cloak
 *    fold over the wrapped panel top toward the distant chapel.
 *
 * @evidence docs/body/brief/sets/mountain-path.md Realizes the mountain-path bend framing, Beat 5 distant stone chapel sightline alignment, and Beat 1–7 descent camera progression.
 * @evidence docs/body/brief/props/pledge-note.md Realizes Beat 2's tight insert close-up and lower-third Korean subtitle plate (`약속대로 이 성모상을 예배당에 맡겨 주십시오.`).
 * @evidence contracts/development/common.md#meaningful-documentation Documents camera units (metres, vertical FOV degrees), beat cut instants, focus inputs, subtitle safe-title geometry, and disposal.
 * @evidence contracts/development/design.md#principled-representation Separates pure camera placement (`apply`) and inspection viewpoints (`views`) from GPU subtitle resources.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only delivery placement, diagnostic view table, subtitle overlay group, and disposal.
 * @evidence contracts/development/entities.md#settings-realization Aligns Beat 5 chapel cross over brigands' shoulders and keeps Beat 2 Korean subtitle crisp and clear of the Madonna painting.
 * @evidence contracts/development/entities.md#object-shape Stateless camera solver with readonly subtitle group and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Deterministic closed-form camera cuts and smoothstep tracking over film seconds `t`.
 */
export class TollCamera {
  /** Live world-space focus points supplied by the scene at each sampled second. */
  public static readonly SUBTITLE_TEXT: string =
    "약속대로 이 성모상을 예배당에 맡겨 주십시오.";

  /** Camera-attached lower-third Korean subtitle plate active during Beat 2. */
  public readonly subtitleGroup: THREE.Group;

  /** Owned subtitle mesh geometry retired on {@link dispose}. */
  private readonly subtitleGeometry: THREE.BufferGeometry;

  /** Owned subtitle material retired on {@link dispose}. */
  private readonly subtitleMaterial: THREE.MeshBasicMaterial;

  /** Owned subtitle canvas texture retired on {@link dispose}. */
  private readonly subtitleTexture: THREE.Texture | null;

  /**
   * Construct the camera controller and Beat 2 camera-attached lower-third
   * Korean subtitle overlay plate.
   */
  public constructor() {
    this.subtitleGroup = new THREE.Group();
    this.subtitleGroup.name = "beat2_korean_subtitle";
    this.subtitleTexture = this.buildSubtitleTexture();
    this.subtitleGeometry = new THREE.PlaneGeometry(0.46, 0.068);
    this.subtitleMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      ...(this.subtitleTexture === null ? {} : { map: this.subtitleTexture }),
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const plate = new THREE.Mesh(this.subtitleGeometry, this.subtitleMaterial);
    plate.renderOrder = 999;
    // Positioned at lower-third safe-title bar in camera-local space (z = -0.62 m).
    plate.position.set(0, -0.155, -0.62);
    this.subtitleGroup.add(plate);
    this.subtitleGroup.visible = false;
  }

  /**
   * Place the delivery perspective camera and update Beat 2 subtitle visibility
   * for exact film second `t`.
   *
   * @param camera Delivery perspective camera to position and orient.
   * @param t Exact film second in `[0, 60]`.
   * @param focus Live world anchors read from the posed scene at `t`.
   * @evidence contracts/development/common.md#meaningful-documentation Maps film second `t` and live world anchors to exact camera position, look target, vertical FOV, and subtitle fade.
   * @evidence contracts/development/implementation.md#principled-implementation Uses clean editorial cuts between distinct dramatic beats and smooth minimum-jerk tracking within shots so every required subject, prop, and sightline stays readable.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time closed-form piecewise evaluation with zero per-frame allocations.
   * @evidence contracts/development/entities.md#settings-realization Frames every brief subject, Beat 2 painting + subtitle, all five brigands, and Beat 5's chapel cross over the brigands' shoulders.
   * @evidence contracts/development/entities.md#object-shape Writes only onto the caller's delivery camera and the owned `subtitleGroup`.
   * @evidence contracts/development/entities.md#controls-and-source Pure closed-form function of film second `t` and live focus anchors.
   */
  public apply(
    camera: THREE.PerspectiveCamera,
    t: number,
    focus: TollCamera.IFocus,
  ): void {
    const k = focus.knight;
    const l = focus.leader;
    const p = focus.panel;
    const u = focus.purse;
    const ch = MountainPathSlope.CHAPEL_POSITION;

    let eyeX: number;
    let eyeY: number;
    let eyeZ: number;
    let lookX: number;
    let lookY: number;
    let lookZ: number;
    let fov: number = 38;

    if (t < 7.0) {
      // Beat 1 (0–7s): Three-quarter front-right downhill tracking shot showing wet stones,
      // rain streaks, bright cream-linen bundle, and warm brown leather belt-purse at right hip.
      const s: number = smoothstep(0, 7.0, t);
      eyeX = -1.18 - s * 0.14;
      eyeY = k.y + 1.02;
      eyeZ = k.z + 2.55 - s * 0.2;
      lookX = k.x - 0.04;
      lookY = k.y + 0.92;
      lookZ = k.z + 0.05;
      fov = 38;
    } else if (t < 9.0) {
      // Beat 2a (7–9s): Medium-close on knight stopping and lifting the upper wet linen corner.
      const s: number = smoothstep(7.0, 9.0, t);
      eyeX = lerp(-0.85, -0.52, s);
      eyeY = k.y + lerp(1.22, 1.32, s);
      eyeZ = k.z + lerp(1.65, 1.08, s);
      lookX = lerp(k.x, p.x, s);
      lookY = lerp(k.y + 1.08, p.y + 0.02, s);
      lookZ = lerp(k.z + 0.12, p.z, s);
      fov = lerp(35, 30, s);
    } else if (t < 15.6) {
      // Beat 2b (9–15.6s): Tight insert close-up on the revealed Madonna-and-Child panel & tucked note,
      // centered cleanly on the painting so the folded-back cloth edge stays out of the left foreground.
      const s: number = smoothstep(9.0, 15.6, t);
      eyeX = p.x + 0.04 + s * 0.02;
      eyeY = p.y + 0.04;
      eyeZ = p.z + 0.8 - s * 0.04;
      lookX = p.x + 0.01;
      lookY = p.y - 0.02;
      lookZ = p.z;
      fov = 33;
    } else if (t < 17.0) {
      // Beat 2c (15.6–17s): Pull back slightly as knight folds cloth neatly back and resumes walking.
      const s: number = smoothstep(15.6, 17.0, t);
      eyeX = lerp(p.x - 0.11, -1.05, s);
      eyeY = k.y + lerp(1.16, 1.12, s);
      eyeZ = k.z + lerp(0.95, 2.25, s);
      lookX = k.x;
      lookY = k.y + 0.98;
      lookZ = k.z + 0.1;
      fov = lerp(34, 38, s);
    } else if (t < 21.8) {
      // Beat 3a (17–21.8s): Wide/medium-wide establishing shot from behind/beside knight revealing
      // ALL FIVE brigands individually countable edge-to-edge across the bend.
      const s: number = smoothstep(17.0, 21.8, t);
      eyeX = lerp(-0.95, -0.55, s);
      eyeY = 1.48;
      eyeZ = -2.45 + s * 0.35;
      lookX = 0.02;
      lookY = 1.02;
      lookZ = 2.1;
      fov = 44;
    } else if (t < 27.0) {
      // Beat 3b (21.8–27s): Clean side-three-quarter two-shot showing brown-hooded leader pointing
      // squarely at the knight's right-hip purse & extending open palm while knight's right hand covers purse.
      const s: number = smoothstep(21.8, 27.0, t);
      eyeX = -2.35 + s * 0.12;
      eyeY = 1.18;
      eyeZ = 0.72 + s * 0.18;
      lookX = 0.02;
      lookY = 1.02;
      lookZ = 1.05;
      fov = 38;
    } else if (t < 31.4) {
      // Beat 4a (27–31.4s): Low-medium confrontation angle capturing leader lunge, knight twisting
      // to shield panel, hard right-knee impact into muddy ground + splash + torn reddened knee mark.
      const s: number = smoothstep(27.0, 31.4, t);
      eyeX = -1.78 + s * 0.18;
      eyeY = lerp(1.06, 0.72, smoothstep(27.6, 29.4, t));
      eyeZ = lerp(0.95, 1.38, s);
      lookX = k.x - 0.08;
      lookY = lerp(0.92, 0.56, smoothstep(28.0, 29.5, t));
      lookZ = k.z + 0.35;
      fov = 38;
    } else if (t < 36.0) {
      // Beat 4b (31.4–36s): Medium-wide framing knight pushing up off left foot, testing right foot ->
      // visible right-knee buckle & left-leg balance catch while all 5 brigands stand firm blocking road.
      const s: number = smoothstep(31.4, 36.0, t);
      eyeX = -1.65 - s * 0.25;
      eyeY = 1.02;
      eyeZ = -0.75 + s * 0.15;
      lookX = 0.05;
      lookY = 0.86;
      lookZ = 1.45;
      fov = 42;
    } else if (t < 40.4) {
      // Beat 5a (36–40.4s): Signature over-the-shoulder / POV sightline framing ALL 5 brigands across the road
      // with the distant stone chapel roof & cross rising directly above their shoulders.
      const s: number = smoothstep(36.0, 40.4, t);
      eyeX = k.x - 0.52;
      eyeY = k.y + 1.56 + s * 0.04;
      eyeZ = k.z - 1.48;
      lookX = lerp(l.x, ch.x, 0.5);
      lookY = lerp(1.22, ch.y + 3.9, 0.55);
      lookZ = lerp(l.z, ch.z, 0.45);
      fov = 44;
    } else if (t < 45.0) {
      // Beat 5b (40.4–45s): Tight medium-close on the right-hip purse detachment and clean custody
      // transfer from knight's right hand into the brown-hooded leader's open palm.
      const s: number = smoothstep(40.4, 45.0, t);
      eyeX = -1.48 + s * 0.1;
      eyeY = 1.12;
      eyeZ = 0.85 + s * 0.12;
      lookX = u.x;
      lookY = Math.max(0.88, u.y + 0.04);
      lookZ = u.z;
      fov = 34;
    } else if (t < 48.0) {
      // Beat 6a (45–48s): High-angle close-up on brown-hooded leader loosening the purse drawstring
      // at chest height so the gleaming gold/brass coins inside the open mouth shine unmistakably.
      const s: number = smoothstep(45.0, 48.0, t);
      eyeX = u.x - 0.36 + s * 0.06;
      eyeY = u.y + 0.42;
      eyeZ = u.z - 0.62 + s * 0.04;
      lookX = u.x;
      lookY = u.y + 0.01;
      lookZ = u.z;
      fov = 28;
    } else if (t < 51.0) {
      // Beat 6b (48–51s): Pull back behind knight as leader steps aside and all 4 remaining brigands
      // part smoothly to both edges, opening the wet dirt-and-stone corridor downhill.
      const s: number = smoothstep(48.0, 51.0, t);
      eyeX = lerp(-0.62, -0.32, s);
      eyeY = 1.44;
      eyeZ = -1.85;
      lookX = 0.0;
      lookY = 0.85;
      lookZ = 3.2;
      fov = 44;
    } else if (t < 56.0) {
      // Beat 7a (51–56s): Front-three-quarter low tracking shot downslope contrasting the knight's
      // asymmetric injured right-knee limp as he walks between the 5 parted brigands.
      const s: number = smoothstep(51.0, 56.0, t);
      eyeX = -1.15 + s * 0.25;
      eyeY = k.y + 0.92;
      eyeZ = k.z + 2.85;
      lookX = k.x;
      lookY = k.y + 0.88;
      lookZ = k.z;
      fov = 38;
    } else {
      // Beat 7b (56–60s): Tighter closing shot on the knight's right hand drawing a fold of his dark
      // wet wool cloak over the upper corner of the wrapped panel as he descends toward the chapel.
      const s: number = smoothstep(56.0, 60.0, t);
      eyeX = lerp(-0.85, -0.68, s);
      eyeY = k.y + lerp(1.14, 1.24, s);
      eyeZ = k.z + lerp(1.85, 2.35, s);
      lookX = k.x + 0.02;
      lookY = k.y + 1.06;
      lookZ = k.z;
      fov = lerp(34, 36, s);
    }

    camera.fov = fov;
    camera.position.set(eyeX, eyeY, eyeZ);
    camera.up.set(0, 1, 0);
    camera.lookAt(lookX, lookY, lookZ);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    // Beat 2 Korean subtitle visibility and smooth fade (9.8s–14.8s).
    const subStart: number = MountainPathSlope.BEATS.subtitleStart;
    const subEnd: number = MountainPathSlope.BEATS.subtitleEnd;
    if (t >= subStart && t <= subEnd) {
      const fadeIn: number = smoothstep(subStart, subStart + 0.35, t);
      const fadeOut: number = 1 - smoothstep(subEnd - 0.35, subEnd, t);
      this.subtitleMaterial.opacity = fadeIn * fadeOut;
      this.subtitleGroup.visible = true;
    } else {
      this.subtitleMaterial.opacity = 0;
      this.subtitleGroup.visible = false;
    }
  }

  /**
   * Build named diagnostic inspection views for `pnpm run capture --view <name>`.
   *
   * @param focusAt Reader returning live focus anchors at film second `t`.
   * @returns Named view placement callbacks for `IAutoMovieRenderFilmProduction.views`.
   * @evidence contracts/development/common.md#meaningful-documentation Provides overview, side, bend_front, panel_closeup, chapel_sightline, and gait_compare review viewpoints.
   * @evidence contracts/development/implementation.md#principled-implementation Computes deterministic camera position/target/FOV tuples without mutating the delivery camera.
   * @evidence contracts/development/implementation.md#efficient-algorithms Allocates one fixed record of closures at scene mount.
   * @evidence contracts/development/entities.md#settings-realization Supplies diagnostic viewpoints inspecting the bend layout, Beat 2 panel closeup, Beat 5 chapel sightline, and gait contrast.
   * @evidence contracts/development/entities.md#object-shape Returns readonly view callbacks without mutating delivery camera state.
   * @evidence contracts/development/entities.md#controls-and-source Pure deterministic placement derived from `focusAt(seconds)`.
   */
  public views(
    focusAt: (seconds: number) => TollCamera.IFocus,
  ): Readonly<Record<string, (seconds: number) => IAutoMovieRenderDrawView>> {
    return {
      overview: (): IAutoMovieRenderDrawView => ({
        position: { x: -7.5, y: 6.8, z: -2.0 },
        target: { x: 0.0, y: 0.8, z: 2.0 },
      }),
      side: (seconds: number): IAutoMovieRenderDrawView => {
        const f = focusAt(seconds);
        return {
          position: { x: -4.2, y: f.knight.y + 1.25, z: f.knight.z + 0.4 },
          target: { x: f.knight.x, y: f.knight.y + 0.95, z: f.knight.z + 0.4 },
        };
      },
      bend_front: (): IAutoMovieRenderDrawView => ({
        position: { x: -0.2, y: 1.55, z: -2.6 },
        target: { x: 0.0, y: 1.0, z: 2.2 },
      }),
      panel_closeup: (seconds: number): IAutoMovieRenderDrawView => {
        const f = focusAt(seconds);
        return {
          position: { x: f.panel.x - 0.12, y: f.panel.y + 0.06, z: f.panel.z + 0.68 },
          target: { x: f.panel.x, y: f.panel.y, z: f.panel.z },
        };
      },
      chapel_sightline: (seconds: number): IAutoMovieRenderDrawView => {
        const f = focusAt(seconds);
        return {
          position: { x: f.knight.x - 0.35, y: f.knight.y + 1.58, z: f.knight.z - 0.95 },
          target: {
            x: MountainPathSlope.CHAPEL_POSITION.x,
            y: MountainPathSlope.CHAPEL_POSITION.y + 3.6,
            z: MountainPathSlope.CHAPEL_POSITION.z,
          },
        };
      },
      gait_compare: (seconds: number): IAutoMovieRenderDrawView => {
        const f = focusAt(seconds);
        return {
          position: { x: -2.6, y: f.knight.y + 0.95, z: f.knight.z + 1.6 },
          target: { x: f.knight.x, y: f.knight.y + 0.72, z: f.knight.z },
        };
      },
    };
  }

  /**
   * Dispose subtitle overlay resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Retires subtitle texture, material, and plane geometry.
   * @evidence contracts/development/implementation.md#principled-implementation Releases each owned WebGL handle once.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time disposal.
   * @evidence contracts/development/entities.md#settings-realization Retires Beat 2's Korean subtitle plate geometry, material, and canvas texture cleanly.
   * @evidence contracts/development/entities.md#object-shape Releases only GPU buffers owned by `TollCamera`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic single-pass teardown.
   */
  public dispose(): void {
    this.subtitleTexture?.dispose();
    this.subtitleMaterial.dispose();
    this.subtitleGeometry.dispose();
  }

  /** Render crisp high-contrast Korean subtitle typography onto a transparent canvas. */
  private buildSubtitleTexture(): THREE.Texture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 188;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle dark translucent cinema backing pill for instant legibility over rain & dark wool.
    const padX: number = 96;
    const padY: number = 30;
    const rectW: number = canvas.width - padX * 2;
    const rectH: number = canvas.height - padY * 2;
    const r: number = 18;
    ctx.fillStyle = "rgba(10, 14, 19, 0.78)";
    ctx.beginPath();
    ctx.moveTo(padX + r, padY);
    ctx.lineTo(padX + rectW - r, padY);
    ctx.quadraticCurveTo(padX + rectW, padY, padX + rectW, padY + r);
    ctx.lineTo(padX + rectW, padY + rectH - r);
    ctx.quadraticCurveTo(
      padX + rectW,
      padY + rectH,
      padX + rectW - r,
      padY + rectH,
    );
    ctx.lineTo(padX + r, padY + rectH);
    ctx.quadraticCurveTo(padX, padY + rectH, padX, padY + rectH - r);
    ctx.lineTo(padX, padY + r);
    ctx.quadraticCurveTo(padX, padY, padX + r, padY);
    ctx.closePath();
    ctx.fill();

    // Crisp Korean subtitle line (#s01-b02).
    ctx.font =
      '600 44px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f7f5ee";
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillText(TollCamera.SUBTITLE_TEXT, canvas.width * 0.5, canvas.height * 0.52);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
}

/** Companion types for {@link TollCamera}. */
export namespace TollCamera {
  /**
   * World anchor positions supplied by the scene for camera targeting at second `t`.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Names the four canonical world-metre anchor points (`knight`, `leader`, `panel`, `purse`) read by `TollCamera.apply` and `views`.
   * @evidence contracts/development/design.md#principled-representation Passes immutable world-space positions instead of leaking Three.js objects or actor internals into the camera entity.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four focus points needed across all seven beats.
   * @evidence contracts/development/entities.md#settings-realization Carries live knight, leader, panel, and purse world coordinates to keep Beat 1–7 framing and Beat 5 chapel sightline accurate.
   * @evidence contracts/development/entities.md#object-shape Pure readonly value record with zero cross-entity class references.
   * @evidence contracts/development/entities.md#controls-and-source Supplied deterministically from posed world bones on every `seek(seconds)`.
   */
  export interface IFocus {
    /** Knight's root floor point (x, groundY, z), metres. */
    readonly knight: Readonly<IAutoMovieVector3>;

    /** Brown-hooded brigand leader's root floor point, metres. */
    readonly leader: Readonly<IAutoMovieVector3>;

    /** Wrapped Madonna-and-Child panel world centre, metres. */
    readonly panel: Readonly<IAutoMovieVector3>;

    /** Brown leather belt-purse world centre, metres. */
    readonly purse: Readonly<IAutoMovieVector3>;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u: number = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}
