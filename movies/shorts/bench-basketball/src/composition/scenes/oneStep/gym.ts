import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineChain,
} from "@automovie/engine";
import type {
  IAutoMovieComposition,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanVerdicts,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";
import type {
  AutoMovieRenderHumanCartoon,
  IAutoMovieRenderDrawView,
} from "@automovie/render";
import * as THREE from "three";

import {
  BasketballActor,
  createHelpDefenderSpec,
  createMiyagiSpec,
  createOnBallDefenderSpec,
  createPerimeterMatchupSpecs,
  createSakuragiSpec,
} from "../../../entities/cast/players";
import { BasketballProp } from "../../../entities/props/ball";
import { BasketballGym } from "../../../entities/set/gym";
import {
  basketballLayupJump,
  basketballStandingPose,
  basketballTravel,
  basketballTurn,
  createOneStepClockAnchors,
  evaluateOneStepBall,
  evaluateOneStepScoreboard,
  type IOneStepClockAnchors,
} from "../../../laws/basketballActions";

/**
 * Mounted live scene handle for `one-step` (`《한 발》`, 15.0 s).
 *
 * Exposes the Three.js scene, camera, deterministic `seek`, human verdict
 * source, diagnostic camera presets and GPU resource disposer.
 *
 * @evidence contracts/development/design.md#principled-representation Binds one prepared gym, ball, cast, performance and camera timeline under a single mount handle.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the members `oneStep` film assembly and tests require.
 */
export interface IOneStepGymScene {
  /** Scene owned by this mount. */
  readonly scene: THREE.Scene;
  /** Primary delivery camera driven by `seek`. */
  readonly camera: THREE.PerspectiveCamera;
  /** Prepared motion performance driving all ten polygon-man actors. */
  readonly performance: AutoMovieMotionHumanPerformance;
  /** Authoritative event timing anchors for `one-step`. */
  readonly anchors: IOneStepClockAnchors;
  /** Verdict source for `AutoMovieMotionHumanVerdictInspection.read`. */
  readonly verdictSource: IAutoMovieMotionHumanVerdicts.ISource;
  /**
   * Place every actor, ball, scoreboard, buzzer LED and camera at film second `t`.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Evaluates every pose, ball sample, scoreboard state and camera shot directly by time `t` in O(1) per frame.
   * @evidence contracts/development/implementation.md#principled-implementation Clamps time to `[0, 15]` and updates every synchronized stage channel deterministically.
   * @evidence contracts/development/composition.md#screenplay-realization Drives all seven beats of `one-step` (`6.2` through `60-59` recognition) along the continuous possession timeline.
   * @evidence contracts/development/composition.md#composition-only Samples prepared entities, motion schedules and laws without re-authoring physics inside the scene handle.
   * @evidence contracts/development/composition.md#living-scene Keeps all ten players, ball spin, net swish, buzzer LED and facial expressions continuously animated at every timestamp.
   */
  readonly seek: (seconds: number) => void;
  /**
   * Return a diagnostic review camera placement in world space.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Returns one fixed diagnostic camera placement in O(1) without rebuilding scene geometry.
   * @evidence contracts/development/implementation.md#principled-implementation Maps each named review view to explicit world-space camera coordinates and look-at target.
   * @evidence contracts/development/composition.md#screenplay-realization Exposes overhead lane geometry, rim-side release/bank clearance and scoreboard close-up for screenplay verification.
   * @evidence contracts/development/composition.md#composition-only Reuses the shared `BasketballGym` landmarks to frame each review angle without mutating staging.
   * @evidence contracts/development/composition.md#living-scene Inspects the live sought scene state without freezing or altering actor motion.
   */
  readonly reviewView: (
    view: "overhead" | "rimSide" | "scoreboardClose",
  ) => IAutoMovieRenderDrawView;
  /**
   * Release all GPU resources owned by this mount.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Disposes gym, ball and cast resources in one linear pass.
   * @evidence contracts/development/implementation.md#principled-implementation Delegates disposal cleanly to each owned entity's `dispose()` contract.
   * @evidence contracts/development/composition.md#screenplay-realization Tears down the mounted `one-step` gymnasium stage cleanly after capture, render or test execution.
   * @evidence contracts/development/composition.md#composition-only Releases only the resources created by this scene mount without mutating external state.
   * @evidence contracts/development/composition.md#living-scene Leaves no leaked canvas textures or actor rigs between sequential scene runs.
   */
  readonly dispose: () => void;
}

interface ICameraKeyframe {
  readonly start: number;
  readonly end: number;
  readonly posFrom: IAutoMovieVector3;
  readonly posTo: IAutoMovieVector3;
  readonly targetFrom: IAutoMovieVector3;
  readonly targetTo: IAutoMovieVector3;
  readonly fovFrom: number;
  readonly fovTo: number;
}

const CAMERA_SHOTS: readonly ICameraKeyframe[] = [
  // Shot 1 (0.0 -> 2.15 s): #s010-b010 & #s010-b020
  // Establishing wide from behind the offense: clean unobstructed view of Miyagi (#7),
  // #6 crouched on-ball, tall red-haired Sakuragi (#10) waving one hand into the right lane,
  // #12 sealing right paint, hoop, banner AND full scoreboard (`4쿼터 북산 58 6.2 59 상대` + `연습 경기`).
  {
    start: 0.0,
    end: 2.15,
    posFrom: { x: 0.65, y: 3.15, z: 2.85 },
    posTo: { x: 0.45, y: 3.05, z: 3.55 },
    targetFrom: { x: -1.85, y: 2.45, z: 12.2 },
    targetTo: { x: -1.75, y: 2.35, z: 12.2 },
    fovFrom: 46,
    fovTo: 45,
  },
  // Shot 2 (2.15 -> 4.65 s): #s010-b030
  // Single unbroken spatial thesis wide shot: Miyagi dribbling screen-right (-X),
  // #12 sealing then stepping/reaching left across the paint toward Sakuragi's wide two-hand target
  // on the left block (+X) — visibly opening the entire right driving lane with zero scoreboard crop!
  {
    start: 2.15,
    end: 4.65,
    posFrom: { x: 0.15, y: 4.45, z: 3.85 },
    posTo: { x: -0.05, y: 4.35, z: 4.45 },
    targetFrom: { x: -0.15, y: 1.35, z: 11.2 },
    targetTo: { x: -0.15, y: 1.35, z: 11.3 },
    fovFrom: 46,
    fovTo: 45,
  },
  // Shot 3 (4.65 -> 7.25 s): #s010-b040
  // Continuous unbroken layup flow: Miyagi bursts down the open right lane past #6,
  // beats #12's late recovery, rises for right-hand layup at 0.3 (5.90 s),
  // ball airborne as red backboard LED & unobstructed `북산 58->60 0.0 59 상대` flash buzzer (6.20 s),
  // kisses backboard square (6.45 s), swishes net (6.72 s), flips 60-59 (7.10 s)!
  {
    start: 4.65,
    end: 7.25,
    posFrom: { x: 2.65, y: 2.4, z: 6.2 },
    posTo: { x: 1.95, y: 2.65, z: 7.65 },
    targetFrom: { x: -1.55, y: 2.05, z: 11.8 },
    targetTo: { x: -1.65, y: 3.35, z: 13.4 },
    fovFrom: 47,
    fovTo: 47,
  },
  // Shot 4 (7.25 -> 15.0 s): #s010-b050
  // Balanced expressive under-rim recognition two-shot framing BOTH Sakuragi (screen-left, #10 + red hair)
  // and Miyagi (screen-right, #7) cleanly from waist up with zero foreground defender obstruction.
  {
    start: 7.25,
    end: 15.0,
    posFrom: { x: 0.65, y: 1.56, z: 7.55 },
    posTo: { x: 0.65, y: 1.5, z: 8.15 },
    targetFrom: { x: 0.58, y: 1.38, z: 12.1 },
    targetTo: { x: 0.62, y: 1.38, z: 12.1 },
    fovFrom: 41,
    fovTo: 39,
  },
];

/**
 * Stage and prepare the complete `one-step` (`《한 발》`) gymnasium scene:
 * hardwood court, hoops, animated scoreboards, ten Polygon Man players driven
 * by one `AutoMovieMotionHumanPerformance`, orange game basketball, daytime
 * gymnasium lighting and four-shot camera plan.
 *
 * @param seed Deterministic performance seed (defaults to `"one-step-v1"`).
 * @returns Mounted scene handle ready for exact-time seeking and rendering.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-drive Stages the opening 0-2.2 s possession with Buksan trailing 58-59 at 6.2 s and Sakuragi crowding the right lane calling for the ball.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b010 Displays `4쿼터 북산 58 6.2 59 상대` and `연습 경기` while #7 Miyagi dribbles at right elbow against crouched #6, with wide-shouldered #12 in the right paint and three perimeter pairs spaced beyond the free-throw line.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b020 Stages tall red-haired #10 Sakuragi stepping into the right lane with one hand raised high for the ball, crowding Miyagi's dribble while #6 tracks.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-feet Stages the 2.2-6.8 s spatial thesis and right-lane layup finish in continuous real-time motion.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b030 Frames Miyagi's dribble and both sides of the paint in one unbroken wide shot as #12 steps into the right lane, Sakuragi glances down at #12's foot and cuts behind #12 under the rim to the left block with both hands spread wide, and #12 steps and reaches left to deny the diagonal pass—visibly vacating the right driving lane.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b040 Stages Miyagi accelerating past #6's inside shoulder, beating #12's late recovery, gathering cleanly, jumping off the left foot for a right-hand layup released at game clock 0.3, airborne through the 0.0 red backboard LED and scoreboard buzzer flash, banking off the backboard square through the orange rim and swishing the white net.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-recognition Stages the 6.8-15.0 s post-buzzer recognition under the rim with live continuous motion and zero static freeze.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b050 Stages Miyagi's landing recovery step, catching breath, approving nod and smile; Sakuragi lowering his open target hands, proud chest/shoulder lift and stepping into a balanced two-shot; ball bouncing and rolling on the floor; scoreboard flipping to `북산 60 0.0 59 상대`; and lively background teammates.
 * @evidence contracts/development/implementation.md#principled-implementation Composes all ten performers from canonical polygon-man bodies and installed `@automovie/motions` locomotion, court and authored basketball templates before sampling deterministically by time.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares all actor bodies, performance schedule, pose readers and release-hand snapshot once at mount time; `seek(seconds)` evaluates closed-form curves in constant time.
 * @evidence contracts/development/composition.md#screenplay-realization Every section and beat of `docs/body/screenplay/one-step/010-gym.md` maps directly to named action chains, synchronized clock anchors and camera shots.
 * @evidence contracts/development/composition.md#composition-only Composes entities from `src/entities/`, templates from `@automovie/motions` and reusable basketball laws from `src/laws/basketballActions.ts` without custom solvers inside the scene.
 * @evidence contracts/development/composition.md#living-scene Gives every principal and all six perimeter players purposeful motion, reactions, celebration/defeat shifts and breathing holds across the full 15.0 seconds.
 */
export function createOneStepGymScene(
  seed: string = "one-step-v1",
): IOneStepGymScene {
  const anchors: IOneStepClockAnchors = createOneStepClockAnchors();
  const scene: THREE.Scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdce5f0);

  const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(
    42,
    1280 / 720,
    0.1,
    100,
  );

  // Daytime high-school gymnasium lighting: bright overhead sky/floor hemisphere,
  // warm sunlight pouring through high clerestory windows, and crisp fill.
  const hemiLight: THREE.HemisphereLight = new THREE.HemisphereLight(
    0xf8fbff,
    0xc49c6e,
    1.15,
  );
  hemiLight.name = "light.hemi";
  const sunLight: THREE.DirectionalLight = new THREE.DirectionalLight(
    0xfff6e5,
    1.55,
  );
  sunLight.name = "light.sun";
  sunLight.position.set(8.5, 11.5, 4.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 36;
  sunLight.shadow.camera.left = -12;
  sunLight.shadow.camera.right = 12;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -8;
  sunLight.shadow.bias = -0.0005;

  const fillLight: THREE.DirectionalLight = new THREE.DirectionalLight(
    0xe3eeff,
    0.55,
  );
  fillLight.name = "light.fill";
  fillLight.position.set(-7.0, 7.5, 14.0);
  scene.add(hemiLight, sunLight, fillLight);

  // Mount gymnasium set & orange basketball prop.
  const gym: BasketballGym = new BasketballGym();
  scene.add(gym.object);

  const ball: BasketballProp = new BasketballProp("game-ball");
  scene.add(ball.object);

  // Build all 10 Polygon Man court players (4 principals + 6 perimeter matchups).
  const miyagi: BasketballActor = new BasketballActor(createMiyagiSpec());
  const sakuragi: BasketballActor = new BasketballActor(createSakuragiSpec());
  const defender6: BasketballActor = new BasketballActor(
    createOnBallDefenderSpec(),
  );
  const defender12: BasketballActor = new BasketballActor(
    createHelpDefenderSpec(),
  );
  const perimeterActors: BasketballActor[] = createPerimeterMatchupSpecs().map(
    (spec) => new BasketballActor(spec),
  );

  const allActors: readonly BasketballActor[] = [
    miyagi,
    sakuragi,
    defender6,
    defender12,
    ...perimeterActors,
  ];
  for (const actor of allActors) {
    scene.add(actor.object);
  }

  // Starting court placements (`+Z` toward Buksan attacking hoop, `-X` = Buksan RIGHT, `+X` = Buksan LEFT).
  // #s010-b010: Miyagi at right free-throw elbow corner, #6 crouched between Miyagi and rim,
  // #12 in right paint, Sakuragi at right mid-post, three perimeter pairs spaced beyond free-throw line.
  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: "miyagi",
      body: miyagi.motionBody,
      at: { x: -2.55, y: 0, z: 8.75 },
      yaw: 24,
      proficiency: { type: "level", level: "elite" },
    },
    {
      subject: "sakuragi",
      body: sakuragi.motionBody,
      at: { x: -2.45, y: 0, z: 11.45 },
      yaw: 145,
      proficiency: {
        type: "level",
        level: "trained",
        axes: { speed: 1.0, power: 1.0, timing: 0.45 },
      },
    },
    {
      subject: "defender6",
      body: defender6.motionBody,
      at: { x: -1.15, y: 0, z: 8.55 },
      yaw: -105,
      proficiency: { type: "level", level: "trained" },
    },
    {
      subject: "defender12",
      body: defender12.motionBody,
      at: { x: -1.4, y: 0, z: 10.25 },
      yaw: 158,
      proficiency: { type: "level", level: "trained" },
    },
    // Right wing pair (-X)
    {
      subject: "buksan14",
      body: perimeterActors[2]!.motionBody,
      at: { x: -6.15, y: 0, z: 6.55 },
      yaw: 38,
      proficiency: { type: "level", level: "trained" },
    },
    {
      subject: "opponent15",
      body: perimeterActors[5]!.motionBody,
      at: { x: -5.1, y: 0, z: 7.8 },
      yaw: -145,
      proficiency: { type: "level", level: "trained" },
    },
    // Top-left slot pair (+X, cleanly clear of Shot 1 center foreground!)
    {
      subject: "buksan4",
      body: perimeterActors[0]!.motionBody,
      at: { x: 2.85, y: 0, z: 5.55 },
      yaw: -16,
      proficiency: { type: "level", level: "trained" },
    },
    {
      subject: "opponent5",
      body: perimeterActors[3]!.motionBody,
      at: { x: 2.35, y: 0, z: 7.05 },
      yaw: 162,
      proficiency: { type: "level", level: "trained" },
    },
    // Left wing pair (+X)
    {
      subject: "buksan11",
      body: perimeterActors[1]!.motionBody,
      at: { x: 5.95, y: 0, z: 6.75 },
      yaw: -36,
      proficiency: { type: "level", level: "trained" },
    },
    {
      subject: "opponent8",
      body: perimeterActors[4]!.motionBody,
      at: { x: 4.85, y: 0, z: 7.95 },
      yaw: 142,
      proficiency: { type: "level", level: "trained" },
    },
  ];

  // Compose all ten parallel action chains covering 0.0 -> 15.2 s.
  const composition: IAutoMovieComposition = buildOneStepComposition();

  // Prepare the deterministic motion performance ONCE at mount time.
  const performance: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed,
      performers,
      composition,
    });

  // Pre-bind pose readers for all ten actors + Miyagi's hand bone reader for live dribble/gather coupling.
  const poseReaders = allActors.map((actor) => ({
    actor,
    readPose: performance.pose(actor.spec.id),
  }));
  const readMiyagiBones = performance.bones("miyagi");
  const releaseBones = readMiyagiBones(anchors.releaseSecond);
  const releaseHandPosition: IAutoMovieVector3 = releaseBones[
    AutoMovieEngineBoneIndex.rightHand
  ]?.worldPosition ?? { x: -0.58, y: 2.38, z: 11.95 };

  // Verdict paths map every performer to its scene group path for inspection audits.
  const verdictPaths: Record<string, string> = {};
  for (const actor of allActors) {
    verdictPaths[actor.spec.id] = `actor.${actor.spec.id}`;
  }
  const verdictSource: IAutoMovieMotionHumanVerdicts.ISource = {
    performance,
    paths: verdictPaths,
    start: 0,
    end: anchors.durationSeconds,
  };

  function seek(seconds: number): void {
    const t: number = Math.max(0, Math.min(anchors.durationSeconds, seconds));

    // 1. Place all 10 Polygon Man actors at exact film second `t` with subtle cartoon expressions.
    for (const entry of poseReaders) {
      const expr: AutoMovieRenderHumanCartoon.IExpression | undefined =
        selectActorExpression(entry.actor.spec.id, t);
      entry.actor.placePose(entry.readPose(t), expr);
    }

    // 2. Place basketball coupled to Miyagi's displayed hands -> ballistic bank & swish -> floor roll.
    const miyagiBonesNow = readMiyagiBones(t);
    const rightHandPos: IAutoMovieVector3 = miyagiBonesNow[
      AutoMovieEngineBoneIndex.rightHand
    ]?.worldPosition ?? { x: -3.2, y: 0.9, z: 7.5 };
    const leftHandPos: IAutoMovieVector3 = miyagiBonesNow[
      AutoMovieEngineBoneIndex.leftHand
    ]?.worldPosition ?? { x: -2.9, y: 0.95, z: 7.5 };
    const ballSample = evaluateOneStepBall(
      t,
      anchors,
      gym.landmarks,
      rightHandPos,
      leftHandPos,
      releaseHandPosition,
    );
    ball.placeCenter(ballSample.center, ballSample.spinX, ballSample.spinZ);
    gym.setNetSwish(ballSample.netSwishIntensity, ballSample.netSwishPhase);

    // 3. Update animated wall scoreboards and red backboard LED buzzer perimeter.
    gym.setScoreboardState(evaluateOneStepScoreboard(t, anchors));

    // 4. Update delivery camera cleanly for the current shot.
    applyCameraShot(camera, t);
    scene.updateMatrixWorld(true);
  }

  function reviewView(
    view: "overhead" | "rimSide" | "scoreboardClose",
  ): IAutoMovieRenderDrawView {
    if (view === "overhead") {
      // High tactical top-down angle showing right lane, left block, #12 shift and Sakuragi cut.
      return {
        position: { x: 0, y: 11.8, z: 7.6 },
        target: { x: 0, y: 0, z: 10.6 },
      };
    }
    if (view === "rimSide") {
      // Side profile view along the baseline showing layup release height, backboard square and rim.
      return {
        position: { x: -5.8, y: 2.7, z: 10.6 },
        target: { x: 0.2, y: 2.3, z: 12.1 },
      };
    }
    // Close-up on the end-wall scoreboard & practice-game sign.
    return {
      position: { x: -5.35, y: 5.15, z: 10.4 },
      target: { x: -5.35, y: 5.15, z: 16.35 },
    };
  }

  function dispose(): void {
    gym.dispose();
    ball.dispose();
    for (const actor of allActors) actor.dispose();
  }

  // Place opening frame immediately so scene bounds are valid before first draw.
  seek(0);

  return {
    scene,
    camera,
    performance,
    anchors,
    verdictSource,
    seek,
    reviewView,
    dispose,
  };
}

