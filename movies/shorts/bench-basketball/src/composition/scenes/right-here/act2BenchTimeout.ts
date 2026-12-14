import type {
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanSeated,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieEngineBoneIndex } from "@automovie/engine";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanCourt as Court,
  AutoMovieMotionHumanEveryday as Everyday,
  AutoMovieMotionHumanGait as Gait,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSeatedTransitions as Seated,
} from "@automovie/motions";

import type {
  BasketballCastId,
  IBasketballSubject,
} from "../../../entities/players";
import { COURT_GEOMETRY, COURT_TARGETS } from "../../../laws/courtLayout";
import {
  type IRefereeSubject,
  type IRightHerePreparedAct,
  RIGHT_HERE_PRE_ROLL_SECONDS,
  yawToward,
} from "./rightHereLayout";

const TRAINED = { type: "level", level: "trained" } as const;
const ELITE = { type: "level", level: "elite" } as const;

/** Compute a valid bench `ISeat` descriptor right behind a player facing `-X` (`yaw = -90`) on the Shohoku bench. */
function makeBenchSeat(
  body: IAutoMovieMotionHumanBody,
  standAt: IAutoMovieVector3,
): IAutoMovieMotionHumanSeated.ISeat {
  // Bench sits at `x = COURT_GEOMETRY.benchX = 8.45`, facing `-X` (`yaw = -90`).
  // Standing at `standAt.x` facing `-X`, behind the heels is `+X`!
  const heelOffset = Math.abs(body.rest[AutoMovieEngineBoneIndex.leftFoot]?.z ?? 0.08) + 0.1;
  return {
    at: {
      x: standAt.x + heelOffset,
      y: Math.max(0.43, body.measure.ankleHeight + body.measure.shank - body.measure.thighRadius),
      z: standAt.z,
    },
    yaw: -90,
    depth: 0.48,
  };
}

/**
 * **Act 2 (`14.0–26.0 s`, 12.0 s, clock `0:38` stopped, `56–59`) — "벤치의 틈"**:
 * - `14.0–17.0 s` (`s010-b040`): Coach signals timeout toward scorer's table; grey-shirted
 *   referee raises both arms calling timeout; cut to Shohoku bench where Sakuragi sits hunched
 *   frustrated at the bench end with sneakers stretched out into the aisle.
 * - `17.0–23.5 s` (`s010-b050`): Miyagi walks up right in front of Sakuragi's shoes -> Sakuragi
 *   looks up, scoots smoothly one seat along the bench (`Seated.shift`) making room -> Miyagi sits
 *   tight shoulder-to-shoulder beside him (`Seated.sit`, ~0.62 m apart!) -> Miyagi points clearly
 *   to the open weak-side court space (`Everyday.pointAt`), then opens BOTH palms wide ("비면 줄게.") ->
 *   Sakuragi looks toward the open court, snaps back, opens BOTH palms wide & gives a firm nod!
 * - `23.5–26.0 s` (`s010-b060`): Referee waves players back on court; Sakuragi and Miyagi rise
 *   together cleanly (`Seated.rise`) and stride briskly onto the court while `shohoku-14` prepares the inbound!
 */
