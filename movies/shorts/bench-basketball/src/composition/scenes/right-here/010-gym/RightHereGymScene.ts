import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineEditorial,
} from "@automovie/engine";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieEditPlan,
  IAutoMovieFilmOptics,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanSeated,
  IAutoMovieMotionHumanVerdicts,
  IAutoMoviePlaybackTimeline,
  IAutoMovieResolvedBones,
  IAutoMovieRigidTransform,
  IAutoMovieSequence,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanEveryday,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanLocomotion,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSeatedTransitions,
  AutoMovieMotionHumanVerdictInspection,
} from "@automovie/motions";
import {
  AutoMovieRenderInspection,
  type IAutoMovieRenderDrawScene,
  type IAutoMovieRenderDrawView,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderObservePlacedSceneCheck,
} from "@automovie/render";
import * as THREE from "three";

import { CourtCamera } from "../../../../entities/cameras/court-camera/CourtCamera";
import { Coach } from "../../../../entities/cast/coach/Coach";
import { HelpDefender } from "../../../../entities/cast/help-defender/HelpDefender";
import { Miyagi } from "../../../../entities/cast/miyagi/Miyagi";
import { OnBallDefender } from "../../../../entities/cast/on-ball-defender/OnBallDefender";
import { Referee } from "../../../../entities/cast/referee/Referee";
import { Sakuragi } from "../../../../entities/cast/sakuragi/Sakuragi";
import { Players } from "../../../../entities/crowds/players/Players";
import { GymDaylight } from "../../../../entities/lights/gym-daylight/GymDaylight";
import { Ball } from "../../../../entities/props/ball/Ball";
import { Scoreboard } from "../../../../entities/props/scoreboard/Scoreboard";
import { Gym } from "../../../../entities/sets/gym/Gym";
import { BasketballBallFlight } from "../../../../laws/basketball/BasketballBallFlight";
import { BasketballCourtLayout } from "../../../../laws/basketball/BasketballCourtLayout";
import { BasketballMotionTemplates } from "../../../../laws/basketball/BasketballMotionTemplates";
import type { BasketballPolygonRig } from "../../../../laws/basketball/BasketballPolygonRig";

const DURATION_SECONDS: number = 66.0;
const FPS: number = 30;

const ACTS = {
  act1a: { start: 0.0, end: 4.5 },
  act1b: { start: 4.5, end: 9.0 },
  act1c: { start: 9.0, end: 14.0 },
  act2: { start: 14.0, end: 26.0 },
  act3a: { start: 26.0, end: 34.0 },
  act3b: { start: 34.0, end: 41.0 },
  act4a: { start: 41.0, end: 46.0 },
  act4b: { start: 46.0, end: 51.0 },
  act5: { start: 51.0, end: 66.0 },
} as const;

const SHOTS: readonly CourtCamera.IShot[] = [
  // Act 1a (0.0–4.5s): South hoop rebound & outlet
  {
    id: "r01_south_rebound",
    start: 0.0,
    end: 4.5,
    fromPos: { x: 4.6, y: 2.3, z: -6.2 },
    toPos: { x: 3.4, y: 1.9, z: -6.8 },
    fromTarget: { x: 0.0, y: 2.1, z: -11.8 },
    toTarget: { x: -1.2, y: 1.45, z: -9.8 },
    fromFov: 46,
    toFov: 44,
  },
  // Act 1b (4.5–9.0s): North lane crowding & #12 intercept (0:44 at 8.0s)
  {
    id: "r02_crowd_steal",
    start: 4.5,
    end: 9.0,
    fromPos: { x: -5.4, y: 1.8, z: 6.4 },
    toPos: { x: -4.4, y: 2.0, z: 7.4 },
    fromTarget: { x: -1.6, y: 1.3, z: 9.4 },
    toTarget: { x: -1.1, y: 1.35, z: 10.2 },
    fromFov: 44,
    toFov: 42,
  },
  // Act 1c (9.0–14.0s): Navy #6 fastbreak layup -> 56-59, 0:38 stop
  {
    id: "r03_fastbreak_layup",
    start: 9.0,
    end: 14.0,
    fromPos: { x: 4.1, y: 1.85, z: -7.6 },
    toPos: { x: 3.1, y: 1.95, z: -10.3 },
    fromTarget: { x: 0.8, y: 1.5, z: -10.4 },
    toTarget: { x: 0.0, y: 2.45, z: -12.4 },
    fromFov: 46,
    toFov: 44,
  },
  // Act 2 (14.0–26.0s): Coach timeout T -> Real seated bench beat (12.0s)
  {
    id: "r04_timeout_signal",
    start: 14.0,
    end: 16.5,
    fromPos: { x: 3.2, y: 1.65, z: -1.2 },
    toPos: { x: 3.8, y: 1.65, z: -0.6 },
    fromTarget: { x: 7.4, y: 1.45, z: 1.2 },
    toTarget: { x: 7.6, y: 1.4, z: 2.2 },
    fromFov: 42,
    toFov: 40,
  },
  {
    id: "r05_bench_seated",
    start: 16.5,
    end: 26.0,
    fromPos: { x: 4.55, y: 1.35, z: 2.2 },
    toPos: { x: 4.75, y: 1.38, z: 3.35 },
    fromTarget: { x: 8.35, y: 0.98, z: 3.35 },
    toTarget: { x: 8.35, y: 1.08, z: 3.45 },
    fromFov: 42,
    toFov: 40,
  },
  // Act 3a (26.0–34.0s): Wing shot miss -> Sakuragi offensive rebound putback -> 58-59
  {
    id: "r06_putback_score",
    start: 26.0,
    end: 34.0,
    fromPos: { x: -4.4, y: 2.45, z: 6.4 },
    toPos: { x: -3.2, y: 2.15, z: 8.8 },
    fromTarget: { x: 0.3, y: 2.1, z: 11.4 },
    toTarget: { x: 0.1, y: 2.55, z: 12.3 },
    fromFov: 48,
    toFov: 45,
  },
  // Act 3b (34.0–41.0s): Miyagi point warning -> Sakuragi box-out -> defensive rebound
  {
    id: "r07_boxout_stop",
    start: 34.0,
    end: 41.0,
    fromPos: { x: -4.2, y: 2.1, z: -7.0 },
    toPos: { x: -3.3, y: 1.85, z: -8.3 },
    fromTarget: { x: 0.2, y: 1.3, z: -11.0 },
    toTarget: { x: 0.1, y: 1.45, z: -11.4 },
    fromFov: 46,
    toFov: 44,
  },
  // Act 4a (41.0–46.0s): Sakuragi cuts to open left elbow -> chest pass -> extra pass
  {
    id: "r08_extra_pass",
    start: 41.0,
    end: 46.0,
    fromPos: { x: -1.4, y: 3.7, z: 4.5 },
    toPos: { x: 0.5, y: 3.3, z: 5.5 },
    fromTarget: { x: 0.9, y: 1.35, z: 10.2 },
    toTarget: { x: 1.5, y: 1.55, z: 11.2 },
    fromFov: 48,
    toFov: 46,
  },
  // Act 4b (46.0–51.0s): High-post deny -> Miyagi clutch steal (8.5 at 48.7s) -> push to 6.2
  {
    id: "r09_clutch_steal",
    start: 46.0,
    end: 51.0,
    fromPos: { x: -5.2, y: 2.4, z: -1.5 },
    toPos: { x: -4.6, y: 2.1, z: 2.8 },
    fromTarget: { x: 0.2, y: 1.3, z: 0.8 },
    toTarget: { x: -1.2, y: 1.3, z: 5.2 },
    fromFov: 46,
    toFov: 44,
  },
  // Act 5 (51.0–66.0s): Decisive 6.2 -> 0.3 -> 0.0 -> 60-59 climax & under-rim recognition
  {
    id: "r10_open_climax",
    start: 51.0,
    end: 52.4,
    fromPos: { x: -4.2, y: 2.3, z: 3.1 },
    toPos: { x: -4.6, y: 2.15, z: 4.2 },
    fromTarget: { x: -1.1, y: 2.75, z: 12.2 },
    toTarget: { x: -1.6, y: 2.1, z: 10.6 },
    fromFov: 44,
    toFov: 42,
  },
  {
    id: "r11_crowd_habit",
    start: 52.4,
    end: 53.8,
    fromPos: { x: -5.5, y: 1.55, z: 7.2 },
    toPos: { x: -5.3, y: 1.5, z: 8.4 },
    fromTarget: { x: -1.8, y: 1.25, z: 9.2 },
    toTarget: { x: -1.5, y: 1.15, z: 10.1 },
    fromFov: 40,
    toFov: 40,
  },
  {
    id: "r12_tactical_cut",
    start: 53.8,
    end: 55.8,
    fromPos: { x: -1.1, y: 4.3, z: 4.2 },
    toPos: { x: -0.6, y: 4.0, z: 5.0 },
    fromTarget: { x: 0.25, y: 1.05, z: 10.6 },
    toTarget: { x: 0.3, y: 1.1, z: 10.7 },
    fromFov: 48,
    toFov: 47,
  },
  {
    id: "r13_buzzer_layup",
    start: 55.8,
    end: 57.45,
    fromPos: { x: -5.45, y: 1.65, z: 7.35 },
    toPos: { x: -4.95, y: 1.85, z: 9.15 },
    fromTarget: { x: -0.95, y: 2.25, z: 11.45 },
    toTarget: { x: -0.25, y: 3.15, z: 13.15 },
    fromFov: 56,
    toFov: 54,
    easing: "linear",
  },
  {
    id: "r14_swish_60_59",
    start: 57.45,
    end: 59.9,
    fromPos: { x: 3.65, y: 2.15, z: 5.55 },
    toPos: { x: 3.35, y: 2.35, z: 6.15 },
    fromTarget: { x: 0.0, y: 3.35, z: 13.0 },
    toTarget: { x: 0.0, y: 3.55, z: 13.5 },
    fromFov: 56,
    toFov: 54,
  },
  {
    id: "r15_high_five",
    start: 59.9,
    end: 66.0,
    fromPos: { x: 1.45, y: 1.52, z: 10.65 },
    toPos: { x: 1.75, y: 1.54, z: 11.15 },
    fromTarget: { x: 1.5, y: 1.38, z: 13.45 },
    toTarget: { x: 1.52, y: 1.44, z: 13.55 },
    fromFov: 40,
    toFov: 38,
  },
];

