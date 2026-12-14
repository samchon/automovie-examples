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

import {
  createBasketballVisual,
  GAME_BALL_ID,
} from "../../entities/basketballBall";
import { createGymSetVisual } from "../../entities/gymSet";
import {
  ALL_BASKETBALL_CAST_IDS,
  createBasketballActor,
  type BasketballCastId,
  type IBasketballActor,
} from "../../entities/players";
import {
  COURT_GEOMETRY,
  COURT_MARKS,
  COURT_TARGETS,
  ONE_STEP_DURATION_SECONDS,
  ONE_STEP_FILM_ID,
  ONE_STEP_FPS,
  ONE_STEP_TIMING,
} from "../../laws/courtLayout";
import {
  prepareOneStepScene,
  type IOneStepPreparedScene,
} from "../scenes/one-step/010-gym/oneStepScene";

export {
  ONE_STEP_DURATION_SECONDS,
  ONE_STEP_FILM_ID,
  ONE_STEP_FPS,
  prepareOneStepScene,
  type IOneStepPreparedScene,
};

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
 * Four dynamic Slam Dunk hard-cut shots realizing `docs/body/screenplay/one-step/010-gym.md` (Option ②):
 * 1. `shot-01-wing-clash` (`0.0–4.2 s`): Live right-wing dribble + #6 hip-to-hip guard + Sakuragi crowding/waving.
 * 2. `shot-02-two-feet` (`4.2–7.6 s`): Tactical wide showing Miyagi's probe/pass-fake, #12's foot shift, and Sakuragi's under-rim sprint & open palms.
 * 3. `shot-03-layup-buzzer` (`7.6–11.5 s`): Heroic right-lane drive, finger-roll release (`0.3`), airborne buzzer (`0.0`) + crimson LED, glass kiss, swish, and landing.
 * 4. `shot-04-rim-high-five` (`11.5–15.0 s`): Tight rim-under two-shot — grins, nod, shrug, palm-to-palm high-five, #12 shock, bench eruption, and `60–59` scoreboard!
 */
const SHOT_SPECS: readonly IShotSpec[] = [
  {
    id: "shot-01-wing-clash",
    start: 0.0,
    duration: 4.2,
    fov: 52,
    targets: [
      "actor.miyagi",
      "actor.sakuragi",
      "actor.defender-6",
      "actor.defender-12",
      `prop.${GAME_BALL_ID}`,
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      // Clean wide side-front 3/4 wing angle: ZERO foreground blockers, Miyagi fully in-frame from Frame 0,
      // tight 0.92 m hip-to-hip guard with #6, basketball crystal clear, Sakuragi surging into right lane!
      return {
        pos: {
          x: lerp(-7.15, -6.45, s),
          y: lerp(2.72, 2.48, s),
          z: lerp(-1.35, 0.25, s),
        },
        lookAt: {
          x: lerp(-1.85, -1.55, s),
          y: lerp(1.16, 1.24, s),
          z: lerp(1.65, 2.55, s),
        },
      };
    },
  },
  {
    id: "shot-02-two-feet",
    start: 4.2,
    duration: 3.4,
    fov: 52,
    targets: [
      "actor.miyagi",
      "actor.sakuragi",
      "actor.defender-6",
      "actor.defender-12",
      `prop.${GAME_BALL_ID}`,
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      // Elevated diagonal wide from -X/-Z with strong horizontal separation so Miyagi, #6, #12, and
      // Sakuragi's under-rim sprint + open palms on left block NEVER stack on a single sightline!
      return {
        pos: {
          x: lerp(-6.65, -5.95, s),
          y: lerp(3.45, 3.15, s),
          z: lerp(1.45, 1.95, s),
        },
        lookAt: {
          x: lerp(-0.15, 0.15, s),
          y: lerp(1.18, 1.25, s),
          z: lerp(3.65, 4.15, s),
        },
      };
    },
  },
  {
    id: "shot-03-layup-buzzer",
    start: 7.6,
    duration: 3.9,
    fov: 50,
    targets: [
      "actor.miyagi",
      "actor.defender-6",
      "actor.defender-12",
      `prop.${GAME_BALL_ID}`,
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      // Heroic diagonal tracking Miyagi's explosive right-lane drive -> one-foot finger roll (0.3) ->
      // airborne buzzer (0.0 + bright crimson LED) -> glass kiss & swish!
      return {
        pos: {
          x: lerp(-5.45, -4.25, s),
          y: lerp(2.15, 1.95, s),
          z: lerp(0.85, 2.25, s),
        },
        lookAt: {
          x: lerp(-0.85, 0.25, s),
          y: lerp(1.48, 2.42, s),
          z: lerp(4.15, 5.55, s),
        },
      };
    },
  },
  {
    id: "shot-04-rim-high-five",
    start: 11.5,
    duration: 3.5,
    fov: 46,
    targets: ["actor.miyagi", "actor.sakuragi"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      // Clean unobstructed hero rim-under two-shot: Miyagi & Sakuragi close personal range (~0.88 m),
      // grins, nod, shrug, palm-to-palm high-five, #12 slumped to right-mid without blocking legs,
      // and full `60 0.0 59` scoreboard crystal clear above!
      return {
        pos: {
          x: lerp(0.25, 0.55, s),
          y: lerp(1.66, 1.58, s),
          z: lerp(1.35, 1.85, s),
        },
        lookAt: {
          x: lerp(1.42, 1.55, s),
          y: lerp(1.44, 1.5, s),
          z: lerp(5.05, 5.12, s),
        },
      };
    },
  },
];

