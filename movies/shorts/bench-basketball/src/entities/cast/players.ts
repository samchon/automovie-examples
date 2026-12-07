import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanBodyAnatomy,
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMoviePose,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import {
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Team or sideline uniform identity for every polygon-man participant in the
 * Buksan practice game.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Enumerates the four uniform palettes appearing across both shorts.
 * @evidence contracts/development/design.md#principled-representation Closed union preventing invalid uniform variants.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Minimal team/role discriminator consumed by cast builders.
 * @evidence contracts/development/entities.md#settings-realization Separates Buksan white/red, opponent dark navy/white, coach navy jacket and referee grey shirt.
 * @evidence contracts/development/entities.md#object-shape Pure immutable union type.
 * @evidence contracts/development/entities.md#controls-and-source Maps deterministically to polygon-man `partColors`.
 */
export type BasketballUniformKind =
  | "buksan"
  | "opponent"
  | "coach"
  | "referee";

/**
 * Immutable anthropometry and uniform specification for one polygon-man actor
 * in the Buksan practice game.
 *
 * Units: `statureMm` and shoulder/chest overrides in millimetres; `massKg` in
 * kilograms.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names units and fields used to construct canonical polygon-man bodies.
 * @evidence contracts/development/design.md#principled-representation Pairs body dimensions, mass, uniform kind, optional jersey number and hair color in one immutable record.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only measurements and visual identifiers needed for cast construction.
 * @evidence contracts/development/entities.md#settings-realization Carries brief stature, build, hair and uniform facts for every cast member.
 * @evidence contracts/development/entities.md#object-shape Immutable specification value with no runtime handles.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces the exact same canonical skeleton and polygon figure on every mount.
 */
export interface IBasketballActorSpec {
  /** Unique subject identifier in the scene and motion performance. */
  readonly id: string;
  /** Standing stature in millimetres (ISO 7250-1). */
  readonly statureMm: number;
  /** Whole-body mass in kilograms for canonical inertia and joint strength. */
  readonly massKg: number;
  /** Uniform palette category. */
  readonly uniform: BasketballUniformKind;
  /** Optional jersey numeral rendered on front and back of chest. */
  readonly jerseyNumber?: string;
  /** Optional stylized hair cap RGB hex color (e.g. Sakuragi red hair `0xdf2626`). */
  readonly hairColor?: number;
  /** Optional shoe accent RGB hex color. */
  readonly shoeColor?: number;
  /** Optional extra anatomy overrides in millimetres (e.g. #12 wide shoulders). */
  readonly anatomyOverrides?: Partial<IAutoMovieHumanBodyAnatomy>;
}

/**
 * Mounted canonical Polygon Man figure prepared once for both
 * `@automovie/motions` (`motionBody`) and Three.js playback (`object`, `pose`).
 *
 * Strictly uses `@automovie/human` `AutoMovieHumanCanonicalBody` +
 * `@automovie/render` `AutoMovieRenderHumanPolygon.createFigure` — never
 * realistic Human/F1 skin.
 *
 * @evidence docs/body/brief/cast/miyagi.md Realizes Miyagi Ryota (168 cm Buksan PG, white #7 uniform) when constructed with `createMiyagiSpec`.
 * @evidence docs/body/brief/cast/sakuragi.md Realizes Sakuragi Hanamichi (188 cm Buksan PF, red hair, white #10 uniform) when constructed with `createSakuragiSpec`.
 * @evidence docs/body/brief/cast/on-ball-defender.md Realizes opponent #6 on-ball defender (dark navy uniform, crouched eye-level matchup) when constructed with `createOnBallDefenderSpec`.
 * @evidence docs/body/brief/cast/help-defender.md Realizes opponent #12 wide-shouldered help defender (dark navy uniform) when constructed with `createHelpDefenderSpec`.
 * @evidence docs/body/brief/cast/coach.md Realizes the Buksan coach (navy training jacket) when constructed with `createCoachSpec`.
 * @evidence docs/body/brief/cast/referee.md Realizes the practice-game referee (grey shirt, black trousers) when constructed with `createRefereeSpec`.
 * @evidence docs/body/brief/crowds/players.md Realizes the five-on-five Buksan (white/red) and opponent (dark navy/white) court matchup roster.
 * @evidence contracts/development/common.md#meaningful-documentation Documents canonical body reflection, pose application, cartoon face expression port and disposal.
 * @evidence contracts/development/design.md#principled-representation Binds one canonical body to both motion planning and reflected Three.js polygon display.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes `spec`, `canonicalBody`, `motionBody`, `object`, `placePose`, and `dispose`.
 * @evidence contracts/development/entities.md#settings-realization Uses the exact prepared canonical body for both motion and polygon-man display.
 * @evidence contracts/development/entities.md#object-shape Immutable entity handle constructed solely from `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Preserves bone hierarchy, head/chest attachments and GPU cleanup across poses.
 */
export class BasketballActor {
  /** Immutable actor specification. */
  public readonly spec: IBasketballActorSpec;

  /** Prepared canonical T-pose body from `@automovie/human`. */
  public readonly canonicalBody: IAutoMovieHumanCanonicalBody.IBody;

  /** Motion-planning body derived from `canonicalBody`. */
  public readonly motionBody: IAutoMovieMotionHumanBody;

  /** Root Three.js group mounted in scene world space (includes canonical reflection). */
  public readonly object: THREE.Group;

  /** Precomputed display evaluator converting canonical poses to Human-frame placements. */
  private readonly display: IAutoMovieHumanCanonicalBody.IDisplay;

  /** Underlying polygon figure with cartoon face marks. */
  private readonly figure: AutoMovieRenderHumanPolygon.IFigure;

  /** Extra attached geometries (hair cap, jersey badges) owned for disposal. */
  private readonly extraGeometries: THREE.BufferGeometry[];

  /** Extra attached materials owned for disposal. */
  private readonly extraMaterials: THREE.Material[];

  /** Extra jersey canvas textures owned for disposal. */
  private readonly extraTextures: THREE.Texture[];

  /**
   * Construct one canonical Polygon Man actor with uniform coloring, optional
   * red hair cap and chest/back jersey number plates.
   *
   * @param spec Actor anthropometry, mass, uniform and visual identifiers.
   */
  public constructor(spec: IBasketballActorSpec) {
    this.spec = spec;
    this.extraGeometries = [];
    this.extraMaterials = [];
    this.extraTextures = [];

    const params: IAutoMovieHumanParameters = buildHumanParameters(spec);
    this.canonicalBody = AutoMovieHumanCanonicalBody.prepare(params, {
      id: spec.id,
      mass: spec.massKg,
    });
    this.motionBody = AutoMovieMotionHumanBody.create(
      this.canonicalBody.skeleton,
      this.canonicalBody.profile,
      this.canonicalBody.anthropometry,
    );
    this.display = AutoMovieHumanCanonicalBody.prepareDisplay(
      this.canonicalBody,
    );

    const restOutput = AutoMovieHumanCanonicalBody.display(this.canonicalBody);
    const partColors: Readonly<Record<string, number>> = buildPartColors(spec);
    this.figure = AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => restOutput,
      partColors,
      profile: this.canonicalBody.profile,
    });

    // Enable shadows on polygon mannequin limbs for strong court grounding.
    this.figure.object.traverse((child: THREE.Object3D): void => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // Attach stylized hair crest in head-local Human frame (+X forward, +Y up, +Z left).
    if (spec.hairColor !== undefined) {
      this.attachHairCap(spec.hairColor, spec.id === "sakuragi");
    }

    // Attach crisp front and back jersey number plates on the chest bone.
    if (spec.jerseyNumber !== undefined) {
      this.attachJerseyNumbers(spec.jerseyNumber, spec.uniform);
    }

    // Wrap under canonical REFLECTION mapping Human (x,y,z) -> Scene (z,y,x).
    this.object = new THREE.Group();
    this.object.name = `actor.${spec.id}`;
    const reflected: THREE.Group = new THREE.Group();
    reflected.name = `${spec.id}.reflected`;
    reflected.matrixAutoUpdate = false;
    reflected.matrix.fromArray(AutoMovieHumanCanonicalBody.REFLECTION);
    reflected.add(this.figure.object);
    this.object.add(reflected);
  }

  /**
   * Apply a canonical pose from `AutoMovieMotionHumanPerformance` and optional
   * cartoon face expression/gaze to the polygon figure.
   *
   * @param pose Canonical skeleton pose at the current film second.
   * @param expression Optional cartoon face action-unit expression.
   * @param head Optional cartoon eye/jaw pose.
   * @evidence contracts/development/common.md#meaningful-documentation States pose and optional cartoon-face application semantics.
   * @evidence contracts/development/implementation.md#principled-implementation Converts the canonical pose through `prepareDisplay().posed` and passes it directly to `figure.place`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Reuses precomputed bind display offsets so per-frame posing performs only FK placement.
   * @evidence contracts/development/entities.md#settings-realization Drives authentic polygon-man motion and subtle cartoon facial expressions.
   * @evidence contracts/development/entities.md#object-shape Mutates only this actor's owned figure transforms.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic seek-safe pose update.
   */
  public placePose(
    pose: IAutoMoviePose,
    expression?: AutoMovieRenderHumanCartoon.IExpression,
    head?: AutoMovieRenderHumanCartoon.IHeadPose,
  ): void {
    this.figure.place(
      {
        posed: this.display.posed(pose),
      },
      head,
      expression,
    );
  }

  /**
   * Dispose the polygon figure and all attached hair/jersey GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents full actor GPU teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes the polygon figure plus every extra geometry, material and canvas texture.
   * @evidence contracts/development/implementation.md#efficient-algorithms Bounded disposal over fixed resource lists.
   * @evidence contracts/development/entities.md#settings-realization Clean resource release between viewer mounts.
   * @evidence contracts/development/entities.md#object-shape Releases only actor-owned resources.
   * @evidence contracts/development/entities.md#controls-and-source Prevents GPU leaks across repeated captures.
   */
  public dispose(): void {
    this.figure.dispose();
    for (const geo of this.extraGeometries) geo.dispose();
    for (const mat of this.extraMaterials) mat.dispose();
    for (const tex of this.extraTextures) tex.dispose();
  }

  private attachHairCap(colorHex: number, tallCrest: boolean): void {
    const headObj: THREE.Group = this.figure.drawing.head.object;
    const [minX, minY, minZ] = this.figure.drawing.head.min;
    const [maxX, maxY, maxZ] = this.figure.drawing.head.max;
    const headW: number = Math.max(0.14, maxZ - minZ);
    const headD: number = Math.max(0.16, maxX - minX);
    const headH: number = Math.max(0.18, maxY - minY);
    const midX: number = (minX + maxX) * 0.5;

    const hairMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.72,
      flatShading: true,
    });
    this.extraMaterials.push(hairMat);

    // Single clean stylized hair crown seated 1 mm above head top (zero visible gap, zero head/neck penetration).
    const capH: number = headH * (tallCrest ? 0.34 : 0.2);
    const capGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      headD * (tallCrest ? 0.96 : 0.88),
      capH,
      headW * (tallCrest ? 0.96 : 0.88),
    );
    this.extraGeometries.push(capGeo);
    const cap: THREE.Mesh = new THREE.Mesh(capGeo, hairMat);
    cap.name = `${this.spec.id}.hairCap`;
    cap.position.set(
      midX - headD * 0.03,
      maxY + 0.001 + capH * 0.5,
      0,
    );
    cap.castShadow = true;
    headObj.add(cap);
  }

  private attachJerseyNumbers(
    numeral: string,
    uniform: BasketballUniformKind,
  ): void {
    const chestGroup: THREE.Group | undefined =
      this.figure.drawing.bones.get("chest");
    if (chestGroup === undefined) return;

    const isBuksan: boolean = uniform === "buksan";
    const bgHex: string = isBuksan ? "#f7f7f5" : "#162647";
    const fgHex: string = isBuksan ? "#d62828" : "#f4f7fc";
    const trimHex: string = isBuksan ? "#d62828" : "#ffffff";

    let badgeTex: THREE.CanvasTexture | null = null;
    if (typeof document !== "undefined") {
      const canvas: HTMLCanvasElement = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
      if (ctx !== null) {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = trimHex;
        ctx.lineWidth = 14;
        ctx.strokeRect(10, 10, 236, 236);
        ctx.fillStyle = fgHex;
        ctx.font = 'bold 148px "Arial Black", "Impact", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        // Pre-mirror on canvas so AutoMovieHumanCanonicalBody.REFLECTION (det=-1) renders digits unmirrored in world space!
        ctx.save();
        ctx.translate(256, 0);
        ctx.scale(-1, 1);
        ctx.fillText(numeral, 128, 136);
        ctx.restore();
      }
      badgeTex = new THREE.CanvasTexture(canvas);
      badgeTex.colorSpace = THREE.SRGBColorSpace;
      this.extraTextures.push(badgeTex);
    }

    const plateGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(0.22, 0.22);
    const plateMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: badgeTex === null ? (isBuksan ? 0xd62828 : 0xffffff) : 0xffffff,
      map: badgeTex,
      side: THREE.DoubleSide,
    });
    this.extraGeometries.push(plateGeo);
    this.extraMaterials.push(plateMat);

    // Chest bone local rest frame: +X forward, +Y up, +Z left.
    // Offset slightly clear of the 8-sided polygon chest surface (~0.135 m radius).
    const chestOffset: number = 0.148;
    const frontPlate: THREE.Mesh = new THREE.Mesh(plateGeo, plateMat);
    frontPlate.name = `${this.spec.id}.jerseyFront`;
    frontPlate.position.set(chestOffset, 0.08, 0);
    frontPlate.rotation.y = Math.PI * 0.5;

    const backPlate: THREE.Mesh = new THREE.Mesh(plateGeo, plateMat);
    backPlate.name = `${this.spec.id}.jerseyBack`;
    backPlate.position.set(-chestOffset, 0.08, 0);
    backPlate.rotation.y = -Math.PI * 0.5;

    chestGroup.add(frontPlate, backPlate);
  }
}

