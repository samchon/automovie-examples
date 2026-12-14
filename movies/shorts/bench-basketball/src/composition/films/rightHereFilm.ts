import { AutoMovieEngineEditorial } from "@automovie/engine";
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
  attachRightHereGymDriver,
  createRefereeActor,
  lerp,
  mapRightHereFaceTime,
  RIGHT_HERE_DURATION_SECONDS,
  RIGHT_HERE_FILM_ID,
  RIGHT_HERE_FPS,
  smoothstep,
} from "../scenes/right-here/rightHereLayout";
import {
  prepareRightHereScene,
  type IRightHerePreparedScene,
} from "../scenes/right-here/rightHereScene";

export {
  RIGHT_HERE_DURATION_SECONDS,
  RIGHT_HERE_FILM_ID,
  RIGHT_HERE_FPS,
  prepareRightHereScene,
  type IRightHerePreparedScene,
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

/**
 * 14 crisp, unobstructed Slam Dunk shots spanning the full 66.0 s (`1980 frames @ 30 fps`)
 * of **《여기 있어》 (`right-here`)** (`docs/body/screenplay/right-here/010-gym.md`).
 *
 * Every camera keeps key actors, ball arcs, rim/backboard/scoreboard, and payoffs cleanly in frame!
 */
const SHOT_SPECS: readonly IShotSpec[] = [
  // ACT 1a (`0.0–4.5 s`): #6 jump shot -> rim bounce -> Sakuragi sky-high rebound -> outlet to Miyagi -> transition sprint!
  {
    id: "shot-01-act1-rebound",
    start: 0.0,
    duration: 4.5,
    fov: 52,
    targets: ["actor.sakuragi", "actor.defender-12", "actor.miyagi", "actor.defender-6", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-5.85, -6.25, s), y: lerp(2.85, 2.65, s), z: lerp(-0.65, -1.85, s) },
        lookAt: { x: lerp(-0.95, -1.85, s), y: lerp(1.72, 1.35, s), z: lerp(3.85, 2.35, s) },
      };
    },
  },
  // ACT 1b (`4.5–9.0 s`): Miyagi wing dribble + #6 tight guard + Sakuragi crowding/waving -> #12 steals forced pass at `8.0 s`!
  {
    id: "shot-02-act1-turnover",
    start: 4.5,
    duration: 4.5,
    fov: 52,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.defender-6", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-6.95, -6.15, s), y: lerp(2.75, 2.55, s), z: lerp(-1.15, 0.35, s) },
        lookAt: { x: lerp(-2.15, -1.85, s), y: lerp(1.22, 1.28, s), z: lerp(1.55, 2.45, s) },
      };
    },
  },
  // ACT 1c (`9.0–14.0 s`): #12 outlet -> #6 blazing fast-break running layup -> glass kiss & swish -> `56–59` (`0:38`)!
  {
    id: "shot-03-act1-fastbreak",
    start: 9.0,
    duration: 5.0,
    fov: 52,
    targets: ["actor.defender-6", "actor.miyagi", "actor.sakuragi", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-5.85, -4.65, s), y: lerp(2.65, 2.25, s), z: lerp(-2.25, 1.85, s) },
        lookAt: { x: lerp(-1.25, 0.45, s), y: lerp(1.38, 2.35, s), z: lerp(0.85, 5.45, s) },
      };
    },
  },
  // ACT 2a (`14.0–17.0 s`): Coach timeout signal & grey-shirted referee calling timeout -> establishing Shohoku bench!
  {
    id: "shot-04-act2-timeout-call",
    start: 14.0,
    duration: 3.0,
    fov: 48,
    targets: ["actor.coach", "actor.referee", "actor.sakuragi"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(3.45, 4.35, s), y: lerp(2.15, 1.85, s), z: lerp(-2.35, 0.85, s) },
        lookAt: { x: lerp(7.35, 7.95, s), y: lerp(1.38, 1.18, s), z: lerp(-0.55, 1.55, s) },
      };
    },
  },
  // ACT 2b (`17.0–23.5 s`): Heart of the film — Miyagi stops at Sakuragi's feet -> Sakuragi scoots over ->
  // Miyagi sits shoulder-to-shoulder (`z = 2.12` & `z = 2.80`), points to open court, opens BOTH palms ("비면 줄게.")!
  {
    id: "shot-05-act2-bench-agreement",
    start: 17.0,
    duration: 6.5,
    fov: 44,
    targets: ["actor.miyagi", "actor.sakuragi"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(5.15, 5.35, s), y: lerp(1.58, 1.46, s), z: lerp(2.15, 2.55, s) },
        lookAt: { x: lerp(7.95, 8.15, s), y: lerp(1.04, 1.1, s), z: lerp(2.35, 2.5, s) },
      };
    },
  },
  // ACT 2c (`23.5–26.0 s`): Referee waves back -> Miyagi & Sakuragi rise together briskly from bench onto court!
  {
    id: "shot-06-act2-bench-rise",
    start: 23.5,
    duration: 2.5,
    fov: 50,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.referee"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(3.85, 2.95, s), y: lerp(1.95, 2.15, s), z: lerp(0.55, 0.95, s) },
        lookAt: { x: lerp(7.35, 5.95, s), y: lerp(1.25, 1.28, s), z: lerp(2.15, 2.55, s) },
      };
    },
  },
  // ACT 3a (`26.0–34.0 s`): Miyagi drives & kicks out to `shohoku-11` -> wing shot -> Sakuragi reads #12's feet,
  // slips inside, grabs offensive rebound & explodes back up for putback (`58–59`, `0:30`)!
  {
    id: "shot-07-act3-kickout-putback",
    start: 26.0,
    duration: 8.0,
    fov: 54,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.shohoku-11", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-5.45, -4.35, s), y: lerp(3.25, 2.45, s), z: lerp(-0.65, 1.35, s) },
        lookAt: { x: lerp(0.45, 0.25, s), y: lerp(1.45, 2.18, s), z: lerp(2.85, 4.95, s) },
      };
    },
  },
  // ACT 3b (`34.0–41.0 s`): #6 dishes to `opp-8` -> Miyagi points sharply at #12 ("사쿠라기, 뒤!") ->
  // Sakuragi drops into textbook wide `Court.boxOut`, seals #12, and leaps cleanly for defensive rebound (`0:21`)!
  {
    id: "shot-08-act3-boxout-stop",
    start: 34.0,
    duration: 7.0,
    fov: 54,
    targets: ["actor.sakuragi", "actor.defender-12", "actor.miyagi", "actor.opp-8", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-5.55, -4.55, s), y: lerp(3.05, 2.55, s), z: lerp(-0.55, 0.95, s) },
        lookAt: { x: lerp(-0.65, 0.15, s), y: lerp(1.35, 1.62, s), z: lerp(2.75, 4.45, s) },
      };
    },
  },
  // ACT 4a (`41.0–46.0 s`): Sakuragi leaves right lane wide open -> cuts to open left elbow -> opens palms ->
  // catches Miyagi's chest pass -> #12 closes out -> Sakuragi swings unselfish extra pass to `shohoku-11`!
  {
    id: "shot-09-act4-extra-pass",
    start: 41.0,
    duration: 5.0,
    fov: 54,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.shohoku-11", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-4.85, -3.45, s), y: lerp(3.45, 3.15, s), z: lerp(-2.35, -1.25, s) },
        lookAt: { x: lerp(0.75, 1.65, s), y: lerp(1.32, 1.52, s), z: lerp(1.85, 2.95, s) },
      };
    },
  },
  // ACT 4b (`46.0–51.0 s`): #6 bleeds clock -> Sakuragi denies #12 hip-to-hip -> #12 flares ->
  // Miyagi darts into pass lane stealing at `48.7 s` (`12.3`) & explodes to right wing hitting `10.0`!
  {
    id: "shot-10-act4-clutch-steal",
    start: 46.0,
    duration: 5.0,
    fov: 52,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.defender-6", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(3.85, 1.85, s), y: lerp(3.15, 2.85, s), z: lerp(-5.45, -4.65, s) },
        lookAt: { x: lerp(-0.85, -2.15, s), y: lerp(1.22, 1.25, s), z: lerp(-1.25, -0.45, s) },
      };
    },
  },
  // ACT 5a (`51.0–55.2 s`): `10.0 -> 5.8`: Final possession right-wing clash + Sakuragi habit flash + #12 help step!
  {
    id: "shot-11-act5-wing-clash",
    start: 51.0,
    duration: 4.2,
    fov: 52,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.defender-6", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-7.15, -6.45, s), y: lerp(2.72, 2.48, s), z: lerp(-1.35, 0.25, s) },
        lookAt: { x: lerp(-1.85, -1.55, s), y: lerp(1.16, 1.24, s), z: lerp(1.65, 2.55, s) },
      };
    },
  },
  // ACT 5b (`55.2–58.6 s`): `5.8 -> 2.4`: Tactical wide — Sakuragi under-rim sprint & wide open palms, Miyagi pass-fake, #12 lunge!
  {
    id: "shot-12-act5-two-feet",
    start: 55.2,
    duration: 3.4,
    fov: 52,
    targets: ["actor.miyagi", "actor.sakuragi", "actor.defender-6", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-6.65, -5.95, s), y: lerp(3.45, 3.15, s), z: lerp(1.45, 1.95, s) },
        lookAt: { x: lerp(-0.15, 0.15, s), y: lerp(1.18, 1.25, s), z: lerp(3.65, 4.15, s) },
      };
    },
  },
  // ACT 5c (`58.6–62.5 s`): `2.4 -> 0.0 -> swish`: Heroic right-lane drive, finger-roll release (`0.3`),
  // airborne buzzer (`0.0` + vivid crimson LED), soft glass kiss, net swish, landing!
  {
    id: "shot-13-act5-layup-buzzer",
    start: 58.6,
    duration: 3.9,
    fov: 50,
    targets: ["actor.miyagi", "actor.defender-6", "actor.defender-12", `prop.${GAME_BALL_ID}`],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(-5.45, -4.25, s), y: lerp(2.15, 1.95, s), z: lerp(0.85, 2.25, s) },
        lookAt: { x: lerp(-0.85, 0.25, s), y: lerp(1.48, 2.42, s), z: lerp(4.15, 5.55, s) },
      };
    },
  },
  // ACT 5d (`62.5–66.0 s`): Rim-under two-shot — `60–59` flip, mutual grins/nod/shrug,
  // decisive palm-to-palm high-five (`64.3–64.6 s`), #12 shock, bench eruption, BOTH players cleanly in frame!
  {
    id: "shot-14-act5-rim-high-five",
    start: 62.5,
    duration: 3.5,
    fov: 48,
    targets: ["actor.miyagi", "actor.sakuragi"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: { x: lerp(0.18, 0.48, s), y: lerp(1.66, 1.58, s), z: lerp(1.25, 1.75, s) },
        lookAt: { x: lerp(1.42, 1.52, s), y: lerp(1.46, 1.52, s), z: lerp(5.05, 5.12, s) },
      };
    },
  },
];

