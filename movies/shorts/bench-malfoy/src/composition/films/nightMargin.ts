import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineEditorial,
} from "@automovie/engine";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieFilmOptics,
  IAutoMovieMotionHumanVerdicts,
  IAutoMovieSceneCollision,
  IAutoMovieSequence,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieRenderInspection,
  type IAutoMovieRenderDrawView,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderSelectPlacedChecksTrack,
} from "@automovie/render";
import * as THREE from "three";

import { createAlchemicalManuscriptVisual } from "../../entities/alchemicalManuscript";
import {
  createDracoActor,
  DRACO_SUBJECT_ID,
} from "../../entities/dracoMalfoy";
import {
  createHogwartsLibrarySet,
  LIBRARY_LAYOUT,
} from "../../entities/hogwartsLibrary";
import {
  createRowanActor,
  ROWAN_SUBJECT_ID,
} from "../../entities/rowanReed";
import {
  MANUSCRIPT_PROP_ID,
  NIGHT_MARGIN_DURATION_SECONDS,
  NIGHT_MARGIN_FPS,
  NIGHT_MARGIN_SUBJECT,
  prepareNightMarginScene,
  toPerformanceSeconds,
  type INightMarginPreparedScene,
  type INightMarginTimings,
} from "../scenes/night-margin/nightMarginScene";

interface IShotSpec {
  readonly id: string;
  readonly start: number;
  readonly duration: number;
  readonly fov: number;
  readonly targets: readonly string[];
  readonly cameraAt: (u: number) => {
    readonly pos: IAutoMovieVector3;
    readonly lookAt: IAutoMovieVector3;
  };
}

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
const smoothstep = (u: number): number => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

/**
 * Build the 8 cinema shots of 〈밤의 여백〉 (`night-margin`, 52.0 s @ 30 fps),
 * dynamically anchored to the resolved performance timings while summing to
 * exactly 52.000 s.
 */