function buildOneStepComposition(): IAutoMovieComposition {
  // ── 1. MIYAGI (#7): right-elbow dribble -> read Sakuragi -> explode down open right lane -> two-step layup -> landing & warm recognition ──
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    // #s010-b010 & #s010-b020 (0.00 -> 1.90 s): Low protective dribble crouch at right elbow as Sakuragi crowds the right lane.
    .play({
      name: "miyagiApproachDribble",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.4,
        fall: 0.25,
        angles: {
          spine: [14, 0, -6],
          chest: [8, 0, -4],
          rightUpperArm: [42, 34, 0],
          rightLowerArm: [20, 0, 0],
          leftUpperArm: [44, 38, 0],
          leftLowerArm: [18, 0, 0],
        },
      },
    })
    // #s010-b030 (1.90 -> 3.30 s): Probe dribble at right wing while glancing diagonally left toward Sakuragi's wide-open target hands!
    .play({
      name: "miyagiReadLeftBlock",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 0.9,
        fall: 0.25,
        angles: {
          spine: [14, 0, 8],
          chest: [10, 0, 12],
          neck: [0, 0, 22],
          head: [0, 0, 24],
          rightUpperArm: [44, 34, 0],
          rightLowerArm: [20, 0, 0],
          leftUpperArm: [48, 40, 0],
          leftLowerArm: [18, 0, 0],
        },
      },
    })
    // #s010-b040 (3.30 -> 5.40 s): Right lane is vacated! Straight burst (<8 deg turn) past #6 & #12 to the right block.
    .play({
      name: "miyagiRightLaneDrive",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -0.68, y: 0, z: 11.78 }],
        totalSeconds: 2.1,
        speed: "sprint",
        armSwing: 0.35,
        face: 24,
        posture: {
          rise: 0.25,
          fall: 0.2,
          angles: {
            spine: [14, 0, 0],
            chest: [8, 0, 0],
            rightUpperArm: [48, 36, 0],
            rightLowerArm: [16, 0, 0],
            leftUpperArm: [44, 36, 0],
            leftLowerArm: [16, 0, 0],
          },
        },
      },
    })
    // #s010-b040 (5.40 -> 5.67 s): Crisp symmetrical two-foot gather plant before vertical layup launch.
    .play({
      name: "miyagiGatherPlant",
      template: basketballStandingPose,
      params: {
        rise: 0.08,
        hold: 0.11,
        fall: 0.08,
        angles: {
          leftUpperArm: [26, 36, 0],
          rightUpperArm: [26, 36, 0],
        },
      },
    })
    // #s010-b040 (5.67 -> 6.65 s): Ballistic flight (0.50 s -> apex around 5.92 s = 0.3 clock!), cushioned 56-deg landing (0.48 s).
    .play({
      name: "miyagiLayupFinish",
      template: basketballLayupJump,
      params: {
        takeoffSeconds: 0,
        flightSeconds: 0.5,
        landSeconds: 0.48,
      },
    })
    // #s010-b050 (6.65 -> 8.15 s): Clean pivot turn under the rim facing Sakuragi on the left block.
    .play({
      name: "miyagiLandingStep",
      template: basketballTurn,
      params: {
        facing: { type: "yaw", yaw: 96 },
        totalSeconds: 1.5,
        posture: {
          rise: 0.25,
          fall: 0.25,
          angles: {
            leftUpperArm: [24, 44, 0],
            rightUpperArm: [24, 44, 0],
          },
        },
      },
    })
    // #s010-b050 (8.15 -> 10.35 s): Catching breath—forward lean hands clear of thighs, looking toward Sakuragi.
    .play({
      name: "miyagiCatchBreath",
      template: basketballStandingPose,
      params: {
        rise: 0.45,
        hold: 1.25,
        fall: 0.5,
        angles: {
          spine: [18, 0, 0],
          chest: [10, 0, 0],
          neck: [-14, 0, 0],
          head: [-10, 0, 0],
          leftUpperArm: [24, 38, 0],
          leftLowerArm: [14, 0, 0],
          rightUpperArm: [24, 38, 0],
          rightLowerArm: [14, 0, 0],
        },
      },
    })
    // #s010-b050 (10.35 -> 12.35 s): Approving nod & subtle right-hand acknowledgment ("좋은 자리였어").
    .play({
      name: "miyagiStepCloser",
      template: basketballStandingPose,
      params: {
        rise: 0.35,
        hold: 1.15,
        fall: 0.5,
        angles: {
          neck: [12, 0, 0],
          head: [10, 0, 0],
          rightUpperArm: [36, 36, 0],
          rightLowerArm: [12, 0, 0],
          leftUpperArm: [14, 32, 0],
        },
      },
    })
    // #s010-b050 (12.35 -> 15.2 s): Warm relaxed eye contact in two-shot under the rim.
    .play({
      name: "miyagiRecognitionHold",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 1.85,
        fall: 0.5,
        angles: {
          chest: [-4, 0, 0],
          neck: [-6, 0, 0],
          head: [-4, 0, 0],
          leftUpperArm: [14, 32, 0],
          leftLowerArm: [12, 0, 0],
          rightUpperArm: [16, 32, 0],
          rightLowerArm: [14, 0, 0],
        },
      },
    });

  // ── 2. SAKURAGI (#10, tall red hair): planted post-up call in right lane -> glance at #12's foot -> explosive baseline cut to left block -> spread both hands wide -> lower hands & proud shoulder lift ──
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    // #s010-b010 & #s010-b020 (0.0 -> 1.15 s): Planted in the right driving lane calling for the ball ("나 줘! 내가 넣어!") with tall right arm raised high overhead and head turned toward Miyagi.
    .play({
      name: "sakuragiCrowdRightLane",
      template: basketballStandingPose,
      params: {
        rise: 0.2,
        hold: 0.75,
        fall: 0.2,
        angles: {
          spine: [4, 0, -10],
          chest: [-4, 0, -10],
          neck: [-4, 0, -16],
          head: [-4, 0, -16],
          rightUpperArm: [98, 42, 0],
          rightLowerArm: [0, 0, 0],
          leftUpperArm: [18, 34, 0],
          leftLowerArm: [0, 0, 0],
        },
      },
    })
    // #s010-b030 (1.15 -> 1.50 s): Glance distinctly DOWN at #12's planted right-lane foot, then toward opposite side of rim!
    .play({
      name: "sakuragiGlanceAtFoot",
      template: basketballStandingPose,
      params: {
        rise: 0.1,
        hold: 0.15,
        fall: 0.1,
        angles: {
          spine: [8, 0, 12],
          neck: [22, 0, 22],
          head: [20, 0, 24],
          rightUpperArm: [24, 34, 0],
          rightLowerArm: [8, 0, 0],
        },
      },
    })
    // #s010-b030 (1.50 -> 3.85 s): Single straight baseline cut behind #12 (z=11.45 -> 11.75 stays >1.2 m behind #12 at z=10.25!) to left block (+2.0, 11.75)!
    .play({
      name: "sakuragiCutUnderRim",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 2.0, y: 0, z: 11.75 }],
        totalSeconds: 2.35,
        speed: "sprint",
        face: -115,
      },
    })
    // #s010-b030 -> #s010-b040 (3.85 -> 7.45 s): Planted wide target stance with BOTH arms spread WIDE outward (+56 abduction) inviting the diagonal pass!
    .play({
      name: "sakuragiWideTwoHandTarget",
      template: basketballStandingPose,
      params: {
        rise: 0.24,
        hold: 2.96,
        fall: 0.4,
        angles: {
          spine: [14, 0, 0],
          chest: [6, 0, 0],
          neck: [-10, 0, 0],
          head: [-8, 0, 0],
          leftUpperArm: [62, 56, 0],
          leftLowerArm: [12, 0, 0],
          rightUpperArm: [62, 56, 0],
          rightLowerArm: [12, 0, 0],
        },
      },
    })
    // #s010-b050 (7.45 -> 9.45 s): Slowly lowers still-open hands as scoreboard flips 60-59, turning slightly toward Miyagi under the rim.
    .play({
      name: "sakuragiTurnToMiyagi",
      template: basketballTurn,
      params: {
        facing: { type: "yaw", yaw: -78 },
        totalSeconds: 2.0,
        posture: {
          rise: 0.2,
          fall: 0.9,
          angles: {
            leftUpperArm: [30, 38, 0],
            leftLowerArm: [12, 0, 0],
            rightUpperArm: [30, 38, 0],
            rightLowerArm: [12, 0, 0],
          },
        },
      },
    })
    // #s010-b050 (9.45 -> 11.85 s): Upright proud chest & shoulder lift ("사쿠라기의 어깨가 한 번 들썩인다") with relaxed arms and no backward lean!
    .play({
      name: "sakuragiProudShoulderLift",
      template: basketballStandingPose,
      params: {
        rise: 0.45,
        hold: 1.25,
        fall: 0.7,
        angles: {
          spine: [-2, 0, 0],
          chest: [-3, 0, 0],
          leftShoulder: [18, 0, 0],
          rightShoulder: [18, 0, 0],
          neck: [-4, 0, 0],
          head: [-3, 0, 0],
          leftUpperArm: [14, 34, 0],
          leftLowerArm: [10, 0, 0],
          rightUpperArm: [14, 34, 0],
          rightLowerArm: [10, 0, 0],
        },
      },
    })
    // #s010-b050 (11.85 -> 15.2 s): Step closer into warm tall upright two-shot under the rim facing Miyagi.
    .play({
      name: "sakuragiCloseTwoShot",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: 1.35, y: 0, z: 12.0 }],
        totalSeconds: 3.35,
        speed: 1.0,
        face: -76,
        posture: {
          rise: 0.4,
          fall: 0.5,
          angles: {
            leftUpperArm: [12, 32, 0],
            leftLowerArm: [10, 0, 0],
            rightUpperArm: [12, 32, 0],
            rightLowerArm: [10, 0, 0],
          },
        },
      },
    });

  // ── 3. ON-BALL DEFENDER (#6, dark navy): crouched defensive stance -> chases outside shoulder -> defeated slump cleanly outside Shot 4 ──
  const defender6Chain = AutoMovieMotionHumanChain.subject("defender6")
    // #s010-b010 -> #s010-b030 (0.0 -> 3.55 s): Bent-knee defensive crouch guarding Miyagi at the right elbow.
    .play({
      name: "def6SlideRight",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 3.05,
        fall: 0.25,
        angles: {
          spine: [16, 0, 0],
          chest: [8, 0, 0],
          leftUpperArm: [44, 52, 0],
          leftLowerArm: [14, 0, 0],
          rightUpperArm: [44, 52, 0],
          rightLowerArm: [14, 0, 0],
        },
      },
    })
    // #s010-b040 (3.55 -> 6.60 s): Chases down the right lane outside Miyagi's shoulder (`x = -2.35` keeps >1 m clear of Miyagi's `-0.68` rim drive!).
    .play({
      name: "def6ChaseTrail",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.35, y: 0, z: 12.35 }],
        totalSeconds: 3.05,
        speed: 3.0,
        face: 52,
      },
    })
    // #s010-b050 (6.60 -> 15.2 s): Slumps in quiet defeat at baseline-right (no 180-deg turn walk!).
    .play({
      name: "def6DefeatStance",
      template: basketballStandingPose,
      params: {
        rise: 1.2,
        hold: 6.4,
        fall: 1.0,
        angles: {
          spine: [16, 0, 0],
          chest: [10, 0, 0],
          neck: [16, 0, 0],
          head: [12, 0, 0],
          leftUpperArm: [14, 34, 0],
          rightUpperArm: [14, 34, 0],
        },
      },
    });

  // ── 4. HELP DEFENDER (#12, dark navy, wide shoulders): wide seal in right lane -> take Sakuragi bait & step/reach left -> late recovery contest -> step cleanly off-right out of Shot 4 ──
  const defender12Chain = AutoMovieMotionHumanChain.subject("defender12")
    // #s010-b010 -> #s010-b030 (0.0 -> 2.30 s): Wide help-defense seal wall planted in the right driving lane (-1.4, 10.45).
    .play({
      name: "def12SealRightLane",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.8,
        fall: 0.25,
        angles: {
          spine: [14, 0, 0],
          leftUpperArm: [46, 58, 0],
          leftLowerArm: [12, 0, 0],
          rightUpperArm: [46, 58, 0],
          rightLowerArm: [12, 0, 0],
        },
      },
    })
    // #s010-b030 (2.30 -> 4.45 s): THE DECISIVE BAIT STEP! Shifts across paint toward Sakuragi (+0.55, 10.25) reaching wide into diagonal pass lane—VACATING THE RIGHT LANE!
    .play({
      name: "def12StepLeftDenyPass",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 0.55, y: 0, z: 10.25 }],
        totalSeconds: 2.15,
        speed: 2.6,
        armSwing: 0.2,
        face: -120,
        posture: {
          rise: 0.22,
          fall: 0.2,
          angles: {
            spine: [10, 0, 10],
            chest: [8, 0, 12],
            leftUpperArm: [52, 48, 0],
            leftLowerArm: [0, 0, 0],
            rightUpperArm: [34, 42, 0],
            rightLowerArm: [0, 0, 0],
          },
        },
      },
    })
    // #s010-b040 (4.45 -> 5.55 s): Realizes Miyagi kept the ball! Scrambles back toward right rim (-0.25, 10.05) along -105 deg heading!
    .play({
      name: "def12LateRecovery",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -0.25, y: 0, z: 10.05 }],
        totalSeconds: 1.1,
        speed: 2.2,
        face: -105,
      },
    })
    // #s010-b040 (5.55 -> 7.25 s): High wide two-hand vertical contest (clear of spine & opposite arm across full rise/fall!).
    .play({
      name: "def12HighHandContest",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.1,
        fall: 0.35,
        angles: {
          neck: [-18, 0, 0],
          head: [-14, 0, 0],
          leftUpperArm: [88, 44, 0],
          leftLowerArm: [0, 0, 0],
          rightUpperArm: [88, 44, 0],
          rightLowerArm: [0, 0, 0],
        },
      },
    })
    // #s010-b050 (7.25 -> 15.2 s): Walks cleanly OUT to screen-right (-4.2, 9.2) straight along -105 deg heading (zero leg/arm collision!).
    .play({
      name: "def12StepOutDefeat",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -4.2, y: 0, z: 9.2 }],
        totalSeconds: 7.95,
        speed: 1.4,
        face: -105,
        posture: {
          rise: 1.5,
          fall: 0.6,
          angles: {
            spine: [10, 0, 0],
            neck: [12, 0, 0],
            head: [8, 0, 0],
            leftUpperArm: [16, 36, 0],
            rightUpperArm: [16, 36, 0],
          },
        },
      },
    });

  // ── 5. SIX PERIMETER MATCHUP PLAYERS (3 Buksan + 3 Opponent): active spacing -> post-swish Buksan standing V-arm celebration & opponent stun (zero locomotion tangles!) ──
  const perimeterChains = [
    buildBuksanPerimeterChain("buksan4"),
    buildBuksanPerimeterChain("buksan11"),
    buildBuksanPerimeterChain("buksan14"),
    buildOpponentPerimeterChain("opponent5"),
    buildOpponentPerimeterChain("opponent8"),
    buildOpponentPerimeterChain("opponent15"),
  ];

  // Combine all 10 chains in parallel via AutoMovieEngineChain.with.
  let combined = miyagiChain
    .with(sakuragiChain)
    .with(defender6Chain)
    .with(defender12Chain);
  for (const chain of perimeterChains) {
    combined = combined.with(chain);
  }
  return combined.node;
}