const SHOT_SPEC_BY_ID = new Map<string, IShotSpec>(
  SHOT_SPECS.map((s) => [s.id, s]),
);

function buildRightHereEditorialPlayback(): {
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
        id: RIGHT_HERE_FILM_ID,
        name: "Right Here",
      },
      fps: RIGHT_HERE_FPS,
      entries: SHOT_SPECS.map((spec) => ({
        shot: spec.id,
        trim: null,
        transition: null,
      })),
      pacing:
        "Fourteen crisp Slam Dunk hard cuts across all 5 acts (66.0 s): lost lead, bench agreement, offensive putback & box-out stop, extra pass & clutch steal, and buzzer-beater climax.",
      continuity:
        "All 14 players + referee, Size 7 basketball, live 4th-quarter scoreboard, and crimson buzzer LED stay synchronized on the 0..66.0 s film timeline.",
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
  const clamped = Math.max(0, Math.min(RIGHT_HERE_DURATION_SECONDS - 1e-6, seconds));
  for (const spec of SHOT_SPECS) {
    if (clamped >= spec.start && clamped < spec.start + spec.duration) {
      return spec;
    }
  }
  return SHOT_SPECS[SHOT_SPECS.length - 1]!;
}

/** Create the deliverable Direct 3D film descriptor for **《여기 있어》 (`right-here`, 66.0 s @ 30 fps)**. */
export function createRightHereFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  const editorial = buildRightHereEditorialPlayback();

  return {
    durationSeconds: RIGHT_HERE_DURATION_SECONDS,
    fps: RIGHT_HERE_FPS,
    async create(): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      const prepared = prepareRightHereScene();
      const scene = new THREE.Scene();
      scene.name = "scene.rightHere";
      scene.background = new THREE.Color(0xdce4ee);

      // Daytime high-school gym lighting matching Shohoku gym look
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

      // Reuse proven gym set + attach non-invasive `right-here` 66 s scoreboard & net/LED driver!
      const gymSet = createGymSetVisual();
      scene.add(gymSet.root);
      const gymDriver = attachRightHereGymDriver(gymSet);

      // Mount `@automovie/archetypes` basketball
      const ballVisual = createBasketballVisual();
      scene.add(ballVisual.object);

      // Mount all 14 canonical Polygon Man players + native Polygon Man referee
      const actors = new Map<BasketballCastId, IBasketballActor>();
      const actorPaths: Record<string, string> = {};
      for (const id of ALL_BASKETBALL_CAST_IDS) {
        const actor = createBasketballActor(
          prepared.subjects[id],
          (t) => prepared.gazeWorldAt(id, t),
        );
        actors.set(id, actor);
        actorPaths[id] = `actor.${id}`;
        scene.add(actor.root);
      }
      const refereeActor = createRefereeActor(
        prepared.referee,
        (t) => prepared.gazeWorldAt("referee", t),
      );
      scene.add(refereeActor.root);

      const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 60);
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
        const t = Math.max(0, Math.min(RIGHT_HERE_DURATION_SECONDS, filmSeconds));
        const act = prepared.actAt(t);
        for (const id of ALL_BASKETBALL_CAST_IDS) {
          const pose = prepared.poseAt(id, t);
          if (pose !== null) {
            actors.get(id)!.place(pose, mapRightHereFaceTime(id, t));
          }
        }
        if (act.hasReferee) {
          const refPose = prepared.poseAt("referee", t);
          if (refPose !== null) {
            refereeActor.setVisible(true);
            refereeActor.place(refPose, t);
          }
        } else {
          refereeActor.setVisible(false);
        }
        ballVisual.setTransform(prepared.ballTransformAt(t));
        gymDriver.updateAt(t);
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
        const spec = SHOT_SPEC_BY_ID.get(shotId) ?? shotSpecAt(filmSeconds);
        applyShotCamera(spec, localSeconds);
      };

      seek(0);

      const opticsAt = (_seconds: number): IAutoMovieFilmOptics => ({
        ev100: 0.15,
        toneMapping: "acesFilmic",
      });

      const collectNonCollidingOpaque = (): ReadonlyMap<
        THREE.Object3D,
        readonly IAutoMovieSceneCollision.IPart[]
      > => {
        const map = new Map<
          THREE.Object3D,
          readonly IAutoMovieSceneCollision.IPart[]
        >();
        for (const actor of actors.values()) {
          actor.figure.drawing.object.traverse((obj) => {
            if (obj.name === "human.cartoon.face" || obj.name.startsWith("human.cartoon.")) {
              map.set(obj, []);
            }
          });
        }
        refereeActor.figure.drawing.object.traverse((obj) => {
          if (obj.name === "human.cartoon.face" || obj.name.startsWith("human.cartoon.")) {
            map.set(obj, []);
          }
        });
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
        "bench-close": () => ({
          position: { x: 5.2, y: 1.55, z: 2.35 },
          target: { x: 8.15, y: 1.05, z: 2.45 },
          fov: 42,
        }),
        "rim-side": () => ({
          position: { x: -4.2, y: 2.35, z: 4.85 },
          target: { x: -0.2, y: 2.35, z: 5.25 },
          fov: 45,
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
        humanPerformance: () => {
          const act5 = prepared.act5();
          return {
            performance: act5.performance,
            paths: actorPaths,
            start: act5.preRollSeconds,
            end: act5.preRollSeconds + 15.0,
          };
        },
        playback: {
          shots: editorial.shots,
          sequence: editorial.sequence,
          timeline: editorial.timeline,
        },
        inspectionLayers: (sample) => [
          {
            id: sample.time.shot?.path ?? RIGHT_HERE_FILM_ID,
            root: scene,
            localSeconds: sample.time.shot?.time ?? sample.time.filmTime,
            ...(sample.time.shot !== undefined ? { shotPath: sample.time.shot.path } : {}),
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
            fps: RIGHT_HERE_FPS,
          }),
        dispose(): void {
          for (const actor of actors.values()) actor.dispose();
          refereeActor.dispose();
          ballVisual.dispose();
          gymDriver.dispose();
          gymSet.dispose();
          scene.clear();
        },
      };
    },
  };
}

/** Registered `right-here` film instance. */
export const rightHereFilm: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  createRightHereFilm();