/**
 * Specification for Miyagi Ryota (#7, Buksan 2nd-year PG, 168 cm, agile build).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/miyagi.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents Miyagi's brief stature (1680 mm), athletic mass and Buksan #7 kit.
 * @evidence contracts/development/implementation.md#principled-implementation Uses exact brief stature (168 cm) and high-school guard proportions within ANSUR II bounds.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/miyagi.md#appearance` (168 cm, white Buksan jersey, red #7).
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition across `one-step` and `right-here`.
 */
export function createMiyagiSpec(): IBasketballActorSpec {
  return {
    id: "miyagi",
    // docs/body/brief/cast/miyagi.md#appearance: 168 cm, Buksan white #7
    statureMm: 1680,
    massKg: 59,
    uniform: "buksan",
    jerseyNumber: "7",
    hairColor: 0x1b1a1e,
    shoeColor: 0xf0f0f2,
  };
}

/**
 * Specification for Sakuragi Hanamichi (#10, Buksan 1st-year PF, 188 cm, tall
 * athletic build with unmistakable bright red hair).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/sakuragi.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents Sakuragi's brief stature (1880 mm), athletic mass, red hair and Buksan #10 kit.
 * @evidence contracts/development/implementation.md#principled-implementation Uses exact brief stature (188 cm) and bright red hair crest (`0xdf2626`) for instant silhouette recognition.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/sakuragi.md#appearance` (188 cm, red hair, white Buksan jersey, red #10).
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition across `one-step` and `right-here`.
 */
