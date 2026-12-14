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
import { COURT_TARGETS } from "../../../laws/courtLayout";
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

/** Helper to stage the sideline coach & 3 bench players with live athletic posture (ZERO statues!). */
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

function benchReadyNodes(holdSeconds: number, lookTarget: IAutoMovieVector3) {
  return (["coach", "bench-1", "bench-2", "bench-3"] as const).map((id, idx) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: Math.max(1.2, holdSeconds * 0.45 + idx * 0.15),
          at: lookTarget,
          depth: 0.095,
          pitch: 16,
          relax: 0,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          idx % 2 === 0
            ? { kind: "clap", count: 2, hold: 0.2, effort: { time: 0.55, weight: 0.45, flow: 0.4 } }
            : { kind: "wave", hand: "right", count: 1, effort: { time: 0.6, weight: 0.45, flow: 0.4 } },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: Math.max(1.5, holdSeconds * 0.65),
          at: COURT_TARGETS.rimCenter,
          depth: 0.1,
          pitch: 17,
          relax: 0,
        },
      }).node,
  );
}

/**
 * **Act 1a (`0.0–4.5 s`, clock `0:52 -> 0:47.5`, `56–57`)**:
 * Opponent #6 rises for a contested right-wing jump shot -> ball hits back rim and rebounds high ->
 * Sakuragi (#10) explodes higher than wide-shouldered #12 to snatch the rebound ->
 * sharp chest outlet pass to Miyagi (#7) on the sideline -> all 10 players sprint in transition!
 */
