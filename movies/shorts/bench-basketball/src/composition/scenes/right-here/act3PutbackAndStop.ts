import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanCourt as Court,
  AutoMovieMotionHumanEveryday as Everyday,
  AutoMovieMotionHumanGait as Gait,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";
import * as THREE from "three";

import { GAME_BALL_ID } from "../../../entities/basketballBall";
import type {
  BasketballCastId,
  IBasketballSubject,
} from "../../../entities/players";
import { COURT_GEOMETRY, COURT_TARGETS } from "../../../laws/courtLayout";
import {
  createRightHereBallProp,
  evaluateBallisticFlight,
  evaluateMadeShotPostKiss,
  RIGHT_HERE_PRE_ROLL_SECONDS,
  type IRightHerePreparedAct,
  yawToward,
} from "./rightHereLayout";

const TRAINED = { type: "level", level: "trained" } as const;
const ELITE = { type: "level", level: "elite" } as const;

function benchPerformers(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IAutoMovieMotionHumanPerformer[] {
  return [
    { subject: "coach", body: subjects.coach.body, at: { x: 7.72, y: 0, z: -0.45 }, yaw: -95, proficiency: TRAINED },
    { subject: "bench-1", body: subjects["bench-1"].body, at: { x: 7.82, y: 0, z: 0.75 }, yaw: -102, proficiency: TRAINED },
    { subject: "bench-2", body: subjects["bench-2"].body, at: { x: 7.82, y: 0, z: 1.85 }, yaw: -108, proficiency: TRAINED },
    { subject: "bench-3", body: subjects["bench-3"].body, at: { x: 7.82, y: 0, z: 2.95 }, yaw: -115, proficiency: TRAINED },
  ];
}

function benchCheerNodes(holdFirst: number, cheerAtEnd: boolean) {
  return (["coach", "bench-1", "bench-2", "bench-3"] as const).map((id, idx) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: holdFirst + idx * 0.12,
          at: COURT_TARGETS.rimCenter,
          depth: 0.1,
          pitch: 17,
          relax: 0,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params: cheerAtEnd
          ? idx % 2 === 0
            ? { kind: "cheer", count: 3, hold: 1.2, effort: { time: 0.5, weight: 0.6, flow: 0.4 } }
            : { kind: "fistPump", hand: "right", count: 3, hold: 1.2, effort: { time: 0.5, weight: 0.65, flow: 0.4 } }
          : { kind: "clap", count: 3, hold: 1.2, effort: { time: 0.55, weight: 0.5, flow: 0.4 } },
      }).node,
  );
}

/**
 * **Act 3a (`26.0–34.0 s`, 8.0 s, clock `0:38 -> 0:30`, `56–59 -> 58–59`)**:
 * - `26.0–30.5 s` (`s010-b070`): Miyagi drives right drawing defenders, kicks out crisp `Court.chestPass`
 *   to wide-open `shohoku-11` on the left wing -> `shohoku-11` immediately fires `Court.jumpShot`!
 *   #12 turns chest/feet toward shooter -> Sakuragi on right block reads #12's turned feet and explodes
 *   inside between #12 and the rim!
 * - `30.5–34.0 s` (`s010-b080`): Shot bangs off front rim -> Sakuragi explodes high (`Court.rebound`)
 *   grabbing the offensive rebound at peak, lands elastically, and immediately rockets back up on a
 *   second jump (`Court.rebound` / explosive putback leap) banking the ball off glass into the net (`32.7 s`)!
 *   Scoreboard flips `58–59` (`0:30`) and Shohoku sprints back on defense!
 */