export function createSakuragiSpec(): IBasketballActorSpec {
  return {
    id: "sakuragi",
    // docs/body/brief/cast/sakuragi.md#appearance: 188 cm, red hair, Buksan white #10
    statureMm: 1880,
    massKg: 83,
    uniform: "buksan",
    jerseyNumber: "10",
    hairColor: 0xe02424,
    shoeColor: 0xc92020,
    anatomyOverrides: {
      biacromialBreadth: 425,
    },
  };
}

/**
 * Specification for opponent #6 on-ball defender (dark navy practice jersey,
 * white #6, compact guard height so crouched eye-level matches Miyagi).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/on-ball-defender.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents #6 stature (1740 mm), guard mass and dark navy #6 kit.
 * @evidence contracts/development/implementation.md#principled-implementation Chooses 174 cm so a crouched defensive stance matches 168 cm Miyagi's eye level.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/on-ball-defender.md#appearance`.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition across both films.
 */
export function createOnBallDefenderSpec(): IBasketballActorSpec {
  return {
    id: "defender6",
    // docs/body/brief/cast/on-ball-defender.md#appearance: dark navy #6, crouched eye-level near Miyagi
    statureMm: 1740,
    massKg: 66,
    uniform: "opponent",
    jerseyNumber: "6",
    hairColor: 0x1e2028,
    shoeColor: 0x26344d,
  };
}

