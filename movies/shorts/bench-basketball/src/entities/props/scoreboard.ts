import * as THREE from "three";

/**
 * Immutable display state for the gymnasium wall scoreboard at a film instant.
 *
 * Units: `clockSeconds` is remaining 4th-quarter game clock in seconds
 * (`>= 0`). Scores are nonnegative integer points. `buzzerActive` lights the
 * scoreboard's `0.0` highlight and synchronized backboard LED perimeter.
 *
 * @evidence docs/body/brief/props/scoreboard.md Realizes the Buksan vs opponent score, quarter label, game clock, buzzer cue and 60-59 score update.
 * @evidence contracts/development/common.md#meaningful-documentation Names units, domains and visual meaning of every scoreboard state field.
 * @evidence contracts/development/design.md#principled-representation Encodes quarter, team points, nonnegative clock and buzzer state in one immutable snapshot.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the display values the gym scoreboard and tests consume.
 * @evidence contracts/development/entities.md#settings-realization Carries the exact brief fields (quarter, Buksan score, clock, opponent score, buzzer).
 * @evidence contracts/development/entities.md#object-shape Immutable data value constructed from scene time without external entity coupling.
 * @evidence contracts/development/entities.md#controls-and-source Shared state contract driving both the sideline and end-wall scoreboard panels deterministically.
 */
export interface IBasketballScoreboardState {
  /** Quarter heading displayed at top of board (e.g. `"4쿼터"`). */
  readonly quarterLabel: string;
  /** Buksan High School score in points. */
  readonly buksanScore: number;
  /** Opponent High School score in points. */
  readonly opponentScore: number;
  /** Remaining game clock in seconds (`>= 0`). */
  readonly clockSeconds: number;
  /** Whether the end-of-quarter visual buzzer signal is active. */
  readonly buzzerActive: boolean;
}

/**
 * Formats remaining basketball game clock seconds as `M:SS` when at least one
 * minute remains, or `S.t` tenths of a second under 60 seconds (FIBA Article 50
 * display convention, realized in `docs/body/brief/props/scoreboard.md#readout`).
 *
 * @param seconds Nonnegative remaining game clock seconds.
 * @returns Formatted clock text (`"1:47"`, `"6.2"`, `"0.3"`, `"0.0"`).
 * @evidence contracts/development/common.md#meaningful-documentation Documents the 60-second threshold between `M:SS` and tenth-second formatting.
 * @evidence contracts/development/implementation.md#principled-implementation Clamps negative input to zero and formats tenths with floor/round consistency so `0.0` appears only at expiry.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time arithmetic and string formatting with zero retained state.
 * @evidence contracts/development/entities.md#settings-realization Produces the exact `6.2`, `0.3`, `0.0`, `1:47`, `43.0`, `24.0`, `13.2` readouts in both screenplays.
 * @evidence contracts/development/entities.md#object-shape Pure stateless formatting helper owned by the scoreboard module.
 * @evidence contracts/development/entities.md#controls-and-source Deterministic formatting shared by rendered canvas textures and automated assertions.
 */
export function formatBasketballClock(seconds: number): string {
  const clamped: number = Math.max(0, seconds);
  if (clamped >= 60) {
    const whole: number = Math.floor(clamped + 1e-6);
    const mins: number = Math.floor(whole / 60);
    const secs: number = whole % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }
  if (clamped <= 0.049) return "0.0";
  const tenths: number = Math.round(clamped * 10) / 10;
  return tenths.toFixed(1);
}

/**
 * Mounted gymnasium scoreboard assembly with live LED display, buzzer highlight,
 * and handwritten `"연습 경기"` paper notice taped underneath
 * (`docs/body/brief/sets/gym.md#gymlayout`,
 * `docs/body/brief/props/scoreboard.md#readout`).
 *
 * Local frame: centered horizontally on X, board bottom at Y = 0, front face
 * pointing along `+Z` (`width` = 3.8 m, `height` = 1.65 m, `depth` = 0.14 m).
 *
 * @evidence docs/body/brief/props/scoreboard.md Realizes the left Buksan score, center clock and quarter, right opponent score, buzzer highlight and post-swish 60-59 update.
 * @evidence contracts/development/common.md#meaningful-documentation Documents local axes, physical dimensions, canvas redraw strategy and disposal contract.
 * @evidence contracts/development/design.md#principled-representation Encapsulates cabinet meshes, canvas texture and last-rendered key to prevent redundant uploads.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `object`, `setState`, and `dispose`.
 * @evidence contracts/development/entities.md#settings-realization Realizes the brief scoreboard layout (`4쿼터`, `북산`, `상대`, `연습 경기`) cleanly for both films.
 * @evidence contracts/development/entities.md#object-shape Immutable geometry hierarchy with explicit `setState` control and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Reproducible procedural Three.js cabinet and canvas graphic with explicit GPU resource disposal.
 */