interface IActEntry {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly rigs: readonly BasketballPolygonRig.IActorRig[];
  readonly poseReaders: readonly {
    readonly rig: BasketballPolygonRig.IActorRig;
    readonly readPose: ReturnType<AutoMovieMotionHumanPerformance["pose"]>;
  }[];
  readonly paths: Readonly<Record<string, string>>;
}

const ELITE = { type: "level" as const, level: "elite" as const };
const TRAINED = { type: "level" as const, level: "trained" as const };

function makeActEntry(
  id: string,
  start: number,
  end: number,
  performance: AutoMovieMotionHumanPerformance,
  rigs: readonly BasketballPolygonRig.IActorRig[],
): IActEntry {
  const paths: Record<string, string> = {};
  const poseReaders = rigs.map((rig) => {
    paths[rig.id] = rig.id;
    return { rig, readPose: performance.pose(rig.id) };
  });
  return { id, start, end, performance, rigs, poseReaders, paths };
}

function buildEditorial(
  id: string,
  name: string,
  shotsList: readonly CourtCamera.IShot[],
): {
  sequence: IAutoMovieSequence;
  timeline: IAutoMoviePlaybackTimeline;
  shots: IAutoMovieShot[];
} {
  const shots: IAutoMovieShot[] = shotsList.map((s) => ({
    id: s.id,
    name: s.id,
    scene: id,
    camera: "camera.court",
    cameraMotion: null,
    performances: [],
    objectMotions: [],
    duration: s.end - s.start,
  }));
  const plan: IAutoMovieEditPlan = {
    sequence: { id, name },
    fps: FPS,
    entries: shotsList.map((s) => ({
      shot: s.id,
      trim: null,
      rate: 1,
      transition: null,
    })),
    pacing: "Zero-dead-air 5-act silent basketball storytelling with hard cuts across possessions.",
    continuity: "Continuous clock, score and ball arcs within each possession.",
  };
  const cut = AutoMovieEngineEditorial.cutSequence(plan, shots);
  if (!cut.success) {
    throw new Error(`Editorial cut failed for ${id}: ${JSON.stringify(cut)}`);
  }
  const timeline: IAutoMoviePlaybackTimeline =
    AutoMovieEngineEditorial.sequenceTimeline(cut.sequence, shots);
  return { sequence: cut.sequence, timeline, shots };
}

function scoreAndClockAt(t: number): {
  readonly buksanScore: number;
  readonly opponentScore: number;
  readonly clockText: string;
  readonly buzzerLit: boolean;
} {
  let buksanScore: number = 56;
  let opponentScore: number = 57;
  if (t >= 13.2) opponentScore = 59;
  if (t >= 33.0) buksanScore = 58;
  if (t >= 58.5) buksanScore = 60;

  let clockSeconds: number;
  if (t < 14.0) {
    clockSeconds = Math.max(38.0, 52.0 - t);
  } else if (t < 26.0) {
    clockSeconds = 38.0; // Timeout clock stopped
  } else if (t < 34.0) {
    clockSeconds = Math.max(30.0, 38.0 - (t - 26.0));
  } else if (t < 41.0) {
    // -2.0s possession cut (0:30 -> 0:28)
    clockSeconds = Math.max(21.0, 28.0 - (t - 34.0));
  } else if (t < 46.0) {
    clockSeconds = Math.max(16.0, 21.0 - (t - 41.0));
  } else if (t < 51.0) {
    // -4.8s possession cut (0:16 -> 11.2)
    clockSeconds = Math.max(6.2, 11.2 - (t - 46.0));
  } else {
    clockSeconds = Math.max(0.0, 6.2 - (t - 51.0));
  }

  const buzzerLit: boolean = t >= 57.2 && t <= 59.0;
  return {
    buksanScore,
    opponentScore,
    clockText: Scoreboard.formatClock(clockSeconds),
    buzzerLit,
  };
}