export function prepareAct1aReboundOutlet(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;
  const pDef6 = { x: -3.25, y: 0, z: 1.55 };
  const pMiyagiStart = { x: -2.55, y: 0, z: 2.38 };
  const pMiyagiOutlet = { x: -4.25, y: 0, z: 2.2 };
  const pMiyagiRun = { x: -4.45, y: 0, z: -2.2 };

  const pSakuragiStart = { x: -0.62, y: 0, z: 4.55 };
  const pSakuragiRun = { x: -1.15, y: 0, z: -1.85 };

  const pDef12Start = { x: 0.48, y: 0, z: 4.62 };
  const pDef12Run = { x: 0.85, y: 0, z: -1.25 };

  const pSh4 = { x: 1.95, y: 0, z: 3.15 };
  const pOpp15 = { x: 2.25, y: 0, z: 2.05 };
  const pSh11 = { x: 4.45, y: 0, z: 2.35 };
  const pOpp9 = { x: 3.95, y: 0, z: 1.25 };
  const pSh14 = { x: -2.2, y: 0, z: 0.25 };
  const pOpp8 = { x: -1.25, y: 0, z: -0.75 };

  const rimBackTarget: IAutoMovieVector3 = {
    x: 0.0,
    y: COURT_TARGETS.rimCenter.y + 0.06,
    z: COURT_TARGETS.rimCenter.z + 0.14,
  };
  const reboundGrabPoint: IAutoMovieVector3 = {
    x: pSakuragiStart.x,
    y: 2.45,
    z: pSakuragiStart.z + 0.12,
  };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6, yaw: yawToward(pDef6, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiStart, yaw: yawToward(pMiyagiStart, pDef6), proficiency: ELITE },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakuragiStart, yaw: yawToward(pSakuragiStart, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Start, yaw: yawToward(pDef12Start, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: pSh4, yaw: yawToward(pSh4, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: pOpp15, yaw: yawToward(pOpp15, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: pSh11, yaw: yawToward(pSh11, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: pOpp9, yaw: yawToward(pOpp9, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: pSh14, yaw: yawToward(pSh14, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: pOpp8, yaw: yawToward(pOpp8, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pDef6.x + 0.15, y: 1.15, z: pDef6.z + 0.25 },
      { subject: "defender-6", side: "right" },
    ),
  ];

  // #6 shoots jump shot right at film Frame 0 (`P ≈ 1.45 s`), then sprints back on defense!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 0.85, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 },
    })
    .play({
      name: "jumpShot",
      anchor: "opp6-jumpshot",
      template: Court.jumpShot,
      params: {
        prop: GAME_BALL_ID,
        at: rimBackTarget,
        hand: "right",
        apex: 0.34,
        flightDuration: 0.85,
        recover: 0.26,
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.0, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 16, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -2.85, y: 0, z: -2.6 }, pace: "sprint" },
    });

  // Miyagi contests #6's shot, flares out to sideline with open palms to receive outlet, then bursts up-court!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 0.65, at: pDef6, depth: 0.11, pitch: 19, relax: 0 },
    })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: pDef6, manner: { pace: 1.45 } },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: {
        to: pMiyagiOutlet,
        pace: "run",
        face: yawToward(pMiyagiOutlet, pSakuragiStart),
      },
    })
    .play({
      name: "gesture",
      anchor: "miyagi-outlet-target",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 0.25, effort: { time: 0.55, weight: 0.4, flow: 0.35 } },
    })
    .until({ type: "event", event: "retract" })
    .play({
      name: "run",
      anchor: "miyagi-transition-run",
      template: Gait.run,
      params: { to: pMiyagiRun, pace: "sprint" },
    });

  // Sakuragi battles #12 in box-out, explodes high for rebound, turns to Miyagi, fires outlet pass, then sprints!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 2.3, at: COURT_TARGETS.rimCenter, depth: 0.12, pitch: 20, relax: 0 },
    })
    .play({
      name: "rebound",
      anchor: "sakuragi-act1-rebound",
      template: Court.rebound,
      params: {
        at: reboundGrabPoint,
        apex: 0.48,
        push: 0.28,
        recover: 0.26,
      },
    })
    // Pivot cleanly toward Miyagi on the sideline and simulate chest outlet delivery motion
    .play({
      name: "walk",
      template: Gait.walk,
      params: {
        to: { x: pSakuragiStart.x - 0.28, y: 0, z: pSakuragiStart.z - 0.28 },
        pace: "fast",
        face: yawToward(pSakuragiStart, pMiyagiOutlet),
      },
    })
    .play({
      name: "gesture",
      anchor: "sakuragi-outlet-push",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 0.28, effort: { time: 0.35, weight: 0.65, flow: 0.4 } },
    })
    .play({
      name: "run",
      anchor: "sakuragi-transition-run",
      template: Gait.run,
      params: { to: pSakuragiRun, pace: "sprint" },
    });

  // #12 boxes out and jumps slightly lower/later for the rebound, then sprints back on defense!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 2.45, at: COURT_TARGETS.rimCenter, depth: 0.13, pitch: 21, relax: 0 },
    })
    .play({
      name: "rebound",
      template: Court.rebound,
      params: {
        at: { x: pDef12Start.x - 0.15, y: 2.35, z: pDef12Start.z },
        apex: 0.34,
        push: 0.3,
        recover: 0.28,
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pDef12Run, pace: "sprint" },
    });

  // Other 6 court players hold active athletic crash-board/ready stances then sprint in transition!
  const makeTransitionRunner = (id: BasketballCastId, hold: number, dest: IAutoMovieVector3) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 },
      })
      .play({
        name: "run",
        template: Gait.run,
        params: { to: dest, pace: "sprint" },
      }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act1a-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        def6Chain.node,
        miyagiChain.node,
        sakuragiChain.node,
        def12Chain.node,
        makeTransitionRunner("shohoku-4", 3.6, { x: 1.85, y: 0, z: -2.2 }),
        makeTransitionRunner("opp-15", 3.7, { x: 2.35, y: 0, z: -1.8 }),
        makeTransitionRunner("shohoku-11", 3.55, { x: 4.55, y: 0, z: -2.1 }),
        makeTransitionRunner("opp-9", 3.75, { x: 3.85, y: 0, z: -1.9 }),
        makeTransitionRunner("shohoku-14", 3.5, { x: -2.15, y: 0, z: -3.2 }),
        makeTransitionRunner("opp-8", 3.8, { x: -1.35, y: 0, z: -3.1 }),
        ...benchReadyNodes(5.0, COURT_TARGETS.rimCenter),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);

  // Measure actual shot release & rebound grab instants from the prepared motion!
  const shotSeg = performance.segments("defender-6").find((s) => s.name === "jumpShot");
  const releaseEvent = shotSeg?.motion.events.find((e) => e.name === "release");
  const shotReleasePerf =
    shotSeg !== undefined && releaseEvent !== undefined
      ? shotSeg.offset + releaseEvent.time
      : preRoll + 0.35;
  const rimHitPerf = shotReleasePerf + 0.85;

  const rebSeg = performance.segments("sakuragi").find((s) => s.name === "rebound");
  const grabEvent = rebSeg?.motion.events.find((e) => e.name === "grab");
  const grabPerf =
    rebSeg !== undefined && grabEvent !== undefined
      ? rebSeg.offset + grabEvent.time
      : preRoll + 2.15;

  const outletSeg = performance.segments("sakuragi").find((s) => s.name === "gesture");
  const outletPerf = outletSeg !== undefined ? outletSeg.offset + 0.22 : preRoll + 3.45;
  const outletFlightDur = 0.42;
  const miyagiCatchPerf = outletPerf + outletFlightDur;

  const sakBones = performance.bones("sakuragi");
  const miyagiBones = performance.bones("miyagi");
  const handMidpoint = (
    bonesReader: ReturnType<typeof performance.bones>,
    perfT: number,
  ): IAutoMovieVector3 => {
    const b = bonesReader(perfT);
    const l = b[19]?.worldPosition ?? { x: 0, y: 1.2, z: 0 };
    const r = b[39]?.worldPosition ?? { x: 0, y: 1.2, z: 0 };
    return { x: (l.x + r.x) * 0.5, y: (l.y + r.y) * 0.5, z: (l.z + r.z) * 0.5 };
  };

  const ballTransformAt = (filmSeconds: number): IAutoMovieRigidTransform => {
    const perfT = preRoll + Math.max(0, Math.min(4.5, filmSeconds));
    if (perfT <= rimHitPerf) {
      return propReader(perfT);
    }
    const grabPos = handMidpoint(sakBones, grabPerf);
    if (perfT <= grabPerf) {
      return evaluateBallisticFlight(
        rimBackTarget,
        grabPos,
        perfT - rimHitPerf,
        Math.max(0.25, grabPerf - rimHitPerf),
      );
    }
    if (perfT <= outletPerf) {
      const p = handMidpoint(sakBones, perfT);
      return { position: p, rotation: { x: 0, y: 0, z: 0, w: 1 } };
    }
    const passFrom = handMidpoint(sakBones, outletPerf);
    const passTo = handMidpoint(miyagiBones, miyagiCatchPerf);
    if (perfT <= miyagiCatchPerf) {
      return evaluateBallisticFlight(
        passFrom,
        passTo,
        perfT - outletPerf,
        outletFlightDur,
        new THREE.Vector3(0, 1, 0),
        6.0,
      );
    }
    // Carried by Miyagi in fast transition!
    const b = miyagiBones(perfT);
    const rh = b[39]?.worldPosition ?? handMidpoint(miyagiBones, perfT);
    return {
      position: { x: rh.x, y: Math.max(0.22, rh.y - 0.08), z: rh.z + 0.08 },
      rotation: { x: 0, y: 0, z: 0, w: 1 },
    };
  };

  return {
    id: "act1a-rebound-outlet",
    start: 0.0,
    end: 4.5,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt,
  };
}

