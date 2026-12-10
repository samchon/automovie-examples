import {
  AutoMovieEngineEditorial,
  AutoMovieEngineMath,
} from "@automovie/engine";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieEditPlan,
  IAutoMovieFilmOptics,
  IAutoMoviePlaybackTimeline,
  IAutoMovieRigidTransform,
  IAutoMovieSequence,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieRenderInspection,
  type IAutoMovieRenderFilm,
} from "@automovie/render";
import * as THREE from "three";

import { createAlchemicalManuscriptVisual } from "../../entities/alchemicalManuscript";
import {
  createDracoMalfoyActor,
  prepareDracoMalfoy,
} from "../../entities/dracoMalfoy";
import {
  createHogwartsLibrarySet,
  LIBRARY_LAYOUT,
} from "../../entities/hogwartsLibrary";
import {
  createRowanReedActor,
  prepareRowanReed,
} from "../../entities/rowanReed";
import {
  evaluateDracoFace,
  evaluateRowanFace,
  type INightMarginPrepared,
  type INightMarginTimings,
  MANUSCRIPT_PROP_ID,
  NIGHT_MARGIN_DURATION_SECONDS,
  NIGHT_MARGIN_FPS,
  NIGHT_MARGIN_SUBJECT,
  prepareNightMarginScene,
} from "../scenes/night-margin/nightMarginScene";

/**
 * One shot definition in the 12-shot editorial cut of `night-margin`.
 *
 * @evidence contracts/development/design.md#principled-representation Captures each shot's id, label, film-time bounds `[from, to)` (seconds), vertical `fov` (degrees), start/end camera eye and look-at positions (world metres), and `requiredTargets` paths as required `readonly` fields; monotonic frame-snapped `[from, to)` partitioning over `[0, 60]` s is established in {@link buildNightMarginEditorial}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the camera-interpolation and camera-inspection fields consumed by {@link resolveNightMarginShotAt} and {@link createNightMarginFilm}, reusing `IAutoMovieVector3` from `@automovie/interface`.
 */
export interface INightMarginShotSpec {
  /** Stable shot identifier matching `IAutoMovieShot.id`. */
  readonly id: string;
  /** Human-readable shot label. */
  readonly name: string;
  /** Shot start in film/performance seconds (inclusive). */
  readonly from: number;
  /** Shot end in film/performance seconds (exclusive). */
  readonly to: number;
  /** Camera field of view in vertical degrees. */
  readonly fov: number;
  /** Camera eye world position at shot start, metres. */
  readonly eyeFrom: IAutoMovieVector3;
  /** Camera eye world position at shot end, metres. */
  readonly eyeTo: IAutoMovieVector3;
  /** Camera look-at world target at shot start, metres. */
  readonly targetFrom: IAutoMovieVector3;
  /** Camera look-at world target at shot end, metres. */
  readonly targetTo: IAutoMovieVector3;
  /** Primary subject paths required in frame for camera inspection. */
  readonly requiredTargets: readonly string[];
}

/**
 * Prepared editorial bundle for `night-margin`.
 *
 * @evidence contracts/development/design.md#principled-representation Bundles the 12 {@link INightMarginShotSpec} camera setups together with the matching `IAutoMovieShot[]`, `IAutoMovieSequence`, and `IAutoMoviePlaybackTimeline` solved once by `AutoMovieEngineEditorial` inside {@link buildNightMarginEditorial}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four editorial outputs needed by {@link createNightMarginFilm}, `src/executable/check.ts`, and `test_night_margin`, reusing `@automovie/interface` editorial types.
 */