function buildAct1a(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.1, style: "boxOut", lookAt: { x: 0, y: 3.1, z: -12.4 } },
    })
    .play({
      name: "jump",
      template: BasketballMotionTemplates.layupJump,
      params: { to: { x: -0.35, y: 0, z: -11.35 }, apex: 0.52 },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.45, side: "right" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.1, style: "tripleThreat", lookAt: { x: -3.2, y: 1.4, z: -8.8 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -0.4, y: 0, z: -6.5 }, pace: "run" },
    });

  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.2, style: "openHands", lookAt: { x: -0.35, y: 1.5, z: -11.35 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -3.1, y: 0, z: -4.2 }, pace: "run", armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.1, side: "right", bounces: 2 },
      }),
    );

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.6, style: "highFive", side: "right", lookAt: { x: 0, y: 3.1, z: -12.4 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.2, style: "defense", lookAt: { x: -3.2, y: 1.4, z: -8.8 } },
    });

  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 4.8, style: "defense", lookAt: { x: 0, y: 3.0, z: -12.4 } },
    });

  const extraChains = [
    ...perimeter.all.map((r, i) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "athleticStance",
        template: BasketballMotionTemplates.athleticStance,
        params: { duration: 4.8, style: i < 3 ? "openHands" : "defense" },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.8 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.8 },
    }),
  ];

  let comp = sak.with(miy).with(def6).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: -0.35, y: 0, z: -11.6 }, yaw: 12, proficiency: ELITE },
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -3.2, y: 0, z: -8.8 }, yaw: 20, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: 2.8, y: 0, z: -7.8 }, yaw: -155, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 1.25, y: 0, z: -11.5 }, yaw: -150, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: { x: 4.8, y: 0, z: -8.5 }, yaw: -145, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: { x: 0.4, y: 0, z: -5.8 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: { x: -5.2, y: 0, z: -11.5 }, yaw: 90, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: { x: 5.8, y: 0, z: -10.5 }, yaw: -110, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: { x: -1.4, y: 0, z: -5.4 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: { x: -5.8, y: 0, z: -9.2 }, yaw: 125, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: -8.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act1a",
    ACTS.act1a.start,
    ACTS.act1a.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-1a", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct1b(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -2.6, y: 0, z: 8.1 }, pace: "jog", face: 16, armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 0.85, side: "right", bounces: 2 },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.3, style: "dribbleHold", side: "right", lookAt: { x: -1.35, y: 1.45, z: 9.25 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.5, style: "openHands", lookAt: { x: -1.1, y: 1.4, z: 10.1 } },
    });

  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -1.35, y: 0, z: 9.25 }, pace: "jog", face: -130 },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.4, style: "callForBall", side: "right", lookAt: { x: -2.6, y: 1.4, z: 8.1 } },
    });

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.2, style: "defense", lookAt: { x: -2.6, y: 1.35, z: 8.1 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -4.15, y: 0, z: 5.5 }, pace: "run" },
    });

  // #12 steps into passing lane and intercepts at local t = 3.5s (film 8.0s, clock 0:44)
  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.8, style: "defense", lookAt: { x: -2.6, y: 1.35, z: 8.1 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 1.6, path: [{ x: -1.2, y: 0, z: 10.6 }], facing: "path" },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "tripleThreat", lookAt: { x: -3.2, y: 1.4, z: 5.5 } },
    });

  const extraChains = [
    ...perimeter.all.map((r, i) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "athleticStance",
        template: BasketballMotionTemplates.athleticStance,
        params: { duration: 4.8, style: i < 3 ? "openHands" : "defense" },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.8 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.8 },
    }),
  ];

  let comp = miy.with(sak).with(def6).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const spots = BasketballCourtLayout.NORTH_SPOTS;
  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -3.3, y: 0, z: 6.4 }, yaw: 24, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: -0.7, y: 0, z: 7.4 }, yaw: -16, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -2.65, y: 0, z: 9.7 }, yaw: -168, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: -0.35, y: 0, z: 11.4 }, yaw: -155, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: spots.buksanLeftWing, yaw: -55, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: spots.buksanTopKey, yaw: 0, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: spots.buksanRightCorner, yaw: 65, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: spots.navyLeftWing, yaw: -60, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: spots.navyTopKey, yaw: -30, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: spots.navyRightCorner, yaw: 60, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: 7.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act1b",
    ACTS.act1b.start,
    ACTS.act1b.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-1b", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct1c(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  // Navy #6 fastbreak layup into south hoop (z = -12.425)
  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: 1.05, y: 0, z: -11.15 }, pace: "run", armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.65, side: "right", bounces: 4 },
      }),
    )
    .play({
      name: "jump",
      template: BasketballMotionTemplates.layupJump,
      params: { to: { x: 0.45, y: 0, z: -12.35 }, apex: 0.56 },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.55, side: "right" },
      }),
    )
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.0 },
    });

  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -1.6, y: 0, z: -10.5 }, pace: "run" },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.0, style: "breath", lookAt: { x: 0, y: 3.0, z: -12.4 } },
    });

  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -3.2, y: 0, z: -8.6 }, pace: "run" },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.0, style: "breath", lookAt: { x: 0, y: 3.0, z: -12.4 } },
    });

  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: 2.4, y: 0, z: -6.8 }, pace: "jog" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 3.0 },
    });

  const extraChains = [
    ...perimeter.all.map((r) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "stand",
        template: AutoMovieMotionHumanEveryday.stand,
        params: { hold: 5.5 },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
  ];

  let comp = def6.with(miy).with(sak).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: onBall.id, body: onBall.motionBody, at: { x: 1.85, y: 0, z: -4.2 }, yaw: -172, proficiency: ELITE },
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -1.4, y: 0, z: -3.2 }, yaw: -178, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: -3.0, y: 0, z: -1.4 }, yaw: -178, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 2.6, y: 0, z: -1.2 }, yaw: 178, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: { x: 5.2, y: 0, z: -2.0 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: { x: -5.2, y: 0, z: -2.0 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: { x: 5.4, y: 0, z: 1.2 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: { x: -5.4, y: 0, z: 1.5 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: { x: 4.2, y: 0, z: 3.4 }, yaw: 180, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: { x: -4.2, y: 0, z: 3.4 }, yaw: 180, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: -9.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act1c",
    ACTS.act1c.start,
    ACTS.act1c.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-1c", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct2Bench(
  gym: Gym,
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  // Read actual rendered bench surface height & depth from the Archetype.
  // Add Polygon Man capsule clearance so seated thighs/calves sit cleanly tangent
  // on top of and ahead of the wooden bench without mesh overlap.
  const baseSeatHeight: number =
    gym.benchArchetype.dimensions.seatHeight ?? 0.45;
  const benchDepth: number = gym.benchArchetype.dimensions.seatDepth ?? 0.54;
  const benchX: number = BasketballCourtLayout.BUKSAN_BENCH_TRANSFORM.position.x;
  const benchFrontX: number = benchX - benchDepth * 0.5;
  const standFrontX: number = benchFrontX - 0.28;

  const sakSeat: IAutoMovieMotionHumanSeated.ISeat = {
    at: { x: benchFrontX - 0.12, y: baseSeatHeight + 0.085, z: 3.68 },
    yaw: -90,
    depth: 0.4,
  };
  const miySeat: IAutoMovieMotionHumanSeated.ISeat = {
    at: { x: benchFrontX - 0.12, y: baseSeatHeight + 0.085, z: 2.68 },
    yaw: -90,
    depth: 0.4,
  };

  // Sakuragi sits on bench, slumps, opens palms, nods cleanly to Miyagi!
  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "sit",
      template: AutoMovieMotionHumanSeatedTransitions.sit,
      params: { seat: sakSeat, hold: 0.6 },
    })
    .play({
      name: "seatedGesture",
      template: BasketballMotionTemplates.seatedGesture,
      params: { duration: 2.6, style: "slump" },
    })
    .play({
      name: "seatedGesture",
      template: BasketballMotionTemplates.seatedGesture,
      params: { duration: 3.4, style: "openPalms", lookAt: { x: 8.2, y: 1.15, z: 2.75 } },
    })
    .play({
      name: "seatedGesture",
      template: BasketballMotionTemplates.seatedGesture,
      params: { duration: 3.6, style: "nod", lookAt: { x: 8.2, y: 1.15, z: 2.75 } },
    });

  // Miyagi pauses beside Sakuragi, sits cleanly onto seat 2, points to open court, opens palms!
  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.2 },
    })
    .play({
      name: "sit",
      template: AutoMovieMotionHumanSeatedTransitions.sit,
      params: { seat: miySeat, hold: 0.6 },
    })
    .play({
      name: "seatedGesture",
      template: BasketballMotionTemplates.seatedGesture,
      params: { duration: 3.2, style: "pointCourt", lookAt: { x: 2.35, y: 1.2, z: 11.1 } },
    })
    .play({
      name: "seatedGesture",
      template: BasketballMotionTemplates.seatedGesture,
      params: { duration: 4.0, style: "openPalms", lookAt: { x: 8.2, y: 1.25, z: 3.6 } },
    });

  const coachChain = AutoMovieMotionHumanChain.subject(coach.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.8, style: "timeoutT", lookAt: { x: 4.5, y: 1.5, z: 1.5 } },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 10.0 },
    });

  const refChain = AutoMovieMotionHumanChain.subject(referee.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.5, style: "timeoutT", lookAt: { x: 7.5, y: 1.5, z: 0.8 } },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 10.0 },
    });

  const idleChains = [onBall, helpDef, ...perimeter.all].map((r) =>
    AutoMovieMotionHumanChain.subject(r.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 12.5 },
    }),
  );

  let comp = sak.with(miy).with(coachChain).with(refChain);
  for (const c of idleChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: standFrontX, y: 0, z: 3.68 }, yaw: -90, proficiency: ELITE },
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: standFrontX, y: 0, z: 2.68 }, yaw: -90, proficiency: ELITE },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.7 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: 4.4, y: 0, z: 1.2 }, yaw: 90, proficiency: TRAINED },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -4.2, y: 0, z: -2.0 }, yaw: 60, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: -4.2, y: 0, z: 0.4 }, yaw: 90, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: { x: 7.4, y: 0, z: 5.8 }, yaw: -115, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: { x: 6.2, y: 0, z: 6.6 }, yaw: -140, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: { x: 5.4, y: 0, z: 5.2 }, yaw: 120, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: { x: -5.4, y: 0, z: -0.6 }, yaw: 80, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: { x: -5.4, y: 0, z: 1.8 }, yaw: 100, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: { x: -3.2, y: 0, z: 2.4 }, yaw: 140, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act2",
    ACTS.act2.start,
    ACTS.act2.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-2", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct3a(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  const spots = BasketballCourtLayout.NORTH_SPOTS;

  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -2.4, y: 0, z: 8.4 }, pace: "jog", face: 25, armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.2, side: "right", bounces: 3 },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 6.5, style: "openHands", lookAt: { x: 0, y: 3.1, z: 12.4 } },
    });

  // Sakuragi slips inside #12 and leaps for the offensive rebound & putback!
  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.2, style: "openHands", lookAt: { x: 4.5, y: 1.8, z: 7.9 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -0.75, y: 0, z: 11.45 }, pace: "jog", face: 25 },
    })
    .play({
      name: "jump",
      template: BasketballMotionTemplates.layupJump,
      params: { to: { x: -0.65, y: 0, z: 12.2 }, apex: 0.6 },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.55, side: "right" },
      }),
    )
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.5 },
    });

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 8.5, style: "defense", lookAt: { x: -2.4, y: 1.4, z: 8.4 } },
    });

  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.4, style: "defense", lookAt: { x: 4.5, y: 1.8, z: 7.9 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 2.2, path: [{ x: 1.15, y: 0, z: 10.6 }], facing: "path" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.0 },
    });

  const shooter = AutoMovieMotionHumanChain.subject(perimeter.buksan[0]!.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.7, style: "openHands", lookAt: { x: -2.4, y: 1.4, z: 8.4 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "highFive", side: "right", lookAt: { x: 0, y: 3.1, z: 12.4 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 4.2, style: "cheer", lookAt: { x: 0, y: 3.0, z: 12.4 } },
    });

  const otherPerim = [...perimeter.buksan.slice(1), ...perimeter.navy].map((r, i) =>
    AutoMovieMotionHumanChain.subject(r.id).play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 8.5, style: i < 2 ? "openHands" : "defense" },
    }),
  );

  let comp = miy
    .with(sak)
    .with(def6)
    .with(def12)
    .with(shooter)
    .with(
      AutoMovieMotionHumanChain.subject(coach.id).play({
        name: "stand",
        template: AutoMovieMotionHumanEveryday.stand,
        params: { hold: 8.5 },
      }),
    )
    .with(
      AutoMovieMotionHumanChain.subject(referee.id).play({
        name: "stand",
        template: AutoMovieMotionHumanEveryday.stand,
        params: { hold: 8.5 },
      }),
    );
  for (const c of otherPerim) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -3.2, y: 0, z: 6.4 }, yaw: 24, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: -1.75, y: 0, z: 9.8 }, yaw: 30, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -2.4, y: 0, z: 10.1 }, yaw: -175, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 0.45, y: 0, z: 10.75 }, yaw: 110, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: spots.buksanLeftWing, yaw: -55, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: spots.buksanTopKey, yaw: 0, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: spots.buksanRightCorner, yaw: 65, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: spots.navyLeftWing, yaw: -60, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: spots.navyTopKey, yaw: -30, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: spots.navyRightCorner, yaw: 60, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: 8.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act3a",
    ACTS.act3a.start,
    ACTS.act3a.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-3a", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct3b(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  // South hoop defense: Miyagi points warning -> Sakuragi deep wide boxOut sealing #12 -> defensive rebound
  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "defense", lookAt: { x: 0.4, y: 1.4, z: -11.4 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.8, style: "callForBall", side: "right", lookAt: { x: 0.2, y: 1.4, z: -11.2 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 4.0, style: "openHands", lookAt: { x: 0.2, y: 2.2, z: -11.6 } },
    });

  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.8, style: "defense", lookAt: { x: -2.4, y: 1.4, z: -8.6 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.4, style: "boxOut", lookAt: { x: 0, y: 3.1, z: -12.4 } },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.3 },
    })
    .play({
      name: "jump",
      template: BasketballMotionTemplates.layupJump,
      params: { to: { x: 0.15, y: 0, z: -11.45 }, apex: 0.34 },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.5, side: "right" },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "tripleThreat", lookAt: { x: -2.6, y: 1.4, z: -8.2 } },
    });

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 7.4, style: "dribbleHold", side: "right", lookAt: { x: 4.5, y: 1.5, z: -8.5 } },
    });

  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 7.4, style: "boxOut", lookAt: { x: 0, y: 3.1, z: -12.4 } },
    });

  const extraChains = [
    ...perimeter.all.map((r, i) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "athleticStance",
        template: BasketballMotionTemplates.athleticStance,
        params: {
          duration: 7.4,
          style: i === 3 ? "highFive" : i < 3 ? "defense" : "openHands",
          lookAt: { x: 0, y: 3.0, z: -12.4 },
        },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 7.4 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 7.4 },
    }),
  ];

  let comp = miy.with(sak).with(def6).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -2.4, y: 0, z: -8.5 }, yaw: 145, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: 0.15, y: 0, z: -11.35 }, yaw: 180, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -2.5, y: 0, z: -6.8 }, yaw: 180, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 0.15, y: 0, z: -9.85 }, yaw: 180, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: { x: 3.2, y: 0, z: -9.4 }, yaw: 145, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: { x: -4.2, y: 0, z: -10.8 }, yaw: 110, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: { x: 4.2, y: 0, z: -11.4 }, yaw: -110, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: { x: 4.8, y: 0, z: -8.2 }, yaw: -145, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: { x: -5.4, y: 0, z: -9.8 }, yaw: 120, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: { x: 5.5, y: 0, z: -10.6 }, yaw: -120, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: -8.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act3b",
    ACTS.act3b.start,
    ACTS.act3b.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-3b", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct4a(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  const spots = BasketballCourtLayout.NORTH_SPOTS;

  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -2.2, y: 0, z: 8.3 }, pace: "run", face: 35, armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.0, side: "right", bounces: 2 },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 4.0, style: "openHands", lookAt: { x: 1.85, y: 1.5, z: 8.6 } },
    });

  // Sakuragi cuts cleanly to open left elbow, catches chest pass, swings extra pass to left wing!
  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: { x: 1.85, y: 0, z: 8.85 },
        pace: "jog",
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "openHands", lookAt: { x: -2.2, y: 1.4, z: 8.3 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.5, style: "tripleThreat", lookAt: { x: 4.75, y: 1.5, z: 7.9 } },
    });

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 5.5, style: "defense", lookAt: { x: -2.2, y: 1.4, z: 8.3 } },
    });

  // #12 closes out toward Sakuragi at left elbow
  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.8, style: "defense", lookAt: { x: 1.85, y: 1.4, z: 8.6 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 2.0, path: [{ x: 1.45, y: 0, z: 10.1 }], facing: "path" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.0 },
    });

  const extraChains = [
    ...perimeter.all.map((r, i) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "athleticStance",
        template: BasketballMotionTemplates.athleticStance,
        params: {
          duration: 5.5,
          style: i === 0 ? "highFive" : i < 3 ? "openHands" : "defense",
          lookAt: { x: 0, y: 3.1, z: 12.4 },
        },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
  ];

  let comp = miy.with(sak).with(def6).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -3.1, y: 0, z: 6.2 }, yaw: 24, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: 1.65, y: 0, z: 6.55 }, yaw: 5, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -2.2, y: 0, z: 10.0 }, yaw: -175, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 0.25, y: 0, z: 11.1 }, yaw: 140, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: spots.buksanLeftWing, yaw: -55, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: spots.buksanTopKey, yaw: 0, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: spots.buksanRightCorner, yaw: 65, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: spots.navyLeftWing, yaw: -60, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: spots.navyTopKey, yaw: -30, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: spots.navyRightCorner, yaw: 60, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: 8.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act4a",
    ACTS.act4a.start,
    ACTS.act4a.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-4a", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct4b(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  // Midcourt clock drain (11.2->10.0), Sakuragi denies #12, Miyagi jumps passing lane for clutch steal at local 2.7s (film 48.7s = 8.5) -> pushes into north frontcourt (6.2)
  const miy = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.85, style: "defense", lookAt: { x: 0.8, y: 1.4, z: -0.6 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -2.6, y: 0, z: 6.4 }, pace: "run", armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 1.8, side: "right", bounces: 4 },
      }),
    );

  const sak = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.8, style: "defense", lookAt: { x: 0.8, y: 1.4, z: -0.6 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -0.4, y: 0, z: 6.6 }, pace: "run" },
    });

  const def6 = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.7, style: "dribbleHold", side: "right", lookAt: { x: -2.2, y: 1.4, z: 1.6 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -0.6, y: 0, z: 5.2 }, pace: "run" },
    });

  const def12 = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "callForBall", side: "right", lookAt: { x: 0.8, y: 1.4, z: -0.6 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: 2.6, y: 0, z: 1.4 }, pace: "jog" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.5 },
    });

  const extraChains = [
    ...perimeter.all.map((r, i) =>
      AutoMovieMotionHumanChain.subject(r.id).play({
        name: "athleticStance",
        template: BasketballMotionTemplates.athleticStance,
        params: { duration: 5.5, style: i < 3 ? "defense" : "openHands" },
      }),
    ),
    AutoMovieMotionHumanChain.subject(coach.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
    AutoMovieMotionHumanChain.subject(referee.id).play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 5.5 },
    }),
  ];

  let comp = miy.with(sak).with(def6).with(def12);
  for (const c of extraChains) comp = comp.with(c);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: { x: -1.1, y: 0, z: 1.1 }, yaw: -22, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: 0.55, y: 0, z: 2.1 }, yaw: -16, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: 0.85, y: 0, z: -0.95 }, yaw: -18, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: 0.25, y: 0, z: 0.7 }, yaw: 75, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: { x: 4.5, y: 0, z: 2.5 }, yaw: -65, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: { x: -4.6, y: 0, z: 3.4 }, yaw: 65, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: { x: 3.8, y: 0, z: 5.8 }, yaw: -85, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: { x: 5.6, y: 0, z: 1.2 }, yaw: -45, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: { x: -5.4, y: 0, z: 1.8 }, yaw: 45, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: { x: 4.8, y: 0, z: 4.2 }, yaw: -55, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: 0.5 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act4b",
    ACTS.act4b.start,
    ACTS.act4b.end,
    new AutoMovieMotionHumanPerformance({ seed: "rh-4b", performers, composition: comp.node }),
    allRigs,
  );
}