const SHOT_SPEC_BY_ID = new Map<string, IShotSpec>(
  SHOT_SPECS.map((s) => [s.id, s]),
);

/** Build the editorial playback timeline across all 4 shots (`15.0 s @ 30 fps`). */
export function buildOneStepEditorialPlayback(): {
  readonly shots: IAutoMovieShot[];
  readonly sequence: IAutoMovieSequence;
  readonly timeline: ReturnType<typeof AutoMovieEngineEditorial.sequenceTimeline>;
} {
  const shots: IAutoMovieShot[] = SHOT_SPECS.map((spec) => ({
    id: spec.id,
    name: spec.id,
    scene: "010-gym",
    camera: "delivery-camera",
    cameraMotion: null,
    performances: [],
    objectMotions: [],
    duration: spec.duration,
  }));

  const cut = AutoMovieEngineEditorial.cutSequence(
    {
      sequence: {
        id: ONE_STEP_FILM_ID,
        name: "One Step",
      },
      fps: ONE_STEP_FPS,
      entries: SHOT_SPECS.map((spec) => ({
        shot: spec.id,
        trim: null,
        transition: null,
      })),
      pacing:
        "Four tight Slam Dunk hard cuts across right-wing clash, under-rim spacing fake, buzzer-beater layup, and rim-under high-five.",
      continuity:
        "All 14 players, the game basketball, scoreboard, and crimson LED run on one continuous 0..15.0 s world clock.",
    },
    shots,
  );
  if (!cut.success) {
    throw new Error(`Editorial cut rejected: ${JSON.stringify(cut)}`);
  }
  const sequence = cut.value.sequence;
  const timeline = AutoMovieEngineEditorial.sequenceTimeline(sequence, shots);
  return { shots, sequence, timeline };
}

function shotSpecAt(seconds: number): IShotSpec {
  const clamped = Math.max(
    0,
    Math.min(ONE_STEP_DURATION_SECONDS - 1e-6, seconds),
  );
  for (const spec of SHOT_SPECS) {
    if (clamped >= spec.start && clamped < spec.start + spec.duration) {
      return spec;
    }
  }
  return SHOT_SPECS[SHOT_SPECS.length - 1]!;
}