export class BasketballScoreboard {
  /** Root group mounted in the gymnasium scene. */
  public readonly object: THREE.Group;

  /** Owned geometries disposed on teardown. */
  private readonly geometries: THREE.BufferGeometry[];

  /** Owned materials disposed on teardown. */
  private readonly materials: THREE.Material[];

  /** Optional canvas element when running in a browser/Chromium renderer. */
  private readonly canvas: HTMLCanvasElement | null;

  /** Canvas 2D drawing context paired with `canvas`. */
  private readonly ctx: CanvasRenderingContext2D | null;

  /** Live texture uploaded only when formatted state changes. */
  private readonly texture: THREE.CanvasTexture | null;

  /** Optional note texture for the handwritten `연습 경기` paper sign. */
  private readonly noteTexture: THREE.CanvasTexture | null;

  /** Buzzer perimeter frame material toggled bright red when clock hits `0.0`. */
  private readonly buzzerFrameMaterial: THREE.MeshStandardMaterial;

  /** Last rendered state signature to avoid unnecessary texture uploads. */
  private lastSignature: string;

  /**
   * Build one wall-mounted scoreboard with optional `"연습 경기"` paper notice.
   *
   * @param name Unique Three.js group name.
   * @param includePracticeSign Whether to mount the handwritten `연습 경기`
   *   paper sheet directly below the scoreboard cabinet.
   */
  public constructor(name: string, includePracticeSign: boolean = true) {
    this.object = new THREE.Group();
    this.object.name = name;
    this.geometries = [];
    this.materials = [];
    this.lastSignature = "";

    // Cabinet dimensions chosen for clear 720p legibility from 14-18 m away.
    const width: number = 4.2;
    const height: number = 1.75;
    const depth: number = 0.14;

    const cabinetGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      width,
      height,
      depth,
    );
    const cabinetMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0x161b22,
        roughness: 0.65,
        metalness: 0.2,
      });
    this.geometries.push(cabinetGeo);
    this.materials.push(cabinetMat);
    const cabinet: THREE.Mesh = new THREE.Mesh(cabinetGeo, cabinetMat);
    cabinet.name = `${name}.cabinet`;
    cabinet.position.set(0, height * 0.5, depth * 0.5);
    this.object.add(cabinet);

    // Illuminated border frame that flashes bright red on the 0.0 buzzer.
    this.buzzerFrameMaterial = new THREE.MeshStandardMaterial({
      color: 0x3b424d,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.4,
      metalness: 0.3,
    });
    this.materials.push(this.buzzerFrameMaterial);

    const frameThickness: number = 0.09;
    const hBarGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      width + frameThickness * 2,
      frameThickness,
      0.06,
    );
    const vBarGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      frameThickness,
      height,
      0.06,
    );
    this.geometries.push(hBarGeo, vBarGeo);

    const topBar: THREE.Mesh = new THREE.Mesh(
      hBarGeo,
      this.buzzerFrameMaterial,
    );
    topBar.name = `${name}.buzzerTop`;
    topBar.position.set(0, height + frameThickness * 0.5, depth + 0.01);
    const bottomBar: THREE.Mesh = new THREE.Mesh(
      hBarGeo,
      this.buzzerFrameMaterial,
    );
    bottomBar.name = `${name}.buzzerBottom`;
    bottomBar.position.set(0, -frameThickness * 0.5, depth + 0.01);
    const leftBar: THREE.Mesh = new THREE.Mesh(
      vBarGeo,
      this.buzzerFrameMaterial,
    );
    leftBar.name = `${name}.buzzerLeft`;
    leftBar.position.set(
      -(width * 0.5 + frameThickness * 0.5),
      height * 0.5,
      depth + 0.01,
    );
    const rightBar: THREE.Mesh = new THREE.Mesh(
      vBarGeo,
      this.buzzerFrameMaterial,
    );
    rightBar.name = `${name}.buzzerRight`;
    rightBar.position.set(
      width * 0.5 + frameThickness * 0.5,
      height * 0.5,
      depth + 0.01,
    );
    this.object.add(topBar, bottomBar, leftBar, rightBar);

    // Dynamic canvas display face (safe fallback when `document` is absent in Node).
    if (typeof document !== "undefined") {
      const canvas: HTMLCanvasElement = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 426;
      const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
      this.canvas = canvas;
      this.ctx = ctx;
      const texture: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      this.texture = texture;
    } else {
      this.canvas = null;
      this.ctx = null;
      this.texture = null;
    }

    const faceGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      width - 0.14,
      height - 0.14,
    );
    const faceMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: this.texture,
    });
    this.geometries.push(faceGeo);
    this.materials.push(faceMat);
    const face: THREE.Mesh = new THREE.Mesh(faceGeo, faceMat);
    face.name = `${name}.display`;
    face.position.set(0, height * 0.5, depth + 0.008);
    this.object.add(face);

    // Handwritten "연습 경기" paper notice taped below the scoreboard.
    if (includePracticeSign) {
      let noteTex: THREE.CanvasTexture | null = null;
      if (typeof document !== "undefined") {
        const noteCanvas: HTMLCanvasElement = document.createElement("canvas");
        noteCanvas.width = 512;
        noteCanvas.height = 140;
        const nctx: CanvasRenderingContext2D | null =
          noteCanvas.getContext("2d");
        if (nctx !== null) {
          nctx.fillStyle = "#f4efe1";
          nctx.fillRect(0, 0, 512, 140);
          nctx.strokeStyle = "#bfb59e";
          nctx.lineWidth = 6;
          nctx.strokeRect(4, 4, 504, 132);
          // Masking tape strips at top corners
          nctx.fillStyle = "#dfd7be";
          nctx.fillRect(28, 0, 64, 20);
          nctx.fillRect(420, 0, 64, 20);
          nctx.fillStyle = "#1c1c1e";
          nctx.font = 'bold 64px "Malgun Gothic", "Noto Sans KR", sans-serif';
          nctx.textAlign = "center";
          nctx.textBaseline = "middle";
          nctx.fillText("연습 경기", 256, 76);
        }
        noteTex = new THREE.CanvasTexture(noteCanvas);
        noteTex.colorSpace = THREE.SRGBColorSpace;
      }
      this.noteTexture = noteTex;
      const signGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(1.75, 0.48);
      const signMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
        color: noteTex === null ? 0xf4efe1 : 0xffffff,
        map: noteTex,
      });
      this.geometries.push(signGeo);
      this.materials.push(signMat);
      const signMesh: THREE.Mesh = new THREE.Mesh(signGeo, signMat);
      signMesh.name = `${name}.practiceSign`;
      signMesh.position.set(0, -0.36, depth * 0.5 + 0.02);
      this.object.add(signMesh);
    } else {
      this.noteTexture = null;
    }

    // Initialize with the default opening state of one-step (`6.2`, `58-59`).
    this.setState({
      quarterLabel: "4쿼터",
      buksanScore: 58,
      opponentScore: 59,
      clockSeconds: 6.2,
      buzzerActive: false,
    });
  }

  /**
   * Update the displayed score, clock and buzzer state deterministically.
   *
   * Redraws the LED canvas only when the formatted readout or buzzer highlight
   * changes from the previous call.
   *
   * @param state Target scoreboard state at the current film second.
   * @evidence contracts/development/common.md#meaningful-documentation States idempotent seek behavior and redraw caching.
   * @evidence contracts/development/implementation.md#principled-implementation Renders quarter, team names, numeric scores, formatted clock and buzzer alert with high-contrast LED palette.
   * @evidence contracts/development/implementation.md#efficient-algorithms Compares compact formatted state keys so static frames incur zero canvas or GPU upload cost.
   * @evidence contracts/development/entities.md#settings-realization Keeps the visible readout synchronized with `docs/body/brief/props/scoreboard.md#readout` and `#final-score`.
   * @evidence contracts/development/entities.md#object-shape Mutates only internal display texture and bezel material owned by this instance.
   * @evidence contracts/development/entities.md#controls-and-source Pure function of `state` supporting arbitrary forward/backward seeking.
   */
  public setState(state: IBasketballScoreboardState): void {
    const clockText: string = formatBasketballClock(state.clockSeconds);
    const sig: string = `${state.quarterLabel}|${state.buksanScore}|${clockText}|${state.opponentScore}|${state.buzzerActive ? "1" : "0"}`;
    if (sig === this.lastSignature) return;
    this.lastSignature = sig;

    if (state.buzzerActive) {
      this.buzzerFrameMaterial.color.setHex(0xff2424);
      this.buzzerFrameMaterial.emissive.setHex(0xff1a1a);
      this.buzzerFrameMaterial.emissiveIntensity = 2.4;
    } else {
      this.buzzerFrameMaterial.color.setHex(0x3b424d);
      this.buzzerFrameMaterial.emissive.setHex(0x000000);
      this.buzzerFrameMaterial.emissiveIntensity = 0;
    }

    if (this.ctx === null || this.canvas === null || this.texture === null) {
      return;
    }
    const ctx: CanvasRenderingContext2D = this.ctx;
    const w: number = this.canvas.width;
    const h: number = this.canvas.height;

    // Deep slate LED cabinet background
    ctx.fillStyle = "#0e131a";
    ctx.fillRect(0, 0, w, h);

    // Subtle divider panels
    ctx.strokeStyle = state.buzzerActive ? "#ff3333" : "#2d3a4b";
    ctx.lineWidth = state.buzzerActive ? 10 : 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Top quarter header band
    ctx.fillStyle = state.buzzerActive ? "#6e1010" : "#1c2633";
    ctx.fillRect(16, 16, w - 32, 84);
    ctx.fillStyle = state.buzzerActive ? "#ffd4d4" : "#f5d76e";
    ctx.font = 'bold 48px "Malgun Gothic", "Noto Sans KR", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      state.buzzerActive
        ? `${state.quarterLabel}  ·  경기 종료`
        : state.quarterLabel,
      w * 0.5,
      58,
    );

    // Left column: 북산 (Buksan)
    ctx.fillStyle = "#f4f6f8";
    ctx.font = 'bold 54px "Malgun Gothic", "Noto Sans KR", sans-serif';
    ctx.fillText("북산", w * 0.19, 152);
    ctx.fillStyle = "#161d26";
    ctx.fillRect(58, 198, 272, 186);
    ctx.strokeStyle = "#d93838";
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 198, 272, 186);
    ctx.fillStyle = state.buksanScore >= 60 ? "#ff6b4a" : "#ff4d3d";
    ctx.font = 'bold 136px "Consolas", "Courier New", monospace';
    ctx.fillText(String(state.buksanScore), 194, 300);

    // Center column: Game clock
    ctx.fillStyle = state.buzzerActive ? "#550c0c" : "#141a22";
    ctx.fillRect(362, 140, 300, 244);
    ctx.strokeStyle = state.buzzerActive ? "#ff2929" : "#f2c14e";
    ctx.lineWidth = state.buzzerActive ? 8 : 5;
    ctx.strokeRect(362, 140, 300, 244);
    ctx.fillStyle = state.buzzerActive ? "#ff3b30" : "#ffe066";
    ctx.font = 'bold 124px "Consolas", "Courier New", monospace';
    ctx.fillText(clockText, w * 0.5, 266);

    // Right column: 상대 (Opponent)
    ctx.fillStyle = "#cfd9e8";
    ctx.font = 'bold 54px "Malgun Gothic", "Noto Sans KR", sans-serif';
    ctx.fillText("상대", w * 0.81, 152);
    ctx.fillStyle = "#161d26";
    ctx.fillRect(694, 198, 272, 186);
    ctx.strokeStyle = "#4d78b8";
    ctx.lineWidth = 4;
    ctx.strokeRect(694, 198, 272, 186);
    ctx.fillStyle = "#7ab8ff";
    ctx.font = 'bold 136px "Consolas", "Courier New", monospace';
    ctx.fillText(String(state.opponentScore), 830, 300);

    this.texture.needsUpdate = true;
  }

  /**
   * Release all geometries, materials and canvas textures owned by this
   * scoreboard.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents full GPU resource cleanup.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes each owned geometry, material and texture exactly once.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear sweep over bounded member arrays with no leaks.
   * @evidence contracts/development/entities.md#settings-realization Clean teardown for repeated film mounts and captures.
   * @evidence contracts/development/entities.md#object-shape Releases only resources created by this instance.
   * @evidence contracts/development/entities.md#controls-and-source Satisfies `IAutoMovieRenderFilmProduction.dispose` cleanup ownership.
   */
  public dispose(): void {
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.texture?.dispose();
    this.noteTexture?.dispose();
  }
}
