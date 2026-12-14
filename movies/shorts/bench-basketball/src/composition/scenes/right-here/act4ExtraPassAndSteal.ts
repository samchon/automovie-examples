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

import { GAME_BALL_ID } from "../../../entities/basketballBall";
import type {
  BasketballCastId,
  IBasketballSubject,
} from "../../../entities/players";
import { COURT_TARGETS } from "../../../laws/courtLayout";
import {
  createRightHereBallProp,
  evaluateBallisticFlight,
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

function benchActiveNodes(holdSeconds: number) {
  return (["coach", "bench-1", "bench-2", "bench-3"] as const).map((id, idx) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: holdSeconds * 0.5 + idx * 0.1, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params: { kind: "clap", count: 3, hold: 0.4, effort: { time: 0.5, weight: 0.5, flow: 0.4 } },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: holdSeconds * 0.6, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
      }).node,
  );
}

/**
 * **Act 4a (`41.0–46.0 s`, 5.0 s, clock `0:21 -> 0:16`, `58–59`)**:
 * Completely unlike Act 1: Miyagi drives right wing while Sakuragi intentionally leaves the right lane WIDE OPEN,
 * cuts cleanly to the **open left elbow** (`+X`), plants both feet facing Miyagi with **open palms**,
 * catches Miyagi's crisp `Court.chestPass` (`Court.stageCatch`)! When #12 flies at him in a desperate closeout
 * (`Court.highHandContest`), Sakuragi swings an unselfish **extra pass** (`Court.chestPass`) to wide-open
 * `shohoku-11` on the left wing! `shohoku-11` shoots -> long rim rebound secured by #6 (`0:16`)!
 */
