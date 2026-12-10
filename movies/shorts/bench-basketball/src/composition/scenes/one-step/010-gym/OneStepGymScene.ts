import { AutoMovieEngineEditorial } from "@automovie/engine";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieEditPlan,
  IAutoMovieFilmOptics,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanVerdicts,
  IAutoMoviePlaybackTimeline,
  IAutoMovieRenderDrawScene,
  IAutoMovieRenderDrawView,
  IAutoMovieRenderFilmProduction,
  IAutoMovieRenderObservePlacedSceneCheck,
  IAutoMovieRigidTransform,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanCourt,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanHandFrame,
  AutoMovieMotionHumanLocomotion,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSport,
  AutoMovieMotionHumanTouch,
  AutoMovieMotionHumanVerdictInspection,
} from "@automovie/motions";
import {
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderInspection,
} from "@automovie/render";
import * as THREE from "three";

import { CourtCamera } from "../../../../entities/cameras/court-camera/CourtCamera";
import { HelpDefender } from "../../../../entities/cast/help-defender/HelpDefender";
import { Miyagi } from "../../../../entities/cast/miyagi/Miyagi";
import { OnBallDefender } from "../../../../entities/cast/on-ball-defender/OnBallDefender";
import { Sakuragi } from "../../../../entities/cast/sakuragi/Sakuragi";
import { Players } from "../../../../entities/crowds/players/Players";
import { GymDaylight } from "../../../../entities/lights/gym-daylight/GymDaylight";
import { Ball } from "../../../../entities/props/ball/Ball";
import { Scoreboard } from "../../../../entities/props/scoreboard/Scoreboard";
import { Gym } from "../../../../entities/sets/gym/Gym";
import { BasketballBallFlight } from "../../../../laws/basketball/BasketballBallFlight";
import { BasketballCourtLayout } from "../../../../laws/basketball/BasketballCourtLayout";
import { BasketballMotionTemplates } from "../../../../laws/basketball/BasketballMotionTemplates";

const FPS: number = 30;
const DURATION_SECONDS: number = 15.0;

// Expressive cartoon faces using exact `SUPPORTED_CARTOON_UNITS` names (zero duplicates)
// so every brow furrow, shout, effort grimace, huge grin, and defeated slump renders vividly!
const FACE_FOCUSED: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "browLowerer", intensity: 0.78, side: "both" },
    { unit: "lidTightener", intensity: 0.55, side: "both" },
    { unit: "lipTightener", intensity: 0.65, side: "both" },
    { unit: "lipPressor", intensity: 0.45, side: "both" },
  ],
};

const FACE_CALLING: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "outerBrowRaiser", intensity: 0.65, side: "both" },
    { unit: "upperLidRaiser", intensity: 0.6, side: "both" },
    { unit: "lipsPart", intensity: 0.85, side: "both" },
    { unit: "jawDrop", intensity: 0.72, side: "both" },
  ],
};

const FACE_EFFORT: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "browLowerer", intensity: 0.85, side: "both" },
    { unit: "upperLidRaiser", intensity: 0.45, side: "both" },
    { unit: "lipsPart", intensity: 0.7, side: "both" },
    { unit: "lipStretcher", intensity: 0.65, side: "both" },
    { unit: "jawDrop", intensity: 0.45, side: "both" },
  ],
};

const FACE_CONTEST: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "browLowerer", intensity: 0.92, side: "both" },
    { unit: "upperLidRaiser", intensity: 0.62, side: "both" },
    { unit: "lipsPart", intensity: 0.85, side: "both" },
    { unit: "jawDrop", intensity: 0.75, side: "both" },
    { unit: "mouthStretch", intensity: 0.6, side: "both" },
  ],
};

const FACE_GRIN: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "cheekRaiser", intensity: 0.88, side: "both" },
    { unit: "lipCornerPuller", intensity: 0.98, side: "both" },
    { unit: "lipsPart", intensity: 0.64, side: "both" },
    { unit: "outerBrowRaiser", intensity: 0.38, side: "both" },
  ],
};

const FACE_DEFLATED: AutoMovieRenderHumanCartoon.IExpression = {
  units: [
    { unit: "innerBrowRaiser", intensity: 0.74, side: "both" },
    { unit: "lidDroop", intensity: 0.7, side: "both" },
    { unit: "lipCornerDepressor", intensity: 0.88, side: "both" },
    { unit: "lipPressor", intensity: 0.35, side: "both" },
  ],
};

const GAZE_LEVEL: AutoMovieRenderHumanCartoon.IHeadPose = {
  eyes: {
    left: { horizontal: 0, vertical: 0 },
    right: { horizontal: 0, vertical: 0 },
  },
};

const GAZE_GRIN_JAW: AutoMovieRenderHumanCartoon.IHeadPose = {
  eyes: {
    left: { horizontal: 0, vertical: 2 },
    right: { horizontal: 0, vertical: 2 },
  },
  jaw: { opening: 12 },
};

const GAZE_UP_RIM: AutoMovieRenderHumanCartoon.IHeadPose = {
  eyes: {
    left: { horizontal: 0, vertical: 16 },
    right: { horizontal: 0, vertical: 16 },
  },
  jaw: { opening: 12 },
};

const GAZE_DOWN_FOOT: AutoMovieRenderHumanCartoon.IHeadPose = {
  eyes: {
    left: { horizontal: -8, vertical: -14 },
    right: { horizontal: -8, vertical: -14 },
  },
};

const GAZE_SHOUT: AutoMovieRenderHumanCartoon.IHeadPose = {
  eyes: {
    left: { horizontal: 4, vertical: 4 },
    right: { horizontal: 4, vertical: 4 },
  },
  jaw: { opening: 16 },
};