export function prepareAct2BenchTimeout(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
  referee: IRefereeSubject,
): IRightHerePreparedAct {
  // Use 2.5 s pre-roll so Sakuragi is ALREADY seated on the bench at Act 2 Frame 0 (`t = 14.0 s`)!
  const preRoll = 2.5;

  // Shohoku bench along `+X` (`benchX = 8.45`, facing `-X` into court, `z ∈ [0.6, 3.1]`).
  // Sakuragi sits at `z = 2.75`, scoots cleanly `+0.14 m` (within foot-reach bounds of `Seated.shift`) to `z = 2.89`,
  // and Miyagi sits cleanly shoulder-to-shoulder beside him at `z = 2.08` (`~0.75 m` separation, ZERO overlap!).
  const pSakStand = { x: 8.16, y: 0, z: 2.75 };
  const pMiyagiStart = { x: 6.45, y: 0, z: 2.35 };
  const pMiyagiStopAtFeet = { x: 7.38, y: 0, z: 2.68 };
  const pMiyagiSitStand = { x: 8.16, y: 0, z: 2.08 };

  const pCoach = { x: 7.55, y: 0, z: -0.35 }; // Sideline near scorer's table -> steps toward bench huddle
  const pCoachHuddle = { x: 7.48, y: 0, z: 0.75 };
  const pReferee = { x: 6.45, y: 0, z: -1.45 }; // Near scorer's table in grey shirt & black pants!

  const emptyWeakSideCourt: IAutoMovieVector3 = { x: 1.85, y: 0.9, z: 4.55 };

  const sakSeat = makeBenchSeat(subjects.sakuragi.body, pSakStand);
  const miyagiSeat = makeBenchSeat(subjects.miyagi.body, pMiyagiSitStand);

  const performers: IAutoMovieMotionHumanPerformer[] = [
    { subject: "sakuragi", body: subjects.sakuragi.body, at: pSakStand, yaw: -90, proficiency: TRAINED },
    { subject: "miyagi", body: subjects.miyagi.body, at: pMiyagiStart, yaw: yawToward(pMiyagiStart, pSakStand), proficiency: ELITE },
    { subject: "coach", body: subjects.coach.body, at: pCoach, yaw: yawToward(pCoach, { x: COURT_GEOMETRY.scorerTableX, y: 0, z: -1.65 }), proficiency: TRAINED },
    { subject: "referee", body: referee.body, at: pReferee, yaw: yawToward(pReferee, { x: 0, y: 0, z: 1.5 }), proficiency: TRAINED },
    // Teammates gathered near bench huddle behind Coach (`z <= 0.75`, completely clear of Miyagi/Sakuragi two-shot!)
    { subject: "shohoku-4", body: subjects["shohoku-4"].body, at: { x: 6.75, y: 0, z: -0.25 }, yaw: 80, proficiency: TRAINED },
    { subject: "shohoku-11", body: subjects["shohoku-11"].body, at: { x: 6.85, y: 0, z: 0.55 }, yaw: 110, proficiency: TRAINED },
    { subject: "shohoku-14", body: subjects["shohoku-14"].body, at: { x: 5.55, y: 0, z: 5.95 }, yaw: -145, proficiency: TRAINED },
    { subject: "bench-1", body: subjects["bench-1"].body, at: { x: 8.12, y: 0, z: 0.55 }, yaw: -90, proficiency: TRAINED },
    { subject: "bench-2", body: subjects["bench-2"].body, at: { x: 8.12, y: 0, z: 1.25 }, yaw: -90, proficiency: TRAINED },
    { subject: "bench-3", body: subjects["bench-3"].body, at: { x: 8.05, y: 0, z: -0.95 }, yaw: -75, proficiency: TRAINED },
    // Opponent team huddled across the far `-X` court side
    { subject: "defender-6", body: subjects["defender-6"].body, at: { x: -4.8, y: 0, z: 1.2 }, yaw: 85, proficiency: TRAINED },
    { subject: "defender-12", body: subjects["defender-12"].body, at: { x: -4.5, y: 0, z: 2.3 }, yaw: 105, proficiency: TRAINED },
    { subject: "opp-8", body: subjects["opp-8"].body, at: { x: -5.4, y: 0, z: 2.0 }, yaw: 75, proficiency: TRAINED },
    { subject: "opp-9", body: subjects["opp-9"].body, at: { x: -5.2, y: 0, z: 0.5 }, yaw: 65, proficiency: TRAINED },
    { subject: "opp-15", body: subjects["opp-15"].body, at: { x: -3.9, y: 0, z: 1.6 }, yaw: -85, proficiency: TRAINED },
  ];

  // Sakuragi sits during pre-roll (0..2.4s), stays frustrated until Miyagi arrives (`F ≈ 17.5 s` / `P ≈ 6.0 s`),
  // shifts one place along the bench (`by: -0.52` -> slides right/south toward +Z along bench!),
  // watches Miyagi point to empty court, opens BOTH palms wide, nods firmly, then rises onto court!
  const sakuragiChain = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "sit",
      anchor: "sakuragi-bench-sit",
      template: Seated.sit,
      params: {
        seat: sakSeat,
        back: "slump",
        hold: 4.1,
      },
    })
    // Looks up at Miyagi standing right in front of his sneakers (`F ≈ 17.6 s`)
    .over((ov) =>
      ov
        .play({
          name: "look",
          template: Everyday.look,
          params: {
            target: { kind: "point", at: { x: pMiyagiStopAtFeet.x, y: 1.48, z: pMiyagiStopAtFeet.z }, frame: "world" },
            recruit: "head",
            cue: "seen",
            duration: 1.2,
          },
        })
        .sync({ of: "sakuragi-bench-sit", event: "seated", offset: 2.4 }),
    )
    // Scoots cleanly along the bench (`by: 0.14` within single-stance foot reach of `Seated.shift`),
    // opening generous shoulder-to-shoulder room beside Miyagi at `z = 2.08`!
    .play({
      name: "shift",
      anchor: "sakuragi-bench-shift",
      template: Seated.shift,
      params: {
        by: 0.14,
        seatOff: 0.18,
        seatContact: 0.72,
        seconds: 5.5,
      },
    })
    // While seated beside Miyagi: looks at Miyagi -> follows Miyagi's finger to empty court -> snaps back -> opens palms & nods!
    .over((ov) =>
      ov
        .play({
          name: "look",
          template: Everyday.look,
          params: {
            target: { kind: "point", at: { x: pMiyagiSitStand.x, y: 1.32, z: pMiyagiSitStand.z }, frame: "world" },
            recruit: "head",
            cue: "seen",
            duration: 1.0,
          },
        })
        .sync({ of: "sakuragi-bench-shift", event: "seatContact", offset: 0.65 })
        .play({
          name: "look",
          template: Everyday.look,
          params: {
            target: { kind: "point", at: emptyWeakSideCourt, frame: "world" },
            recruit: "trunk",
            cue: "seen",
            duration: 0.85,
          },
        })
        .play({
          name: "gesture",
          anchor: "sakuragi-bench-palms",
          template: Everyday.gesture,
          params: {
            kind: "palmsUp",
            hold: 0.85,
            effort: { time: 0.65, weight: 0.45, flow: 0.35 },
          },
        })
        .play({
          name: "gesture",
          anchor: "sakuragi-bench-nod",
          template: Everyday.gesture,
          params: {
            kind: "nod",
            count: 2,
            effort: { time: 0.5, weight: 0.5, flow: 0.35 },
          },
        }),
    )
    // Rises briskly with Miyagi (`F ≈ 23.6 s`) and strides onto court!
    .play({
      name: "rise",
      anchor: "sakuragi-bench-rise",
      template: Seated.rise,
      params: {
        seatOff: 0.32,
        standing: 0.85,
        seconds: 0.98,
      },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: { x: 5.35, y: 0, z: 3.15 }, pace: "fast", face: -90 },
    });

  // Miyagi walks right up to Sakuragi's feet (`F ≈ 17.0..18.0 s`), pauses while Sakuragi scoots over,
  // steps to the open bench spot & sits shoulder-to-shoulder (`F ≈ 18.8..23.5 s`), points to empty court,
  // opens BOTH palms wide ("비면 줄게."), then rises with Sakuragi onto the court!
  const miyagiChain = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 4.55, at: pSakStand, depth: 0.08, pitch: 12, relax: 0 },
    })
    .play({
      name: "walk",
      anchor: "miyagi-approach-feet",
      template: Gait.walk,
      params: { to: pMiyagiStopAtFeet, pace: "normal", face: yawToward(pMiyagiStopAtFeet, pSakStand) },
    })
    .play({
      name: "look",
      template: Everyday.look,
      params: {
        target: { kind: "point", at: { x: pSakStand.x, y: 1.05, z: pSakStand.z }, frame: "world" },
        recruit: "head",
        cue: "seen",
        duration: 0.72,
      },
    })
    .play({
      name: "walk",
      anchor: "miyagi-step-to-seat",
      template: Gait.walk,
      params: { to: pMiyagiSitStand, pace: "normal", face: -90 },
    })
    .play({
      name: "sit",
      anchor: "miyagi-bench-sit",
      template: Seated.sit,
      params: {
        seat: miyagiSeat,
        hold: 2.55,
      },
    })
    .over((ov) =>
      ov
        // Points clearly toward the empty weak-side court space!
        .play({
          name: "pointAt",
          anchor: "miyagi-point-court",
          template: Everyday.pointAt,
          params: {
            side: "left",
            target: {
              type: "world",
              transform: { position: emptyWeakSideCourt, rotation: { x: 0, y: 0, z: 0, w: 1 } },
            },
            approach: 0.45,
            recovery: 0.4,
          },
        })
        .sync({ of: "miyagi-bench-sit", event: "seated", offset: 0.25 })
        // Opens BOTH palms wide ("비면 줄게.")!
        .play({
          name: "gesture",
          anchor: "miyagi-open-palms",
          template: Everyday.gesture,
          params: {
            kind: "palmsUp",
            hold: 1.35,
            effort: { time: 0.65, weight: 0.4, flow: 0.35 },
          },
        }),
    )
    .play({
      name: "rise",
      anchor: "miyagi-bench-rise",
      template: Seated.rise,
      params: {
        seatOff: 0.32,
        standing: 0.85,
        seconds: 0.98,
      },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: { x: 5.15, y: 0, z: 2.05 }, pace: "fast", face: -90 },
    });

  // Coach signals timeout clearly (`F ≈ 14.0..16.5 s`), walks over to huddle & instructs bench!
  const coachChain = AutoMovieMotionHumanChain.subject("coach")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.2, at: { x: COURT_GEOMETRY.scorerTableX, y: 1.2, z: -1.65 }, depth: 0.06, pitch: 10, relax: 0 },
    })
    .play({
      name: "gesture",
      anchor: "coach-timeout-signal",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 1.3, effort: { time: 0.45, weight: 0.55, flow: 0.35 } },
    })
    .play({
      name: "walk",
      template: Gait.walk,
      params: { to: pCoachHuddle, pace: "normal", face: -105 },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 3.5, effort: { time: 0.65, weight: 0.45, flow: 0.4 } },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "clap", count: 4, hold: 1.5, effort: { time: 0.45, weight: 0.5, flow: 0.4 } },
    });

  // Grey-shirted Referee calls timeout with both arms high (`F ≈ 14.5..16.8 s`), then calls players back at `F ≈ 23.3 s`!
  const refereeChain = AutoMovieMotionHumanChain.subject("referee")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 2.6, at: pCoach, depth: 0.05, pitch: 8, relax: 0 },
    })
    .play({
      name: "gesture",
      anchor: "ref-timeout-call",
      template: Everyday.gesture,
      params: { kind: "cheer", count: 1, hold: 1.5, effort: { time: 0.55, weight: 0.5, flow: 0.35 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 6.2, at: pSakStand, depth: 0.05, pitch: 8, relax: 0 },
    })
    .play({
      name: "gesture",
      anchor: "ref-resume-wave",
      template: Everyday.gesture,
      params: { kind: "wave", hand: "right", count: 3, effort: { time: 0.45, weight: 0.55, flow: 0.4 } },
    });

  // Alive background bench & huddle participants
  const makeHuddleListener = (id: BasketballCastId, lookAt: IAutoMovieVector3, phase: number) =>
    AutoMovieMotionHumanChain.subject(id)
      .play({ name: "ready", template: Court.ready, params: { hold: 3.8 + phase, at: lookAt, depth: 0.08, pitch: 14, relax: 0 } })
      .play({ name: "gesture", template: Everyday.gesture, params: { kind: "nod", count: 2, effort: { time: 0.55, weight: 0.45, flow: 0.4 } } })
      .play({ name: "ready", template: Court.ready, params: { hold: 4.5, at: lookAt, depth: 0.08, pitch: 14, relax: 0 } })
      .play({ name: "gesture", template: Everyday.gesture, params: { kind: "clap", count: 3, hold: 1.8, effort: { time: 0.5, weight: 0.45, flow: 0.4 } } }).node;

  const shohoku14Inbounder = AutoMovieMotionHumanChain.subject("shohoku-14")
    .play({ name: "ready", template: Court.ready, params: { hold: 8.5, at: pSakStand, depth: 0.08, pitch: 14, relax: 0 } })
    .play({ name: "walk", template: Gait.walk, params: { to: { x: 2.35, y: 0, z: 7.05 }, pace: "normal", face: 180 } })
    .play({ name: "ready", template: Court.ready, params: { hold: 2.5, at: { x: 0, y: 1.2, z: 2.0 }, depth: 0.1, pitch: 16, relax: 0 } }).node;

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "right-here-act2-v1",
    performers,
    props: [],
    composition: {
      type: "parallel",
      parts: [
        sakuragiChain.node,
        miyagiChain.node,
        coachChain.node,
        refereeChain.node,
        makeHuddleListener("shohoku-4", pCoachHuddle, 0.2),
        makeHuddleListener("shohoku-11", pCoachHuddle, 0.6),
        shohoku14Inbounder,
        makeHuddleListener("bench-1", pCoachHuddle, 0.3),
        makeHuddleListener("bench-2", pCoachHuddle, 0.7),
        makeHuddleListener("bench-3", pCoachHuddle, 0.5),
        makeHuddleListener("defender-6", { x: -4.8, y: 1.2, z: 1.6 }, 0.1),
        makeHuddleListener("defender-12", { x: -4.8, y: 1.2, z: 1.6 }, 0.4),
        makeHuddleListener("opp-8", { x: -4.8, y: 1.2, z: 1.6 }, 0.2),
        makeHuddleListener("opp-9", { x: -4.8, y: 1.2, z: 1.6 }, 0.5),
        makeHuddleListener("opp-15", { x: -4.8, y: 1.2, z: 1.6 }, 0.3),
      ],
    },
  });

  const performance = prepared.value;

  return {
    id: "act2-bench-timeout",
    start: 14.0,
    end: 26.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: true,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      // During timeout, ball rests cleanly on the scorer's table (`x = 8.15, z = -1.65, y = 0.88`)
      // and moves to the baseline inbounder at `t >= 24.5 s`!
      if (filmSeconds >= 24.5) {
        const b = performance.bones("shohoku-14")(preRoll + (filmSeconds - 14.0));
        const rh = b[39]?.worldPosition ?? { x: 2.35, y: 1.12, z: 6.8 };
        return { position: { x: rh.x, y: rh.y, z: rh.z - 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 } };
      }
      return {
        position: { x: COURT_GEOMETRY.scorerTableX - 0.15, y: 0.87, z: -1.65 },
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      };
    },
  };
}

void RIGHT_HERE_PRE_ROLL_SECONDS;
void COURT_TARGETS;