function buildShotSpecs(timings: INightMarginTimings): readonly IShotSpec[] {
  // Snap cut boundaries cleanly onto 30 fps frame boundaries
  const snap = (sec: number): number =>
    Math.round(sec * NIGHT_MARGIN_FPS) / NIGHT_MARGIN_FPS;

  const c1 = snap(Math.max(5.2, Math.min(6.4, timings.lidCloseStartAt - 0.35)));
  const c2 = snap(Math.max(c1 + 4.5, Math.min(13.2, timings.dracoGripStartAt - 0.25)));
  const c3 = snap(Math.max(c2 + 4.5, Math.min(20.0, timings.partingGlanceAt - 0.25)));
  const c4 = snap(Math.max(c3 + 4.0, Math.min(26.2, timings.doorwayPivotAt - 0.15)));
  const c5 = snap(Math.max(c4 + 5.5, Math.min(35.0, timings.boxGlanceAt - 0.2)));
  const c6 = snap(Math.max(c5 + 4.8, Math.min(41.6, timings.rowanNodAt - 0.35)));
  const c7 = snap(Math.max(c6 + 2.2, Math.min(44.4, timings.rowanNodAt + 2.1)));
  const total = NIGHT_MARGIN_DURATION_SECONDS;

  return [
    // Shot 1 (Beat 1: 0..~5.6 s): Warm amber desk + glowing golden doorway — Rowan inspects spine, Draco enters briskly
    {
      id: "shot-01-opening-entry",
      start: 0,
      duration: c1,
      fov: 48,
      targets: [`actor.${ROWAN_SUBJECT_ID}`, `actor.${DRACO_SUBJECT_ID}`],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(-1.55, -0.35, s),
            y: lerp(1.64, 1.56, s),
            z: lerp(2.68, 2.25, s),
          },
          lookAt: {
            x: lerp(0.1, -0.68, s),
            y: lerp(1.12, 1.18, s),
            z: lerp(-0.18, -0.4, s),
          },
        };
      },
    },
    // Shot 2 (Beat 2a: ~5.6..12.2 s): Intimate 3/4 east-side desk two-shot — both faces visible, lid closes revealing label, level two-hand slide, withdrawal, step back, Draco's nod
    {
      id: "shot-02-desk-handoff",
      start: c1,
      duration: c2 - c1,
      fov: 42,
      targets: [
        `actor.${ROWAN_SUBJECT_ID}`,
        `actor.${DRACO_SUBJECT_ID}`,
        "manuscript-box",
      ],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.88, 0.78, s),
            y: lerp(1.52, 1.48, s),
            z: lerp(0.42, 0.56, s),
          },
          lookAt: {
            x: -0.78,
            y: lerp(1.14, 1.24, s),
            z: lerp(-0.36, -0.38, s),
          },
        };
      },
    },
    // Shot 3 (Beat 2b–3a: ~12.4..19.1 s): Tracking medium-wide — fluid two-hand lift, pivot, brisk aisle walk, Rowan shifts to open desk end
    {
      id: "shot-03-lift-and-aisle",
      start: c2,
      duration: c3 - c2,
      fov: 46,
      targets: [
        `actor.${DRACO_SUBJECT_ID}`,
        `actor.${ROWAN_SUBJECT_ID}`,
        "manuscript-box",
      ],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(-0.25, 0.72, s),
            y: lerp(1.56, 1.52, s),
            z: lerp(2.25, 2.38, s),
          },
          lookAt: {
            x: lerp(-0.55, 0.65, s),
            y: lerp(1.18, 1.26, s),
            z: lerp(-0.25, -0.15, s),
          },
        };
      },
    },
    // Shot 4 (Beat 3b–4a: ~19.1..24.9 s): Golden threshold / moonlight boundary two-shot — over-the-shoulder parting glance + Rowan's low open-palm invitation + threshold resolve
    {
      id: "shot-04-parting-glance",
      start: c3,
      duration: c4 - c3,
      fov: 44,
      targets: [`actor.${DRACO_SUBJECT_ID}`, `actor.${ROWAN_SUBJECT_ID}`],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.68, 1.05, s),
            y: lerp(1.52, 1.48, s),
            z: lerp(2.22, 1.98, s),
          },
          lookAt: {
            x: lerp(0.58, 0.92, s),
            y: lerp(1.32, 1.34, s),
            z: lerp(-0.32, -0.1, s),
          },
        };
      },
    },
    // Shot 5 (Beat 4b: ~24.9..34.3 s): Silver moonlight medium shot — pivot to side table, crisp flat placement, unbroken sit & visible anatomical exhale
    {
      id: "shot-05-box-and-exhale",
      start: c4,
      duration: c5 - c4,
      fov: 42,
      targets: [`actor.${DRACO_SUBJECT_ID}`, "manuscript-box"],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.76, 0.96, s),
            y: lerp(1.48, 1.2, s),
            z: lerp(1.08, 0.34, s),
          },
          lookAt: {
            x: lerp(1.45, 1.04, s),
            y: lerp(1.12, 0.98, s),
            z: lerp(-1.05, -1.52, s),
          },
        };
      },
    },
    // Shot 6 (Beat 5: ~36.2..41.0 s): Hero moonlit medium-close — Draco, empty seat, closed box all cleanly in frame; two crisp open-palm pats + clear expectant gaze & head tilt
    {
      id: "shot-06-double-pat",
      start: c5,
      duration: c6 - c5,
      fov: 42,
      targets: [`actor.${DRACO_SUBJECT_ID}`, "manuscript-box"],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.92, 0.78, s),
            y: lerp(1.22, 1.16, s),
            z: lerp(0.86, 0.62, s),
          },
          lookAt: {
            x: lerp(1.06, 0.88, s),
            y: lerp(0.92, 0.98, s),
            z: -1.48,
          },
        };
      },
    },
    // Shot 7 (Beat 6a: ~41.0..43.2 s): Warm amber close-up on Rowan — composed reserve melts into radiant smile + nod, then first buoyant step out from behind desk
    {
      id: "shot-07-rowan-smiles",
      start: c6,
      duration: c7 - c6,
      fov: 38,
      targets: [`actor.${ROWAN_SUBJECT_ID}`],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.42, 0.46, s),
            y: lerp(1.54, 1.52, s),
            z: lerp(0.18, 0.28, s),
          },
          lookAt: {
            x: lerp(-0.34, -0.18, s),
            y: 1.46,
            z: lerp(-1.08, -1.04, s),
          },
        };
      },
    },
    // Shot 8 (Beat 6b: ~43.2..52.0 s): Romantic silver-moonlit two-shot finale — Rowan crosses moonlight, sits on patted spot (~15–18 cm gap), 17 deg inward torso angle, serene living smile hold
    {
      id: "shot-08-side-by-side",
      start: c7,
      duration: total - c7,
      fov: 42,
      targets: [`actor.${DRACO_SUBJECT_ID}`, `actor.${ROWAN_SUBJECT_ID}`],
      cameraAt: (u) => {
        const s = smoothstep(u);
        return {
          pos: {
            x: lerp(0.54, 0.72, s),
            y: lerp(1.26, 1.16, s),
            z: lerp(1.12, 0.56, s),
          },
          lookAt: {
            x: lerp(0.68, 0.72, s),
            y: lerp(1.08, 1.04, s),
            z: -1.56,
          },
        };
      },
    },
  ];
}

