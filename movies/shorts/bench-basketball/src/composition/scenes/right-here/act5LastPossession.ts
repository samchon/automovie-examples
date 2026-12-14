import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanCourt as Court,
  AutoMovieMotionHumanEveryday as Everyday,
  AutoMovieMotionHumanGait as Gait,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanTouch as Touch,
} from "@automovie/motions";

import {
  createGameBallProp,
  evaluatePostKissBallTransform,
  GAME_BALL_ID,
} from "../../../entities/basketballBall";
import type {
  BasketballCastId,
  IBasketballSubject,
} from "../../../entities/players";
import {
  COURT_GEOMETRY,
  COURT_MARKS,
  COURT_TARGETS,
  ONE_STEP_PRE_ROLL_SECONDS,
  ONE_STEP_TIMING,
} from "../../../laws/courtLayout";
import {
  type IRightHerePreparedAct,
  RIGHT_HERE_TIMING,
  yawToward,
} from "./rightHereLayout";

/**
 * **Act 5 (`51.0–66.0 s`, 15.0 s, clock `10.0 -> 0.0 -> 60–59`) — "여기 있어"**:
 * The complete decisive last possession + rim-under mutual recognition & high-five:
 * - `51.0–55.2 s` (`s010-b120`, `10.0 -> 5.8`): Live right-wing dribble + #6 hip-to-hip guard +
 *   Sakuragi's old Act 1 habit flashes ("나한테! 내가 넣어!") -> #12 steps out -> Sakuragi's eyes
 *   lock onto #12's help foot recalling Miyagi's bench lesson!
 * - `55.2–58.6 s` (`s010-b130`, `5.8 -> 2.4`): Sakuragi explodes under the rim to the empty left
 *   weak-side block, plants cleanly facing Miyagi with BOTH palms wide open -> Miyagi throws a sharp
 *   trunk-recruited pass-fake (`57.8–58.3 s`) while dribbling -> #12 bites hard lunging left!
 * - `58.6–62.5 s` (`s010-b140`, `2.4 -> 0.0 -> swish`): Miyagi explodes low past #6 into the open
 *   right lane -> running Right-Left gather -> explosive left-foot one-hand finger-roll release at
 *   `0.3` (`60.7 s`) -> crimson backboard LED flashes at `0.0` (`61.0 s`) while ball is airborne ->
 *   glass kiss (`61.5 s`), swish (`61.8 s`), elastic landing & court bounce (`62.5 s`)!
 * - `62.5–66.0 s` (`s010-b150`): `60–59` flip, #12 shock slump, bench & teammates erupt, Miyagi
 *   closes under the rim (`~0.88 m`), mutual grins/nod/shrug, decisive palm-to-palm `Touch.highFive`
 *   (`64.3–64.6 s`), and alive celebratory finish through `66.0 s` (1980 frames)!
 */
export interface IAct5Prepared extends IRightHerePreparedAct {
  readonly releaseAtFilm: number;
  readonly glassKissAtFilm: number;
  readonly highFiveMeetAtFilm: number;
}