export function prepareAct3aPutback(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pMiyagiPre = { x: -3.55, y: 0, z: -1.1 };
  const pMiyagiKick = { x: -2.15, y: 0, z: 2.05 };
  const pDef6Open = { x: -2.85, y: 0, z: -0.4 };

  const pSh11 = { x: 3.65, y: 0, z: 2.35 }; // Left wing shooter!
  const pOpp9 = { x: 2.55, y: 0, z: 2.95 }; // Late closeout on shohoku-11

  const pSakStart = { x: -1.65, y: 0, z: 4.15 }; // Right block watching #12's feet!
  const pSakInside = { x: -0.35, y: 0, z: 4.65 }; // Explosive inside seal between #12 and rim!

  const pDef12Start = { x: 0.42, y: 0, z: 3.72 }; // Paint help defender turns toward shooter!
  const pDef12Turned = { x: 0.85, y: 0, z: 3.55 };

  const frontRimTarget: IAutoMovieVector3 = {
    x: 0.02,
    y: COURT_TARGETS.rimCenter.y + 0.05,
    z: COURT_TARGETS.rimCenter.z - 0.16,
  };
  const putbackGlassTarget: IAutoMovieVector3 = {
    x: -0.1,
    y: 3.36,
    z: COURT_GEOMETRY.backboardZ - 0.13,
  };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiPre, yaw: yawToward(pMiyagiPre, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Open, yaw: yawToward(pDef6Open, pMiyagiPre), proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: pSh11, yaw: yawToward(pSh11, pMiyagiKick), proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: pOpp9, yaw: yawToward(pOpp9, pSh11), proficiency: TRAINED },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStart, yaw: yawToward(pSakStart, pDef12Start), proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Start, yaw: yawToward(pDef12Start, pMiyagiKick), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: 0.75, y: 0, z: -1.6 }, yaw: 10, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: 0.65, y: 0, z: -0.5 }, yaw: 170, proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: { x: -4.65, y: 0, z: 0.65 }, yaw: 50, proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: { x: -3.75, y: 0, z: 1.35 }, yaw: -130, proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pMiyagiPre.x - 0.2, y: 0.96, z: pMiyagiPre.z + 0.2 },
      { subject: "miyagi", side: "right" },
    ),
  ];

  // Miyagi attacks right wing dribbling, kicks out to `shohoku-11` (`F ≈ 28.0 s`), then sprints back on defense after putback!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "walk",
      anchor: "miyagi-3a-drive",
      template: Gait.walk,
      params: { to: pMiyagiKick, pace: "fast", face: yawToward(pMiyagiKick, pSh11) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 5,
          period: 0.39,
          contact: 0.13,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "ballSport",
      anchor: "miyagi-kickout",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pSh11.x, y: 1.28, z: pSh11.z },
        flightDuration: 0.52,
        manner: { pace: 1.3 },
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 3.1, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -2.4, y: 0, z: -2.8 }, pace: "sprint" },
    });

  // `shohoku-11` catches Miyagi's kickout (`Court.stageCatch`) and immediately rises for left-wing `Court.jumpShot`!
  const sh11Chain = AutoMovieMotionHumanChain.subject("shohoku-11")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.35, at: pMiyagiKick, depth: 0.105, pitch: 17, relax: 0 },
    })
    .play({
      name: "stageCatch",
      anchor: "sh11-catch",
      template: Court.stageCatch,
      params: {
        partner: "miyagi-kickout",
        ball: GAME_BALL_ID,
        hands: ["left", "right"],
        intercept: 0.52,
      },
      catching: { prop: GAME_BALL_ID, hands: ["left", "right"] },
    })
    .until({ type: "event", event: "secured" })
    .play({
      name: "walk",
      template: Gait.walk,
      params: {
        to: { x: pSh11.x - 0.12, y: 0, z: pSh11.z + 0.12 },
        pace: "fast",
        face: yawToward(pSh11, COURT_TARGETS.rimCenter),
      },
    })
    .play({
      name: "jumpShot",
      anchor: "sh11-wing-shot",
      template: Court.jumpShot,
      params: {
        prop: GAME_BALL_ID,
        at: frontRimTarget,
        hand: "right",
        apex: 0.34,
        flightDuration: 0.85,
        recover: 0.28,
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.6, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 16, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: 3.1, y: 0, z: -2.2 }, pace: "run" },
    });

  // #12 turns his chest and sneakers toward the left-wing shooter (`shohoku-11`) — exposing his back/inside seam!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 3.3, at: pMiyagiKick, depth: 0.11, pitch: 19, relax: 0 },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pDef12Turned, pace: "fast", face: yawToward(pDef12Turned, pSh11) },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.65, at: COURT_TARGETS.rimCenter, depth: 0.11, pitch: 18, relax: 0 },
    })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: COURT_TARGETS.rimCenter, manner: { pace: 1.25 } },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "slump", hold: 2.0 },
    });

  // Sakuragi reads #12 turning his feet, explodes inside between #12 and the rim,
  // synchronized right onto `sh11-wing-shot` release so his rebound grabs the rim bounce at peak (~30.8 s)
  // and his immediate second leap banks the putback cleanly off the glass (~32.2 s)!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.8, at: pDef12Start, depth: 0.11, pitch: 19, relax: 0 },
    })
    .play({
      name: "run",
      anchor: "sakuragi-inside-cut",
      template: Gait.run,
      params: { to: pSakInside, pace: "sprint", face: yawToward(pSakInside, COURT_TARGETS.rimCenter) },
    })
    .sync({ of: "sh11-wing-shot", event: "release", align: "arrive", offset: 0.35 })
    // First explosive leap: grabs offensive rebound right off the front-rim bounce!
    .play({
      name: "rebound",
      anchor: "sakuragi-off-rebound",
      template: Court.rebound,
      params: {
        at: { x: pSakInside.x, y: 2.52, z: pSakInside.z + 0.18 },
        apex: 0.46,
        push: 0.24,
        recover: 0.2,
      },
    })
    // Second immediate explosive putback jump: banks ball high off the glass!
    .play({
      name: "rebound",
      anchor: "sakuragi-putback-jump",
      template: Court.rebound,
      params: {
        at: putbackGlassTarget,
        apex: 0.48,
        push: 0.2,
        recover: 0.22,
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -0.6, y: 0, z: -1.8 }, pace: "sprint" },
    });

  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "guard",
      template: Court.guard,
      params: {
        opponent: "miyagi",
        protect: COURT_TARGETS.rimCenter,
        gap: 0.96,
        bias: 0.25,
        seconds: 7.4,
        reactionLag: 0.16,
        contest: "left",
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.2, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  const opp9Chain = AutoMovieMotionHumanChain.subject("opp-9")
    .play({
      name: "guard",
      template: Court.guard,
      params: {
        opponent: "shohoku-11",
        protect: COURT_TARGETS.rimCenter,
        gap: 1.15,
        seconds: 4.5,
        reactionLag: 0.2,
        contest: "right",
      },
    })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: pSh11, manner: { pace: 1.3 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 3.5, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  const makeRolePlayer = (id: BasketballCastId, to: IAutoMovieVector3) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 4.5, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 } })
      .play({ name: "walk", template: Gait.walk, params: { to, pace: "normal", face: yawToward(to, COURT_TARGETS.rimCenter) } })
      .play({ name: "ready", template: Court.ready, params: { hold: 3.2, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act3a-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        miyagiChain.node,
        sh11Chain.node,
        def12Chain.node,
        sakuragiChain.node,
        def6Chain.node,
        opp9Chain.node,
        makeRolePlayer("shohoku-4", { x: 1.4, y: 0, z: -0.9 }),
        makeRolePlayer("opp-15", { x: 1.2, y: 0, z: 0.2 }),
        makeRolePlayer("shohoku-14", { x: -4.2, y: 0, z: 1.8 }),
        makeRolePlayer("opp-8", { x: -3.2, y: 0, z: 2.3 }),
        ...benchCheerNodes(7.2, true),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);

  const shotSeg = performance.segments("shohoku-11").find((s) => s.name === "jumpShot");
  const shotRelEv = shotSeg?.motion.events.find((e) => e.name === "release");
  const shotReleasePerf =
    shotSeg !== undefined && shotRelEv !== undefined
      ? shotSeg.offset + shotRelEv.time
      : preRoll + 4.0;
  const rimBouncePerf = shotReleasePerf + 0.85;

  const sakRebounds = performance.segments("sakuragi").filter((s) => s.name === "rebound");
  const offRebSeg = sakRebounds[0];
  const putbackSeg = sakRebounds[1];
  const offGrabPerf =
    offRebSeg !== undefined
      ? offRebSeg.offset + (offRebSeg.motion.events.find((e) => e.name === "grab")?.time ?? 0.42)
      : preRoll + 5.4;
  const putbackReleasePerf =
    putbackSeg !== undefined
      ? putbackSeg.offset + (putbackSeg.motion.events.find((e) => e.name === "grab")?.time ?? 0.38)
      : preRoll + 6.2;
  const putbackKissPerf = putbackReleasePerf + 0.26;
  const putbackKissFilmAt = 26.0 + (putbackKissPerf - preRoll);

  const sakBones = performance.bones("sakuragi");
  const handMid = (perfT: number): IAutoMovieVector3 => {
    const b = sakBones(perfT);
    const l = b[19]?.worldPosition ?? { x: -0.35, y: 2.2, z: 4.7 };
    const r = b[39]?.worldPosition ?? { x: -0.35, y: 2.2, z: 4.7 };
    return { x: (l.x + r.x) * 0.5, y: (l.y + r.y) * 0.5, z: (l.z + r.z) * 0.5 };
  };

  const kissFrame: IAutoMovieRigidTransform = {
    position: putbackGlassTarget,
    rotation: { x: 0, y: 0, z: 0, w: 1 },
  };

  return {
    id: "act3a-putback",
    start: 26.0,
    end: 34.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(8.0, filmSeconds - 26.0));
      const perfT = preRoll + local;
      if (perfT <= rimBouncePerf) {
        return propReader(perfT);
      }
      if (perfT <= offGrabPerf) {
        return evaluateBallisticFlight(
          frontRimTarget,
          handMid(offGrabPerf),
          perfT - rimBouncePerf,
          Math.max(0.22, offGrabPerf - rimBouncePerf),
        );
      }
      if (perfT <= putbackReleasePerf) {
        return { position: handMid(perfT), rotation: { x: 0, y: 0, z: 0, w: 1 } };
      }
      if (perfT <= putbackKissPerf) {
        return evaluateBallisticFlight(
          handMid(putbackReleasePerf),
          putbackGlassTarget,
          perfT - putbackReleasePerf,
          0.26,
          new THREE.Vector3(1, 0, 0),
          -10.0,
        );
      }
      return evaluateMadeShotPostKiss(filmSeconds, kissFrame, putbackKissFilmAt, -0.45, -0.35);
    },
  };
}