function buildBuksanPerimeterChain(subject: string): AutoMovieEngineChain {
  return AutoMovieMotionHumanChain.subject(subject)
    .play({
      name: `${subject}SpaceCourt`,
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 6.1,
        fall: 0.4,
        angles: {
          spine: [10, 0, 0],
          leftUpperArm: [28, 36, 0],
          leftLowerArm: [12, 0, 0],
          rightUpperArm: [28, 36, 0],
          rightLowerArm: [12, 0, 0],
        },
      },
    })
    .play({
      name: `${subject}CelebrateHold`,
      template: basketballStandingPose,
      params: {
        rise: 0.45,
        hold: 6.25,
        fall: 1.6,
        angles: {
          chest: [-4, 0, 0],
          leftUpperArm: [86, 44, 0],
          leftLowerArm: [0, 0, 0],
          rightUpperArm: [86, 44, 0],
          rightLowerArm: [0, 0, 0],
        },
      },
    });
}

function buildOpponentPerimeterChain(subject: string): AutoMovieEngineChain {
  return AutoMovieMotionHumanChain.subject(subject)
    .play({
      name: `${subject}TrackOffense`,
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 6.2,
        fall: 0.4,
        angles: {
          spine: [12, 0, 0],
          leftUpperArm: [34, 42, 0],
          leftLowerArm: [12, 0, 0],
          rightUpperArm: [34, 42, 0],
          rightLowerArm: [12, 0, 0],
        },
      },
    })
    .play({
      name: `${subject}StunnedHold`,
      template: basketballStandingPose,
      params: {
        rise: 0.8,
        hold: 6.6,
        fall: 0.8,
        angles: {
          spine: [12, 0, 0],
          neck: [14, 0, 0],
          head: [10, 0, 0],
          leftUpperArm: [12, 34, 0],
          rightUpperArm: [12, 34, 0],
        },
      },
    });
}