export function prepareAct5LastPossession(
  subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>,
): IAct5Prepared {
  const preRoll = ONE_STEP_PRE_ROLL_SECONDS;
  const actStart = RIGHT_HERE_TIMING.act5Start;

  const trained = { type: "level", level: "trained" } as const;
  const elite = { type: "level", level: "elite" } as const;

  // Perimeter 3-pair court marks (strictly natural front-facing yaws — ZERO backward shoulder twists!)
  const pShohoku4Start = { x: 0.75, y: 0, z: -2.05 };
  const pShohoku4Reloc = { x: 1.85, y: 0, z: -1.55 };
  const pOpp15Start = { x: 0.65, y: 0, z: -0.98 };

  const pShohoku11Start = { x: 5.25, y: 0, z: 1.55 };
  const pShohoku11Reloc = { x: 5.55, y: 0, z: 2.75 };
  const pOpp9Start = { x: 4.35, y: 0, z: 2.15 };

  const pShohoku14Start = { x: -4.85, y: 0, z: -3.55 };
  const pShohoku14Reloc = { x: -5.45, y: 0, z: -2.55 };
  const pOpp8Start = { x: -4.22, y: 0, z: -2.65 };

  const pCoach = { x: 7.72, y: 0, z: -0.45 };
  const pBench1 = { x: 7.82, y: 0, z: 0.75 };
  const pBench2 = { x: 7.82, y: 0, z: 1.85 };
  const pBench3 = { x: 7.82, y: 0, z: 2.95 };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: "miyagi",
      body: subjects.miyagi.body,
      at: COURT_MARKS.miyagiPreRoll,
      yaw: yawToward(COURT_MARKS.miyagiPreRoll, COURT_TARGETS.rimCenter),
      proficiency: elite,
    },
    {
      subject: "sakuragi",
      body: subjects.sakuragi.body,
      at: COURT_MARKS.sakuragiOpen,
      yaw: yawToward(COURT_MARKS.sakuragiOpen, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "defender-6",
      body: subjects["defender-6"].body,
      at: COURT_MARKS.def6Open,
      yaw: yawToward(COURT_MARKS.def6Open, COURT_MARKS.miyagiPreRoll),
      proficiency: trained,
    },
    {
      subject: "defender-12",
      body: subjects["defender-12"].body,
      at: COURT_MARKS.def12Open,
      yaw: yawToward(COURT_MARKS.def12Open, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "shohoku-4",
      body: subjects["shohoku-4"].body,
      at: pShohoku4Start,
      yaw: yawToward(pShohoku4Start, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "opp-15",
      body: subjects["opp-15"].body,
      at: pOpp15Start,
      yaw: yawToward(pOpp15Start, pShohoku4Start),
      proficiency: trained,
    },
    {
      subject: "shohoku-11",
      body: subjects["shohoku-11"].body,
      at: pShohoku11Start,
      yaw: yawToward(pShohoku11Start, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "opp-9",
      body: subjects["opp-9"].body,
      at: pOpp9Start,
      yaw: yawToward(pOpp9Start, pShohoku11Start),
      proficiency: trained,
    },
    {
      subject: "shohoku-14",
      body: subjects["shohoku-14"].body,
      at: pShohoku14Start,
      yaw: yawToward(pShohoku14Start, COURT_TARGETS.rimCenter),
      proficiency: trained,
    },
    {
      subject: "opp-8",
      body: subjects["opp-8"].body,
      at: pOpp8Start,
      yaw: yawToward(pOpp8Start, pShohoku14Start),
      proficiency: trained,
    },
    { subject: "coach", body: subjects.coach.body, at: pCoach, yaw: -95, proficiency: trained },
    { subject: "bench-1", body: subjects["bench-1"].body, at: pBench1, yaw: -102, proficiency: trained },
    { subject: "bench-2", body: subjects["bench-2"].body, at: pBench2, yaw: -108, proficiency: trained },
    { subject: "bench-3", body: subjects["bench-3"].body, at: pBench3, yaw: -115, proficiency: trained },
  ];

  const props: IAutoMovieMotionHumanProp[] = [
    createGameBallProp({
      x: COURT_MARKS.miyagiPreRoll.x - 0.2,
      y: 0.96,
      z: COURT_MARKS.miyagiPreRoll.z + 0.2,
    }),
  ];

  const miyagiDribblePalm: IAutoMovieVector3 = { x: -0.27, y: 0.14, z: 0.2 };
  const miyagiDribbleStroke = 0.08;
  const miyagiDriveYaw = yawToward(
    COURT_MARKS.miyagiPassFakeStep,
    COURT_MARKS.miyagiDriveEnd,
  );

  const miyagiPreMeet = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "walk",
      anchor: "miyagi-attack-open",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiCrossover,
        pace: "normal",
        face: yawToward(COURT_MARKS.miyagiCrossover, COURT_TARGETS.rimCenter),
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        anchor: "miyagi-dribble-open",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 7,
          period: 0.405,
          contact: 0.14,
          palm: miyagiDribblePalm,
          stroke: miyagiDribbleStroke,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "miyagi-hesitate",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiHesitate,
        pace: "slow",
        face: yawToward(COURT_MARKS.miyagiHesitate, COURT_TARGETS.rimCenter),
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        anchor: "miyagi-dribble-hesitate",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 4,
          period: 0.38,
          contact: 0.13,
          palm: { x: -0.27, y: 0.12, z: 0.19 },
          stroke: 0.075,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "miyagi-probe",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiProbe,
        pace: "slow",
        face: yawToward(COURT_MARKS.miyagiProbe, COURT_TARGETS.rimCenter),
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        anchor: "miyagi-dribble-probe",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 5,
          period: 0.415,
          contact: 0.14,
          palm: miyagiDribblePalm,
          stroke: miyagiDribbleStroke,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "miyagi-pass-fake-step",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiPassFakeStep,
        pace: "slow",
        face: miyagiDriveYaw,
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        anchor: "miyagi-dribble-pass-fake",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 2,
          period: 0.36,
          contact: 0.12,
          palm: miyagiDribblePalm,
          stroke: miyagiDribbleStroke,
        },
      }),
    )
    .over((ov) =>
      ov.play({
        name: "look",
        anchor: "miyagi-pass-fake",
        template: Everyday.look,
        params: {
          target: {
            kind: "point",
            at: {
              x: COURT_MARKS.sakuragiLeftBlock.x,
              y: 1.35,
              z: COURT_MARKS.sakuragiLeftBlock.z,
            },
            frame: "world",
          },
          recruit: "trunk",
          cue: "seen",
          duration: 0.72,
        },
      }),
    )
    .play({
      name: "run",
      anchor: "miyagi-drive",
      template: Gait.run,
      params: {
        to: COURT_MARKS.miyagiGather,
        pace: "run",
      },
    })
    .over((ov) =>
      ov.play({
        name: "dribble",
        anchor: "miyagi-dribble-drive",
        template: Court.dribble,
        params: {
          ball: GAME_BALL_ID,
          hand: "right",
          count: 1,
          period: 0.38,
          contact: 0.12,
          palm: { x: -0.26, y: 0.16, z: 0.2 },
          stroke: 0.075,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "miyagi-gather-steps",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiDriveEnd,
        pace: "fast",
      },
    })
    .until({ type: "share", ratio: 0.4 })
    .play({
      name: "layup",
      anchor: "miyagi-layup",
      template: Court.layup,
      params: {
        prop: GAME_BALL_ID,
        at: COURT_TARGETS.backboardKiss,
        hand: "right",
        feet: "left",
        apex: 0.44,
        push: 0.18,
        depth: 48,
        flightDuration: 0.78,
        recover: 0,
      },
    })
    .play({
      name: "stand",
      anchor: "miyagi-land-absorb",
      template: Everyday.stand,
      params: { hold: 0.36, sway: 0 },
    })
    .over((ov) =>
      ov.play({
        name: "look",
        anchor: "miyagi-watch-swish",
        template: Everyday.look,
        params: {
          target: { kind: "point", at: COURT_TARGETS.rimCenter, frame: "world" },
          recruit: "head",
          cue: "seen",
          duration: 0.36,
        },
      }),
    )
    .play({
      name: "walk",
      anchor: "miyagi-approach-sakuragi",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.miyagiCelebrate,
        pace: "normal",
        face: yawToward(COURT_MARKS.miyagiCelebrate, COURT_MARKS.sakuragiCelebrate),
      },
    })
    .play({
      name: "gesture",
      anchor: "miyagi-nod",
      template: Everyday.gesture,
      params: {
        kind: "nod",
        count: 1,
        effort: { time: 0.75, weight: 0.2, flow: 0.2 },
      },
    });

  const sakuragiPreMeet = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "ready",
      anchor: "sakuragi-ready",
      template: Court.ready,
      params: {
        hold: 2.35,
        at: COURT_MARKS.miyagiOpen,
        depth: 0.105,
        pitch: 18,
      },
    })
    .play({
      name: "walk",
      anchor: "sakuragi-crowd-lane",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.sakuragiCrowd,
        pace: "fast",
        face: yawToward(COURT_MARKS.sakuragiCrowd, COURT_MARKS.miyagiHesitate),
      },
    })
    .play({
      name: "gesture",
      anchor: "sakuragi-call-ball",
      template: Everyday.gesture,
      params: {
        kind: "wave",
        hand: "right",
        count: 1,
        effort: { time: 0.2, weight: 0.75, flow: 0.35 },
      },
    })
    .until({ type: "event", event: "retract" })
    .play({
      name: "look",
      anchor: "sakuragi-read-foot",
      template: Everyday.look,
      params: {
        target: {
          kind: "point",
          at: { x: COURT_MARKS.def12HelpWall.x, y: 0.15, z: COURT_MARKS.def12HelpWall.z },
          frame: "world",
        },
        recruit: "head",
        cue: "seen",
        duration: 0.22,
      },
    })
    .play({
      name: "look",
      anchor: "sakuragi-spot-left",
      template: Everyday.look,
      params: {
        target: {
          kind: "point",
          at: { x: COURT_MARKS.sakuragiLeftBlock.x, y: 0.6, z: COURT_MARKS.sakuragiLeftBlock.z },
          frame: "world",
        },
        recruit: "trunk",
        cue: "seen",
        duration: 0.22,
      },
    })
    .play({
      name: "run",
      anchor: "sakuragi-cut-under-rim",
      template: Gait.run,
      params: {
        to: COURT_MARKS.sakuragiLeftBlock,
        via: [COURT_MARKS.sakuragiBehind12, COURT_MARKS.sakuragiUnderRim],
        pace: "sprint",
        face: yawToward(COURT_MARKS.sakuragiLeftBlock, COURT_MARKS.miyagiPassFakeStep),
      },
    })
    .play({
      name: "gesture",
      anchor: "sakuragi-open-palms",
      template: Everyday.gesture,
      params: {
        kind: "palmsUp",
        hold: 3.95,
        effort: { time: 0.65, weight: 0.4, flow: 0.3 },
      },
    })
    .play({
      name: "walk",
      anchor: "sakuragi-step-in",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.sakuragiCelebrate,
        pace: "fast",
        face: yawToward(COURT_MARKS.sakuragiCelebrate, COURT_MARKS.miyagiCelebrate),
      },
    })
    .play({
      name: "gesture",
      anchor: "sakuragi-shrug",
      template: Everyday.gesture,
      params: {
        kind: "shrug",
        effort: { time: 0.85, weight: 0.35, flow: 0.35 },
      },
    })
    .until({ type: "event", event: "retract" });

  const miyagiAndSakuragiMeet = AutoMovieMotionHumanChain.together([
    {
      chain: miyagiPreMeet,
      playing: {
        name: "highFive",
        anchor: "miyagi-high-five",
        template: Touch.highFive,
        params: { partner: "sakuragi", kind: "high" as const, hand: "right" as const },
      },
    },
    {
      chain: sakuragiPreMeet,
      playing: {
        name: "highFive",
        anchor: "sakuragi-high-five",
        template: Touch.highFive,
        params: { partner: "miyagi", kind: "high" as const, hand: "right" as const },
      },
    },
  ]);

  const miyagiAndSakuragi = miyagiAndSakuragiMeet.next(
    AutoMovieMotionHumanChain.subject("miyagi")
      .play({
        name: "gesture",
        anchor: "miyagi-celebrate-end",
        template: Everyday.gesture,
        params: {
          kind: "fistPump",
          hand: "right",
          count: 2,
          pump: { place: { height: "shoulder", lateral: "outside", distance: "near" }, drop: 0.16 },
          hold: 1.5,
          effort: { time: 1.0, weight: 0.5, flow: 0.4 },
        },
      })
      .with(
        AutoMovieMotionHumanChain.subject("sakuragi").play({
          name: "gesture",
          anchor: "sakuragi-celebrate-end",
          template: Everyday.gesture,
          params: {
            kind: "fistPump",
            hand: "right",
            count: 2,
            pump: { place: { height: "crown", lateral: "outside", distance: "near" }, drop: 0.2 },
            hold: 1.5,
            effort: { time: 1.0, weight: 0.55, flow: 0.4 },
          },
        }),
      ).node,
  );

  const def6Chain = AutoMovieMotionHumanChain.subject("defender-6")
    .play({
      name: "guard",
      anchor: "def6-guard",
      template: Court.guard,
      params: {
        opponent: "miyagi",
        protect: COURT_TARGETS.rimCenter,
        gap: 0.94,
        bias: 0.32,
        seconds: 8.45,
        reactionLag: 0.14,
        contest: "left",
      },
    })
    .play({
      name: "run",
      anchor: "def6-chase",
      template: Gait.run,
      params: {
        to: COURT_MARKS.def6Chase,
        via: [COURT_MARKS.def6ChaseVia],
        pace: "run",
        face: yawToward(COURT_MARKS.def6Chase, COURT_TARGETS.rimCenter),
      },
    })
    .play({
      name: "highHandContest",
      anchor: "def6-contest",
      template: Court.highHandContest,
      params: { at: COURT_TARGETS.rimCenter, manner: { pace: 1.3 } },
    })
    .play({
      name: "look",
      anchor: "def6-stare-scoreboard",
      template: Everyday.look,
      params: {
        target: { kind: "point", at: COURT_GEOMETRY.endWallScoreboardPos, frame: "world" },
        recruit: "head",
        cue: "seen",
        duration: 1.2,
      },
    })
    .play({
      name: "gesture",
      anchor: "def6-slump",
      template: Everyday.gesture,
      params: { kind: "slump", hold: 4.5 },
    });

  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      anchor: "def12-coil",
      template: Court.boxOut,
      params: { hold: 4.95, at: COURT_MARKS.miyagiOpen, depth: 0.105, pitch: 18, relax: 0 },
    })
    .play({
      name: "walk",
      anchor: "def12-help-step",
      template: Gait.walk,
      params: {
        to: COURT_MARKS.def12HelpWall,
        pace: "fast",
        face: yawToward(COURT_MARKS.def12HelpWall, COURT_MARKS.miyagiProbe),
      },
    })
    .play({
      name: "boxOut",
      anchor: "def12-wall-hold",
      template: Court.boxOut,
      params: { hold: 1.75, at: COURT_MARKS.miyagiProbe, depth: 0.105, pitch: 19, relax: 0 },
    })
    .play({
      name: "run",
      anchor: "def12-pass-lunge",
      template: Gait.run,
      params: {
        to: COURT_MARKS.def12PassLunge,
        pace: "run",
        face: yawToward(COURT_MARKS.def12PassLunge, COURT_MARKS.sakuragiLeftBlock),
      },
    })
    .over((ov) =>
      ov.play({
        name: "gesture",
        anchor: "def12-stab-arm",
        template: Everyday.gesture,
        params: {
          kind: "stopPalm",
          hand: "left",
          hold: 0.25,
          effort: { time: 0.7, weight: 0.6, flow: 0.4 },
        },
      }),
    )
    .play({
      name: "run",
      anchor: "def12-recover",
      template: Gait.run,
      params: {
        to: COURT_MARKS.def12LateContest,
        pace: "run",
        face: yawToward(COURT_MARKS.def12LateContest, COURT_MARKS.miyagiTakeoff),
      },
    })
    .play({
      name: "highHandContest",
      anchor: "def12-late-contest",
      template: Court.highHandContest,
      params: { at: COURT_TARGETS.rimCenter, manner: { pace: 1.35 } },
    })
    .play({
      name: "crouch",
      anchor: "def12-shock-slump",
      template: Everyday.crouch,
      params: { depth: "partial", hold: 5.5 },
    });

  const buildShohokuWingChain = (
    subject: BasketballCastId,
    relocMark: IAutoMovieVector3,
    holdBeforeCut: number,
    holdAfterCut: number,
    celebration: "cheer" | "fistPump",
  ) =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: holdBeforeCut + 0.3, at: COURT_MARKS.miyagiCrossover, depth: 0.105, pitch: 18 },
      })
      .play({
        name: "walk",
        template: Gait.walk,
        params: { to: relocMark, pace: "normal", face: yawToward(relocMark, COURT_TARGETS.rimCenter) },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: holdAfterCut + 0.3, at: COURT_TARGETS.rimCenter, depth: 0.108, pitch: 19 },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          celebration === "cheer"
            ? { kind: "cheer", count: 5, hold: 2.8, effort: { time: 0.55, weight: 0.6, flow: 0.4 } }
            : {
                kind: "fistPump",
                hand: "right",
                count: 5,
                pump: { place: { height: "crown", lateral: "outside", distance: "near" }, drop: 0.24 },
                hold: 2.8,
                effort: { time: 0.55, weight: 0.7, flow: 0.4 },
              },
      });

  const buildOppWingGuardChain = (
    subject: BasketballCastId,
    opponent: BasketballCastId,
    guardSeconds: number,
    contestHand: "left" | "right",
  ) =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: "guard",
        template: Court.guard,
        params: {
          opponent,
          protect: COURT_TARGETS.rimCenter,
          gap: 1.08,
          seconds: guardSeconds,
          reactionLag: 0.18,
          contest: contestHand,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params: { kind: "slump", hold: 5.5 },
      });

  const buildBenchPlayerChain = (
    subject: BasketballCastId,
    firstHold: number,
    midGesture: "clap" | "fistPump" | "wave",
    secondHold: number,
    celebration: "cheer" | "fistPump",
  ) =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: firstHold + 0.3, at: COURT_MARKS.miyagiCrossover, depth: 0.1, pitch: 17 },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          midGesture === "clap"
            ? { kind: "clap", count: 3, hold: 0.3, effort: { time: 0.5, weight: 0.5, flow: 0.4 } }
            : midGesture === "wave"
              ? { kind: "wave", hand: "right", count: 2, effort: { time: 0.6, weight: 0.5, flow: 0.4 } }
              : {
                  kind: "fistPump",
                  hand: "right",
                  count: 2,
                  pump: { place: { height: "shoulder", lateral: "outside", distance: "near" }, drop: 0.18 },
                  hold: 0.3,
                  effort: { time: 0.55, weight: 0.6, flow: 0.4 },
                },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: { hold: secondHold + 0.3, at: COURT_TARGETS.rimCenter, depth: 0.105, pitch: 18 },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          celebration === "cheer"
            ? { kind: "cheer", count: 5, hold: 2.8, effort: { time: 0.55, weight: 0.65, flow: 0.45 } }
            : {
                kind: "fistPump",
                hand: "right",
                count: 5,
                pump: { place: { height: "crown", lateral: "outside", distance: "near" }, drop: 0.24 },
                hold: 2.8,
                effort: { time: 0.55, weight: 0.7, flow: 0.45 },
              },
      });

  const coachChain = AutoMovieMotionHumanChain.subject("coach")
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 4.8, at: COURT_MARKS.miyagiCrossover, depth: 0.095, pitch: 16 },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "palmsUp", hold: 1.4, effort: { time: 0.5, weight: 0.55, flow: 0.4 } },
    })
    .play({
      name: "ready",
      template: Court.ready,
      params: { hold: 4.6, at: COURT_TARGETS.rimCenter, depth: 0.1, pitch: 18 },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: { kind: "clap", count: 7, hold: 2.5, effort: { time: 0.35, weight: 0.5, flow: 0.35 } },
    });

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "bench-basketball-right-here-act5-v1",
    performers,
    props,
    composition: {
      type: "parallel",
      parts: [
        miyagiAndSakuragi.node,
        def6Chain.node,
        def12Chain.node,
        buildShohokuWingChain("shohoku-4", pShohoku4Reloc, 3.6, 5.5, "cheer").node,
        buildOppWingGuardChain("opp-15", "shohoku-4", 12.2, "left").node,
        buildShohokuWingChain("shohoku-11", pShohoku11Reloc, 4.4, 4.7, "fistPump").node,
        buildOppWingGuardChain("opp-9", "shohoku-11", 12.2, "right").node,
        buildShohokuWingChain("shohoku-14", pShohoku14Reloc, 3.9, 5.1, "cheer").node,
        buildOppWingGuardChain("opp-8", "shohoku-14", 12.2, "left").node,
        coachChain.node,
        buildBenchPlayerChain("bench-1", 3.6, "clap", 5.6, "cheer").node,
        buildBenchPlayerChain("bench-2", 4.4, "fistPump", 4.6, "fistPump").node,
        buildBenchPlayerChain("bench-3", 5.0, "wave", 4.1, "cheer").node,
      ],
    },
  });

  const performance = prepared.value;
  const layupSeg = performance.segments("miyagi").find((s) => s.name === "jump" || s.name === "layup");
  const releaseEvent = layupSeg?.motion.events.find((e) => e.name === "release");
  const releaseAtPerf =
    layupSeg !== undefined && releaseEvent !== undefined
      ? layupSeg.offset + releaseEvent.time
      : preRoll + ONE_STEP_TIMING.releaseAt;
  const glassKissAtPerf = releaseAtPerf + 0.78;
  const releaseLocal = releaseAtPerf - preRoll;
  const glassKissLocal = glassKissAtPerf - preRoll;

  const highFiveSeg = performance.segments("miyagi").find((s) => s.name === "highFive");
  const meetEvent = highFiveSeg?.motion.events.find((e) => e.name === "meet");
  const highFiveLocal =
    highFiveSeg !== undefined && meetEvent !== undefined
      ? highFiveSeg.offset + meetEvent.time - preRoll
      : ONE_STEP_TIMING.highFiveMeetAt;

  const propReader = performance.prop(GAME_BALL_ID);
  const kissFrame = propReader(glassKissAtPerf);

  return {
    id: "act5-last-possession",
    start: actStart,
    end: 66.0,
    preRollSeconds: preRoll,
    performance,
    errors: prepared.success ? [] : prepared.errors,
    warnings: prepared.warnings ?? [],
    hasReferee: false,
    releaseAtFilm: actStart + releaseLocal,
    glassKissAtFilm: actStart + glassKissLocal,
    highFiveMeetAtFilm: actStart + highFiveLocal,
    ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform {
      const local = Math.max(0, Math.min(15.0, filmSeconds - actStart));
      const perfT = preRoll + local;
      if (perfT <= glassKissAtPerf) {
        return propReader(perfT);
      }
      return evaluatePostKissBallTransform(local, kissFrame, glassKissLocal);
    },
  };
}