/**
 * **Act 3b (`34.0–41.0 s`, 7.0 s, clock `0:28 -> 0:21`, `58–59`)**:
 * Opponent #6 pushes up court and passes to right-wing `opp-8`. Inside the paint, wide-shouldered #12
 * sneaks behind Sakuragi for rebounding position -> Miyagi points sharply (`Everyday.pointAt`, "사쿠라기, 뒤!") ->
 * Sakuragi drops into a low, wide textbook `Court.boxOut` (`depth: 0.145, pitch: 22`) sealing #12 cleanly behind him ->
 * `opp-8` misses jump shot off rim -> Sakuragi leaps cleanly (`Court.rebound`) to snatch defensive board (`0:21`)!
 */
export function prepareAct3bBoxOutStop(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pDef6Pre = { x: 0.6, y: 0, z: -2.4 };
  const pDef6Pass = { x: 0.35, y: 0, z: 0.55 };
  const pMiyagiGuard = { x: 0.2, y: 0, z: 1.55 };

  const pOpp8 = { x: -3.55, y: 0, z: 2.05 }; // Right-wing opponent shooter!
  const pSh14 = { x: -2.65, y: 0, z: 2.75 }; // Shohoku defender closing out on opp-8!

  const pSakStart = { x: 0.15, y: 0, z: 4.35 }; // Paint rebound position!
  const pSakSeal = { x: 0.25, y: 0, z: 4.42 };
  const pDef12Pre = { x: 1.15, y: 0, z: 3.15 }; // Sneaks into paint behind Sakuragi!
  const pDef12Push = { x: 0.45, y: 0, z: 3.55 }; // Pushes right behind Sakuragi's wide box-out!

  const rimMissTarget: IAutoMovieVector3 = {
    x: 0.08,
    y: COURT_TARGETS.rimCenter.y + 0.06,
    z: COURT_TARGETS.rimCenter.z - 0.12,
  };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Pre, yaw: yawToward(pDef6Pre, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiGuard, yaw: yawToward(pMiyagiGuard, pDef6Pre), proficiency: ELITE },
    { subject: "opp-8", body: subjects["opp-8"].body, at: pOpp8, yaw: yawToward(pOpp8, pDef6Pass), proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: pSh14, yaw: yawToward(pSh14, pOpp8), proficiency: TRAINED },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStart, yaw: yawToward(pSakStart, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Pre, yaw: yawToward(pDef12Pre, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: 2.15, y: 0, z: 3.45 }, yaw: -45, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: 2.85, y: 0, z: 2.45 }, yaw: -25, proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: { x: 4.1, y: 0, z: 1.55 }, yaw: -60, proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: { x: 4.85, y: 0, z: 0.75 }, yaw: -45, proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pDef6Pre.x - 0.2, y: 0.96, z: pDef6Pre.z + 0.2 },
      { subject: "defender-6", side: "right" },
    ),
  ];

  // #6 dribbles up top and dishes crisp pass to right-wing `opp-8`!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "walk",
      anchor: "def6-3b-bringup",
      template: Gait.walk,
      params: { to: pDef6Pass, pace: "fast", face: yawToward(pDef6Pass, pOpp8) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 4,
          period: 0.4,
          contact: 0.13,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "ballSport",
      anchor: "def6-wing-pass",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pOpp8.x, y: 1.25, z: pOpp8.z },
        flightDuration: 0.45,
        manner: { pace: 1.25 },
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 4.5, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  // `opp-8` catches and fires contested wing jump shot (`F ≈ 38.0 s`)!
  const opp8Chain = AutoMovieMotionHumanChain.subject("opp-8")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.1, at: pDef6Pass, depth: 0.105, pitch: 17, relax: 0 },
    })
    .play({
      name: "stageCatch",
      anchor: "opp8-catch",
      template: Court.stageCatch,
      params: {
        partner: "def6-wing-pass",
        ball: GAME_BALL_ID,
        hands: ["left", "right"],
        intercept: 0.45,
      },
      catching: { prop: GAME_BALL_ID, hands: ["left", "right"] },
    })
    .until({ type: "event", event: "secured" })
    .play({
      name: "walk",
      template: Gait.walk,
      params: {
        to: { x: pOpp8.x + 0.12, y: 0, z: pOpp8.z + 0.12 },
        pace: "fast",
        face: yawToward(pOpp8, COURT_TARGETS.rimCenter),
      },
    })
    .play({
      name: "jumpShot",
      anchor: "opp8-shot",
      template: Court.jumpShot,
      params: {
        prop: GAME_BALL_ID,
        at: rimMissTarget,
        hand: "right",
        apex: 0.34,
        flightDuration: 0.85,
        recover: 0.28,
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.5, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  // Miyagi guards #6 tightly, then sharply points at #12 creeping behind Sakuragi ("사쿠라기, 뒤!")!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "guard",
      template: Court.guard,
      params: {
        opponent: "defender-6",
        protect: COURT_TARGETS.rimCenter,
        gap: 0.98,
        seconds: 3.1,
        reactionLag: 0.15,
        contest: "left",
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 0.45, at: pDef12Push, depth: 0.1, pitch: 17, relax: 0 },
    })
    .over((ov) =>
      ov.play({
        name: "pointAt",
        anchor: "miyagi-point-behind",
        template: Everyday.pointAt,
        params: {
          side: "right",
          target: {
            type: "world",
            transform: {
              position: { x: pDef12Push.x, y: 1.35, z: pDef12Push.z },
              rotation: { x: 0, y: 0, z: 0, w: 1 },
            },
          },
          approach: 0.32,
          recovery: 0.35,
        },
      }),
    )
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 3.6, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 },
    });

  // #12 creeps behind Sakuragi trying to crash the paint, gets sealed behind Sakuragi's textbook box-out!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.0, at: COURT_TARGETS.rimCenter, depth: 0.11, pitch: 19, relax: 0 },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pDef12Push, pace: "fast", face: yawToward(pDef12Push, COURT_TARGETS.rimCenter) },
    })
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 2.55, at: COURT_TARGETS.rimCenter, depth: 0.125, pitch: 20, relax: 0 },
    })
    .play({
      name: "rebound",
      template: Court.rebound,
      params: {
        at: { x: pDef12Push.x, y: 2.2, z: pDef12Push.z + 0.3 },
        apex: 0.3,
        push: 0.32,
        recover: 0.3,
      },
    });

  // Sakuragi sees Miyagi's sharp point -> drops into DEEP, WIDE textbook `Court.boxOut` sealing #12 ->
  // explodes up (`Court.rebound`) to snatch the clean two-hand defensive rebound!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.55, at: pOpp8, depth: 0.105, pitch: 18, relax: 0 },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pSakSeal, pace: "fast", face: yawToward(pSakSeal, COURT_TARGETS.rimCenter) },
    })
    // Textbook wide-bar-arm low box-out sealing #12 behind him (`depth: 0.145, pitch: 22`)!
    .play({
      name: "boxOut",
      anchor: "sakuragi-textbook-boxout",
      template: Court.boxOut,
      params: { hold: 1.75, at: COURT_TARGETS.rimCenter, depth: 0.145, pitch: 22, relax: 0 },
    })
    .play({
      name: "rebound",
      anchor: "sakuragi-def-rebound",
      template: Court.rebound,
      params: {
        at: { x: pSakSeal.x, y: 2.48, z: pSakSeal.z + 0.15 },
        apex: 0.45,
        push: 0.24,
        recover: 0.28,
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.5, at: pMiyagiGuard, depth: 0.105, pitch: 17, relax: 0 },
    });

  const sh14Chain = AutoMovieMotionHumanChain.subject("shohoku-14")
    .play({
      name: "guard",
      template: Court.guard,
      params: { opponent: "opp-8", protect: COURT_TARGETS.rimCenter, gap: 1.05, seconds: 4.2, reactionLag: 0.18, contest: "left" },
    })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: pOpp8, manner: { pace: 1.3 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.8, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  const makeReadyHolder = (id: BasketballCastId) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 8.5, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act3b-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        def6Chain.node,
        opp8Chain.node,
        miyagiChain.node,
        def12Chain.node,
        sakuragiChain.node,
        sh14Chain.node,
        makeReadyHolder("shohoku-4"),
        makeReadyHolder("opp-15"),
        makeReadyHolder("shohoku-11"),
        makeReadyHolder("opp-9"),
        ...benchCheerNodes(5.5, false),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);
  const shotSeg = performance.segments("opp-8").find((s) => s.name === "jumpShot");
  const shotRelEv = shotSeg?.motion.events.find((e) => e.name === "release");
  const shotRelPerf =
    shotSeg !== undefined && shotRelEv !== undefined
      ? shotSeg.offset + shotRelEv.time
      : preRoll + 4.0;
  const rimHitPerf = shotRelPerf + 0.85;

  const rebSeg = performance.segments("sakuragi").find((s) => s.name === "rebound");
  const grabPerf =
    rebSeg !== undefined
      ? rebSeg.offset + (rebSeg.motion.events.find((e) => e.name === "grab")?.time ?? 0.42)
      : preRoll + 5.75;

  const sakBones = performance.bones("sakuragi");
  const sakHandMid = (perfT: number): IAutoMovieVector3 => {
    const b = sakBones(perfT);
    const l = b[19]?.worldPosition ?? { x: 0.25, y: 2.2, z: 4.5 };
    const r = b[39]?.worldPosition ?? { x: 0.25, y: 2.2, z: 4.5 };
    return { x: (l.x + r.x) * 0.5, y: (l.y + r.y) * 0.5, z: (l.z + r.z) * 0.5 };
  };

  return {
    id: "act3b-boxout-stop",
    start: 34.0,
    end: 41.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(7.0, filmSeconds - 34.0));
      const perfT = preRoll + local;
      if (perfT <= rimHitPerf) {
        return propReader(perfT);
      }
      if (perfT <= grabPerf) {
        return evaluateBallisticFlight(
          rimMissTarget,
          sakHandMid(grabPerf),
          perfT - rimHitPerf,
          Math.max(0.25, grabPerf - rimHitPerf),
        );
      }
      return { position: sakHandMid(perfT), rotation: { x: 0, y: 0, z: 0, w: 1 } };
    },
  };
}