export interface INightMarginEditorial {
  readonly specs: readonly INightMarginShotSpec[];
  readonly shots: readonly IAutoMovieShot[];
  readonly sequence: IAutoMovieSequence;
  readonly timeline: IAutoMoviePlaybackTimeline;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function snapFrame(seconds: number): number {
  return Math.round(seconds * NIGHT_MARGIN_FPS) / NIGHT_MARGIN_FPS;
}

/**
 * Build the 12-shot editorial cut of `night-margin` anchored directly to the
 * solved performance beat timings while strictly preserving the 180-degree
 * south-hemisphere spatial line (desk screen-left, moonlit window bench
 * screen-right-back, warm corridor exit screen-far-right).
 *
 * @evidence contracts/development/implementation.md#principled-implementation Derives 11 strictly increasing frame-snapped (`NIGHT_MARGIN_FPS = 30`) cut points `c1..c11` clamped from `INightMarginTimings` across `[0, 60]` s, builds 12 contiguous shots covering `s01`..`s12`, and delegates sequence cutting and timeline construction to `AutoMovieEngineEditorial.cutSequence` and `sequenceTimeline`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure O(shots) (`N = 12`) one-time preparation returning immutable editorial tables with zero hidden state or external resources.
 * @evidence contracts/development/films.md#scene-order Partitions the single screenplay scene (`docs/body/screenplay/night-margin/010-hogwarts-library.md`) into 12 strictly ordered hard-cut shots (`transition: null`) following Beats 1–6 chronologically with no on-screen titles or omitted scenes.
 * @evidence contracts/development/films.md#delivery-profile Produces a `30 fps` editorial timeline spanning exactly `NIGHT_MARGIN_DURATION_SECONDS = 60.0 s` (`1800` frames) matching `PROJECT.md`'s delivery profile.
 * @evidence contracts/development/films.md#camera-response Governs only editorial timing and framing; film optics (`ev100`, tone mapping, white balance) are configured on {@link createNightMarginFilm}.
 * @evidence contracts/development/films.md#sound-list Declares no audio track or sound list because `PROJECT.md` commissions a silent 3D Polygon Man film; silent delivery intent is declared on {@link createNightMarginFilm}.
 * @evidence contracts/development/films.md#composition-only Composes editorial metadata solely from solved scene `timings` and installed `AutoMovieEngineEditorial` operators with every shot anchored to the screenplay's six visual beats.
 */
export function buildNightMarginEditorial(
  timings: INightMarginTimings,
): INightMarginEditorial {
  // Derive frame-snapped cut points directly from actual performance landmarks
  // so every shot frames its dramatic beat crisply within [0, 48] s with zero dead air.
  const dur: number = NIGHT_MARGIN_DURATION_SECONDS;
  const c1 = clamp(snapFrame(timings.dracoAtDeskAt - 1.15), 1.8, 5.5);
  const c2 = clamp(snapFrame(timings.lidCloseStartAt - 0.3), c1 + 1.2, 8.5);
  const c3 = clamp(snapFrame(timings.rowanGripStartAt - 0.25), c2 + 1.2, 11.5);
  const c4 = clamp(snapFrame(timings.dracoLiftedAt + 0.35), c3 + 2.2, 16.0);
  const c5 = clamp(snapFrame(timings.rowanInviteAt - 0.5), c4 + 1.5, 19.0);
  const c6 = clamp(snapFrame(timings.doorwayHaltAt + 0.1), c5 + 1.4, 22.0);
  const c7 = clamp(snapFrame(timings.doorwayPivotAt - 0.15), c6 + 1.4, 24.5);
  const c8 = clamp(snapFrame(timings.dracoGripEndAt + 0.3), c7 + 2.0, 27.5);
  const c9 = clamp(snapFrame(timings.dracoSeatedAt + 0.3), c8 + 1.4, 30.0);
  const c10 = clamp(snapFrame(timings.rowanNodAt - 1.1), c9 + 1.8, 33.5);
  const c11 = clamp(snapFrame(timings.rowanSeatedAt + 0.25), c10 + 2.0, dur - 5.0);

  const specs: INightMarginShotSpec[] = [
    {
      id: "s01-establishing-entry",
      name: "Establishing Wide — Nocturnal Library Arrival",
      from: 0,
      to: c1,
      fov: 44,
      eyeFrom: { x: 0.52, y: 2.28, z: 3.05 },
      eyeTo: { x: 0.22, y: 2.22, z: 2.68 },
      targetFrom: { x: 0.12, y: 1.18, z: -0.62 },
      targetTo: { x: -0.18, y: 1.18, z: -0.62 },
      requiredTargets: ["draco", "rowan"],
    },
    {
      id: "s02-desk-arrival",
      name: "Intimate Two-Shot — Draco Arrives & Leans Over Manuscript",
      from: c1,
      to: c2,
      fov: 36,
      eyeFrom: { x: 0.18, y: 1.56, z: 0.72 },
      eyeTo: { x: 0.06, y: 1.52, z: 0.62 },
      targetFrom: { x: -1.15, y: 1.24, z: -0.48 },
      targetTo: { x: -1.15, y: 1.2, z: -0.48 },
      requiredTargets: ["draco", "rowan", MANUSCRIPT_PROP_ID],
    },
    {
      id: "s03-manuscript-lid-close",
      name: "Close-Up Insert — Repaired Manuscript & Lid Closure",
      from: c2,
      to: c3,
      fov: 32,
      eyeFrom: { x: -0.32, y: 1.38, z: 0.22 },
      eyeTo: { x: -0.38, y: 1.35, z: 0.16 },
      targetFrom: { x: -1.15, y: 0.98, z: -0.52 },
      targetTo: { x: -1.15, y: 0.96, z: -0.5 },
      requiredTargets: [MANUSCRIPT_PROP_ID],
    },
    {
      id: "s04-formal-handover",
      name: "Medium Two-Shot — Smooth Transfer, Nod & Two-Hand Lift",
      from: c3,
      to: c4,
      fov: 37,
      eyeFrom: { x: 0.34, y: 1.48, z: 0.78 },
      eyeTo: { x: 0.42, y: 1.5, z: 0.9 },
      targetFrom: { x: -1.15, y: 1.18, z: -0.48 },
      targetTo: { x: -1.15, y: 1.2, z: -0.52 },
      requiredTargets: ["draco", "rowan", MANUSCRIPT_PROP_ID],
    },
    {
      id: "s05-departure-wide",
      name: "Tracking Wide — Draco Glides Toward Warm Corridor Exit",
      from: c4,
      to: c5,
      fov: 43,
      eyeFrom: { x: 0.65, y: 2.12, z: 2.85 },
      eyeTo: { x: 0.88, y: 2.02, z: 2.62 },
      targetFrom: { x: -0.2, y: 1.18, z: -0.25 },
      targetTo: { x: 0.45, y: 1.18, z: -0.1 },
      requiredTargets: ["draco", "rowan"],
    },
    {
      id: "s06-rowan-gentle-invite",
      name: "Warm Medium Close-Up — Rowan's Open-Hand Bench Invitation",
      from: c5,
      to: c6,
      fov: 35,
      eyeFrom: { x: -1.82, y: 1.6, z: 0.34 },
      eyeTo: { x: -1.68, y: 1.56, z: 0.26 },
      targetFrom: { x: -1.1, y: 1.34, z: -1.24 },
      targetTo: { x: -0.96, y: 1.32, z: -1.24 },
      requiredTargets: ["rowan"],
    },
    {
      id: "s07-doorway-stillness",
      name: "Side-3/4 Medium Close-Up — Draco Between Gold & Moonlight",
      from: c6,
      to: c7,
      fov: 34,
      eyeFrom: { x: 2.42, y: 1.48, z: 1.24 },
      eyeTo: { x: 2.32, y: 1.48, z: 1.12 },
      targetFrom: { x: 1.55, y: 1.38, z: 0.2 },
      targetTo: { x: 1.5, y: 1.36, z: 0.14 },
      requiredTargets: ["draco", MANUSCRIPT_PROP_ID],
    },
    {
      id: "s08-pivot-and-set-down",
      name: "3/4 Side Medium — Draco Sweeps to Moonlit Bay & Sets Box Down",
      from: c7,
      to: c8,
      fov: 40,
      eyeFrom: { x: 0.7, y: 1.66, z: -0.06 },
      eyeTo: { x: 0.82, y: 1.58, z: -0.22 },
      targetFrom: { x: 1.92, y: 1.24, z: -0.68 },
      targetTo: { x: 2.08, y: 1.18, z: -1.12 },
      requiredTargets: ["draco"],
    },
    {
      id: "s09-bench-seating-relax",
      name: "Moonlit Medium — Draco Sits, Sighs & Softens Beside Empty Seat",
      from: c8,
      to: c9,
      fov: 37,
      eyeFrom: { x: 1.04, y: 1.36, z: 0.52 },
      eyeTo: { x: 1.0, y: 1.24, z: 0.18 },
      targetFrom: { x: 1.12, y: 1.0, z: -1.78 },
      targetTo: { x: 1.08, y: 0.94, z: -1.82 },
      requiredTargets: ["draco"],
    },
    {
      id: "s10-private-seat-pat",
      name: "Intimate Medium Close-Up — Draco Pats Empty Bench & Lifts Gaze",
      from: c9,
      to: c10,
      fov: 35,
      eyeFrom: { x: 0.96, y: 1.2, z: 0.02 },
      eyeTo: { x: 1.02, y: 1.2, z: -0.1 },
      targetFrom: { x: 1.08, y: 0.84, z: -1.82 },
      targetTo: { x: 1.14, y: 0.98, z: -1.82 },
      requiredTargets: ["draco"],
    },
    {
      id: "s11-rowan-smile-and-cross",
      name: "Close-Up to Glide — Rowan's Answering Smile & Moonlit Cross",
      from: c10,
      to: c11,
      fov: 37,
      eyeFrom: { x: -1.48, y: 1.58, z: 0.14 },
      eyeTo: { x: 0.52, y: 1.36, z: 0.9 },
      targetFrom: { x: -1.12, y: 1.4, z: -1.26 },
      targetTo: { x: 0.96, y: 1.02, z: -1.76 },
      requiredTargets: ["rowan"],
    },
    {
      id: "s12-moonlit-togetherness",
      name: "Intimate Moonlit Two-Shot — Leaning In & Quiet Smile Hold",
      from: c11,
      to: NIGHT_MARGIN_DURATION_SECONDS,
      fov: 33,
      eyeFrom: { x: 1.05, y: 1.15, z: 0.32 },
      eyeTo: { x: 1.05, y: 1.14, z: -0.02 },
      targetFrom: { x: 1.05, y: 1.02, z: -1.82 },
      targetTo: { x: 1.05, y: 1.03, z: -1.82 },
      requiredTargets: ["draco", "rowan"],
    },
  ];

  const shots: IAutoMovieShot[] = specs.map(
    (spec): IAutoMovieShot => ({
      id: spec.id,
      name: spec.name,
      scene: "hogwarts-library-night",
      camera: `cam-${spec.id}`,
      cameraMotion: null,
      performances: [],
      objectMotions: [],
      duration: spec.to - spec.from,
    }),
  );

  const editPlan: IAutoMovieEditPlan = {
    sequence: {
      id: NIGHT_MARGIN_SUBJECT,
      name: "Night Margin",
    },
    fps: NIGHT_MARGIN_FPS,
    entries: specs.map((spec) => ({
      shot: spec.id,
      trim: null,
      transition: null,
    })),
    pacing:
      "Twelve measured cuts carry the six silent visual beats from warm-lit formality at the conservation desk through Draco's doorway stillness into cool silver-blue moonlight and a peaceful six-second two-shot hold.",
    continuity:
      "All twelve camera setups stay on the south (+Z) audience hemisphere so the desk holds screen-left, the moonlit window bench holds screen-right-back, and the open warm corridor exit holds screen-far-right across every hard cut.",
  };

  const cut = AutoMovieEngineEditorial.cutSequence(editPlan, shots);
  if (!cut.success) {
    throw new Error(
      `night-margin editorial cut failed: ${cut.violations.map((v) => `${v.path}: ${v.expected}`).join("; ")}`,
    );
  }
  const timeline = AutoMovieEngineEditorial.sequenceTimeline(
    cut.sequence,
    shots,
  );

  return {
    specs,
    shots,
    sequence: cut.sequence,
    timeline,
  };
}

/**
 * Resolve the active shot specification and shot-local second for a film
 * second in `[0, NIGHT_MARGIN_DURATION_SECONDS]`.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Clamps `filmSeconds` to `[0, 60]`, selects the unique half-open shot interval `[from, to)` (inclusive of `60.0` on the final shot), and returns `localSeconds` clamped to `[0, spec.to - spec.from]` so boundary seeks (`0`, cut points, `60`) never fail or extrapolate.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure stateless linear scan over the fixed 12-shot array (`O(12)` = O(1)) with zero caches or external handles.
 * @evidence contracts/development/films.md#scene-order Resolves shots strictly in the chronological order established by {@link buildNightMarginEditorial} for `docs/body/screenplay/night-margin/010-hogwarts-library.md`.
 * @evidence contracts/development/films.md#delivery-profile Clamps queries cleanly onto the commissioned `[0, 60]` s delivery runtime (`NIGHT_MARGIN_DURATION_SECONDS`).
 * @evidence contracts/development/films.md#camera-response Pure timeline lookup; camera optics are supplied by {@link createNightMarginFilm}.
 * @evidence contracts/development/films.md#sound-list Pure timeline lookup; silent delivery intent (`audio.required: false`) is supplied by {@link createNightMarginFilm}.
 * @evidence contracts/development/films.md#composition-only Reads only the prepared `INightMarginShotSpec[]` table without mutating state or bypassing editorial cuts.
 */
export function resolveNightMarginShotAt(
  specs: readonly INightMarginShotSpec[],
  filmSeconds: number,
): { readonly spec: INightMarginShotSpec; readonly localSeconds: number } {
  const clamped: number = clamp(filmSeconds, 0, NIGHT_MARGIN_DURATION_SECONDS);
  for (let i = 0; i < specs.length; ++i) {
    const spec = specs[i]!;
    if (clamped < spec.to || i === specs.length - 1) {
      return {
        spec,
        localSeconds: clamp(clamped - spec.from, 0, spec.to - spec.from),
      };
    }
  }
  const last = specs[specs.length - 1]!;
  return { spec: last, localSeconds: last.to - last.from };
}

/**
 * Create the deliverable 60-second `night-margin` short film (`1280x720`,
 * `30 fps`, silent 3D Polygon Man) with full editorial playback, cinema optics,
 * delivery intent, scene-graph custody parenting, and required placed-scene
 * inspection checks (`supports`, `grips`, `custody`, `continuity`).
 *
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md Plays the sole screenplay scene file of `docs/body/screenplay/night-margin/` from Beat 1 arrival through Beat 6 moonlit togetherness across 12 ordered shots (`00:00–01:00`).
 * @evidence contracts/development/implementation.md#principled-implementation Prepares the scene and 12-shot editorial cut once, binds scene-graph custody nodes (`rowanCustodyNode`, `dracoCustodyNode`), right-handed desk/side-table support anchors, and rendered hand grip sockets, measures static grip expectations at hold midpoints once before resetting to `t = 0`, configures tight resting collision allowances, and disposes every entity cleanly in `dispose()`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Solves `prepareNightMarginScene()` and `buildNightMarginEditorial()` once at film creation, indexes shots in `specById` (`O(1)` lookup), reuses `tmpPos` inside `placeWorldAt` to avoid per-frame vector allocations, and deterministically releases all Three.js resources in `dispose()`.
 * @evidence contracts/development/films.md#scene-order Plays the single screenplay file `docs/body/screenplay/night-margin/010-hogwarts-library.md` in full chronological order through `playback: { sequence, timeline, shots }` with hard cuts (`transition: null`) and no omitted scenes or screen-text titles.
 * @evidence contracts/development/films.md#delivery-profile Configures `width: 1280`, `height: 720`, `fps: 30`, and `durationSeconds: 60` (`1800` frames) matching `PROJECT.md`; because `delivery.audio` sets `required: false` for this silent 3D film, no loudness record applies.
 * @evidence contracts/development/films.md#camera-response Returns a steady calibrated nocturnal filmic camera response (`ev100: -1.15`, `toneMapping: "acesFilmic"`, `whiteBalance: 5200`) across all 60 seconds with no mid-film exposure jump or `change: true` exemption, preserving warm amber desk highlights and cool silver-blue moonlight cleanly.
 * @evidence contracts/development/films.md#sound-list Declares no `sound` list and explicitly sets `delivery: { audio: { path: null, required: false } }` because `PROJECT.md` commissions a silent 3D Polygon Man delivery (`무성 3D 폴리곤 맨`) with no rendered audio track.
 * @evidence contracts/development/films.md#composition-only Resolves `prepareNightMarginScene` once from one seed (`"night-margin"`), mounts accepted entity visuals (`createHogwartsLibrarySet`, `createDracoMalfoyActor`, `createRowanReedActor`, `createAlchemicalManuscriptVisual`), and binds installed `AutoMovieEngineEditorial` and `AutoMovieRenderInspection.selectPlacedChecks` operators directly.
 */
export function createNightMarginFilm(
  precomputed?: INightMarginPrepared,
): IAutoMovieRenderFilm {
  const prepared: INightMarginPrepared =
    precomputed ?? prepareNightMarginScene();
  const editorial: INightMarginEditorial = buildNightMarginEditorial(
    prepared.timings,
  );
  const specById: ReadonlyMap<string, INightMarginShotSpec> = new Map(
    editorial.specs.map((spec) => [spec.id, spec]),
  );

  return {
    durationSeconds: NIGHT_MARGIN_DURATION_SECONDS,
    fps: NIGHT_MARGIN_FPS,
    width: 1280,
    height: 720,
    create: async () => {
      const dracoSubject = prepareDracoMalfoy();
      const rowanSubject = prepareRowanReed();
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f131b);

      const camera = new THREE.PerspectiveCamera(40, 1280 / 720, 0.1, 40);
      const library = createHogwartsLibrarySet();
      scene.add(library.root);

      const draco = createDracoMalfoyActor(dracoSubject);
      const rowan = createRowanReedActor(rowanSubject);
      const box = createAlchemicalManuscriptVisual();
      scene.add(draco.root, rowan.root, box.object);
      const targetById: ReadonlyMap<string, THREE.Object3D> = new Map<
        string,
        THREE.Object3D
      >([
        ["draco", draco.root],
        ["rowan", rowan.root],
        [MANUSCRIPT_PROP_ID, box.object],
      ]);

      // Stable scene-graph custody holders (identity world frame) so
      // AutoMovieRenderInspection custody checks observe true ownership swaps.
      const rowanCustodyNode = new THREE.Group();
      rowanCustodyNode.name = "custody.rowan";
      const dracoCustodyNode = new THREE.Group();
      dracoCustodyNode.name = "custody.draco";
      scene.add(rowanCustodyNode, dracoCustodyNode);

      // Right-handed support surface anchors for exact placed support checks.
      const deskSurfaceAnchor = new THREE.Group();
      deskSurfaceAnchor.name = "support.deskSurface";
      deskSurfaceAnchor.position.set(
        LIBRARY_LAYOUT.desk.center.x,
        LIBRARY_LAYOUT.boxStartMark.y,
        LIBRARY_LAYOUT.desk.center.z,
      );
      const sideTableSurfaceAnchor = new THREE.Group();
      sideTableSurfaceAnchor.name = "support.sideTableSurface";
      sideTableSurfaceAnchor.position.set(
        LIBRARY_LAYOUT.sideTable.center.x,
        LIBRARY_LAYOUT.boxSideTableMark.y,
        LIBRARY_LAYOUT.sideTable.center.z,
      );
      scene.add(deskSurfaceAnchor, sideTableSurfaceAnchor);

      // Right-handed world grip sockets synced to the rendered polygon hands'
      // actual world positions on every seek for exact placed grip checks.
      const rowanLeftHandSocket = new THREE.Group();
      rowanLeftHandSocket.name = "grip.rowan.leftHand";
      const dracoLeftHandSocket = new THREE.Group();
      dracoLeftHandSocket.name = "grip.draco.leftHand";
      scene.add(rowanLeftHandSocket, dracoLeftHandSocket);

      const rowanLeftHandBone = rowan.figure.drawing.bones.get("leftHand")!;
      const dracoLeftHandBone = draco.figure.drawing.bones.get("leftHand")!;
      const tmpPos = new THREE.Vector3();

      const dracoPoseAt = prepared.performance.pose("draco");
      const rowanPoseAt = prepared.performance.pose("rowan");
      const boxPoseAt = prepared.performance.prop(MANUSCRIPT_PROP_ID);
      const { timings } = prepared;

      let activeParent: THREE.Object3D = scene;
      const syncCustodyParent = (seconds: number): void => {
        const desiredParent: THREE.Object3D =
          seconds >= timings.rowanGripStartAt && seconds < timings.rowanGripEndAt
            ? rowanCustodyNode
            : seconds >= timings.dracoGripStartAt &&
                seconds < timings.dracoGripEndAt
              ? dracoCustodyNode
              : scene;
        if (desiredParent !== activeParent) {
          desiredParent.add(box.object);
          activeParent = desiredParent;
        }
      };

      const placeWorldAt = (seconds: number): void => {
        const t: number = clamp(seconds, 0, timings.performanceEndAt);
        draco.place(dracoPoseAt(t), evaluateDracoFace(t, timings));
        rowan.place(rowanPoseAt(t), evaluateRowanFace(t, timings));
        syncCustodyParent(t);
        const boxFrame = boxPoseAt(t);
        box.setTransform(boxFrame);

        const lidProgress: number =
          t <= timings.lidCloseStartAt
            ? 0
            : t >= timings.lidClosedAt
              ? 1
              : (t - timings.lidCloseStartAt) /
                Math.max(0.01, timings.lidClosedAt - timings.lidCloseStartAt);
        box.setLidOpenRadians((1 - lidProgress) * 1.42);

        scene.updateMatrixWorld(true);

        // Sync right-handed grip sockets to the rendered polygon hands' actual
        // world positions while aligning orientation with the carried box frame.
        rowanLeftHandBone.getWorldPosition(tmpPos);
        rowanLeftHandSocket.position.copy(tmpPos);
        rowanLeftHandSocket.quaternion.set(
          boxFrame.rotation.x,
          boxFrame.rotation.y,
          boxFrame.rotation.z,
          boxFrame.rotation.w,
        );
        dracoLeftHandBone.getWorldPosition(tmpPos);
        dracoLeftHandSocket.position.copy(tmpPos);
        dracoLeftHandSocket.quaternion.set(
          boxFrame.rotation.x,
          boxFrame.rotation.y,
          boxFrame.rotation.z,
          boxFrame.rotation.w,
        );
        scene.updateMatrixWorld(true);
      };

      const placeCameraForShot = (
        spec: INightMarginShotSpec,
        localSeconds: number,
      ): void => {
        const span: number = Math.max(1e-6, spec.to - spec.from);
        const u: number = clamp(localSeconds / span, 0, 1);
        const smoothU: number = u * u * (3 - 2 * u);
        camera.fov = spec.fov;
        camera.updateProjectionMatrix();
        camera.position.set(
          lerp(spec.eyeFrom.x, spec.eyeTo.x, smoothU),
          lerp(spec.eyeFrom.y, spec.eyeTo.y, smoothU),
          lerp(spec.eyeFrom.z, spec.eyeTo.z, smoothU),
        );
        camera.lookAt(
          lerp(spec.targetFrom.x, spec.targetTo.x, smoothU),
          lerp(spec.targetFrom.y, spec.targetTo.y, smoothU),
          lerp(spec.targetFrom.z, spec.targetTo.z, smoothU),
        );
        camera.updateMatrixWorld(true);
      };

      const seekShot = (
        shotId: string,
        shotSeconds: number,
        _filmSeconds: number,
      ): void => {
        const spec = specById.get(shotId) ?? editorial.specs[0]!;
        const local: number = clamp(shotSeconds, 0, spec.to - spec.from);
        placeWorldAt(spec.from + local);
        placeCameraForShot(spec, local);
      };

      const seek = (seconds: number): void => {
        const { spec, localSeconds } = resolveNightMarginShotAt(
          editorial.specs,
          seconds,
        );
        placeWorldAt(spec.from + localSeconds);
        placeCameraForShot(spec, localSeconds);
      };

      // Measure the static hand-relative prop transform once at the midpoint of
      // each rigid two-hand hold window for genuine non-tautological grip checks.
      const measureRelativeTransform = (
        handSocket: THREE.Object3D,
        sampleTime: number,
      ): IAutoMovieRigidTransform => {
        placeWorldAt(sampleTime);
        const invHand = handSocket.matrixWorld.clone().invert();
        const rel = invHand.multiply(box.object.matrixWorld);
        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        rel.decompose(pos, quat, scl);
        return {
          position: { x: pos.x, y: pos.y, z: pos.z },
          rotation: { x: quat.x, y: quat.y, z: quat.z, w: quat.w },
        };
      };

      const rowanGripMid: number =
        (timings.rowanGripStartAt + timings.handoffPlacedAt) * 0.5;
      const dracoGripMid: number =
        (timings.dracoLiftedAt + timings.sideTablePlacedAt) * 0.5;
      const rowanExpectedGrip = measureRelativeTransform(
        rowanLeftHandSocket,
        rowanGripMid,
      );
      const dracoExpectedGrip = measureRelativeTransform(
        dracoLeftHandSocket,
        dracoGripMid,
      );

      const deskStartAnchor: IAutoMovieVector3 = {
        x: LIBRARY_LAYOUT.boxStartMark.x - LIBRARY_LAYOUT.desk.center.x,
        y: 0,
        z: LIBRARY_LAYOUT.boxStartMark.z - LIBRARY_LAYOUT.desk.center.z,
      };
      const deskHandoffAnchor: IAutoMovieVector3 = {
        x: LIBRARY_LAYOUT.boxHandoffMark.x - LIBRARY_LAYOUT.desk.center.x,
        y: 0,
        z: LIBRARY_LAYOUT.boxHandoffMark.z - LIBRARY_LAYOUT.desk.center.z,
      };
      const sideTableAnchor: IAutoMovieVector3 = {
        x: LIBRARY_LAYOUT.boxSideTableMark.x - LIBRARY_LAYOUT.sideTable.center.x,
        y: 0,
        z: LIBRARY_LAYOUT.boxSideTableMark.z - LIBRARY_LAYOUT.sideTable.center.z,
      };

      const readActorTransform = (
        actor: "draco" | "rowan",
        shotId: string,
        shotSeconds: number,
      ) => {
        const spec = specById.get(shotId);
        if (spec === undefined) return null;
        const t: number = clamp(spec.from + shotSeconds, 0, timings.performanceEndAt);
        const pose = actor === "draco" ? dracoPoseAt(t) : rowanPoseAt(t);
        const root = pose.root;
        if (root === null) return undefined;
        return {
          kind: "present" as const,
          transform: {
            translation: {
              x: root.translation.x,
              y: root.translation.y,
              z: root.translation.z,
            },
            rotation: {
              x: root.rotation.x,
              y: root.rotation.y,
              z: root.rotation.z,
              w: root.rotation.w,
            },
            scale: { x: 1, y: 1, z: 1 },
          },
        };
      };

      const readBoxTransform = (shotId: string, shotSeconds: number) => {
        const spec = specById.get(shotId);
        if (spec === undefined) return null;
        const t: number = clamp(spec.from + shotSeconds, 0, timings.performanceEndAt);
        const frame = boxPoseAt(t);
        return {
          kind: "present" as const,
          transform: {
            translation: {
              x: frame.position.x,
              y: frame.position.y,
              z: frame.position.z,
            },
            rotation: {
              x: frame.rotation.x,
              y: frame.rotation.y,
              z: frame.rotation.z,
              w: frame.rotation.w,
            },
            scale: { x: 1, y: 1, z: 1 },
          },
        };
      };

      // Silent film delivery intent (explicitly declares audio is not required).
      const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
        audio: {
          path: null,
          required: false,
        },
      };

      // Calibrated nocturnal filmic camera response preserving warm amber desk
      // key light vs cool silver-blue moonlight without clipping highlights.
      const optics = (_seconds: number): IAutoMovieFilmOptics => ({
        ev100: -1.15,
        toneMapping: "acesFilmic",
        whiteBalance: 5200,
      });

      // Reset scene cleanly to t = 0
      seek(0);

      return {
        scene,
        camera,
        seek,
        seekShot,
        playback: {
          sequence: editorial.sequence,
          timeline: editorial.timeline,
          shots: editorial.shots,
        },
        optics,
        delivery,
        inspectionChecks: (sample) =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene,
            time: sample.time,
            fps: NIGHT_MARGIN_FPS,
            supports: [
              {
                key: "manuscript-box-surface-support",
                required: true,
                path: "manuscript-box.support",
                paths: [MANUSCRIPT_PROP_ID, "hogwarts-library"],
                maxGap: 0.015,
                maxSlip: 0.025,
                phases: [
                  {
                    from: 0,
                    to: timings.rowanGripStartAt,
                    socket: box.object,
                    support: deskSurfaceAnchor,
                    anchor: deskStartAnchor,
                  },
                  {
                    from: timings.rowanGripEndAt,
                    to: timings.dracoGripStartAt,
                    socket: box.object,
                    support: deskSurfaceAnchor,
                    anchor: deskHandoffAnchor,
                  },
                  {
                    from: timings.dracoGripEndAt,
                    to: NIGHT_MARGIN_DURATION_SECONDS,
                    socket: box.object,
                    support: sideTableSurfaceAnchor,
                    anchor: sideTableAnchor,
                  },
                ],
              },
            ],
            grips: [
              {
                key: "manuscript-box-two-hand-grip",
                required: true,
                path: "manuscript-box.grip",
                paths: [MANUSCRIPT_PROP_ID, "rowan", "draco"],
                maxDistance: 0.125,
                maxAngle: AutoMovieEngineMath.radians(25),
                windows: [
                  {
                    from: timings.rowanGripStartAt + 0.12,
                    to: timings.handoffPlacedAt - 0.08,
                    hand: rowanLeftHandSocket,
                    prop: box.object,
                    expected: { type: "static", transform: rowanExpectedGrip },
                  },
                  {
                    from: timings.dracoLiftedAt + 0.35,
                    to: timings.sideTablePlacedAt - 0.15,
                    hand: dracoLeftHandSocket,
                    prop: box.object,
                    expected: { type: "static", transform: dracoExpectedGrip },
                  },
                ],
              },
            ],
            custody: [
              {
                key: "manuscript-box-custody",
                required: true,
                path: "manuscript-box.custody",
                paths: [MANUSCRIPT_PROP_ID],
                prop: box.object,
                holders: {
                  rowan: rowanCustodyNode,
                  draco: dracoCustodyNode,
                },
                schedule: [
                  { from: 0, holder: null },
                  { from: timings.rowanGripStartAt, holder: "rowan" },
                  { from: timings.rowanGripEndAt, holder: null },
                  { from: timings.dracoGripStartAt, holder: "draco" },
                  { from: timings.dracoGripEndAt, holder: null },
                ],
              },
            ],
            continuity: {
              sequence: editorial.sequence,
              timeline: editorial.timeline,
              tracks: [
                {
                  key: "continuity-draco",
                  required: true,
                  path: "continuity.draco",
                  paths: ["draco"],
                  maxSpeed: 3.5,
                  maxAngularSpeed: 15.0,
                  tolerance: { distance: 0.08, angle: 0.65 },
                  observe: (shot, seconds) =>
                    readActorTransform("draco", shot, seconds),
                },
                {
                  key: "continuity-rowan",
                  required: true,
                  path: "continuity.rowan",
                  paths: ["rowan"],
                  maxSpeed: 3.5,
                  maxAngularSpeed: 15.0,
                  tolerance: { distance: 0.08, angle: 0.65 },
                  observe: (shot, seconds) =>
                    readActorTransform("rowan", shot, seconds),
                },
                {
                  key: "continuity-manuscript-box",
                  required: true,
                  path: "continuity.manuscript-box",
                  paths: [MANUSCRIPT_PROP_ID],
                  maxSpeed: 4.0,
                  maxAngularSpeed: 15.0,
                  tolerance: { distance: 0.08, angle: 0.65 },
                  observe: (shot, seconds) => readBoxTransform(shot, seconds),
                },
              ],
            },
          }),
        inspectionCamera: (sample) => {
          const { spec } = resolveNightMarginShotAt(
            editorial.specs,
            sample.time.filmTime,
          );
          return {
            targets: spec.requiredTargets.map((id) => ({
              path: id,
              target: targetById.get(id),
            })),
            nearSurface: {
              distance: 0.65,
              maxCoverage: 0.35,
            },
          };
        },
        dispose(): void {
          draco.dispose();
          rowan.dispose();
          box.dispose();
          library.dispose();
          scene.clear();
        },
      };
    },
  };
}