/** Build the world-space gaze target function for one cast member's `AutoMovieRenderHumanCartoon` eyes. */
function makeGazeReader(
  id: BasketballCastId,
  prepared: IOneStepPreparedScene,
): (filmSeconds: number) => IAutoMovieVector3 | undefined {
  const miyagiBones = prepared.performance.bones("miyagi");
  const sakuragiBones = prepared.performance.bones("sakuragi");
  const def12Bones = prepared.performance.bones("defender-12");

  const headOf = (
    reader: ReturnType<typeof prepared.performance.bones>,
    t: number,
  ): IAutoMovieVector3 =>
    reader(prepared.preRollSeconds + t)[AutoMovieEngineBoneIndex.head]!
      .worldPosition;

  return (t: number): IAutoMovieVector3 | undefined => {
    const ballPos = prepared.ballTransformAt(t).position;
    if (id === "miyagi") {
      if (t >= 6.8 && t <= 7.5) return headOf(sakuragiBones, t); // Pass-look fake!
      if (t >= 7.5 && t <= 11.15) return COURT_TARGETS.rimCenter;
      if (t > 11.15) return headOf(sakuragiBones, t); // Warm mutual gaze!
      return headOf(def12Bones, t);
    }
    if (id === "sakuragi") {
      if (t >= 4.2 && t < 4.75) {
        return {
          x: COURT_MARKS.def12HelpWall.x,
          y: 0.12,
          z: COURT_MARKS.def12HelpWall.z,
        };
      }
      if (t >= 4.75 && t < 5.6) return COURT_MARKS.sakuragiLeftBlock;
      if (t >= 9.5 && t < 11.15) return ballPos;
      return headOf(miyagiBones, t);
    }
    if (id === "defender-6") {
      if (t >= 10.6) return COURT_GEOMETRY.endWallScoreboardPos;
      return headOf(miyagiBones, t);
    }
    if (id === "defender-12") {
      if (t >= 6.8 && t <= 8.3) return headOf(sakuragiBones, t);
      if (t >= 11.0) return { x: 0.2, y: 0.0, z: 4.9 }; // Head down in shock!
      return ballPos;
    }
    if (t >= 9.5 && t <= 11.2) return ballPos;
    return headOf(miyagiBones, t);
  };
}