/**
 * **Act 1b (`4.5–9.0 s`, clock `0:47.5 -> 0:43.0`, steal at `8.0 s` / `0:44`)**:
 * Miyagi attacks right wing dribbling with #6 hip-to-hip -> Sakuragi crowds Miyagi's right lane
 * waving ("나 줘!") -> #12 steps into narrowed lane -> Miyagi forces a pass and #12 intercepts cleanly!
 */
export function prepareAct1bTurnoverSteal(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pMiyagiPre = { x: -4.45, y: 0, z: -1.6 };
  const pMiyagiWing = { x: -3.15, y: 0, z: 0.95 };
  const pMiyagiForce = { x: -2.85, y: 0, z: 1.55 };

  const pDef6Open = { x: -3.65, y: 0, z: -0.95 };

  const pSakOpen = { x: -1.75, y: 0, z: 3.85 };
  const pSakCrowd = { x: -1.85, y: 0, z: 2.95 };

  const pDef12Open = { x: -0.25, y: 0, z: 3.55 };
  const pDef12Step = { x: -1.45, y: 0, z: 2.72 };
  const pDef12Steal = { x: -2.18, y: 0, z: 2.45 };

  const pSh4 = { x: 0.85, y: 0, z: -1.85 };
  const pOpp15 = { x: 0.72, y: 0, z: -0.78 };
  const pSh11 = { x: 4.95, y: 0, z: 1.65 };
  const pOpp9 = { x: 4.05, y: 0, z: 2.2 };
  const pSh14 = { x: -4.85, y: 0, z: -3.2 };
  const pOpp8 = { x: -4.15, y: 0, z: -2.35 };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiPre, yaw: yawToward(pMiyagiPre, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakOpen, yaw: yawToward(pSakOpen, pMiyagiWing), proficiency: TRAINED },
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Open, yaw: yawToward(pDef6Open, pMiyagiPre), proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12Open, yaw: yawToward(pDef12Open, pMiyagiWing), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: pSh4, yaw: yawToward(pSh4, pMiyagiWing), proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: pOpp15, yaw: yawToward(pOpp15, pSh4), proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: pSh11, yaw: yawToward(pSh11, pMiyagiWing), proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: pOpp9, yaw: yawToward(pOpp9, pSh11), proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: pSh14, yaw: yawToward(pSh14, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: pOpp8, yaw: yawToward(pOpp8, pSh14), proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pMiyagiPre.x - 0.2, y: 0.96, z: pMiyagiPre.z + 0.2 },
      { subject: "miyagi", side: "right" },
    ),
  ];

  // Miyagi dribbles into right wing, gets squeezed by Sakuragi + #12, fires forced pass at `F ≈ 7.65 s` (`P ≈ 4.65 s`)!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "walk",
      anchor: "miyagi-1b-drive",
      template: Gait.walk,
      params: { to: pMiyagiWing, pace: "normal", face: yawToward(pMiyagiWing, pSakCrowd) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 7,
          period: 0.4,
          contact: 0.13,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pMiyagiForce, pace: "slow", face: yawToward(pMiyagiForce, pSakCrowd) },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 2,
          period: 0.38,
          contact: 0.13,
          palm: { x: -0.26, y: 0.14, z: 0.2 },
          stroke: 0.075,
        },
      }),
    )
    .play({
      name: "ballSport",
      anchor: "miyagi-forced-pass",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pDef12Steal.x, y: 1.24, z: pDef12Steal.z },
        flightDuration: 0.35,
        manner: { pace: 1.25 },
      },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.0, at: pDef12Steal, depth: 0.11, pitch: 18, relax: 0 },
    });

  // Sakuragi crowds into Miyagi's right lane waving big ("나 줘!"), then grabs empty air in shock!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.4, at: pMiyagiWing, depth: 0.105, pitch: 18, relax: 0 },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pSakCrowd, pace: "fast", face: yawToward(pSakCrowd, pMiyagiForce) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "wave", hand: "right", count: 2, effort: { time: 0.3, weight: 0.75, flow: 0.35 } },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 1.5, effort: { time: 0.6, weight: 0.45, flow: 0.35 } },
    });

  // #6 locks hip-to-hip onto Miyagi with active left contest hand!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "guard",
      template: Court.guard,
      params: {
        opponent: "miyagi",
        protect: COURT_TARGETS.rimCenter,
        gap: 0.94,
        bias: 0.3,
        seconds: 5.5,
        reactionLag: 0.14,
        contest: "left",
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -2.95, y: 0, z: -2.2 }, pace: "sprint" },
    });

  // #12 crouches in narrowed lane -> darts forward at `miyagi-forced-pass` to STEAL the pass cleanly (`Court.stageCatch`)!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      template: Court.boxOut,
      params: { hold: 2.35, at: pMiyagiWing, depth: 0.11, pitch: 19, relax: 0 },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pDef12Step, pace: "fast", face: yawToward(pDef12Step, pMiyagiForce) },
    })
    .play({
      name: "run",
      anchor: "def12-steal-cut",
      template: Gait.run,
      params: { to: pDef12Steal, pace: "run", face: yawToward(pDef12Steal, pMiyagiForce) },
    })
    .over((ov) =>
      ov.play({
        name: "stageCatch",
        anchor: "def12-steal-catch",
        template: Court.stageCatch,
        params: {
          partner: "miyagi-forced-pass",
          ball: GAME_BALL_ID,
          hands: ["left", "right"],
          intercept: 0.35,
        },
        catching: { prop: GAME_BALL_ID, hands: ["left", "right"] },
      }),
    )
    .sync({ of: "miyagi-forced-pass", event: "stroke", align: "arrive", offset: 0.35 })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 1.8, at: { x: -2.5, y: 1.2, z: -2.5 }, depth: 0.11, pitch: 18, relax: 0 },
    });

  const makeWing = (id: BasketballCastId, to: IAutoMovieVector3) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 2.2, at: pMiyagiWing, depth: 0.105, pitch: 18, relax: 0 } })
      .play({ name: "walk", template: Gait.walk, params: { to, pace: "normal", face: yawToward(to, COURT_TARGETS.rimCenter) } })
      .play({ name: "ready", template: Court.ready, params: { hold: 3.0, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18, relax: 0 } }).node;

  const makeGuard = (id: BasketballCastId, opponent: BasketballCastId, contest: "left" | "right") =>
    AutoMovieMotionHumanChain.subject(id)
      .play({
        name: "guard",
        template: Court.guard,
        params: { opponent, protect: COURT_TARGETS.rimCenter, gap: 1.08, seconds: 6.2, reactionLag: 0.18, contest },
      }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act1b-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        miyagiChain.node,
        sakuragiChain.node,
        def6Chain.node,
        def12Chain.node,
        makeWing("shohoku-4", { x: 1.65, y: 0, z: -1.4 }),
        makeGuard("opp-15", "shohoku-4", "left"),
        makeWing("shohoku-11", { x: 5.25, y: 0, z: 2.55 }),
        makeGuard("opp-9", "shohoku-11", "right"),
        makeWing("shohoku-14", { x: -5.2, y: 0, z: -2.4 }),
        makeGuard("opp-8", "shohoku-14", "left"),
        ...benchReadyNodes(6.0, pMiyagiWing),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);

  return {
    id: "act1b-turnover-steal",
    start: 4.5,
    end: 9.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(4.5, filmSeconds - 4.5));
      return propReader(preRoll + local);
    },
  };
}