/**
 * Specification for opponent #12 wide-shouldered help defender (dark navy
 * practice jersey, white #12, broad shoulders & trunk that visibly seal the
 * driving lane).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/help-defender.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents #12 stature (1890 mm), broad-shoulder anatomy overrides and dark navy #12 kit.
 * @evidence contracts/development/implementation.md#principled-implementation Elevates biacromial, bideltoid and chest breadth within accepted ranges so #12 reads as a wide-shouldered rim protector.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/help-defender.md#appearance`.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition across both films.
 */
export function createHelpDefenderSpec(): IBasketballActorSpec {
  return {
    id: "defender12",
    // docs/body/brief/cast/help-defender.md#appearance: dark navy #12, wide shoulders & trunk
    statureMm: 1890,
    massKg: 91,
    uniform: "opponent",
    jerseyNumber: "12",
    hairColor: 0x1c1e24,
    shoeColor: 0x1e2a40,
    anatomyOverrides: {
      biacromialBreadth: 455,
      bideltoidBreadth: 545,
      chestBreadth: 360,
      chestCircumference: 1090,
    },
  };
}

/**
 * Specification for the Buksan coach (navy training jacket, sideline role for
 * `right-here`).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/coach.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents coach stature, mass and navy training jacket kit.
 * @evidence contracts/development/implementation.md#principled-implementation Sets middle-aged coach proportions within ANSUR II bounds.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/coach.md#coach-role`.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition ready for `right-here`.
 */