/** Create the deliverable Direct 3D film descriptor for **《한 발》 (`one-step`)**. */
export function createOneStepFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  const editorial = buildOneStepEditorialPlayback();

  return {
    durationSeconds: ONE_STEP_DURATION_SECONDS,
    fps: ONE_STEP_FPS,
    async create(): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      const prepared = prepareOneStepScene();
      const scene = new THREE.Scene();
      scene.name = "scene.oneStep";
      scene.background = new THREE.Color(0xdce4ee);

      // Daytime high-school gym lighting: bright sunlit clerestory directional key + warm overhead fill
      const hemi = new THREE.HemisphereLight(0xfffaf0, 0xb88654, 1.15);
      scene.add(hemi);

      const sunKey = new THREE.DirectionalLight(0xfff5e4, 1.85);
      sunKey.position.set(-8.5, 11.5, -3.5);
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(2048, 2048);
      sunKey.shadow.camera.near = 1;
      sunKey.shadow.camera.far = 32;
      sunKey.shadow.camera.left = -12;
      sunKey.shadow.camera.right = 12;
      sunKey.shadow.camera.top = 12;
      sunKey.shadow.camera.bottom = -12;
      sunKey.shadow.bias = -0.0005;
      scene.add(sunKey);

      const overheadFill = new THREE.DirectionalLight(0xeef5ff, 0.72);
      overheadFill.position.set(6.5, 9.0, 2.5);
      scene.add(overheadFill);

      // Mount gym set (`@automovie/archetypes` hoop, bench, table + procedural court/scoreboard/LED)
      const gymSet = createGymSetVisual();
      scene.add(gymSet.root);

      // Mount `@automovie/archetypes` game basketball
      const ballVisual = createBasketballVisual();
      scene.add(ballVisual.object);

      // Mount all 14 canonical Polygon Man actors with cartoon face drivers
      const actors = new Map<BasketballCastId, IBasketballActor>();
      const poseReaders = new Map<
        BasketballCastId,
        ReturnType<typeof prepared.performance.pose>
      >();
      const actorPaths: Record<string, string> = {};
      for (const id of ALL_BASKETBALL_CAST_IDS) {
        const actor = createBasketballActor(
          prepared.subjects[id],
          makeGazeReader(id, prepared),
        );
        actors.set(id, actor);
        poseReaders.set(id, prepared.performance.pose(id));
        actorPaths[id] = `actor.${id}`;
        scene.add(actor.root);
      }

      const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 60);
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
          Math.min(ONE_STEP_DURATION_SECONDS, filmSeconds),
        );
        const perfT = prepared.preRollSeconds + t;
        for (const id of ALL_BASKETBALL_CAST_IDS) {
          const pose = poseReaders.get(id)!(perfT);
          actors.get(id)!.place(pose, t);
        }
        ballVisual.setTransform(prepared.ballTransformAt(t));
        gymSet.updateAt(t);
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
        const spec =
          SHOT_SPEC_BY_ID.get(shotId) ?? shotSpecAt(filmSeconds);
        applyShotCamera(spec, localSeconds);
      };

      seek(0);

      const opticsAt = (_seconds: number): IAutoMovieFilmOptics => ({
        ev100: 0.15,
        toneMapping: "acesFilmic",
      });

      const observePlayerTrack = (
        id: BasketballCastId,
      ): IAutoMovieRenderSelectPlacedChecksTrack => ({
        key: `continuity.${id}`,
        required: true,
        path: `${ONE_STEP_FILM_ID}/continuity/${id}`,
        paths: [`actor.${id}`],
        maxSpeed: 8.5,
        maxAngularSpeed: 24.0,
        observe: (shotId: string, shotSeconds: number) => {
          const spec = SHOT_SPEC_BY_ID.get(shotId);
          if (spec === undefined) return null;
          const pose = poseReaders.get(id)!(
            prepared.preRollSeconds + spec.start + shotSeconds,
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
          observePlayerTrack("miyagi"),
          observePlayerTrack("sakuragi"),
          observePlayerTrack("defender-6"),
          observePlayerTrack("defender-12"),
        ];

      const collectNonCollidingOpaque = (): ReadonlyMap<
        THREE.Object3D,
        readonly IAutoMovieSceneCollision.IPart[]
      > => {
        const map = new Map<
          THREE.Object3D,
          readonly IAutoMovieSceneCollision.IPart[]
        >();
        // Exclude open decorative cartoon face marks and thin court lines/net from solid-body intersection checks
        for (const actor of actors.values()) {
          actor.figure.drawing.object.traverse((obj) => {
            if (
              obj.name === "human.cartoon.face" ||
              obj.name.startsWith("human.cartoon.")
            ) {
              map.set(obj, []);
            }
          });
        }
        for (const name of ["court.markings", "hoop.nylonNet"]) {
          const node = gymSet.root.getObjectByName(name);
          if (node !== undefined) map.set(node, []);
        }
        return map;
      };

      const views: Readonly<
        Record<string, (seconds: number) => IAutoMovieRenderDrawView>
      > = {
        overhead: () => ({
          position: { x: 0, y: 12.2, z: 2.2 },
          target: { x: 0, y: 0.8, z: 3.1 },
          fov: 50,
        }),
        "layup-side": () => ({
          position: { x: -4.2, y: 2.35, z: 4.85 },
          target: { x: -0.2, y: 2.35, z: 5.25 },
          fov: 45,
        }),
        "high-five-close": () => ({
          position: { x: 1.32, y: 1.62, z: 3.25 },
          target: { x: 1.32, y: 1.48, z: 4.98 },
          fov: 42,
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
          paths: actorPaths,
          start: prepared.preRollSeconds,
          end: prepared.preRollSeconds + ONE_STEP_DURATION_SECONDS,
        }),
        playback: {
          shots: editorial.shots,
          sequence: editorial.sequence,
          timeline: editorial.timeline,
        },
        inspectionLayers: (sample) => [
          {
            id: sample.time.shot?.path ?? ONE_STEP_FILM_ID,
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
            fps: ONE_STEP_FPS,
            continuity: {
              sequence: editorial.sequence,
              timeline: editorial.timeline,
              tracks: continuityTracks,
            },
          }),
        dispose(): void {
          for (const actor of actors.values()) actor.dispose();
          ballVisual.dispose();
          gymSet.dispose();
          scene.clear();
        },
      };
    },
  };
}

/** Registered `one-step` film instance. */
export const oneStepFilm: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  createOneStepFilm();

void ONE_STEP_TIMING;