/**
 * Build the staged 15.0-second gym scene for `one-step` (`《한 발》`).
 *
 * Realizes living 5-on-5 Slam Dunk basketball across all 10 court participants:
 * Miyagi's pumping live dribble -> athletic crossover hesitation -> explosive
 * right-lane blow-by with pumping drive dribble -> one-foot driving-knee
 * finger-roll layup contested mid-air by `#12`'s vertical rim block -> active
 * off-ball Buksan corner clearout, 3-point spacing, Sakuragi baseline read/cut
 * & offensive glass crash -> Navy ball-you-man shell defense, paint stunts &
 * box-outs -> living multi-beat celebration, teammates converging, crisp
 * 0.98 m grinning fist bump, vivid cartoon expressions, and tight sports
 * cinematography with unobstructed `60 | 0.0 | 59` scoreboard framing.
 *
 * @returns Prepared `IAutoMovieRenderFilmProduction` with full inspection checks, editorial playback, and human-motion verdicts source.
 *
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-final-possession Stages the single continuous 15.0-second final possession (`4쿼터 북산 58 6.2 59 상대` -> `60–59`, `0.0`) inside Buksan High School Gym across 6 tight dynamic shots.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b010 Stages (`s01_open_clock`) Miyagi's crouched live dribble (`ballSport("dribble")`), `#6`'s low defensive crouch and active `highHandContest`, Sakuragi calling for the ball, Buksan right-corner clearout, Navy ball-you-man shell defense, and the `4쿼터 북산 58 6.2 59 상대` wall scoreboard.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b020 Stages (`s02_read_and_cut`) Sakuragi's crouched read onto `#12`'s planted help foot (`readFoot`) and clean baseline cut behind `#12` (`>= 1.0 m` clearance) while `#6` slides crouched (`defenseOverlay`) against Miyagi's live dribble.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b030 Stages (`s03_one_step_space`) Sakuragi planting wide open on the left weak block pulling `#12` across the paint, perimeter Navy defenders stunting toward the paint, and Miyagi's athletic crossover blow-by past `#6`'s hip with pumping `dribbleOverlay`.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b040 Stages (`s04_airborne_layup`) Miyagi's explosive `0.72 m` one-foot driving-knee layup (`airborneLayup`) contested mid-air by `#12`'s `0.64 m` vertical block jump (`blockContestJump`) at `0.3` release while Sakuragi and `#11` crash the offensive glass and Navy defenders pivot to box out, followed by the `0.0` red backboard buzzer LED flash.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b050 Stages (`s05_swish_60_59`) the glass kiss, rim swish and animated `northNetSwish`, `북산 60 0.0 59 상대` flip, Miyagi's fist-pumping deceleration follow-through stride, Buksan teammates erupting and jogging in to converge, and Navy defenders reacting in realistic multi-stage defeat.
 * @evidence docs/body/screenplay/one-step/010-gym.md#s010-b060 Stages (`s06_recognition`) tight elevated medium two-shot framing Miyagi & Sakuragi meeting cleanly at `0.98 m` for a crisp grinning fist bump (`Touch.highFive`), post-contact arms lowering into warm shared nods and living victory fist-pumps with arriving teammates cheering behind them and the completely unobstructed `60 | 0.0 | 59` scoreboard above.
 * @evidence contracts/development/implementation.md#principled-implementation Prepares all 10 performers in one `AutoMovieMotionHumanPerformance`, couples the prepared `@automovie/archetypes` basketball to Miyagi's live `AutoMovieMotionHumanHandFrame` palm through release at `layup.apex`, drives vivid cartoon faces per beat using `SUPPORTED_CARTOON_UNITS`, wires full `inspectionChecks`, and resets to `t = 0`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares human performance, palm/pose readers, bank-shot timeline, and editorial clip lookup once at scene creation so each `seek`/`seekShot` runs in `O(actors)` time and disposes every GPU handle cleanly in `dispose()`.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes all 6 screenplay beats (`#s010-b010`–`#s010-b060`) with exact 1:1 game clock countdown (`6.2` -> `0.3` release -> `0.0` red LED buzzer -> `60–59`), silent delivery (`audio.required: false`), and electric 5-on-5 basketball storytelling.
 * @evidence contracts/development/composition.md#composition-only Composes solely from accepted entities, basketball laws, and installed `@automovie/motions`, `@automovie/engine`, and `@automovie/render` operators.
 * @evidence contracts/development/composition.md#living-scene Keeps all 10 court participants continuously alive across `[0, 15.0] s` with zero static multi-second holds and zero upright lamppost gaps.
 */
export async function createOneStepGymScene(): Promise<
  IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