function selectActorExpression(
  id: string,
  t: number,
): AutoMovieRenderHumanCartoon.IExpression | undefined {
  if (id === "miyagi") {
    if (t >= 11.4) {
      // #s010-b050: "미야기가 짧게 웃는다."
      return {
        units: [
          { unit: "AU12", intensity: 0.72, side: "both" },
          { unit: "AU6", intensity: 0.4, side: "both" },
        ],
      };
    }
    if (t >= 4.0 && t <= 6.5) {
      // Focused intense drive
      return {
        units: [{ unit: "AU4", intensity: 0.55, side: "both" }],
      };
    }
  }
  if (id === "sakuragi") {
    if (t >= 0.3 && t <= 2.1) {
      // #s010-b020: "나 줘! 내가 넣어!" open-mouth call
      return {
        units: [
          { unit: "AU25", intensity: 0.85, side: "both" },
          { unit: "AU26", intensity: 0.55, side: "both" },
          { unit: "AU4", intensity: 0.45, side: "both" },
        ],
      };
    }
    if (t >= 9.6) {
      // #s010-b050: proud grin after shoulder lift
      return {
        units: [
          { unit: "AU12", intensity: 0.8, side: "both" },
          { unit: "AU6", intensity: 0.45, side: "both" },
        ],
      };
    }
  }
  return undefined;
}

function applyCameraShot(camera: THREE.PerspectiveCamera, t: number): void {
  let shot: ICameraKeyframe = CAMERA_SHOTS[CAMERA_SHOTS.length - 1]!;
  for (const candidate of CAMERA_SHOTS) {
    if (t >= candidate.start && t < candidate.end) {
      shot = candidate;
      break;
    }
  }
  const span: number = Math.max(1e-6, shot.end - shot.start);
  const rawU: number = Math.max(0, Math.min(1, (t - shot.start) / span));
  // Smooth ease-in-out cubic so every dolly/tilt glides without abrupt starts or stops.
  const u: number = rawU * rawU * (3 - 2 * rawU);

  camera.position.set(
    lerp(shot.posFrom.x, shot.posTo.x, u),
    lerp(shot.posFrom.y, shot.posTo.y, u),
    lerp(shot.posFrom.z, shot.posTo.z, u),
  );
  camera.lookAt(
    lerp(shot.targetFrom.x, shot.targetTo.x, u),
    lerp(shot.targetFrom.y, shot.targetTo.y, u),
    lerp(shot.targetFrom.z, shot.targetTo.z, u),
  );
  camera.fov = lerp(shot.fovFrom, shot.fovTo, u);
  camera.updateProjectionMatrix();
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