/**
 * **Act 1c (`9.0–14.0 s`, clock `0:43.0 -> 0:38`, `56–57 -> 56–59`)**:
 * #12 fires a long outlet pass ahead to streaking #6 -> #6 catches in stride, sprints past
 * chasing Miyagi & Sakuragi, rises for a running one-foot layup -> banks off glass and swishes ->
 * scoreboard flips `56–59` (`0:38` stopped)!
 */
export function prepareAct1cFastBreakScore(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IRightHerePreparedAct {
  const preRoll = RIGHT_HERE_PRE_ROLL_SECONDS;

  const pDef12 = { x: -2.4, y: 0, z: -3.2 };
  const pDef6Start = { x: -1.65, y: 0, z: -1.85 };
  const pDef6Catch = { x: -1.45, y: 0, z: 0.75 };
  const pDef6Gather = { x: -1.05, y: 0, z: 3.15 };
  const pDef6DriveEnd = { x: 0.1, y: 0, z: 6.15 };

  const pMiyagiStart = { x: -2.9, y: 0, z: -2.2 };
  const pMiyagiChase = { x: -2.15, y: 0, z: 4.15 };
  const pSakStart = { x: 0.45, y: 0, z: -3.4 };
  const pSakChase = { x: 0.55, y: 0, z: 4.05 };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "defender-12", body: subjects["defender-12"].body, at: pDef12, yaw: yawToward(pDef12, pDef6Catch), proficiency: TRAINED },
    { subject: "defender-6", body: subjects["defender-6"].body, at: pDef6Start, yaw: yawToward(pDef6Start, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiStart, yaw: yawToward(pMiyagiStart, COURT_TARGETS.rimCenter), proficiency: ELITE },
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStart, yaw: yawToward(pSakStart, COURT_TARGETS.rimCenter), proficiency: TRAINED },
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: 2.2, y: 0, z: -2.8 }, yaw: 10, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: 2.8, y: 0, z: -1.5 }, yaw: -5, proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: { x: 4.5, y: 0, z: -2.2 }, yaw: -15, proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: { x: 3.9, y: 0, z: -0.6 }, yaw: -20, proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: { x: -4.2, y: 0, z: -2.9 }, yaw: 18, proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: { x: -3.5, y: 0, z: -1.3 }, yaw: 15, proficiency: TRAINED },
    ...benchPerformers(subjects),
  ];

  const props = [
    createRightHereBallProp(
      { x: pDef12.x + 0.1, y: 1.15, z: pDef12.z + 0.25 },
      { subject: "defender-12", side: "right" },
    ),
  ];

  // #12 whips long outlet pass right after pre-roll -> trails up court!
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 0.55, at: pDef6Catch, depth: 0.1, pitch: 16, relax: 0 },
    })
    .play({
      name: "ballSport",
      anchor: "def12-outlet-pass",
      template: Court.chestPass,
      params: {
        prop: GAME_BALL_ID,
        at: { x: pDef6Catch.x, y: 1.24, z: pDef6Catch.z },
        flightDuration: 0.45,
        manner: { pace: 1.3 },
      },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: { x: -1.8, y: 0, z: 1.8 }, pace: "run", face: yawToward({ x: -1.8, y: 0, z: 1.8 }, COURT_TARGETS.rimCenter) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "fistPump", hand: "right", count: 2, hold: 1.2, effort: { time: 0.6, weight: 0.55, flow: 0.4 } },
    });

  // #6 catches in stride with right hand -> fast-break push dribble -> running one-foot layup -> glass kiss & swish!
  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "run",
      anchor: "def6-break-catch-run",
      template: Gait.run,
      params: { to: pDef6Catch, pace: "run", face: yawToward(pDef6Catch, COURT_TARGETS.rimCenter) },
    })
    .over((ov) =>
      ov.play({
        name: "stageCatch",
        anchor: "def6-break-catch",
        template: Court.stageCatch,
        params: {
          partner: "def12-outlet-pass",
          ball: GAME_BALL_ID,
          hand: "right",
          intercept: 0.45,
        },
        catching: { prop: GAME_BALL_ID, hands: ["right"] },
      }),
    )
    .sync({ of: "def12-outlet-pass", event: "stroke", align: "arrive", offset: 0.45 })
    .play({
      name: "run",
      anchor: "def6-break-dribble",
      template: Gait.run,
      params: { to: pDef6Gather, pace: "run" },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 2,
          period: 0.36,
          contact: 0.12,
          palm: { x: -0.26, y: 0.15, z: 0.2 },
          stroke: 0.08,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "def6-break-gather",
      template: Gait.walk,
      params: { to: pDef6DriveEnd, pace: "fast" },
    })
    .until({ type: "share", ratio: 0.42 })
    .play({
      name: "layup",
      anchor: "def6-break-layup",
      template: Court.layup,
      params: {
        prop: GAME_BALL_ID,
        at: COURT_TARGETS.backboardKiss,
        hand: "right",
        feet: "left",
        apex: 0.44,
        push: 0.18,
        depth: 48,
        flightDuration: 0.62,
        recover: 0,
      },
    })
    .play({
      name: "stand",
      template: Everyday.stand,
      params: { hold: 0.32, sway: 0 },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "fistPump", hand: "right", count: 2, hold: 1.5, effort: { time: 0.6, weight: 0.6, flow: 0.4 } },
    });

  // Miyagi & Sakuragi chase hard in full sprint — arrive half a beat late as ball drops through net!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pMiyagiChase, pace: "sprint", face: yawToward(pMiyagiChase, COURT_TARGETS.rimCenter) },
    })
    .play({
      name: "highHandContest",
      template: Court.highHandContest,
      params: { at: COURT_TARGETS.rimCenter, manner: { pace: 1.3 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.0, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 18, relax: 0 },
    });

  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 0.5, at: pDef6Catch, depth: 0.1, pitch: 18, relax: 0 },
    })
    .play({
      name: "run",
      template: Gait.run,
      params: { to: pSakChase, pace: "sprint", face: yawToward(pSakChase, COURT_TARGETS.rimCenter) },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "slump", hold: 2.5 },
    });

  const makeTrailer = (id: BasketballCastId, to: IAutoMovieVector3) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "run", template: Gait.run, params: { to, pace: "run", face: yawToward(to, COURT_TARGETS.rimCenter) } })
      .play({ name: "ready", template: Court.ready, params: { hold: 3.5, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 17, relax: 0 } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act1c-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        def12Chain.node,
        def6Chain.node,
        miyagiChain.node,
        sakuragiChain.node,
        makeTrailer("shohoku-4", { x: 2.0, y: 0, z: 2.1 }),
        makeTrailer("opp-15", { x: 2.6, y: 0, z: 2.8 }),
        makeTrailer("shohoku-11", { x: 4.2, y: 0, z: 2.4 }),
        makeTrailer("opp-9", { x: 3.6, y: 0, z: 3.1 }),
        makeTrailer("shohoku-14", { x: -3.8, y: 0, z: 1.9 }),
        makeTrailer("opp-8", { x: -3.2, y: 0, z: 2.6 }),
        ...benchReadyNodes(6.5, COURT_TARGETS.rimCenter),
      ],
    },
  });

  const performance = prepared.value;
  const propReader = performance.prop(GAME_BALL_ID);
  const layupSeg = performance.segments("defender-6").find((s) => s.name === "layup");
  const relEv = layupSeg?.motion.events.find((e) => e.name === "release");
  const releasePerf =
    layupSeg !== undefined && relEv !== undefined
      ? layupSeg.offset + relEv.time
      : preRoll + 3.1;
  const kissPerf = releasePerf + 0.62;
  const kissFrame = propReader(kissPerf);
  const kissFilmAt = 9.0 + (kissPerf - preRoll);

  return {
    id: "act1c-fastbreak-score",
    start: 9.0,
    end: 14.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(5.0, filmSeconds - 9.0));
      const perfT = preRoll + local;
      if (perfT <= kissPerf) {
        return propReader(perfT);
      }
      return evaluateMadeShotPostKiss(filmSeconds, kissFrame, kissFilmAt, 0.55, -0.4);
    },
  };
}