export function prepareAct4aExtraPass(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pMiyagiPre = { x: -3.85, y: 0, z: -1.55 };
  const pMiyagiPass = { x: -2.45, y: 0, z: 1.45 };
  const pDef6Open = { x: -3.1, y: 0, z: -0.85 };

  const pSakStart = { x: 0.25, y: 0, z: -1.65 }; // Trailing transition cut -> flares to open LEFT elbow!
  const pSakElbow = { x: 1.65, y: 0, z: 1.35 }; // Clean open left elbow facing Miyagi!

  const pDef12Start = { x: 0.15, y: 0, z: 3.35 }; // Paint help -> closes out hard onto Sakuragi!
  const pDef12Closeout = { x: 1.45, y: 0, z: 2.35 };

  const pSh11 = { x: 3.65, y: 0, z: 2.75 }; // Wide-open left wing cleanly centered in frame for extra pass!
  const pOpp9 = { x: 2.65, y: 0, z: 3.65 };

  const longMissTarget: IAutoMovieVector3 = {
    x: -0.15,
    y: COURT_TARGETS.rimCenter.y + 0.05,
    z: COURT_TARGETS.rimCenter.z + 0.15,
  };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiPre, yaw: yawToward(pMiyagiPre, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Open, yaw: yawToward(pDef6Open, pMiyagiPre), proficiency: TRAINED },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStart, yaw: yawToward(pSakStart, pSakElbow), proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Start, yaw: yawToward(pDef12Start, pMiyagiPass), proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: pSh11, yaw: yawToward(pSh11, pSakElbow), proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: pOpp9, yaw: yawToward(pOpp9, pSh11), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: -1.1, y: 0, z: 4.15 }, yaw: 20, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: -0.95, y: 0, z: 4.95 }, yaw: -165, proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: { x: -5.1, y: 0, z: 2.65 }, yaw: 65, proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: { x: -4.15, y: 0, z: 3.05 }, yaw: -110, proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pMiyagiPre.x - 0.2, y: 0.96, z: pMiyagiPre.z + 0.2 },
      { subject: "miyagi", side: "right" },
    ),
  ];

  // Miyagi pushes right wing leaving left elbow open -> snaps crisp chest pass to Sakuragi (`F ≈ 42.3 s`)!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "walk",
      anchor: "miyagi-4a-push",
      template: Gait.walk,
      params: { to: pMiyagiPass, pace: "fast", face: yawToward(pMiyagiPass, pSakElbow) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 4,
          period: 0.39,
          contact: 0.13,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "ballSport",
      anchor: "miyagi-to-sakuragi",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pSakElbow.x, y: 1.28, z: pSakElbow.z },
        flightDuration: 0.42,
        manner: { pace: 1.35 },
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 3.5, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 },
    });

  // Sakuragi cuts cleanly to open left elbow, opens BOTH palms, catches Miyagi's pass (`Court.stageCatch`),
  // sees #12 flying at him, and swings the UNSELFISH EXTRA PASS (`Court.chestPass`) to wide-open `shohoku-11`!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "run",
      anchor: "sakuragi-cut-elbow",
      template: Gait.run,
      params: { to: pSakElbow, pace: "sprint", face: yawToward(pSakElbow, pMiyagiPass) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 0.55, effort: { time: 0.45, weight: 0.45, flow: 0.35 } },
    })
    .until({ type: "event", event: "retract" })
    .play({
      name: "stageCatch",
      anchor: "sakuragi-elbow-catch",
      template: Court.stageCatch,
      params: {
        partner: "miyagi-to-sakuragi",
        ball: GAME_BALL_ID,
        hands: ["left", "right"],
        intercept: 0.42,
      },
      catching: { prop: GAME_BALL_ID, hands: ["left", "right"] },
    })
    .until({ type: "event", event: "secured" })
    .play({
      name: "walk",
      template: Gait.walk,
      params: {
        to: { x: pSakElbow.x + 0.12, y: 0, z: pSakElbow.z + 0.08 },
        pace: "fast",
        face: yawToward(pSakElbow, pSh11),
      },
    })
    .play({
      name: "ballSport",
      anchor: "sakuragi-extra-pass",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pSh11.x, y: 1.28, z: pSh11.z },
        flightDuration: 0.38,
        manner: { pace: 1.4 },
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.2, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 },
    });

  // #12 flies out at Sakuragi with high hands (`Court.highHandContest`) — forcing the unselfish extra pass!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 2.3, at: pMiyagiPass, depth: 0.11, pitch: 18, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pDef12Closeout, pace: "sprint", face: yawToward(pDef12Closeout, pSakElbow) },
    })
    .sync({ of: "miyagi-to-sakuragi", event: "stroke", align: "start", offset: 0.12 })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: pSakElbow, manner: { pace: 1.35 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.2, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    });

  // `shohoku-11` catches Sakuragi's extra pass and fires left-wing jump shot!
  const sh11Chain = AutoMovieMotionHumanChain.subject("shohoku-11")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 3.1, at: pSakElbow, depth: 0.105, pitch: 18, relax: 0 },
    })
    .play({
      name: "stageCatch",
      anchor: "sh11-extra-catch",
      template: Court.stageCatch,
      params: {
        partner: "sakuragi-extra-pass",
        ball: GAME_BALL_ID,
        hands: ["left", "right"],
        intercept: 0.38,
      },
      catching: { prop: GAME_BALL_ID, hands: ["left", "right"] },
    })
    .until({ type: "event", event: "secured" })
    .play({
      name: "walk",
      template: Gait.walk,
      params: {
        to: { x: pSh11.x - 0.1, y: 0, z: pSh11.z + 0.1 },
        pace: "fast",
        face: yawToward(pSh11, COURT_TARGETS.rimCenter),
      },
    })
    .play({
      name: "jumpShot",
      anchor: "sh11-4a-shot",
      template: Court.jumpShot,
      params: {
        prop: GAME_BALL_ID,
        at: longMissTarget,
        hand: "right",
        apex: 0.34,
        flightDuration: 0.72,
        recover: 0.28,
      },
    });

  // #6 guards Miyagi then crashes down to collect the long rim rebound!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "guard",
      template: Court.guard,
      params: {
        opponent: "miyagi",
        protect: COURT_TARGETS.rimCenter,
        gap: 0.96,
        seconds: 3.6,
        reactionLag: 0.15,
        contest: "left",
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -1.35, y: 0, z: 3.25 }, pace: "sprint", face: yawToward({ x: -1.35, y: 0, z: 3.25 }, COURT_TARGETS.rimCenter) },
    })
    .play({
      name: "rebound",
      anchor: "def6-long-rebound",
      template: Court.rebound,
      params: { at: { x: -1.35, y: 2.15, z: 3.35 }, apex: 0.36, push: 0.25, recover: 0.25 },
    });

  const makeReady = (id: BasketballCastId) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 7.0, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act4a-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        miyagiChain.node,
        sakuragiChain.node,
        def12Chain.node,
        sh11Chain.node,
        def6Chain.node,
        makeReady("opp-9"),
        makeReady("shohoku-4"),
        makeReady("opp-15"),
        makeReady("shohoku-14"),
        makeReady("opp-8"),
        ...benchActiveNodes(6.5),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);
  const shotSeg = performance.segments("shohoku-11").find((s) => s.name === "jumpShot");
  const shotRelEv = shotSeg?.motion.events.find((e) => e.name === "release");
  const shotRelPerf =
    shotSeg !== undefined && shotRelEv !== undefined
      ? shotSeg.offset + shotRelEv.time
      : preRoll + 3.8;
  const rimHitPerf = shotRelPerf + 0.72;
  const def6Bones = performance.bones("defender-6");

  return {
    id: "act4a-extra-pass",
    start: 41.0,
    end: 46.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(5.0, filmSeconds - 41.0));
      const perfT = preRoll + local;
      if (perfT <= rimHitPerf) {
        return propReader(perfT);
      }
      const b = def6Bones(perfT);
      const lh = b[19]?.worldPosition ?? { x: -1.35, y: 1.5, z: 3.3 };
      const rh = b[39]?.worldPosition ?? { x: -1.35, y: 1.5, z: 3.3 };
      const grabPos = { x: (lh.x + rh.x) * 0.5, y: (lh.y + rh.y) * 0.5, z: (lh.z + rh.z) * 0.5 };
      if (perfT <= rimHitPerf + 0.45) {
        return evaluateBallisticFlight(longMissTarget, grabPos, perfT - rimHitPerf, 0.45);
      }
      return { position: grabPos, rotation: { x: 0, y: 0, z: 0, w: 1 } };
    },
  };
}