function buildAct5Climax(
  miyagi: BasketballPolygonRig.IActorRig,
  sakuragi: BasketballPolygonRig.IActorRig,
  onBall: BasketballPolygonRig.IActorRig,
  helpDef: BasketballPolygonRig.IActorRig,
  perimeter: Players,
  coach: BasketballPolygonRig.IActorRig,
  referee: BasketballPolygonRig.IActorRig,
): IActEntry {
  const spots = BasketballCourtLayout.NORTH_SPOTS;

  const miyagiChain = AutoMovieMotionHumanChain.subject(miyagi.id)
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -2.6, y: 0, z: 8.1 }, pace: "jog", face: 16, armSwing: 0.35 },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 0.75, side: "right", bounces: 2 },
      }),
    )
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: {
        duration: 2.55,
        style: "dribbleHold",
        side: "right",
        lookAt: { x: spots.leftWeakBlock.x, y: 1.45, z: spots.leftWeakBlock.z },
      },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: {
        via: [{ x: -1.85, y: 0, z: 9.85 }],
        to: { x: -1.35, y: 0, z: 11.45 },
        pace: "run",
        face: 24,
        armSwing: 0.35,
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribbleOverlay",
        template: BasketballMotionTemplates.dribbleOverlay,
        params: { duration: 0.75, side: "right", bounces: 2 },
      }),
    )
    .play({
      name: "jump",
      template: BasketballMotionTemplates.layupJump,
      params: { to: { x: -0.45, y: 0, z: 12.35 }, apex: 0.56 },
    })
    .over((ov) =>
      ov.play({
        name: "layupArmOverlay",
        template: BasketballMotionTemplates.layupArmOverlay,
        params: { duration: 1.55, side: "right" },
      }),
    )
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.5 },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.5, style: "breath", lookAt: { x: 2.1, y: 1.65, z: 13.7 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 2.1, path: [{ x: 0.85, y: 0, z: 13.25 }], facing: "path" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.7 },
    })
    .play({
      anchor: "miyagi.highFive",
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "highFive", side: "right", lookAt: { x: 2.1, y: 1.72, z: 13.7 } },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.5 },
    });

  const sakuragiChain = AutoMovieMotionHumanChain.subject(sakuragi.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 2.05, style: "callForBall", side: "right", lookAt: { x: -2.6, y: 1.4, z: 8.1 } },
    })
    .play({
      name: "look",
      template: AutoMovieMotionHumanEveryday.look,
      params: {
        target: { kind: "point", at: { x: -1.32, y: 0.15, z: 10.35 }, frame: "world" },
        cue: "seen",
        recruit: "head",
        duration: 0.55,
      },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "run",
        seconds: 4.75,
        speed: 4.2,
        path: [
          { x: 1.45, y: 0, z: 9.65 },
          { x: 3.35, y: 0, z: 13.95 },
        ],
        facing: "path",
        face: -112,
      },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.5, style: "openHands", lookAt: { x: -1.0, y: 2.2, z: 11.4 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 2.1, path: [{ x: 2.22, y: 0, z: 13.72 }], facing: "path" },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 1.4 },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.4, style: "highFive", side: "left", lookAt: { x: 0.85, y: 1.56, z: 13.25 } },
    })
    .sync({ of: "miyagi.highFive", event: "hold", align: "hold" })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.5 },
    });

  const onBallChain = AutoMovieMotionHumanChain.subject(onBall.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 3.9, style: "defense", lookAt: { x: -2.6, y: 1.3, z: 8.1 } },
    })
    .play({
      name: "run",
      template: AutoMovieMotionHumanGait.run,
      params: { to: { x: -3.45, y: 0, z: 11.1 }, pace: "jog", face: 15 },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 9.0 },
    });

  const helpChain = AutoMovieMotionHumanChain.subject(helpDef.id)
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.1, style: "defense", lookAt: { x: -2.6, y: 1.3, z: 8.1 } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 1.65, path: [{ x: -1.05, y: 0, z: 10.35 }], facing: { type: "yaw", yaw: -165 } },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 0.6, style: "defense", lookAt: { x: spots.leftWeakBlock.x, y: 1.4, z: spots.leftWeakBlock.z } },
    })
    .play({
      name: "travel",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: { mode: "walk", seconds: 3.3, path: [{ x: 0.35, y: 0, z: 10.55 }], facing: "path" },
    })
    .play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 1.7, style: "defense", lookAt: { x: -0.45, y: 2.8, z: 12.4 } },
    })
    .play({
      name: "stand",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 8.5 },
    });

  const perimeterChains = perimeter.all.map((rig, index) => {
    const isBuksan: boolean = index < 3;
    const baseChain = AutoMovieMotionHumanChain.subject(rig.id).play({
      name: "athleticStance",
      template: BasketballMotionTemplates.athleticStance,
      params: { duration: 7.4, style: isBuksan ? "openHands" : "defense", lookAt: { x: 0, y: 2.2, z: 12.2 } },
    });
    return isBuksan
      ? baseChain.play({
          name: "athleticStance",
          template: BasketballMotionTemplates.athleticStance,
          params: { duration: 7.6, style: "cheer", lookAt: { x: 0, y: 2.0, z: 12.2 } },
        })
      : baseChain.play({
          name: "stand",
          template: AutoMovieMotionHumanEveryday.stand,
          params: { hold: 7.6 },
        });
  });

  const coachChain = AutoMovieMotionHumanChain.subject(coach.id).play({
    name: "stand",
    template: AutoMovieMotionHumanEveryday.stand,
    params: { hold: 15.5 },
  });

  const refChain = AutoMovieMotionHumanChain.subject(referee.id).play({
    name: "stand",
    template: AutoMovieMotionHumanEveryday.stand,
    params: { hold: 15.5 },
  });

  let comp = miyagiChain
    .with(sakuragiChain)
    .with(onBallChain)
    .with(helpChain)
    .with(coachChain)
    .with(refChain);
  for (const pc of perimeterChains) comp = comp.with(pc);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: miyagi.id, body: miyagi.motionBody, at: spots.rightWingStart, yaw: 35, proficiency: ELITE },
    { subject: sakuragi.id, body: sakuragi.motionBody, at: { x: -1.15, y: 0, z: 8.95 }, yaw: -155, proficiency: ELITE },
    { subject: onBall.id, body: onBall.motionBody, at: { x: -2.9, y: 0, z: 9.65 }, yaw: -95, proficiency: ELITE },
    { subject: helpDef.id, body: helpDef.motionBody, at: { x: -0.85, y: 0, z: 10.35 }, yaw: -165, proficiency: ELITE },
    { subject: perimeter.buksan[0]!.id, body: perimeter.buksan[0]!.motionBody, at: spots.buksanLeftWing, yaw: -55, proficiency: TRAINED },
    { subject: perimeter.buksan[1]!.id, body: perimeter.buksan[1]!.motionBody, at: spots.buksanTopKey, yaw: 0, proficiency: TRAINED },
    { subject: perimeter.buksan[2]!.id, body: perimeter.buksan[2]!.motionBody, at: spots.buksanRightCorner, yaw: 65, proficiency: TRAINED },
    { subject: perimeter.navy[0]!.id, body: perimeter.navy[0]!.motionBody, at: spots.navyLeftWing, yaw: -60, proficiency: TRAINED },
    { subject: perimeter.navy[1]!.id, body: perimeter.navy[1]!.motionBody, at: spots.navyTopKey, yaw: -30, proficiency: TRAINED },
    { subject: perimeter.navy[2]!.id, body: perimeter.navy[2]!.motionBody, at: spots.navyRightCorner, yaw: 60, proficiency: TRAINED },
    { subject: coach.id, body: coach.motionBody, at: { x: 7.5, y: 0, z: 0.8 }, yaw: -90, proficiency: TRAINED },
    { subject: referee.id, body: referee.motionBody, at: { x: -6.8, y: 0, z: 9.2 }, yaw: 90, proficiency: TRAINED },
  ];

  const allRigs = [miyagi, sakuragi, onBall, helpDef, ...perimeter.all, coach, referee];
  return makeActEntry(
    "act5",
    ACTS.act5.start,
    ACTS.act5.end,
    new AutoMovieMotionHumanPerformance({ seed: "one-step-v2", performers, composition: comp.node }),
    allRigs,
  );
}