/** Build the authoritative multi-shot editorial cut spanning exactly 52.0 seconds at 30 fps. */
export function buildNightMarginEditorial(timings: INightMarginTimings): {
  readonly specs: readonly IShotSpec[];
  readonly shots: IAutoMovieShot[];
  readonly sequence: IAutoMovieSequence;
  readonly timeline: ReturnType<typeof AutoMovieEngineEditorial.sequenceTimeline>;
} {
  const specs = buildShotSpecs(timings);
  const shots: IAutoMovieShot[] = specs.map((spec) => ({
    id: spec.id,
    name: spec.id,
    scene: "010-hogwarts-library",
    camera: "delivery-camera",
    cameraMotion: null,
    performances: [],
    objectMotions: [],
    duration: spec.duration,
  }));

  const cut = AutoMovieEngineEditorial.cutSequence(
    {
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
        "Eight quiet, unhurried silent-cinema shots carrying the nocturnal library from warm amber work into silver moonlit companionship.",
      continuity:
        "Draco, Rowan, and the archival alchemical manuscript box run on one unbroken deterministic performance clock across all eight shots.",
    },
    shots,
  );
  if (!cut.success) {
    throw new Error(`Editorial cut rejected: ${JSON.stringify(cut)}`);
  }
  const sequence = cut.value.sequence;
  const timeline = AutoMovieEngineEditorial.sequenceTimeline(sequence, shots);
  return { specs, shots, sequence, timeline };
}

/** Build dynamic world-space gaze target readers for cartoon pupils. */
function makeGazeReaders(prepared: INightMarginPreparedScene): {
  readonly draco: (filmSeconds: number) => IAutoMovieVector3 | undefined;
  readonly rowan: (filmSeconds: number) => IAutoMovieVector3 | undefined;
} {
  const t = prepared.timings;
  const dracoBones = prepared.performance.bones(DRACO_SUBJECT_ID);
  const rowanBones = prepared.performance.bones(ROWAN_SUBJECT_ID);
  const propReader = prepared.performance.prop(MANUSCRIPT_PROP_ID);

  const headOf = (
    reader: ReturnType<typeof prepared.performance.bones>,
    filmT: number,
  ): IAutoMovieVector3 =>
    reader(toPerformanceSeconds(filmT, t))[AutoMovieEngineBoneIndex.head]!
      .worldPosition;

  const boxPos = (filmT: number): IAutoMovieVector3 => {
    const p = propReader(toPerformanceSeconds(filmT, t)).position;
    return { x: p.x, y: p.y + 0.05, z: p.z };
  };

  return {
    draco: (filmT: number): IAutoMovieVector3 | undefined => {
      if (filmT < t.dracoAtDeskAt + 0.15) return headOf(rowanBones, filmT);
      if (filmT < t.rowanGripEndAt + 0.3) return boxPos(filmT);
      if (filmT < t.dracoGripStartAt - 0.1) return headOf(rowanBones, filmT);
      if (filmT < t.dracoLiftedAt + 0.3) return boxPos(filmT);
      if (filmT < t.partingGlanceAt) {
        return {
          x: LIBRARY_LAYOUT.doorwayThreshold.x + 0.6,
          y: 1.45,
          z: LIBRARY_LAYOUT.doorwayThreshold.z,
        };
      }
      if (filmT < t.doorwayHaltAt) return headOf(rowanBones, filmT);
      if (filmT < t.doorwayHaltAt + 1.3) {
        return {
          x: LIBRARY_LAYOUT.doorwayThreshold.x + 0.8,
          y: 1.48,
          z: LIBRARY_LAYOUT.doorwayThreshold.z,
        };
      }
      if (filmT < t.dracoGripEndAt + 0.2) return boxPos(filmT);
      if (filmT < t.boxGlanceAt) return headOf(rowanBones, filmT);
      if (filmT < t.boxGlanceAt + 0.95) return LIBRARY_LAYOUT.boxSideTableMark;
      if (filmT < t.seatPatAt + 1.1) return LIBRARY_LAYOUT.emptySeatPatTarget;
      return headOf(rowanBones, filmT);
    },
    rowan: (filmT: number): IAutoMovieVector3 | undefined => {
      if (filmT < 2.9) return boxPos(filmT);
      if (filmT >= t.lidCloseStartAt - 0.3 && filmT < t.rowanGripEndAt + 0.25) {
        return boxPos(filmT);
      }
      return headOf(dracoBones, filmT);
    },
  };
}