/**
 * **Act 4b (`46.0–51.0 s`, 5.0 s, clock `15.0 -> 10.0`, `58–59`)**:
 * - `46.0–47.5 s` (`15.0 -> 13.5`): #6 dribbles trying to bleed the clock against fierce Shohoku press.
 *   #12 flashes to the high post calling for the ball -> Sakuragi jumps ahead hip-to-hip (`Court.boxOut`)
 *   completely denying the entry pass lane!
 * - `47.5–49.0 s` (`13.5 -> 12.0`): Denied, #12 flares two steps to the right sideline. #6 throws an
 *   angled pass (`~48.3 s`) -> coiled Miyagi darts into the passing lane (`Gait.run` + `Court.stageCatch`)
 *   STEALING the pass cleanly in mid-stride at `48.7 s` (`12.3`)!
 * - `49.0–51.0 s` (`12.0 -> 10.0`): Miyagi bursts up-court dribbling (`Gait.run` + `Court.dribble`)
 *   arriving at the right wing right as the clock hits **`10.0`** (`51.0 s`)!
 */
export function prepareAct4bClutchSteal(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pDef6Start = { x: 0.95, y: 0, z: -2.95 };
  const pDef6Pass = { x: 0.65, y: 0, z: -2.15 };

  const pDef12Start = { x: -1.05, y: 0, z: 0.55 };
  const pDef12HighPost = { x: -1.35, y: 0, z: -0.65 };
  const pDef12Flare = { x: -3.45, y: 0, z: -1.15 };

  const pSakStart = { x: -0.65, y: 0, z: 1.25 };
  const pSakDeny = { x: -1.2, y: 0, z: -1.25 }; // Jumps directly in front of #12 denying high-post pass!

  const pMiyagiCoil = { x: -0.35, y: 0, z: -1.15 };
  const pMiyagiSteal = { x: -1.95, y: 0, z: -1.65 }; // Jumps right into the angled pass lane!
  const pMiyagiWing = { x: -3.72, y: 0, z: -0.45 }; // Arrives right at Act 5's right-wing start mark!

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Start, yaw: yawToward(pDef6Start, pDef12HighPost), proficiency: ELITE },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Start, yaw: yawToward(pDef12Start, pDef6Start), proficiency: TRAINED },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStart, yaw: yawToward(pSakStart, pDef12Start), proficiency: TRAINED },
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiCoil, yaw: yawToward(pMiyagiCoil, pDef6Start), proficiency: ELITE },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: 2.8, y: 0, z: 0.4 }, yaw: -140, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: 3.4, y: 0, z: -0.6 }, yaw: 35, proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: { x: 4.4, y: 0, z: 1.6 }, yaw: -115, proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: { x: 4.9, y: 0, z: 0.7 }, yaw: 60, proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: { x: -4.2, y: 0, z: 1.5 }, yaw: -155, proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: { x: -4.8, y: 0, z: 0.4 }, yaw: 25, proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pDef6Start.x - 0.2, y: 0.96, z: pDef6Start.z + 0.2 },
      { subject: "defender-6", side: "right" },
    ),
  ];

  // #6 dribbles bleeding clock -> forced to throw angled pass toward flared #12 at `F ≈ 48.3 s` (`P ≈ 3.8 s`)!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "walk",
      anchor: "def6-bleed-clock",
      template: Gait.walk,
      params: { to: pDef6Pass, pace: "slow", face: yawToward(pDef6Pass, pDef12Flare) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 7,
          period: 0.42,
          contact: 0.14,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "ballSport",
      anchor: "def6-angled-pass",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pMiyagiSteal.x, y: 1.18, z: pMiyagiSteal.z },
        flightDuration: 0.36,
        manner: { pace: 1.35 },
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -2.1, y: 0, z: -1.55 }, pace: "sprint", face: yawToward({ x: -2.1, y: 0, z: -1.55 }, pMiyagiWing) },
    });

  // #12 flashes to high post, gets denied by Sakuragi, flares two steps to right sideline calling for ball!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pDef12HighPost, pace: "run", face: yawToward(pDef12HighPost, pDef6Pass) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "wave", hand: "right", count: 1, effort: { time: 0.4, weight: 0.6, flow: 0.35 } },
    })
    .until({ type: "event", event: "retract" })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pDef12Flare, pace: "fast", face: yawToward(pDef12Flare, pDef6Pass) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 0.65, effort: { time: 0.5, weight: 0.5, flow: 0.35 } },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -0.8, y: 0, z: 2.8 }, pace: "sprint" },
    });

  // Sakuragi jumps ahead of #12 hip-to-hip completely denying the high-post entry lane, then sprints to frontcourt!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pSakDeny, pace: "sprint", face: yawToward(pSakDeny, pDef6Pass) },
    })
    .play({
      name: "boxOut",
      anchor: "sakuragi-pass-denial",
      template: Court.boxOut,
      params: { hold: 1.55, at: pDef6Pass, depth: 0.13, pitch: 20, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -1.8, y: 0, z: 3.4 }, pace: "sprint", face: yawToward({ x: -1.8, y: 0, z: 3.4 }, pMiyagiWing) },
    });

  // Miyagi coils like a spring, darts into the angled pass lane (`Court.stageCatch` with right hand at `48.7 s`),
  // and immediately explodes dribbling to the right wing (`pMiyagiWing`) arriving right at `10.0`!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.65, at: pDef6Pass, depth: 0.12, pitch: 20, relax: 0 },
    })
    .play({
      name: "run",
      anchor: "miyagi-steal-jump",
      template: Gait.run,
      params: { to: pMiyagiSteal, pace: "sprint", face: yawToward(pMiyagiSteal, pDef6Pass) },
    })
    .over((ov) =>
      ov.play({
        name: "stageCatch",
        anchor: "miyagi-steal-catch",
        template: Court.stageCatch,
        params: {
          partner: "def6-angled-pass",
          ball: GAME_BALL_ID,
          hand: "right",
          intercept: 0.36,
        },
        catching: { prop: GAME_BALL_ID, hands: ["right"] },
      }),
    )
    .sync({ of: "def6-angled-pass", event: "stroke", align: "arrive", offset: 0.36 })
    .play({
      name: "run",
      anchor: "miyagi-fast-attack",
      template: Gait.run,
      params: { to: pMiyagiWing, pace: "run", face: yawToward(pMiyagiWing, COURT_TARGETS.rimCenter) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 3,
          period: 0.36,
          contact: 0.12,
          palm: { x: -0.26, y: 0.15, z: 0.2 },
          stroke: 0.08,
        },
      }),
    );

  const makePressMover = (id: BasketballCastId, to: IAutoMovieVector3) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 3.4, at: pDef6Pass, depth: 0.11, pitch: 19, relax: 0 } })
      .play({ name: "run", template: Gait.run, params: { to, pace: "run", face: yawToward(to, COURT_TARGETS.rimCenter) } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act4b-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        def6Chain.node,
        def12Chain.node,
        sakuragiChain.node,
        miyagiChain.node,
        makePressMover("shohoku-4", { x: 1.2, y: 0, z: -1.4 }),
        makePressMover("opp-15", { x: 1.0, y: 0, z: -0.5 }),
        makePressMover("shohoku-11", { x: 4.8, y: 0, z: 1.9 }),
        makePressMover("opp-9", { x: 4.1, y: 0, z: 2.3 }),
        makePressMover("shohoku-14", { x: -4.8, y: 0, z: -2.4 }),
        makePressMover("opp-8", { x: -4.1, y: 0, z: -1.6 }),
        ...benchActiveNodes(6.5),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);

  return {
    id: "act4b-clutch-steal",
    start: 46.0,
    end: 51.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(5.0, filmSeconds - 46.0));
      return propReader(preRoll + local);
    },
  };
}