function readRightHand(
  bones: (t: number) => IAutoMovieResolvedBones,
  t: number,
  fallback: IAutoMovieVector3,
): IAutoMovieVector3 {
  const b = bones(t)[AutoMovieEngineBoneIndex.rightHand];
  return b !== undefined ? b.worldPosition : fallback;
}

function buildBallTimeline(
  acts: Readonly<Record<keyof typeof ACTS, IActEntry>>,
  miyagiId: string,
  sakuragiId: string,
  onBallId: string,
): (t: number) => BasketballBallFlight.IBallSample {
  const act1aMiy = acts.act1a.performance.bones(miyagiId);
  const act1aSak = acts.act1a.performance.bones(sakuragiId);
  const act1bMiy = acts.act1b.performance.bones(miyagiId);
  const act1cDef6 = acts.act1c.performance.bones(onBallId);
  const act3aMiy = acts.act3a.performance.bones(miyagiId);
  const act3aSak = acts.act3a.performance.bones(sakuragiId);
  const act3bSak = acts.act3b.performance.bones(sakuragiId);
  const act4aMiy = acts.act4a.performance.bones(miyagiId);
  const act4bMiy = acts.act4b.performance.bones(miyagiId);
  const act5Miy = acts.act5.performance.bones(miyagiId);

  const act5RightHandAt = (t: number): IAutoMovieVector3 =>
    readRightHand(act5Miy, Math.max(0, t - 51.0), { x: -2.6, y: 0.85, z: 8.2 });
  const act5GatherAt = (t: number): IAutoMovieVector3 => {
    const bones: IAutoMovieResolvedBones = act5Miy(Math.max(0, t - 51.0));
    const rh = bones[AutoMovieEngineBoneIndex.rightHand]?.worldPosition;
    const lh = bones[AutoMovieEngineBoneIndex.leftHand]?.worldPosition;
    if (rh !== undefined && lh !== undefined) {
      return {
        x: (rh.x + lh.x) * 0.5 - 0.14,
        y: Math.max(rh.y, lh.y) + 0.26,
        z: (rh.z + lh.z) * 0.5 + 0.34,
      };
    }
    return act5RightHandAt(t);
  };
  const act5LayupHandAt = (t: number): IAutoMovieVector3 => {
    const rh = act5RightHandAt(t);
    return { x: rh.x - 0.05, y: rh.y + 0.24, z: rh.z + 0.14 };
  };

  const act1cLayupHandAt = (t: number): IAutoMovieVector3 => {
    const rh = readRightHand(act1cDef6, Math.max(0, t - 9.0), { x: 0.5, y: 2.1, z: -11.9 });
    return { x: rh.x + 0.06, y: rh.y + 0.24, z: rh.z - 0.14 };
  };

  const act3aPutbackHandAt = (t: number): IAutoMovieVector3 => {
    const rh = readRightHand(act3aSak, Math.max(0, t - 26.0), { x: -0.65, y: 2.35, z: 12.1 });
    return { x: rh.x - 0.14, y: rh.y + 0.34, z: rh.z + 0.22 };
  };

  const act5ReleasePoint: IAutoMovieVector3 = act5LayupHandAt(56.9);
  const act1cReleasePoint: IAutoMovieVector3 = act1cLayupHandAt(11.8);
  const act3aReleasePoint: IAutoMovieVector3 = act3aPutbackHandAt(32.0);

  const act1aSakHoldAt = (t: number): IAutoMovieVector3 => {
    const rh = readRightHand(act1aSak, t, { x: -0.35, y: 1.4, z: -11.35 });
    return { x: rh.x - 0.16, y: rh.y + 0.16, z: rh.z + 0.2 };
  };
  const act1aMiyDribStart = (): IAutoMovieVector3 => {
    const rh = readRightHand(act1aMiy, 3.45, { x: -3.1, y: 0.9, z: -8.6 });
    return { x: rh.x - 0.34, y: Math.max(0.36, rh.y - 0.21), z: rh.z + 0.36 };
  };
  const act1bPassStart = (): IAutoMovieVector3 => {
    const rh = readRightHand(act1bMiy, 7.45 - 4.5, { x: -2.6, y: 0.9, z: 8.1 });
    return { x: rh.x - 0.16, y: Math.max(0.36, rh.y - 0.21), z: rh.z + 0.24 };
  };
  const act3aPassStart = (): IAutoMovieVector3 => {
    const rh = readRightHand(act3aMiy, 28.0 - 26.0, { x: -2.4, y: 0.9, z: 8.4 });
    return { x: rh.x + 0.35, y: Math.max(0.9, rh.y + 0.15), z: rh.z + 0.28 };
  };
  const act3bSakHoldAt = (t: number): IAutoMovieVector3 => {
    const rh = readRightHand(act3bSak, Math.max(0, t - 34.0), { x: 0.15, y: 1.4, z: -11.75 });
    return { x: rh.x - 0.22, y: rh.y + 0.26, z: rh.z - 0.32 };
  };
  const act4aPassStart = (): IAutoMovieVector3 => {
    const rh = readRightHand(act4aMiy, 42.6 - 41.0, { x: -2.2, y: 0.9, z: 8.3 });
    return { x: rh.x + 0.32, y: Math.max(0.95, rh.y + 0.15), z: rh.z + 0.24 };
  };
  const act4bStealPoint = (): IAutoMovieVector3 => {
    const rh = readRightHand(act4bMiy, 48.7 - 46.0, { x: -1.4, y: 0.95, z: 2.0 });
    return { x: rh.x - 0.3, y: Math.max(0.36, rh.y - 0.21), z: rh.z + 0.34 };
  };

  return BasketballBallFlight.prepareTimeline([
    // Act 1a (0.0–4.5s): South miss -> Sakuragi rebound -> outlet -> Miyagi dribble
    {
      kind: "flight",
      start: 0.0,
      end: 1.15,
      from: { x: 2.6, y: 2.35, z: -8.1 },
      to: { x: 0.0, y: 3.18, z: -12.35 },
    },
    {
      kind: "flight",
      start: 1.15,
      end: 1.85,
      from: { x: 0.0, y: 3.18, z: -12.35 },
      to: act1aSakHoldAt(1.85),
    },
    {
      kind: "held",
      start: 1.85,
      end: 2.85,
      centreAt: act1aSakHoldAt,
    },
    {
      kind: "flight",
      start: 2.85,
      end: 3.45,
      from: act1aSakHoldAt(2.85),
      to: act1aMiyDribStart(),
    },
    {
      kind: "dribble",
      start: 3.45,
      end: 4.5,
      handAt: (t) => readRightHand(act1aMiy, t, { x: -3.1, y: 0.9, z: -7.0 }),
      bounces: 2,
      offset: { x: -0.34, y: 0, z: 0.36 },
    },
    // Act 1b (4.5–9.0s): Miyagi dribbles -> forced pass intercepted by #12 at 8.0s -> outlet
    {
      kind: "dribble",
      start: 4.5,
      end: 7.45,
      handAt: (t) => readRightHand(act1bMiy, Math.max(0, t - 4.5), { x: -2.6, y: 0.9, z: 8.1 }),
      bounces: 6,
      offset: { x: -0.16, y: 0, z: 0.18 },
    },
    {
      kind: "flight",
      start: 7.45,
      end: 8.0,
      from: act1bPassStart(),
      to: { x: -1.35, y: 1.45, z: 10.35 },
    },
    {
      kind: "flight",
      start: 8.0,
      end: 9.0,
      from: { x: -1.35, y: 1.45, z: 10.35 },
      to: { x: -3.0, y: 1.4, z: 4.2 },
    },
    // Act 1c (9.0–14.0s): #6 fastbreak layup -> south swish -> 56-59
    {
      kind: "dribble",
      start: 9.0,
      end: 11.2,
      handAt: (t) => readRightHand(act1cDef6, Math.max(0, t - 9.0), { x: 1.4, y: 0.9, z: -7.5 }),
      bounces: 4,
      offset: { x: 0.16, y: 0, z: -0.18 },
    },
    {
      kind: "held",
      start: 11.2,
      end: 11.8,
      centreAt: act1cLayupHandAt,
    },
    {
      kind: "bankShot",
      hoop: "south",
      releaseTime: 11.8,
      releasePoint: act1cReleasePoint,
      boardTime: 12.45,
      boardPoint: {
        x: 0.16,
        y: 3.36,
        z: BasketballCourtLayout.SOUTH_BACKBOARD_Z + BasketballCourtLayout.BALL_RADIUS + 0.02,
      },
      rimTime: 12.82,
      rimPoint: BasketballCourtLayout.SOUTH_RIM,
      floorTime: 13.4,
      floorPoint: { x: -0.12, y: BasketballCourtLayout.BALL_RADIUS, z: -12.1 },
      end: 14.0,
    },
    // Act 2 (14.0–26.0s): Timeout — ball resting cleanly on midcourt floor near referee
    {
      kind: "rest",
      start: 14.0,
      end: 26.0,
      position: { x: 3.6, y: BasketballCourtLayout.BALL_RADIUS, z: 1.2 },
    },
    // Act 3a (26.0–34.0s): Miyagi drive & dish -> left wing miss -> Sakuragi putback -> 58-59
    {
      kind: "dribble",
      start: 26.0,
      end: 28.0,
      handAt: (t) => readRightHand(act3aMiy, Math.max(0, t - 26.0), { x: -2.4, y: 0.9, z: 8.4 }),
      bounces: 4,
      offset: { x: -0.16, y: 0, z: 0.18 },
    },
    {
      kind: "flight",
      start: 28.0,
      end: 28.85,
      from: act3aPassStart(),
      to: { x: 4.1, y: 1.55, z: 8.15 },
    },
    {
      kind: "flight",
      start: 28.85,
      end: 30.35,
      from: { x: 4.1, y: 1.55, z: 8.15 },
      to: { x: -0.15, y: 3.34, z: 12.16 },
    },
    {
      kind: "flight",
      start: 30.35,
      end: 31.35,
      from: { x: -0.15, y: 3.34, z: 12.16 },
      to: act3aPutbackHandAt(31.35),
    },
    {
      kind: "held",
      start: 31.35,
      end: 32.0,
      centreAt: act3aPutbackHandAt,
    },
    {
      kind: "bankShot",
      hoop: "north",
      releaseTime: 32.0,
      releasePoint: act3aReleasePoint,
      boardTime: 32.42,
      boardPoint: {
        x: -0.22,
        y: 3.48,
        z: BasketballCourtLayout.NORTH_BACKBOARD_Z - BasketballCourtLayout.BALL_RADIUS - 0.06,
      },
      rimTime: 32.72,
      rimPoint: BasketballCourtLayout.NORTH_RIM,
      floorTime: 33.35,
      floorPoint: { x: 0.18, y: BasketballCourtLayout.BALL_RADIUS, z: 12.15 },
      end: 34.0,
    },
    // Act 3b (34.0–41.0s): Navy pass -> right wing miss -> Sakuragi box-out defensive rebound
    {
      kind: "flight",
      start: 34.0,
      end: 35.6,
      from: { x: -1.95, y: 1.45, z: -7.1 },
      to: { x: 4.1, y: 1.55, z: -8.5 },
    },
    {
      kind: "flight",
      start: 35.6,
      end: 37.9,
      from: { x: 4.1, y: 1.55, z: -8.5 },
      to: { x: 0.0, y: 3.18, z: -12.2 },
    },
    {
      kind: "flight",
      start: 37.9,
      end: 39.2,
      from: { x: 0.0, y: 3.18, z: -12.3 },
      to: act3bSakHoldAt(39.2),
    },
    {
      kind: "held",
      start: 39.2,
      end: 41.0,
      centreAt: act3bSakHoldAt,
    },
    // Act 4a (41.0–46.0s): Miyagi chest pass -> Sakuragi open left elbow -> extra pass -> long miss
    {
      kind: "dribble",
      start: 41.0,
      end: 42.6,
      handAt: (t) => readRightHand(act4aMiy, Math.max(0, t - 41.0), { x: -2.2, y: 0.9, z: 8.3 }),
      bounces: 3,
      offset: { x: -0.16, y: 0, z: 0.18 },
    },
    {
      kind: "flight",
      start: 42.6,
      end: 43.35,
      from: act4aPassStart(),
      to: { x: 1.45, y: 1.55, z: 8.45 },
    },
    {
      kind: "flight",
      start: 43.35,
      end: 44.15,
      from: { x: 1.45, y: 1.55, z: 8.45 },
      to: { x: 4.1, y: 1.55, z: 8.15 },
    },
    {
      kind: "flight",
      start: 44.15,
      end: 45.35,
      from: { x: 4.1, y: 1.55, z: 8.15 },
      to: { x: 0.0, y: 3.34, z: 12.16 },
    },
    {
      kind: "flight",
      start: 45.35,
      end: 46.0,
      from: { x: 0.0, y: 3.34, z: 12.16 },
      to: { x: -2.1, y: 1.45, z: 10.0 },
    },
    // Act 4b (46.0–51.0s): Midcourt drain -> angled pass -> Miyagi clutch steal at 48.7s -> dribble to 6.2
    {
      kind: "rest",
      start: 46.0,
      end: 48.0,
      position: { x: 0.45, y: 0.85, z: -0.35 },
    },
    {
      kind: "flight",
      start: 48.0,
      end: 48.7,
      from: { x: 0.45, y: 0.85, z: -0.35 },
      to: act4bStealPoint(),
    },
    {
      kind: "dribble",
      start: 48.7,
      end: 51.0,
      handAt: (t) => readRightHand(act4bMiy, Math.max(0, t - 46.0), { x: -2.0, y: 0.9, z: 4.5 }),
      bounces: 5,
      offset: { x: -0.3, y: 0, z: 0.34 },
    },
    // Act 5 (51.0–66.0s): Decisive final possession 6.2 -> 0.3 -> 0.0 -> 60-59!
    {
      kind: "dribble",
      start: 51.0,
      end: 52.7,
      handAt: act5RightHandAt,
      bounces: 3,
      offset: { x: -0.16, y: 0, z: 0.18 },
    },
    {
      kind: "dribble",
      start: 52.7,
      end: 55.35,
      handAt: act5RightHandAt,
      bounces: 5,
      offset: { x: -0.14, y: 0, z: 0.2 },
    },
    {
      kind: "dribble",
      start: 55.35,
      end: 56.3,
      handAt: act5RightHandAt,
      bounces: 2,
      offset: { x: -0.02, y: 0, z: 0.24 },
    },
    {
      kind: "held",
      start: 56.3,
      end: 56.6,
      centreAt: act5GatherAt,
    },
    {
      kind: "held",
      start: 56.6,
      end: 56.9,
      centreAt: act5LayupHandAt,
    },
    {
      kind: "bankShot",
      hoop: "north",
      releaseTime: 56.9,
      releasePoint: act5ReleasePoint,
      boardTime: 57.55,
      boardPoint: {
        x: -0.18,
        y: 3.36,
        z: BasketballCourtLayout.NORTH_BACKBOARD_Z - BasketballCourtLayout.BALL_RADIUS - 0.02,
      },
      rimTime: 57.82,
      rimPoint: BasketballCourtLayout.NORTH_RIM,
      floorTime: 58.42,
      floorPoint: { x: 0.18, y: BasketballCourtLayout.BALL_RADIUS, z: 12.15 },
      end: DURATION_SECONDS,
    },
  ]);
}