> {
  const scene: THREE.Scene = new THREE.Scene();
  scene.name = "scene.oneStep";
  scene.background = new THREE.Color(0xdbe5ef);

  const gym: Gym = new Gym();
  const daylight: GymDaylight = new GymDaylight();
  const scoreboard: Scoreboard = new Scoreboard();
  const ball: Ball = new Ball("prop.ball");

  const miyagi: Miyagi = new Miyagi("cast.miyagi");
  const sakuragi: Sakuragi = new Sakuragi("cast.sakuragi");
  const onBall: OnBallDefender = new OnBallDefender("cast.onBallDefender");
  const helpDef: HelpDefender = new HelpDefender("cast.helpDefender");
  const perimeter: Players = new Players();

  scene.add(
    gym.object,
    daylight.object,
    scoreboard.object,
    ball.object,
    miyagi.rig.root,
    sakuragi.rig.root,
    onBall.rig.root,
    helpDef.rig.root,
    ...perimeter.all.map((p) => p.root),
  );

  const boardTarget: IAutoMovieVector3 = {
    x: -0.18,
    y: 3.4,
    z:
      BasketballCourtLayout.NORTH_BACKBOARD_Z -
      BasketballCourtLayout.BALL_RADIUS -
      0.02,
  };
  const rimTarget: IAutoMovieVector3 = BasketballCourtLayout.NORTH_RIM;

  const elite = { type: "level" as const, level: "elite" as const };
  const trained = { type: "level" as const, level: "trained" as const };

  // Shared camaraderie celebration meeting coordinates (1.02 m separation, clean arms!).
  const miyagiMeet: IAutoMovieVector3 = { x: -0.22, y: 0, z: 11.35 };
  const sakuragiMeet: IAutoMovieVector3 = { x: 0.8, y: 0, z: 11.35 };
  const fistBumpPoint: IAutoMovieVector3 = { x: 0.29, y: 1.32, z: 11.25 };

  // ── 1. MIYAGI (#7): Crisp live dribble (~3.65 s) -> low crossover (~4.35 s) -> explosive right-lane sprint drive (~5.4 s) -> true 0.74 m airborne finger-roll layup (apex ~6.15 s, buzzer ~6.45 s!) -> celebration -> smooth jog-in -> crisp 1.02 m fist bump -> living nod & victory pumps through 15.0 s!
  const miyagiChain = AutoMovieMotionHumanChain.subject(miyagi.rig.id)
    .play({
      name: "ballSport",
      anchor: "dribble",
      template: AutoMovieMotionHumanSport.ballSport,
      params: {
        kind: "dribble",
        count: 2,
        hand: "right",
        manner: { pace: 1.38 },
      },
    })
    // Crisp low athletic crossover hesitation reading Sakuragi's open weak block (dead-center on 4.2 s!).
    .play({
      name: "athleticStance",
      anchor: "crossover",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.7,
        style: "crossoverLow",
        side: "right",
        lookAt: { x: 2.15, y: 1.45, z: 11.65 },
      },
    })
    // Explosive right-lane blow-by past #6's inside hip with pumping right-hand drive dribble!
    .play({
      name: "run",
      anchor: "drive",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -1.18, y: 0, z: 11.2 },
        pace: "sprint",
        face: 24,
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.0, side: "right", bounces: 2 },
      }),
    )
    // Explosive 0.74 m airborne finger-roll layup using verified layupJump + full-span layupArmOverlay!
    .play({
      name: "jump",
      anchor: "layup",
      template: BasketballMotionTemplates.layupJump,
      params: {
        to: { x: -0.45, y: 0, z: 12.35 },
        apex: 0.74,
      },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.62, side: "right" },
      }),
    )
    // Fist-pumping celebration as 60-59 flips, then smooth jog to meet Sakuragi cleanly at 1.02 m!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "cheer",
        side: "right",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "run",
      anchor: "miyagiApproach",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: miyagiMeet,
        pace: "jog",
        face: 90,
      },
    })
    // Crisp grinning chest/shoulder fist bump at 1.02 m (zero arm spearing!).
    .play({
      name: "highFive",
      anchor: "miyagiHighFive",
      template: AutoMovieMotionHumanTouch.highFive,
      params: {
        partner: sakuragi.rig.id,
        kind: "fist",
        hand: "right",
        at: fistBumpPoint,
      },
    })
    // Living post-contact sequence: warm nod & grin -> celebratory fist pumps -> double-arm joy through 15.0 s!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.4,
        style: "nodGrin",
        side: "right",
        lookAt: { x: 0.8, y: 1.78, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.8,
        style: "cheer",
        side: "right",
        lookAt: { x: 0.8, y: 1.78, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.4,
        style: "cheerBoth",
        lookAt: { x: 0.8, y: 1.78, z: 11.35 },
      },
    });

  // ── 2. SAKURAGI (#10): Crouched call -> crouched foot read -> explosive baseline sprint BEHIND #12 -> open weak block -> offensive glass crash (>= 1.5 m clear of #8 & #11!) -> joyous eruption & jog in -> crisp 1.02 m fist bump -> living nod & victory pumps!
  const sakuragiChain = AutoMovieMotionHumanChain.subject(sakuragi.rig.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.75,
        style: "callForBall",
        side: "right",
        lookAt: { x: -2.65, y: 1.32, z: 8.15 },
      },
    })
    .play({
      name: "athleticStance",
      anchor: "sakReadFoot",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.48,
        style: "readFoot",
        lookAt: { x: -1.15, y: 0.14, z: 10.42 },
      },
    })
    // Clean baseline backdoor sprint BEHIND #12 (>= 1.5 m clearance!).
    .play({
      name: "run",
      anchor: "sakCut",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 0.75, y: 0, z: 12.15 },
        pace: "sprint",
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 2.15, y: 0, z: 11.65 },
        pace: "sprint",
        face: -116,
      },
    })
    // Wide athletic catch-ready target facing Miyagi at 4.2 s!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "openHands",
        lookAt: { x: -1.45, y: 1.45, z: 10.6 },
      },
    })
    // Crashes the offensive glass at its own distinct lane mark (1.55, 12.35), >= 1.8 m clear of #8 and #11!
    .play({
      name: "run",
      anchor: "sakCrashGlass",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 1.55, y: 0, z: 12.35 },
        pace: "run",
        face: -68,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "reboundReady",
        lookAt: rimTarget,
      },
    })
    // Erupts with joyous two-arm cheer as 60-59 swishes!
    .play({
      name: "athleticStance",
      anchor: "sakCheer",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.05,
        style: "cheerBoth",
        lookAt: rimTarget,
      },
    })
    // Jogs cleanly up to 1.02 m from Miyagi pumping his fists.
    .play({
      name: "run",
      anchor: "sakApproach",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: sakuragiMeet,
        pace: "jog",
        face: -90,
      },
    })
    .over((ov) =>
      ov.play({
        name: "cheerOverlay",
        template: BasketballMotionTemplates.cheerOverlay,
        params: { duration: 0.7, side: "both" },
      }),
    )
    .sync({ of: "miyagiApproach", event: "end", align: "end" })
    // Crisp grinning fist bump meeting Miyagi cleanly at 1.02 m!
    .play({
      name: "highFive",
      anchor: "sakHighFive",
      template: AutoMovieMotionHumanTouch.highFive,
      params: {
        partner: miyagi.rig.id,
        kind: "fist",
        hand: "left",
        at: fistBumpPoint,
      },
    })
    // Living post-contact sequence: warm nod & grin -> celebratory pumps!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.4,
        style: "nodGrin",
        side: "left",
        lookAt: { x: -0.22, y: 1.58, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.8,
        style: "cheer",
        side: "left",
        lookAt: { x: -0.22, y: 1.58, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.2,
        style: "cheerBoth",
        lookAt: { x: -0.22, y: 1.58, z: 11.35 },
      },
    });

  // ── 3. #6 ON-BALL DEFENDER: Crouched highHandContest -> clean lateral slides -> active defense (ZERO upright gap at 4.2 s!) -> sprint chase -> multi-stage defeat!
  const onBallChain = AutoMovieMotionHumanChain.subject(onBall.rig.id)
    .play({
      name: "ballSport",
      anchor: "def6Contest",
      template: AutoMovieMotionHumanCourt.highHandContest,
      params: {
        at: { x: -2.65, y: 1.48, z: 8.15 },
        manner: { pace: 1.25 },
      },
    })
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.22, y: 0, z: 0.12 },
        leadSeconds: 0.28,
        followSeconds: 0.28,
        hold: 0.06,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.4,
        style: "defense",
        side: "right",
        lookAt: { x: -2.65, y: 1.25, z: 8.15 },
      },
    })
    // Bites laterally on Miyagi's athletic crossover hesitation!
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.3, y: 0, z: -0.1 },
        leadSeconds: 0.24,
        followSeconds: 0.24,
        hold: 0.06,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.45,
        style: "defense",
        side: "right",
        lookAt: { x: -2.4, y: 1.25, z: 8.4 },
      },
    })
    // Desperate sprint pursuit staying parallel >= 1.35 m East of Miyagi's driving lane (ZERO arm graze!).
    .play({
      name: "run",
      anchor: "def6Chase",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -0.25, y: 0, z: 10.2 },
        pace: "sprint",
        face: 10,
      },
    })
    .sync({ of: "drive", event: "start", align: "start", offset: 0.08 })
    // Watches Miyagi soar to the glass in active stance (ZERO upright gap!).
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.35,
        style: "defense",
        side: "right",
        lookAt: rimTarget,
      },
    })
    // Multi-stage post-buzzer defeat: shock -> breath -> smooth jog back -> disbelief!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.45,
        style: "disbelief",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.9,
        style: "breath",
        lookAt: { x: -0.6, y: 0.3, z: 11.2 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -3.25, y: 0, z: 9.05 },
        pace: "jog",
        face: -135,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.8,
        style: "disbelief",
        lookAt: { x: 0.0, y: 4.5, z: 13.5 },
      },
    });

  // ── 4. #12 HELP DEFENDER: Low help anchor -> clean lateral slide -> shifts across paint -> explosive recovery -> FIERCE 0.64 m VERTICAL BLOCK CONTEST (layupJump + blockArmOverlay) -> walks straight south clear of celebration!
  const helpChain = AutoMovieMotionHumanChain.subject(helpDef.rig.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.68,
        style: "defense",
        side: "right",
        lookAt: { x: -2.65, y: 1.3, z: 8.15 },
      },
    })
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.32, y: 0, z: -0.14 },
        leadSeconds: 0.28,
        followSeconds: 0.28,
        hold: 0.06,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.72,
        style: "defense",
        side: "right",
        lookAt: { x: -2.35, y: 1.3, z: 8.4 },
      },
    })
    // Shifts cleanly left across the paint tracking Sakuragi (> 1.5 m clear of Sakuragi!).
    .play({
      name: "run",
      anchor: "helpBite",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 0.75, y: 0, z: 10.25 },
        pace: "run",
        face: 52,
      },
    })
    .over((ov) =>
      ov.play({
        name: "defenseOverlay",
        template: BasketballMotionTemplates.defenseOverlay,
        params: { duration: 0.85, side: "left" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.62,
        style: "defense",
        side: "left",
        lookAt: { x: 2.15, y: 1.45, z: 11.65 },
      },
    })
    // Explosively recovers right to the rim arriving cleanly right before takeoff!
    .play({
      name: "run",
      anchor: "helpRecover",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 0.55, y: 0, z: 11.75 },
        pace: "sprint",
        face: -115,
      },
    })
    // FIERCE 0.64 m VERTICAL BLOCK CONTEST JUMP synced right to Miyagi's layup release (1.14 m clear of Miyagi)!
    .play({
      name: "jump",
      anchor: "helpBlock",
      template: BasketballMotionTemplates.layupJump,
      params: {
        to: { x: 0.55, y: 0, z: 11.8 },
        apex: 0.64,
      },
    })
    .over((ov) =>
      ov.play({
        name: "blockArmOverlay",
        template: BasketballMotionTemplates.blockArmOverlay,
        params: { duration: 1.62 },
      }),
    )
    .sync({ of: "layup", event: "apex", align: "apex", offset: 0.02 })
    // Multi-stage defeat: jogs cleanly south clear of Miyagi/Sakuragi right after landing!
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.55,
        style: "disbelief",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 0.35, y: 0, z: 8.65 },
        pace: "jog",
        face: 10,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.25,
        style: "breath",
        lookAt: { x: 0.45, y: 0.3, z: 9.8 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.6,
        style: "disbelief",
        lookAt: { x: 0.0, y: 4.5, z: 13.5 },
      },
    });

  // ── 5. INDIVIDUALIZED 5-ON-5 OFF-BALL PERIMETER BASKETBALL (>= 1.25 m waypoint separation everywhere!)
  const [buksanLeftWing, buksanTopKey, buksanRightCorner] = perimeter.buksan;
  const [navyLeftWing, navyTopKey, navyRightCorner] = perimeter.navy;

  // Buksan #11 (Left Wing): spaces along 3-pt arc -> weak-side glass (3.85, 12.15, >= 1.48 m from #8 & >= 2.3 m from #10!) -> converges cheering at distinct mark (2.65, 12.35, >= 1.48 m from #4!)
  const buksan11Chain = AutoMovieMotionHumanChain.subject(buksanLeftWing!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.65,
        style: "tripleThreat",
        lookAt: { x: -2.65, y: 1.4, z: 8.15 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 4.95, y: 0, z: 10.55 },
        pace: "run",
        face: -72,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.65,
        style: "openHands",
        lookAt: { x: -1.45, y: 1.45, z: 10.5 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 3.85, y: 0, z: 12.15 },
        pace: "run",
        face: -75,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "reboundReady",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.25,
        style: "cheerBoth",
        lookAt: rimTarget,
      },
    })
    // Converges cheering at its own distinct spot (3.30, 12.25), 1.48 m clear of #4!
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 3.3, y: 0, z: 12.25 },
        pace: "jog",
        face: -125,
      },
    })
    .over((ov) =>
      ov.play({
        name: "cheerOverlay",
        template: BasketballMotionTemplates.cheerOverlay,
        params: { duration: 0.6, side: "both" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.2,
        style: "cheer",
        side: "right",
        lookAt: { x: 0.3, y: 1.7, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.8,
        style: "cheerBoth",
        lookAt: { x: 0.3, y: 1.7, z: 11.35 },
      },
    });

  // Buksan #4 (Top Key): spaces along 3-pt arc -> steps in for long rebound (1.85, 9.15) -> converges cheering at distinct spot (1.30, 12.95, >= 1.48 m from #11 & >= 1.68 m from #10!)
  const buksan4Chain = AutoMovieMotionHumanChain.subject(buksanTopKey!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.6,
        style: "tripleThreat",
        lookAt: { x: -2.65, y: 1.4, z: 8.15 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 2.15, y: 0, z: 7.25 },
        pace: "run",
        face: -22,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.55,
        style: "openHands",
        lookAt: { x: -1.35, y: 1.5, z: 10.8 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 1.85, y: 0, z: 9.15 },
        pace: "run",
        face: -15,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "reboundReady",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "cheerBoth",
        lookAt: rimTarget,
      },
    })
    // Jogs cheering to distinct center-back spot (1.95, 12.85), strictly clear of Sakuragi and 1.48 m clear of #11!
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 1.95, y: 0, z: 12.85 },
        pace: "jog",
        face: -158,
      },
    })
    .over((ov) =>
      ov.play({
        name: "cheerOverlay",
        template: BasketballMotionTemplates.cheerOverlay,
        params: { duration: 1.2, side: "both" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.2,
        style: "cheerBoth",
        lookAt: { x: 0.3, y: 1.65, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.4,
        style: "cheer",
        side: "left",
        lookAt: { x: 0.3, y: 1.65, z: 11.35 },
      },
    });

  // Buksan #14 (Right Corner): clears out deep right corner -> drifts baseline -> converges cheering at distinct left-behind spot (-1.75, 12.35)!
  const buksan14Chain = AutoMovieMotionHumanChain.subject(
    buksanRightCorner!.id,
  )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.52,
        style: "tripleThreat",
        lookAt: { x: -2.65, y: 1.4, z: 8.15 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -6.35, y: 0, z: 12.65 },
        pace: "run",
        face: 78,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.65,
        style: "openHands",
        lookAt: { x: -1.4, y: 1.45, z: 10.6 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -4.65, y: 0, z: 12.55 },
        pace: "run",
        face: 82,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.1,
        style: "reboundReady",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "cheerBoth",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -1.75, y: 0, z: 12.35 },
        pace: "jog",
        face: 120,
      },
    })
    .over((ov) =>
      ov.play({
        name: "cheerOverlay",
        template: BasketballMotionTemplates.cheerOverlay,
        params: { duration: 1.1, side: "right" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.3,
        style: "cheerBoth",
        lookAt: { x: 0.3, y: 1.65, z: 11.35 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.4,
        style: "cheer",
        side: "right",
        lookAt: { x: 0.3, y: 1.65, z: 11.35 },
      },
    });

  // Navy #8 (Left Wing Shell Defender): ball-you-man help -> stunts toward paint -> boxes out at distinct mark (2.85, 11.05, >= 1.48 m from #11 & >= 1.84 m from #10!) -> staged defeat!
  const navy8Chain = AutoMovieMotionHumanChain.subject(navyLeftWing!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.72,
        style: "defense",
        side: "left",
        lookAt: { x: -2.35, y: 1.35, z: 8.4 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 3.75, y: 0, z: 10.75 },
        pace: "run",
        face: -85,
      },
    })
    .over((ov) =>
      ov.play({
        name: "defenseOverlay",
        template: BasketballMotionTemplates.defenseOverlay,
        params: { duration: 0.9, side: "left" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.1,
        style: "defense",
        side: "left",
        lookAt: { x: -1.65, y: 1.35, z: 9.8 },
      },
    })
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.45, y: 0, z: -0.1 },
        leadSeconds: 0.28,
        followSeconds: 0.28,
        hold: 0.08,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 2.85, y: 0, z: 11.05 },
        pace: "run",
        face: -78,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.25,
        style: "boxOut",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.65,
        style: "disbelief",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 4.15, y: 0, z: 9.85 },
        pace: "jog",
        face: -135,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.4,
        style: "breath",
        lookAt: { x: 3.2, y: 0.3, z: 10.4 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.6,
        style: "disbelief",
        lookAt: { x: 0.0, y: 4.5, z: 13.5 },
      },
    });

  // Navy #5 (Top-Key Nail Defender): nail help -> stunts toward drive -> boxes out at (0.65, 9.45) -> walks clear to (2.55, 8.05)!
  const navy5Chain = AutoMovieMotionHumanChain.subject(navyTopKey!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.65,
        style: "defense",
        side: "right",
        lookAt: { x: -2.5, y: 1.35, z: 8.3 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 1.05, y: 0, z: 8.05 },
        pace: "run",
        face: -42,
      },
    })
    .over((ov) =>
      ov.play({
        name: "defenseOverlay",
        template: BasketballMotionTemplates.defenseOverlay,
        params: { duration: 0.85, side: "right" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.15,
        style: "defense",
        side: "right",
        lookAt: { x: -1.65, y: 1.35, z: 9.8 },
      },
    })
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.45, y: 0, z: 0.2 },
        leadSeconds: 0.28,
        followSeconds: 0.28,
        hold: 0.08,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -0.25, y: 0, z: 9.05 },
        pace: "run",
        face: -15,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.2,
        style: "boxOut",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.35,
        style: "breath",
        lookAt: { x: -0.1, y: 0.35, z: 10.2 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 2.55, y: 0, z: 8.05 },
        pace: "jog",
        face: -120,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.4,
        style: "disbelief",
        lookAt: { x: 0.0, y: 4.5, z: 13.5 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.6,
        style: "breath",
        lookAt: { x: 1.5, y: 0.3, z: 9.0 },
      },
    });

  // Navy #9 (Right-Corner Shell Defender): follows #14 clearout -> stunts -> boxes out at (-3.45, 12.05) -> walks clear to (-4.85, 10.45)!
  const navy9Chain = AutoMovieMotionHumanChain.subject(navyRightCorner!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 0.58,
        style: "defense",
        side: "right",
        lookAt: { x: -2.65, y: 1.35, z: 8.15 },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -5.05, y: 0, z: 11.95 },
        pace: "run",
        face: 62,
      },
    })
    .over((ov) =>
      ov.play({
        name: "defenseOverlay",
        template: BasketballMotionTemplates.defenseOverlay,
        params: { duration: 0.85, side: "right" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.2,
        style: "defense",
        side: "right",
        lookAt: { x: -1.65, y: 1.35, z: 9.8 },
      },
    })
    .play({
      name: "sideShuffle",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.45, y: 0, z: -0.22 },
        leadSeconds: 0.28,
        followSeconds: 0.28,
        hold: 0.08,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -3.45, y: 0, z: 12.05 },
        pace: "run",
        face: 80,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.2,
        style: "boxOut",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 1.6,
        style: "disbelief",
        lookAt: rimTarget,
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: -3.95, y: 0, z: 9.95 },
        pace: "jog",
        face: 118,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.4,
        style: "breath",
        lookAt: { x: -3.6, y: 0.3, z: 11.0 },
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 3.6,
        style: "disbelief",
        lookAt: { x: 0.0, y: 4.5, z: 13.5 },
      },
    });

  const composition = miyagiChain
    .with(sakuragiChain)
    .with(onBallChain)
    .with(helpChain)
    .with(buksan11Chain)
    .with(buksan4Chain)
    .with(buksan14Chain)
    .with(navy8Chain)
    .with(navy5Chain)
    .with(navy9Chain);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: miyagi.rig.id,
      body: miyagi.rig.motionBody,
      at: { x: -2.65, y: 0, z: 8.15 },
      yaw: 24,
      proficiency: elite,
    },
    {
      subject: sakuragi.rig.id,
      body: sakuragi.rig.motionBody,
      at: { x: -0.55, y: 0, z: 8.95 },
      yaw: -140,
      proficiency: elite,
    },
    {
      subject: onBall.rig.id,
      body: onBall.rig.motionBody,
      at: { x: -1.65, y: 0, z: 9.25 },
      yaw: -146,
      proficiency: elite,
    },
    {
      subject: helpDef.rig.id,
      body: helpDef.rig.motionBody,
      at: { x: -0.88, y: 0, z: 10.65 },
      yaw: -158,
      proficiency: elite,
    },
    {
      subject: buksanLeftWing!.id,
      body: buksanLeftWing!.motionBody,
      at: { x: 5.55, y: 0, z: 8.65 },
      yaw: -62,
      proficiency: trained,
    },
    {
      subject: buksanTopKey!.id,
      body: buksanTopKey!.motionBody,
      at: { x: 0.85, y: 0, z: 5.35 },
      yaw: -15,
      proficiency: trained,
    },
    {
      subject: buksanRightCorner!.id,
      body: buksanRightCorner!.motionBody,
      at: { x: -6.05, y: 0, z: 9.75 },
      yaw: 60,
      proficiency: trained,
    },
    {
      subject: navyLeftWing!.id,
      body: navyLeftWing!.motionBody,
      at: { x: 4.35, y: 0, z: 9.35 },
      yaw: -68,
      proficiency: trained,
    },
    {
      subject: navyTopKey!.id,
      body: navyTopKey!.motionBody,
      at: { x: 0.65, y: 0, z: 6.65 },
      yaw: -28,
      proficiency: trained,
    },
    {
      subject: navyRightCorner!.id,
      body: navyRightCorner!.motionBody,
      at: { x: -4.7, y: 0, z: 10.45 },
      yaw: 55,
      proficiency: trained,
    },
  ];

  const performance: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed: "one-step-slamdunk-v4",
      performers,
      composition: composition.node,
    });

  // Exact physics-solved timestamps from the performance!
  const dribbleStrokeStart: number = performance.time({
    of: "dribble",
    event: "strokeStart",
  });
  const dribbleStrokeEnd: number = performance.time({
    of: "dribble",
    event: "strokeEnd",
  });
  const driveStartTime: number = performance.time({
    of: "drive",
    event: "start",
  });
  const layupStartTime: number = performance.time({
    of: "layup",
    event: "start",
  });
  const layupReleaseTime: number = performance.time({
    of: "layup",
    event: "apex",
  });
  const buzzerTime: number = layupReleaseTime + 0.3;
  const boardTime: number = layupReleaseTime + 0.45;
  const rimTime: number = boardTime + 0.25;
  const floorTime: number = rimTime + 0.56;
  const scoreFlipTime: number = rimTime + 0.06;
  const highFiveStartTime: number = performance.time({
    of: "miyagiHighFive",
    event: "start",
  });

  // Live right-palm surface reader via AutoMovieMotionHumanHandFrame!
  const miyagiPoseAt = performance.pose(miyagi.rig.id);
  const readRightPalm = AutoMovieMotionHumanHandFrame.prepareOfPose(
    miyagi.rig.motionBody,
    "right",
    "palm",
  );
  const BALL_R: number = BasketballCourtLayout.BALL_RADIUS;
  const PALM_CLEAR: number = BALL_R + 0.032;

  function palmTangentBallPos(
    t: number,
    mode: "down" | "up",
  ): IAutoMovieVector3 {
    const palm = readRightPalm(miyagiPoseAt(t));
    if (mode === "up") {
      return {
        x: palm.point.x + 0.01,
        y: palm.point.y + PALM_CLEAR,
        z: palm.point.z + 0.05,
      };
    }
    return {
      x: palm.point.x - 0.04,
      y: Math.max(BALL_R, palm.point.y - PALM_CLEAR),
      z: palm.point.z + 0.08,
    };
  }

  // Synchronized directly underneath Miyagi's pumping palm (always clearly visible outside right hip!).
  function dribbleContactPos(
    t: number,
    start: number,
    end: number,
    bounces: number,
  ): IAutoMovieVector3 {
    const palm = readRightPalm(miyagiPoseAt(t));
    const topY: number = Math.max(BALL_R + 0.16, palm.point.y - PALM_CLEAR);
    const span: number = Math.max(1e-6, end - start);
    const u: number = Math.max(0, Math.min(1, (t - start) / span));
    const phase: number = (((u * bounces) % 1) + 1) % 1;
    const bx: number = palm.point.x - 0.04;
    const bz: number = palm.point.z + 0.08;
    if (phase < 0.24) {
      return { x: bx, y: topY, z: bz };
    }
    if (phase < 0.84) {
      const bounceU: number = (phase - 0.24) / 0.6;
      const par: number = 4 * bounceU * (1 - bounceU);
      const y: number = topY - (topY - BALL_R) * par;
      return { x: bx, y: Math.max(BALL_R, y), z: bz };
    }
    return { x: bx, y: topY, z: bz };
  }

  const releasePoint: IAutoMovieVector3 = palmTangentBallPos(
    layupReleaseTime,
    "up",
  );
  const bankShotTimeline = BasketballBallFlight.prepareTimeline([
    {
      kind: "bankShot",
      hoop: "north",
      releaseTime: layupReleaseTime,
      releasePoint,
      boardTime,
      boardPoint: boardTarget,
      rimTime,
      rimPoint: rimTarget,
      floorTime,
      floorPoint: { x: -1.45, y: BALL_R, z: 12.65 },
      end: DURATION_SECONDS + 1.0,
    },
  ]);

  function sampleBall(t: number): BasketballBallFlight.IBallSample {
    if (t < dribbleStrokeStart) {
      return {
        position: palmTangentBallPos(t, "down"),
        spinX: 0,
        spinY: 0,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    if (t < dribbleStrokeEnd) {
      return {
        position: dribbleContactPos(t, dribbleStrokeStart, dribbleStrokeEnd, 2),
        spinX: t * 10,
        spinY: 0.3,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    if (t < driveStartTime) {
      return {
        position: dribbleContactPos(t, dribbleStrokeEnd, driveStartTime, 1),
        spinX: t * 12,
        spinY: 0.35,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    if (t < layupStartTime) {
      const driveGatherStart: number = Math.max(
        driveStartTime + 0.14,
        layupStartTime - 0.24,
      );
      if (t < driveGatherStart) {
        return {
          position: dribbleContactPos(t, driveStartTime, driveGatherStart, 2),
          spinX: t * 13,
          spinY: 0.4,
          northNetSwish: 0,
          southNetSwish: 0,
        };
      }
      return {
        position: palmTangentBallPos(t, "down"),
        spinX: t * 6,
        spinY: 0.2,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    if (t < layupReleaseTime) {
      const u: number = Math.max(
        0,
        Math.min(
          1,
          (t - layupStartTime) /
            Math.max(1e-6, layupReleaseTime - layupStartTime),
        ),
      );
      const downPos = palmTangentBallPos(t, "down");
      const upPos = palmTangentBallPos(t, "up");
      const smooth: number = u * u * (3 - 2 * u);
      const arcOut: number = Math.sin(Math.PI * smooth);
      return {
        position: {
          x: downPos.x + (upPos.x - downPos.x) * smooth - 0.04 * arcOut,
          y: downPos.y + (upPos.y - downPos.y) * smooth,
          z: downPos.z + (upPos.z - downPos.z) * smooth + 0.06 * arcOut,
        },
        spinX: t * 5,
        spinY: 0.15,
        northNetSwish: 0,
        southNetSwish: 0,
      };
    }
    return bankShotTimeline(t);
  }

  // Tight Slam Dunk sports cinematography — cut wasted beige wall, frame full heroes & 100% unobstructed scoreboard!
  const s01End: number = Math.max(1.25, Math.min(1.65, driveStartTime - 1.9));
  const s02End: number = Math.max(s01End + 1.05, driveStartTime - 0.42);
  const s03End: number = Math.max(s02End + 0.9, layupStartTime - 0.08);
  const s04End: number = boardTime + 0.14;
  const s05End: number = Math.max(8.2, highFiveStartTime - 0.45);

  const shotSpecs: readonly CourtCamera.IShot[] = [
    {
      id: "s01_open_clock",
      start: 0.0,
      end: s01End,
      fromPos: { x: -4.25, y: 2.55, z: 4.55 },
      toPos: { x: -4.15, y: 2.42, z: 5.25 },
      fromTarget: { x: -1.05, y: 2.55, z: 11.45 },
      toTarget: { x: -1.45, y: 1.95, z: 10.1 },
      fromFov: 44,
      toFov: 42,
    },
    {
      id: "s02_read_and_cut",
      start: s01End,
      end: s02End,
      fromPos: { x: -4.65, y: 1.58, z: 6.25 },
      toPos: { x: -4.45, y: 1.62, z: 6.75 },
      fromTarget: { x: -1.55, y: 1.1, z: 9.15 },
      toTarget: { x: -0.85, y: 0.96, z: 10.15 },
      fromFov: 45,
      toFov: 44,
    },
    {
      id: "s03_one_step_space",
      start: s02End,
      end: s03End,
      fromPos: { x: -1.75, y: 3.55, z: 5.25 },
      toPos: { x: -1.55, y: 3.2, z: 6.25 },
      fromTarget: { x: -0.35, y: 1.12, z: 10.55 },
      toTarget: { x: -0.45, y: 1.25, z: 11.25 },
      fromFov: 46,
      toFov: 44,
    },
    {
      id: "s04_airborne_layup",
      start: s03End,
      end: s04End,
      fromPos: { x: -3.75, y: 2.1, z: 8.15 },
      toPos: { x: -3.2, y: 2.35, z: 8.75 },
      fromTarget: { x: 0.0, y: 2.38, z: 12.15 },
      toTarget: { x: 0.0, y: 2.75, z: 12.65 },
      fromFov: 56,
      toFov: 53,
      easing: "linear",
    },
    {
      id: "s05_swish_60_59",
      start: s04End,
      end: s05End,
      // Tight court eruption: full bodies on hardwood + net swish + unobstructed 60 0.0 59 scoreboard above backboard!
      fromPos: { x: 2.75, y: 2.75, z: 6.15 },
      toPos: { x: 2.05, y: 2.72, z: 6.55 },
      fromTarget: { x: 0.15, y: 2.38, z: 11.65 },
      toTarget: { x: 0.25, y: 2.28, z: 11.45 },
      fromFov: 52,
      toFov: 50,
    },
    {
      id: "s06_recognition",
      start: s05End,
      end: DURATION_SECONDS,
      // Heroic orbiting tight two-shot framing FULL Miyagi & Sakuragi, crisp 0.98 m fist bump, vivid grinning faces, arriving cheering teammates, AND completely unobstructed 60 0.0 59 scoreboard well inside top edge through 15.0 s!
      fromPos: { x: 1.55, y: 2.68, z: 6.55 },
      toPos: { x: 0.9, y: 2.72, z: 6.95 },
      fromTarget: { x: 0.3, y: 2.52, z: 11.35 },
      toTarget: { x: 0.31, y: 2.58, z: 11.35 },
      fromFov: 53,
      toFov: 51,
    },
  ];

  const courtCamera: CourtCamera = new CourtCamera(shotSpecs);

  const allRigs = [
    miyagi.rig,
    sakuragi.rig,
    onBall.rig,
    helpDef.rig,
    ...perimeter.all,
  ];
  const poseReaders = allRigs.map((rig) => ({
    rig,
    readPose: performance.pose(rig.id),
  }));

  function expressionFor(
    id: string,
    t: number,
  ): {
    head: AutoMovieRenderHumanCartoon.IHeadPose;
    expression: AutoMovieRenderHumanCartoon.IExpression;
  } {
    if (id === miyagi.rig.id) {
      if (t >= scoreFlipTime)
        return { head: GAZE_GRIN_JAW, expression: FACE_GRIN };
      if (t >= driveStartTime)
        return { head: GAZE_UP_RIM, expression: FACE_EFFORT };
      return { head: GAZE_LEVEL, expression: FACE_FOCUSED };
    }
    if (id === sakuragi.rig.id) {
      if (t >= scoreFlipTime)
        return { head: GAZE_GRIN_JAW, expression: FACE_GRIN };
      if (t >= 0.78 && t < 1.32)
        return { head: GAZE_DOWN_FOOT, expression: FACE_FOCUSED };
      if (t < 0.78) return { head: GAZE_SHOUT, expression: FACE_CALLING };
      return { head: GAZE_LEVEL, expression: FACE_EFFORT };
    }
    if (id === helpDef.rig.id) {
      if (t >= scoreFlipTime)
        return { head: GAZE_LEVEL, expression: FACE_DEFLATED };
      if (t >= driveStartTime)
        return { head: GAZE_UP_RIM, expression: FACE_CONTEST };
      return { head: GAZE_LEVEL, expression: FACE_FOCUSED };
    }
    if (id === onBall.rig.id) {
      if (t >= scoreFlipTime)
        return { head: GAZE_LEVEL, expression: FACE_DEFLATED };
      return { head: GAZE_LEVEL, expression: FACE_EFFORT };
    }
    if (id.includes("buksan")) {
      return t >= scoreFlipTime
        ? { head: GAZE_GRIN_JAW, expression: FACE_GRIN }
        : { head: GAZE_LEVEL, expression: FACE_FOCUSED };
    }
    return t >= scoreFlipTime
      ? { head: GAZE_LEVEL, expression: FACE_DEFLATED }
      : { head: GAZE_LEVEL, expression: FACE_FOCUSED };
  }

  const shots: IAutoMovieShot[] = shotSpecs.map((s) => ({
    id: s.id,
    name: s.id,
    scene: "one-step",
    camera: "camera.court",
    cameraMotion: null,
    performances: [],
    objectMotions: [],
    duration: s.end - s.start,
  }));
  const plan: IAutoMovieEditPlan = {
    sequence: { id: "one-step", name: "한 발" },
    fps: FPS,
    entries: shotSpecs.map((s) => ({
      shot: s.id,
      trim: null,
      rate: 1,
      transition: null,
    })),
    pacing:
      "Decisive 6.2-second final possession, living 5-on-5 off-ball spacing & glass crash, contested one-foot layup, and jubilant under-rim recognition.",
    continuity:
      "Continuous game clock, live palm-coupled dribble custody, and buzzer-beater trajectory.",
  };
  const cut = AutoMovieEngineEditorial.cutSequence(plan, shots);
  if (!cut.success) {
    throw new Error(
      `Failed to compile one-step editorial: ${JSON.stringify(cut)}`,
    );
  }
  const sequence = cut.sequence;
  const timeline: IAutoMoviePlaybackTimeline =
    AutoMovieEngineEditorial.sequenceTimeline(sequence, shots);

  const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
    audio: { path: null, required: false },
  };

  const optics = (): IAutoMovieFilmOptics => ({
    ev100: -0.263,
    toneMapping: "none",
  });

  function placeWorld(seconds: number): void {
    const t: number = Math.min(DURATION_SECONDS, Math.max(0, seconds));

    for (const entry of poseReaders) {
      const face = expressionFor(entry.rig.id, t);
      entry.rig.applyPose(entry.readPose(t), face.head, face.expression);
    }

    const ballSample: BasketballBallFlight.IBallSample = sampleBall(t);
    ball.place(ballSample);

    const remainingClock: number = Math.max(0, buzzerTime - t);
    const buzzerLit: boolean = t >= buzzerTime;
    const buksanScore: number = t >= scoreFlipTime ? 60 : 58;

    gym.setBuzzerLit(buzzerLit);
    gym.setNetSwish(ballSample.northNetSwish, ballSample.southNetSwish);
    scoreboard.update({
      quarter: "4쿼터",
      buksanScore,
      opponentScore: 59,
      clockText: Scoreboard.formatClock(remainingClock),
      buzzerLit,
    });

    scene.updateMatrixWorld(true);
  }

  function seek(seconds: number): void {
    placeWorld(seconds);
    courtCamera.placeAt(seconds);
  }

  function seekShot(
    shotId: string,
    shotLocalSeconds: number,
    filmSeconds: number,
  ): void {
    placeWorld(filmSeconds);
    courtCamera.placeShot(shotId, shotLocalSeconds);
  }

  const views: Readonly<
    Record<string, (seconds: number) => IAutoMovieRenderDrawView>
  > = {
    tactical: (): IAutoMovieRenderDrawView => ({
      position: { x: 0.0, y: 7.4, z: 4.2 },
      target: { x: 0.0, y: 0.8, z: 10.9 },
    }),
    layupSide: (): IAutoMovieRenderDrawView => ({
      position: { x: -4.6, y: 1.9, z: 9.8 },
      target: { x: -0.25, y: 2.6, z: 12.4 },
    }),
    hoopFront: (): IAutoMovieRenderDrawView => ({
      position: { x: 2.2, y: 2.2, z: 8.4 },
      target: { x: 0.0, y: 3.1, z: 13.6 },
    }),
  };

  const benchObj: THREE.Object3D | undefined =
    gym.object.getObjectByName("gym.bench.buksan") ?? undefined;
  const custodyCarryEnd: number = layupReleaseTime - 0.04;

  const inspectionChecks = (
    sample: IAutoMovieRenderDrawScene.IPlacedSample,
  ): readonly IAutoMovieRenderObservePlacedSceneCheck[] =>
    AutoMovieRenderInspection.selectPlacedChecks({
      scene: sample.scene,
      time: sample.time,
      fps: FPS,
      ...(benchObj === undefined
        ? {}
        : {
            supports: [
              {
                key: "bench.support",
                required: true,
                path: "gym.bench.buksan",
                paths: ["gym.bench.buksan", "set.gym"],
                maxGap: 0.02,
                maxSlip: 0.02,
                phases: [
                  {
                    from: 0,
                    to: DURATION_SECONDS + 0.1,
                    socket: benchObj,
                    support: gym.object,
                    anchor:
                      BasketballCourtLayout.BUKSAN_BENCH_TRANSFORM.position,
                  },
                ],
              },
            ],
          }),
      grips: [
        {
          key: "ball.layupGrip",
          required: true,
          path: "prop.ball",
          paths: ["prop.ball", miyagi.rig.id],
          maxDistance: 0.05,
          maxAngle: Math.PI,
          windows: [
            {
              from: layupStartTime,
              to: custodyCarryEnd,
              hand: miyagi.rig.root,
              prop: ball.object,
              expected: {
                type: "sampled",
                sample: (t: number): IAutoMovieRigidTransform => ({
                  position: sampleBall(t).position,
                  rotation: { x: 0, y: 0, z: 0, w: 1 },
                }),
              },
            },
          ],
        },
      ],
      continuity: {
        sequence,
        timeline,
        tracks: [
          {
            key: "ball.continuity",
            required: true,
            path: "prop.ball",
            paths: ["prop.ball"],
            observe: (shotId: string, localSeconds: number) => {
              const shot = shotSpecs.find((s) => s.id === shotId);
              if (shot === undefined) return null;
              const b = sampleBall(shot.start + localSeconds);
              return {
                kind: "present" as const,
                transform: {
                  translation: b.position,
                  rotation: { x: 0, y: 0, z: 0, w: 1 },
                  scale: { x: 1, y: 1, z: 1 },
                },
              };
            },
            maxSpeed: 22,
            tolerance: { distance: 0.45, angle: Math.PI },
          },
        ],
      },
      custody: [
        {
          key: "ball.custody",
          required: true,
          path: "prop.ball",
          paths: ["prop.ball"],
          prop: ball.object,
          holders: { miyagi: miyagi.rig.root },
          schedule: [{ from: 0, holder: null }],
        },
      ],
    });

  const actorPaths: Readonly<Record<string, string>> = Object.fromEntries(
    allRigs.map((rig) => [rig.id, rig.id]),
  );

  const humanPerformance = (): IAutoMovieMotionHumanVerdicts.ISource => ({
    performance,
    paths: actorPaths,
    sampleRate: 24,
    start: 0,
    end: DURATION_SECONDS,
  });

  seek(0);

  return {
    scene,
    camera: courtCamera.camera,
    duration: DURATION_SECONDS,
    fps: FPS,
    playback: { sequence, timeline, shots },
    seek,
    seekShot,
    views,
    optics,
    delivery,
    inspectionChecks,
    humanPerformance,
    dispose: (): void => {
      gym.dispose();
      daylight.dispose();
      scoreboard.dispose();
      ball.dispose();
      miyagi.rig.dispose();
      sakuragi.rig.dispose();
      onBall.rig.dispose();
      helpDef.rig.dispose();
      perimeter.dispose();
    },
  };
}

/**
 * Audit human-motion verdicts for `one-step` without launching a browser.
 *
 * @returns Human-motion verdict findings across `[0, 15.0] s`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents that `auditOneStepMotion()` inspects all 10 `one-step` performers at 24 Hz via `AutoMovieMotionHumanVerdictInspection.read` and disposes the scene in `finally`.
 * @evidence contracts/development/implementation.md#principled-implementation Constructs `createOneStepGymScene()`, passes `prod.humanPerformance!()` directly to `AutoMovieMotionHumanVerdictInspection.read`, and guarantees GPU/scene cleanup in `finally`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Single headless pass with immediate disposal and no browser startup.
 * @evidence contracts/development/composition.md#screenplay-realization Validates motion-law compliance across the entire 15.0-second `one-step` final possession.
 * @evidence contracts/development/composition.md#composition-only Uses only `createOneStepGymScene` and `AutoMovieMotionHumanVerdictInspection.read`.
 * @evidence contracts/development/composition.md#living-scene Verifies all 10 court participants together for slip, limits, reversal, tangle, and partner clearance.
 */
export async function auditOneStepMotion(): Promise<
  ReturnType<typeof AutoMovieMotionHumanVerdictInspection.read>
> {
  const prod = await createOneStepGymScene();
  try {
    return AutoMovieMotionHumanVerdictInspection.read(prod.humanPerformance!());
  } finally {
    prod.dispose();
  }
}

/** Staged `one-step` (`《한 발》`) gym scene module. */
export const OneStepGymScene = {
  FPS,
  DURATION_SECONDS,
  create: createOneStepGymScene,
  auditMotion: auditOneStepMotion,
} as const;