export function createCoachSpec(): IBasketballActorSpec {
  return {
    id: "coach",
    statureMm: 1730,
    massKg: 78,
    uniform: "coach",
    hairColor: 0x52565e,
    shoeColor: 0x2a2d34,
  };
}

/**
 * Specification for the practice-game referee (grey shirt, black trousers,
 * officiating role for `right-here`).
 *
 * @returns Immutable actor spec realizing `docs/body/brief/cast/referee.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents referee stature, mass and grey/black officiating kit.
 * @evidence contracts/development/implementation.md#principled-implementation Sets adult referee proportions within ANSUR II bounds.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure spec factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/cast/referee.md#whistle`.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable `IBasketballActorSpec`.
 * @evidence contracts/development/entities.md#controls-and-source Shared cast definition ready for `right-here`.
 */
export function createRefereeSpec(): IBasketballActorSpec {
  return {
    id: "referee",
    statureMm: 1760,
    massKg: 74,
    uniform: "referee",
    hairColor: 0x26282e,
    shoeColor: 0x18191c,
  };
}

/**
 * Specifications for the three background court matchup pairs (3 Buksan white
 * teammates + 3 Navy opponent defenders spaced beyond the free-throw line on
 * both wings and top of the arc).
 *
 * @returns Six immutable actor specs realizing `docs/body/brief/crowds/players.md#matchups`.
 * @evidence contracts/development/common.md#meaningful-documentation Lists the six perimeter players completing the 5-on-5 matchup.
 * @evidence contracts/development/implementation.md#principled-implementation Gives distinct high-school heights and jersey numbers (#4, #11, #14 Buksan; #5, #8, #15 opponent) for natural court variety.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure array factory.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/crowds/players.md#matchups` (5 vs 5, three perimeter pairs).
 * @evidence contracts/development/entities.md#object-shape Returns immutable specs without mutating global state.
 * @evidence contracts/development/entities.md#controls-and-source Shared perimeter roster for both `one-step` and `right-here`.
 */
export function createPerimeterMatchupSpecs(): readonly IBasketballActorSpec[] {
  return [
    {
      id: "buksan4",
      statureMm: 1930,
      massKg: 88,
      uniform: "buksan",
      jerseyNumber: "4",
      hairColor: 0x1a1a1e,
      shoeColor: 0x23252a,
    },
    {
      id: "buksan11",
      statureMm: 1850,
      massKg: 74,
      uniform: "buksan",
      jerseyNumber: "11",
      hairColor: 0x1d1e24,
      shoeColor: 0xe8e8ea,
    },
    {
      id: "buksan14",
      statureMm: 1820,
      massKg: 72,
      uniform: "buksan",
      jerseyNumber: "14",
      hairColor: 0x201d1c,
      shoeColor: 0xe63946,
    },
    {
      id: "opponent5",
      statureMm: 1910,
      massKg: 85,
      uniform: "opponent",
      jerseyNumber: "5",
      hairColor: 0x22242a,
      shoeColor: 0x243047,
    },
    {
      id: "opponent8",
      statureMm: 1840,
      massKg: 75,
      uniform: "opponent",
      jerseyNumber: "8",
      hairColor: 0x1f2126,
      shoeColor: 0x243047,
    },
    {
      id: "opponent15",
      statureMm: 1800,
      massKg: 71,
      uniform: "opponent",
      jerseyNumber: "15",
      hairColor: 0x25262b,
      shoeColor: 0x243047,
    },
  ];
}