/**
 * Build the staged 66.0-second 5-act gym scene for `right-here` (`《여기 있어》`).
 *
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-lost-lead Stages Act 1 (`0.0–14.0 s`, clock `0:52–0:38`, `56–57 -> 56–59`) across `acts.act1a`–`act1c` and shots `r01_south_rebound`, `r02_crowd_steal`, and `r03_fastbreak_layup`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b010 Stages (`0.0–4.5 s`, `0:52–0:47.5`, `r01_south_rebound`) the missed opponent jumper at the south hoop, Sakuragi (`#10`) rising above `#12` for the rebound, outlet chest pass to Miyagi (`#7`), and sprint upcourt.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b020 Stages (`4.5–9.0 s`, `0:47.5–0:43.0`, `r02_crowd_steal`) Miyagi driving right into the north half-court, Sakuragi crowding the right lane calling for the ball, and `#12` stepping in to intercept the forced pass at `0:44`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b030 Stages (`9.0–14.0 s`, `0:43.0–0:38`, `r03_fastbreak_layup`) `#12`'s outlet to `#6`, `#6`'s coast-to-coast fast-break bank layup at the south hoop with Miyagi and Sakuragi trailing, and the scoreboard flipping to `북산 56 0:38 59 상대` with clock stopped.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-timeout Stages Act 2 (`14.0–26.0 s`, `12.0 s` dead-clock `0:38` timeout) via `acts.act2` (`buildAct2Bench`) and shots `r04_timeout_signal` and `r05_bench_seated` with Coach, Referee, Sakuragi, and Miyagi on the 4-seat Buksan sideline bench.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b040 Stages (`14.0–17.0 s`, `r04_timeout_signal` -> `r05_bench_seated`) Coach forming the two-hand `timeoutT` signal, Referee whistling/signaling timeout, and Sakuragi slumping (`slump`) on the sideline bench.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b050 Stages (`17.0–23.5 s`, `r05_bench_seated`) Miyagi approaching and taking the adjacent bench seat (`AutoMovieMotionHumanSeatedTransitions`), pointing to the open weak-side court (`pointCourt`), showing open palms (`openPalms`), and Sakuragi answering with open palms and a firm nod (`nod`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b060 Stages (`23.5–26.0 s`, `r05_bench_seated`) Referee waving teams back onto the court while Sakuragi and Miyagi rise cleanly off the bench together with the clock still holding `0:38`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-two-back Stages Act 3a (`26.0–34.0 s`, clock `0:38–0:30`, `56–59 -> 58–59`) via `acts.act3a` and shot `r06_putback_score`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b070 Stages (`26.0–30.5 s`, `0:38–0:33.5`, `r06_putback_score`) the inbound restart, Miyagi's kick-out to the open left-wing Buksan shooter, `#12` turning toward the shot, and Sakuragi slipping inside `#12` for rebounding position.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b080 Stages (`30.5–34.0 s`, `0:33.5–0:30`, `r06_putback_score`) the rim miss, Sakuragi's offensive rebound and second-jump bank putback at the north hoop, scoreboard update to `58–59` (`0:30`), and immediate transition back on defense.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-a-stop Stages Act 3b (`34.0–41.0 s`, clock `0:28–0:21` after the 2-second possession-transition cut) via `acts.act3b` and shot `r07_boxout_stop`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b090 Stages (`34.0–41.0 s`, `0:28–0:21`, `r07_boxout_stop`) `#6` swinging to the wing, Miyagi pointing behind Sakuragi toward `#12`, Sakuragi dropping into a low wide `boxOut` sealing `#12` off the glass, and securing the two-hand defensive rebound at `0:21`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-return-pass Stages Act 4a (`41.0–46.0 s`, clock `0:21–0:16`) via `acts.act4a` and shot `r08_extra_pass`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b100 Stages (`41.0–46.0 s`, `0:21–0:16`, `r08_extra_pass`) Sakuragi cutting to the open left elbow with `openHands`, catching Miyagi's crisp chest pass, drawing `#12`'s closeout, and making the unselfish extra pass to the open left-wing teammate whose jumper rebounds to `#6` (`0:16`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-steal Stages Act 4b (`46.0–51.0 s`, clock `11.2–6.2` after the 4.8-second possession-transition cut) via `acts.act4b` and shot `r09_clutch_steal`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b110 Stages (`46.0–51.0 s`, `11.2–6.2`, `r09_clutch_steal`) Sakuragi denying `#12` at the high post (`10.0`), `#12` popping toward the sideline, Miyagi jumping the passing lane for the clutch steal (`8.5` at `48.7 s`), and sprinting into the north frontcourt as the clock reaches `6.2` (`51.0 s`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-last-possession Stages Act 5 (`51.0–66.0 s`, clock `6.2 -> 0.3 -> 0.0 -> 60–59`) via `acts.act5` (`buildAct5Climax`) and shots `r10_open_climax` through `r15_high_five`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b120 Stages (`51.0–53.4 s`, `6.2–3.8`, `r10_open_climax` & `r11_crowd_habit`) the `58–59` (`6.2`) setup where Sakuragi briefly repeats his Act 1 lane-crowding call before spotting `#12`'s planted help foot.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b130 Stages (`53.4–55.8 s`, `3.8–1.4`, `r12_tactical_cut`) Sakuragi cutting behind `#12` to the open left weak block with `openHands`, pulling `#12` left off the lane, and Miyagi exploding past `#6` and `#12` down the vacated right lane.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b140 Stages (`55.8–58.5 s`, `1.4–0.0`, `r13_buzzer_layup` & `r14_swish_60_59`) Miyagi's gather, `layupJump` + `layupArmOverlay`, `0.3` finger-roll release (`56.9 s`), `0.0` red backboard buzzer LED flash (`57.2 s`), backboard kiss (`57.55 s`), net swish (`57.82 s`), and floor touch (`58.42 s`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b150 Stages (`58.5–66.0 s`, `r14_swish_60_59` & `r15_high_five`) Miyagi's landing, Buksan bench/perimeter celebration, `60–59` (`0.0`) scoreboard update, walk-up under the rim, and Miyagi and Sakuragi's synchronized under-rim `highFive`.
 * @evidence contracts/development/implementation.md#principled-implementation Instantiates all 12 actors (`Miyagi`, `Sakuragi`, `OnBallDefender`, `HelpDefender`, 6 `Players`, `Coach`, `Referee`) plus `Gym`, `GymDaylight`, `Scoreboard`, `Ball`, and `CourtCamera`, prepares all 9 act performances once, builds the continuous multi-act `BasketballBallFlight` timeline and `scoreAndClockAt` HUD mapping, wires 15 hard-cut shots via `AutoMovieEngineEditorial` with explicit possession-cut discontinuities in `inspectionChecks`, exposes `auditAllActs`, and resets to `t = 0`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares all 9 act performances, pose readers, ball timeline, and editorial tables once at scene creation so each `seek`/`seekShot` runs in `O(actors + acts + shots)` time with no hidden caches and frees every GPU handle deterministically in `dispose()`.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes all 7 sections (`#s010-lost-lead` through `#s010-last-possession`) and all 15 beats (`#s010-b010`–`#s010-b150`) with exact 1:1 game clocks, explicit possession-skip cuts (`0:30->0:28` and `0:16->11.2`), silent delivery (`audio.required: false`), and visual-only cues (backboard red LED, T-signal, bench open palms, and under-rim high-five; spoken lines are intentionally omitted in silent 3D per `PROJECT.md`).
 * @evidence contracts/development/composition.md#composition-only Composes exclusively from accepted entities, basketball laws (`BasketballBallFlight`, `BasketballCourtLayout`, `BasketballMotionTemplates`), and installed `@automovie/motions` (`Chain`, `Everyday`, `Gait`, `Locomotion`, `SeatedTransitions`, `VerdictInspection`), `@automovie/engine`, and `@automovie/render` operators.
 * @evidence contracts/development/composition.md#living-scene Assigns purposeful actions, defensive positioning, bench seating/gestures, officiating/coaching signals, and celebration responses to all 12 participants throughout `[0, 66.0] s` across 15 shots (`r01`–`r15`), with every act's motion timing grounded in `docs/research/basketball/last-possession.md`.
 */