/**
 * Create the deliverable Direct 3D film descriptor for
 * **〈밤의 여백〉 (`night-margin`, 52.0 s, 30 fps, 1280×720)**.
 */
export function createNightMarginFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    durationSeconds: NIGHT_MARGIN_DURATION_SECONDS,
    fps: NIGHT_MARGIN_FPS,
    width: 1280,
    height: 720,
    async create(): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      const prepared = prepareNightMarginScene();
      const editorial = buildNightMarginEditorial(prepared.timings);
      const specById = new Map<string, IShotSpec>(
        editorial.specs.map((s) => [s.id, s]),
      );

      const shotSpecAt = (seconds: number): IShotSpec => {
        const clamped = Math.max(
          0,
          Math.min(NIGHT_MARGIN_DURATION_SECONDS - 1e-6, seconds),
        );
        for (const spec of editorial.specs) {
          if (clamped >= spec.start && clamped < spec.start + spec.duration) {
            return spec;
          }
        }
        return editorial.specs[editorial.specs.length - 1]!;
      };

      const scene = new THREE.Scene();
      scene.name = "scene.nightMargin";
      scene.background = new THREE.Color(0x0b101d);

      // Mount kept Hogwarts Library set & kept archival alchemical manuscript box
      const librarySet = createHogwartsLibrarySet();
      scene.add(librarySet.root);

      const manuscriptVisual = createAlchemicalManuscriptVisual();
      scene.add(manuscriptVisual.object);

      // Mount canonical Polygon Man actors with cartoon face drivers & accessories
      const gazeReaders = makeGazeReaders(prepared);
      const dracoActor = createDracoActor(
        prepared.draco,
        prepared.timings,
        gazeReaders.draco,
      );
      const rowanActor = createRowanActor(
        prepared.rowan,
        prepared.timings,
        gazeReaders.rowan,
      );
      scene.add(dracoActor.root, rowanActor.root);

      const dracoPoseReader = prepared.performance.pose(DRACO_SUBJECT_ID);
      const rowanPoseReader = prepared.performance.pose(ROWAN_SUBJECT_ID);
      const propReader = prepared.performance.prop(MANUSCRIPT_PROP_ID);

      const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.08, 45);
      camera.name = "delivery-camera";

      const applyShotCamera = (spec: IShotSpec, localSeconds: number): void => {
        const u = Math.max(0, Math.min(1, localSeconds / spec.duration));
        const { pos, lookAt } = spec.cameraAt(u);
        camera.fov = spec.fov;
        camera.position.set(pos.x, pos.y, pos.z);
        camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld(true);
      };

      const placeWorld = (filmSeconds: number): void => {
        const t = Math.max(
          0,
          Math.min(NIGHT_MARGIN_DURATION_SECONDS, filmSeconds),
        );
        const perfT = toPerformanceSeconds(t, prepared.timings);
        dracoActor.place(dracoPoseReader(perfT), t);
        rowanActor.place(rowanPoseReader(perfT), t);
        manuscriptVisual.setTransform(propReader(perfT));
        manuscriptVisual.setLidOpenRadians(prepared.lidOpenRadiansAt(t));
        scene.updateMatrixWorld(true);
      };

      const seek = (seconds: number): void => {
        placeWorld(seconds);
        const spec = shotSpecAt(seconds);
        applyShotCamera(spec, seconds - spec.start);
      };

      const seekShot = (
        shotId: string,
        localSeconds: number,
        filmSeconds: number,
      ): void => {
        placeWorld(filmSeconds);
        const spec = specById.get(shotId) ?? shotSpecAt(filmSeconds);
        applyShotCamera(spec, localSeconds);
      };

      seek(0);

      const opticsAt = (_seconds: number): IAutoMovieFilmOptics => ({
        ev100: -0.15,
        toneMapping: "acesFilmic",
      });

      const observeActorTrack = (
        subjectId: typeof DRACO_SUBJECT_ID | typeof ROWAN_SUBJECT_ID,
        reader: ReturnType<typeof prepared.performance.pose>,
      ): IAutoMovieRenderSelectPlacedChecksTrack => ({
        key: `continuity.${subjectId}`,
        required: true,
        path: `${NIGHT_MARGIN_SUBJECT}/continuity/${subjectId}`,
        paths: [`actor.${subjectId}`],
        maxSpeed: 5.5,
        maxAngularSpeed: 18.0,
        observe: (shotId: string, shotSeconds: number) => {
          const spec = specById.get(shotId);
          if (spec === undefined) return null;
          const pose = reader(
            toPerformanceSeconds(spec.start + shotSeconds, prepared.timings),
          );
          if (pose.root === null) return null;
          return {
            kind: "present" as const,
            transform: pose.root,
          };
        },
      });

      const continuityTracks: readonly IAutoMovieRenderSelectPlacedChecksTrack[] =
        [
          observeActorTrack(DRACO_SUBJECT_ID, dracoPoseReader),
          observeActorTrack(ROWAN_SUBJECT_ID, rowanPoseReader),
        ];

      const collectNonCollidingOpaque = (): ReadonlyMap<
        THREE.Object3D,
        readonly IAutoMovieSceneCollision.IPart[]
      > => {
        const map = new Map<
          THREE.Object3D,
          readonly IAutoMovieSceneCollision.IPart[]
        >();
        for (const actor of [dracoActor, rowanActor]) {
          actor.figure.drawing.object.traverse((obj) => {
            if (
              obj.name === "human.cartoon.face" ||
              obj.name.startsWith("human.cartoon.") ||
              obj.name.startsWith("draco.accessory.") ||
              obj.name.startsWith("rowan.accessory.")
            ) {
              map.set(obj, []);
            }
          });
        }
        return map;
      };

      // Named inspection cameras for targeted visual debugging strips
      const views: Readonly<
        Record<string, (seconds: number) => IAutoMovieRenderDrawView>
      > = {
        overview: () => ({
          position: { x: 0.25, y: 3.35, z: 3.35 },
          target: { x: 0.35, y: 0.9, z: -0.65 },
          fov: 50,
        }),
        "desk-close": () => ({
          position: { x: 0.35, y: 1.46, z: 0.78 },
          target: { x: -0.78, y: 1.12, z: -0.4 },
          fov: 38,
        }),
        "doorway-glance": () => ({
          position: { x: 0.92, y: 1.52, z: 1.95 },
          target: { x: 0.68, y: 1.32, z: -0.25 },
          fov: 42,
        }),
        "bench-pat-close": () => ({
          position: { x: 0.78, y: 1.12, z: 0.26 },
          target: { x: 0.82, y: 0.88, z: -1.48 },
          fov: 38,
        }),
        "finale-close": () => ({
          position: { x: 0.72, y: 1.14, z: 0.14 },
          target: { x: 0.72, y: 1.06, z: -1.56 },
          fov: 38,
        }),
      };

      const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
        audio: { required: false, path: null },
      };

      return {
        scene,
        camera,
        seek,
        seekShot,
        optics: opticsAt,
        delivery,
        views,
        humanPerformance: () => ({
          performance: prepared.performance,
          paths: {
            [DRACO_SUBJECT_ID]: `actor.${DRACO_SUBJECT_ID}`,
            [ROWAN_SUBJECT_ID]: `actor.${ROWAN_SUBJECT_ID}`,
          },
          start: prepared.preRollSeconds,
          end: prepared.preRollSeconds + NIGHT_MARGIN_DURATION_SECONDS,
        }),
        playback: {
          shots: editorial.shots,
          sequence: editorial.sequence,
          timeline: editorial.timeline,
        },
        inspectionLayers: (sample) => [
          {
            id: sample.time.shot?.path ?? NIGHT_MARGIN_SUBJECT,
            root: scene,
            localSeconds: sample.time.shot?.time ?? sample.time.filmTime,
            ...(sample.time.shot !== undefined
              ? { shotPath: sample.time.shot.path }
              : {}),
            required: true,
            opaque: collectNonCollidingOpaque(),
          },
        ],
        inspectionCamera: (sample) => {
          const spec = shotSpecAt(sample.time.filmTime);
          return {
            targets: spec.targets.map((path) => ({
              path,
              target: scene.getObjectByName(path) ?? undefined,
            })),
          };
        },
        inspectionChecks: (sample) =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene,
            time: sample.time,
            fps: NIGHT_MARGIN_FPS,
            continuity: {
              sequence: editorial.sequence,
              timeline: editorial.timeline,
              tracks: continuityTracks,
            },
          }),
        dispose(): void {
          dracoActor.dispose();
          rowanActor.dispose();
          manuscriptVisual.dispose();
          librarySet.dispose();
          scene.clear();
        },
      };
    },
  };
}