function buildHumanParameters(
  spec: IBasketballActorSpec,
): IAutoMovieHumanParameters {
  return {
    body: {
      anatomy: {
        sex: "male",
        stature: spec.statureMm,
        ...spec.anatomyOverrides,
      },
    },
    head: {
      length: 194,
      cephalicIndex: 82,
      circumference: 572,
      height: 228,
      faceHeight: 122,
      faceWidth: 140,
      mandibularWidth: 106,
      minimumFrontalWidth: 108,
      mouthOpening: 50,
      mandibularLaterotrusion: 10,
      face: {
        eyePair: {
          left: { palpebralFissureLength: 31, palpebralFissureHeight: 10 },
          right: { palpebralFissureLength: 31, palpebralFissureHeight: 10 },
        },
        intercanthalWidth: 33,
        nose: { width: 36, height: 53, protrusion: 19 },
        mouth: { width: 51, upperVermilionHeight: 8, lowerVermilionHeight: 10 },
      },
      earPair: {
        left: { length: 64, breadth: 29, protrusion: 18 },
        right: { length: 64, breadth: 29, protrusion: 18 },
      },
    },
  };
}

function buildPartColors(
  spec: IBasketballActorSpec,
): Readonly<Record<string, number>> {
  const skin: number = 0xdcb494;
  const shoe: number = spec.shoeColor ?? 0x2b2d34;

  if (spec.uniform === "buksan") {
    const jersey: number = 0xf7f7f5;
    const redTrim: number = 0xd62828;
    return {
      head: skin,
      neck: skin,
      chest: jersey,
      spine: jersey,
      hips: redTrim,
      leftShoulder: redTrim,
      rightShoulder: redTrim,
      leftUpperArm: skin,
      rightUpperArm: skin,
      leftLowerArm: skin,
      rightLowerArm: skin,
      leftHand: skin,
      rightHand: skin,
      leftUpperLeg: jersey,
      rightUpperLeg: jersey,
      leftLowerLeg: skin,
      rightLowerLeg: skin,
      leftFoot: shoe,
      rightFoot: shoe,
    };
  }

  if (spec.uniform === "opponent") {
    const navy: number = 0x162647;
    const navyTrim: number = 0x263f73;
    return {
      head: skin,
      neck: skin,
      chest: navy,
      spine: navy,
      hips: navyTrim,
      leftShoulder: navyTrim,
      rightShoulder: navyTrim,
      leftUpperArm: skin,
      rightUpperArm: skin,
      leftLowerArm: skin,
      rightLowerArm: skin,
      leftHand: skin,
      rightHand: skin,
      leftUpperLeg: navy,
      rightUpperLeg: navy,
      leftLowerLeg: skin,
      rightLowerLeg: skin,
      leftFoot: shoe,
      rightFoot: shoe,
    };
  }

  if (spec.uniform === "coach") {
    const jacket: number = 0x1c2c4a;
    const pants: number = 0x262c36;
    return {
      head: skin,
      neck: skin,
      chest: jacket,
      spine: jacket,
      hips: pants,
      leftShoulder: jacket,
      rightShoulder: jacket,
      leftUpperArm: jacket,
      rightUpperArm: jacket,
      leftLowerArm: jacket,
      rightLowerArm: jacket,
      leftHand: skin,
      rightHand: skin,
      leftUpperLeg: pants,
      rightUpperLeg: pants,
      leftLowerLeg: pants,
      rightLowerLeg: pants,
      leftFoot: shoe,
      rightFoot: shoe,
    };
  }

  // Referee: grey shirt, black trousers
  const shirt: number = 0x9aa2ad;
  const trousers: number = 0x1c1e22;
  return {
    head: skin,
    neck: skin,
    chest: shirt,
    spine: shirt,
    hips: trousers,
    leftShoulder: shirt,
    rightShoulder: shirt,
    leftUpperArm: shirt,
    rightUpperArm: shirt,
    leftLowerArm: skin,
    rightLowerArm: skin,
    leftHand: skin,
    rightHand: skin,
    leftUpperLeg: trousers,
    rightUpperLeg: trousers,
    leftLowerLeg: trousers,
    rightLowerLeg: trousers,
    leftFoot: shoe,
    rightFoot: shoe,
  };
}