export async function createRightHereGymScene(): Promise<
  IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource> & {
    readonly auditAllActs: () => {
      readonly actId: string;
      readonly findings: ReturnType<typeof AutoMovieMotionHumanVerdictInspection.read>["findings"];
    }[];
  }
> {
  const scene: THREE.Scene = new THREE.Scene();
  scene.name = "scene.rightHere";
  scene.background = new THREE.Color(0xdbe5ef);

  const gym: Gym = new Gym();
  const daylight: GymDaylight = new GymDaylight();
  const scoreboard: Scoreboard = new Scoreboard();
  const ball: Ball = new Ball("prop.ball");
  const miyagi: Miyagi = new Miyagi("cast.miyagi");
  const sakuragi: Sakuragi = new Sakuragi("cast.sakuragi");
  const onBall: OnBallDefender = new OnBallDefender("cast.onBallDefender");
  const helpDef: HelpDefender = new HelpDefender("cast.helpDefender");
  const coach: Coach = new Coach("cast.coach");
  const referee: Referee = new Referee("cast.referee");
  const perimeter: Players = new Players();
  const courtCamera: CourtCamera = new CourtCamera(SHOTS);

  const allRigs: readonly BasketballPolygonRig.IActorRig[] = [
    miyagi.rig,
    sakuragi.rig,
    onBall.rig,
    helpDef.rig,
    ...perimeter.all,
    coach.rig,
    referee.rig,
  ];

  scene.add(
    gym.object,
    daylight.object,
    scoreboard.object,
    ball.object,
    ...allRigs.map((r) => r.root),
  );

  const acts = {
    act1a: buildAct1a(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act1b: buildAct1b(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act1c: buildAct1c(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act2: buildAct2Bench(gym, miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act3a: buildAct3a(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act3b: buildAct3b(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act4a: buildAct4a(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act4b: buildAct4b(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
    act5: buildAct5Climax(miyagi.rig, sakuragi.rig, onBall.rig, helpDef.rig, perimeter, coach.rig, referee.rig),
  } as const;

  const actList: readonly IActEntry[] = [
    acts.act1a,
    acts.act1b,
    acts.act1c,
    acts.act2,
    acts.act3a,
    acts.act3b,
    acts.act4a,
    acts.act4b,
    acts.act5,
  ];

  function actFor(t: number): IActEntry {
    for (let i = actList.length - 1; i >= 0; i -= 1) {
      if (t >= actList[i]!.start) return actList[i]!;
    }
    return actList[0]!;
  }

  const ballAt = buildBallTimeline(acts, miyagi.rig.id, sakuragi.rig.id, onBall.rig.id);

  const { sequence, timeline, shots } = buildEditorial(
    "right-here",
    "여기 있어",
    SHOTS,
  );

  const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
    audio: { path: null, required: false },
  };

  const optics = (): IAutoMovieFilmOptics => ({
    ev100: -0.263,
    toneMapping: "none",
  });

  function placeWorld(seconds: number): void {
    const t: number = Math.min(DURATION_SECONDS, Math.max(0, seconds));
    const act: IActEntry = actFor(t);
    const localT: number = Math.max(0, t - act.start);

    for (const entry of act.poseReaders) {
      entry.rig.applyPose(entry.readPose(localT));
    }

    const ballSample: BasketballBallFlight.IBallSample = ballAt(t);
    ball.place(ballSample);

    const hud = scoreAndClockAt(t);
    gym.setBuzzerLit(hud.buzzerLit);
    gym.setNetSwish(ballSample.northNetSwish, ballSample.southNetSwish);
    scoreboard.update({
      quarter: "4쿼터",
      buksanScore: hud.buksanScore,
      opponentScore: hud.opponentScore,
      clockText: hud.clockText,
      buzzerLit: hud.buzzerLit,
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
    benchClose: (): IAutoMovieRenderDrawView => ({
      position: { x: 4.7, y: 1.38, z: 3.15 },
      target: { x: 8.45, y: 0.95, z: 3.35 },
    }),
    northTactical: (): IAutoMovieRenderDrawView => ({
      position: { x: 0, y: 7.5, z: 4.5 },
      target: { x: 0, y: 0.8, z: 10.8 },
    }),
    southTactical: (): IAutoMovieRenderDrawView => ({
      position: { x: 0, y: 7.5, z: -4.5 },
      target: { x: 0, y: 0.8, z: -10.8 },
    }),
  };

  const benchObj: THREE.Object3D | undefined =
    gym.object.getObjectByName("gym.bench.buksan") ?? undefined;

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
                    anchor: BasketballCourtLayout.BUKSAN_BENCH_TRANSFORM.position,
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
          paths: ["prop.ball", "cast.miyagi"],
          maxDistance: 0.05,
          maxAngle: Math.PI,
          windows: [
            {
              from: 56.6,
              to: 56.9,
              hand: miyagi.rig.root,
              prop: ball.object,
              expected: {
                type: "sampled",
                sample: (t: number): IAutoMovieRigidTransform => {
                  const pos = ballAt(t).position;
                  return {
                    position: pos,
                    rotation: { x: 0, y: 0, z: 0, w: 1 },
                  };
                },
              },
            },
          ],
        },
      ],
      continuity: {
        sequence,
        timeline,
        discontinuities: [
          { shot: "r02_crowd_steal", at: 0, reason: "hard-cut-halfcourt-transition" },
          { shot: "r03_fastbreak_layup", at: 0, reason: "hard-cut-fastbreak-transition" },
          { shot: "r04_timeout_signal", at: 0, reason: "hard-cut-timeout-bench" },
          { shot: "r06_putback_score", at: 0, reason: "hard-cut-post-timeout-possession" },
          { shot: "r07_boxout_stop", at: 0, reason: "hard-cut-2s-possession-skip" },
          { shot: "r08_extra_pass", at: 0, reason: "hard-cut-offense-transition" },
          { shot: "r09_clutch_steal", at: 0, reason: "hard-cut-4.8s-possession-skip" },
          { shot: "r10_open_climax", at: 0, reason: "hard-cut-final-possession-6.2" },
        ],
        tracks: [
          {
            key: "ball.continuity",
            required: true,
            path: "prop.ball",
            paths: ["prop.ball"],
            observe: (shotId: string, localSeconds: number) => {
              const shot = SHOTS.find((s) => s.id === shotId);
              if (shot === undefined) return null;
              const t: number = shot.start + localSeconds;
              const b = ballAt(t);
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

  function auditAllActs(): {
    readonly actId: string;
    readonly findings: ReturnType<typeof AutoMovieMotionHumanVerdictInspection.read>["findings"];
  }[] {
    return actList.map((act) => {
      const packet = AutoMovieMotionHumanVerdictInspection.read({
        performance: act.performance,
        paths: act.paths,
        start: 0,
        end: act.end - act.start,
      });
      return { actId: act.id, findings: packet.findings };
    });
  }

  seek(0);

  return {
    scene,
    camera: courtCamera.camera,
    playback: { sequence, timeline, shots },
    delivery,
    optics,
    views,
    inspectionChecks,
    humanPerformance: (): IAutoMovieMotionHumanVerdicts.ISource => ({
      performance: acts.act5.performance,
      paths: acts.act5.paths,
      start: 0,
      end: ACTS.act5.end - ACTS.act5.start,
    }),
    auditAllActs,
    seek,
    seekShot,
    dispose: (): void => {
      gym.dispose();
      daylight.dispose();
      scoreboard.dispose();
      ball.dispose();
      for (const r of allRigs) r.dispose();
    },
  };
}

/** Staged 66.0-second 5-act basketball short for `right-here` (`《여기 있어》`). */
export const RightHereGymScene = {
  DURATION_SECONDS,
  FPS,
  ACTS,
  SHOTS,
  scoreAndClockAt,
  create: createRightHereGymScene,
} as const;
