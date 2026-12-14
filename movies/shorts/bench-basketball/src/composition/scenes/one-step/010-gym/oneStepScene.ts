import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  IAutoMovieMotionError,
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
} from "../../../../entities/basketballBall";
import {
  ALL_BASKETBALL_CAST_IDS,
  prepareBasketballSubject,
  type BasketballCastId,
  type IBasketballSubject,
} from "../../../../entities/players";
import {
  COURT_GEOMETRY,
  COURT_MARKS,
  COURT_TARGETS,
  ONE_STEP_DURATION_SECONDS,
  ONE_STEP_PRE_ROLL_SECONDS,
  ONE_STEP_TIMING,
} from "../../../../laws/courtLayout";

/** Prepared motion performance and derived cue timings for **《한 발》 (`one-step`)**. */
export interface IOneStepPreparedScene {
  readonly durationSeconds: number;
  /** Pre-roll lead-in seconds before film `t = 0.000 s` (all poses sample `preRollSeconds + filmSeconds`). */
  readonly preRollSeconds: number;
  readonly subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly errors: readonly IAutoMovieMotionError[];
  readonly warnings: readonly IAutoMovieMotionError[];
  /** Actual played film second when Miyagi's layup releases the basketball. */
  readonly releaseAt: number;
  /** Actual played film second when the launched basketball kisses the backboard. */
  readonly glassKissAt: number;
  /** Actual played film second when Miyagi & Sakuragi's palms meet in the high-five. */
  readonly highFiveMeetAt: number;
  /** Read the game basketball's continuous world transform across `0..15.0 s`. */
  ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform;
}

function yawToward(from: IAutoMovieVector3, to: IAutoMovieVector3): number {
  return (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;
}

/**
 * Prepare the complete 14-player + basketball performance for **《한 발》 (`one-step`)**
 * strictly using installed `@automovie/motions` templates and public authoring operators.
 *
 * Uses `ONE_STEP_PRE_ROLL_SECONDS` (`1.5 s`) lead-in so every single performer on court
 * and bench is ALREADY mid-motion / deeply crouched in live athletic basketball posture
 * at Film Frame 0 (`t = 0.000 s`, Performance `t = 1.500 s`) — ZERO attention-pose!
 */
export function prepareOneStepScene(): IOneStepPreparedScene {
  const preRoll = ONE_STEP_PRE_ROLL_SECONDS;
  const subjectsRecord = {} as Record<BasketballCastId, IBasketballSubject>;
  for (const id of ALL_BASKETBALL_CAST_IDS) {
    subjectsRecord[id] = prepareBasketballSubject(id);
  }

  const trained = { type: "level", level: "trained" } as const;
  const elite = { type: "level", level: "elite" } as const;

  // Perimeter 3-pair court marks (live athletic spacing cuts + clean Court.guard tracking, gap 1.28 m!)
  const pShohoku4Start = { x: 0.75, y: 0, z: -2.05 }; // Top of key
  const pShohoku4Reloc = { x: 1.75, y: 0, z: -1.65 };
  const pOpp15Start = { x: 0.62, y: 0, z: -0.78 }; // Clean 1.28 m guard between shohoku-4 and rim

  const pShohoku11Start = { x: 4.95, y: 0, z: 1.35 }; // Left wing (clear of sideline bench)
  const pShohoku11Reloc = { x: 5.35, y: 0, z: 2.65 };
  const pOpp9Start = { x: 3.97, y: 0, z: 2.17 }; // Clean 1.28 m guard between shohoku-11 and rim

  const pShohoku14Start = { x: -4.85, y: 0, z: -3.55 }; // Deep right perimeter behind camera sightline
  const pShohoku14Reloc = { x: -5.45, y: 0, z: -2.55 };
  const pOpp8Start = { x: -4.24, y: 0, z: -2.42 }; // Clean 1.28 m guard between shohoku-14 and rim

  // Centered rim-under celebration marks for Shot 4 (`shot-04-rim-high-five`, lookAt x ≈ 1.48, z ≈ 5.08):
  // Sakuragi at x=1.94 (NDC X ≈ -0.17) and Miyagi at x=1.06 (NDC X ≈ +0.16), 0.882 m apart dead-center!
  const pMiyagiMeet: IAutoMovieVector3 = { x: 1.06, y: 0, z: 5.02 };
  const pSakuragiLeftBlock: IAutoMovieVector3 = { x: 2.38, y: 0, z: 4.58 };
  const pSakuragiMeet: IAutoMovieVector3 = { x: 1.94, y: 0, z: 4.96 };
  const pDef12LateContest: IAutoMovieVector3 = { x: -0.95, y: 0, z: 3.65 };

  // Sideline bench marks (`+X` sideline facing `-X` court, well-spaced >= 1.1 m apart for active cheering!)
  const pCoach = { x: 7.72, y: 0, z: -0.45 };
  const pBench1 = { x: 7.82, y: 0, z: 0.75 };
  const pBench2 = { x: 7.82, y: 0, z: 1.85 };
  const pBench3 = { x: 7.82, y: 0, z: 2.95 };

  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: "miyagi",
      body: subjectsRecord.miyagi.body,
      at: COURT_MARKS.miyagiPreRoll,
      yaw: yawToward(COURT_MARKS.miyagiPreRoll, COURT_TARGETS.rimCenter),
      proficiency: elite,
    },
    {
      subject: "sakuragi",
      body: subjectsRecord.sakuragi.body,
      at: COURT_MARKS.sakuragiOpen,
      yaw: yawToward(COURT_MARKS.sakuragiOpen, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "defender-6",
      body: subjectsRecord["defender-6"].body,
      at: COURT_MARKS.def6Open,
      yaw: yawToward(COURT_MARKS.def6Open, COURT_MARKS.miyagiPreRoll),
      proficiency: trained,
    },
    {
      subject: "defender-12",
      body: subjectsRecord["defender-12"].body,
      at: COURT_MARKS.def12Open,
      yaw: yawToward(COURT_MARKS.def12Open, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "shohoku-4",
      body: subjectsRecord["shohoku-4"].body,
      at: pShohoku4Start,
      yaw: yawToward(pShohoku4Start, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "opp-15",
      body: subjectsRecord["opp-15"].body,
      at: pOpp15Start,
      yaw: yawToward(pOpp15Start, pShohoku4Start),
      proficiency: trained,
    },
    {
      subject: "shohoku-11",
      body: subjectsRecord["shohoku-11"].body,
      at: pShohoku11Start,
      yaw: yawToward(pShohoku11Start, COURT_MARKS.miyagiOpen),
      proficiency: trained,
    },
    {
      subject: "opp-9",
      body: subjectsRecord["opp-9"].body,
      at: pOpp9Start,
      yaw: yawToward(pOpp9Start, pShohoku11Start),
      proficiency: trained,
    },
    {
      subject: "shohoku-14",
      body: subjectsRecord["shohoku-14"].body,
      at: pShohoku14Start,
      yaw: yawToward(pShohoku14Start, COURT_TARGETS.rimCenter),
      proficiency: trained,
    },
    {
      subject: "opp-8",
      body: subjectsRecord["opp-8"].body,
      at: pOpp8Start,
      yaw: yawToward(pOpp8Start, pShohoku14Start),
      proficiency: trained,
    },
    {
      subject: "coach",
      body: subjectsRecord.coach.body,
      at: pCoach,
      yaw: -95,
      proficiency: trained,
    },
    {
      subject: "bench-1",
      body: subjectsRecord["bench-1"].body,
      at: pBench1,
      yaw: -102,
      proficiency: trained,
    },
    {
      subject: "bench-2",
      body: subjectsRecord["bench-2"].body,
      at: pBench2,
      yaw: -108,
      proficiency: trained,
    },
    {
      subject: "bench-3",
      body: subjectsRecord["bench-3"].body,
      at: pBench3,
      yaw: -115,
      proficiency: trained,
    },
  ];

  const props: IAutoMovieMotionHumanProp[] = [
    createGameBallProp({
      x: COURT_MARKS.miyagiPreRoll.x - 0.2,
      y: 0.96,
      z: COURT_MARKS.miyagiPreRoll.z + 0.2,
    }),
  ];

  // ---------------------------------------------------------------------------
  // 1. MIYAGI (#7, 168 cm, right-handed):
  //    Pre-roll (`P = 0..1.5 s`, `F = -1.5..0.0 s`): ALREADY driving & dribbling at Frame 0!
  //    Pass-fake (`F ≈ 6.7..7.4 s`): `Everyday.look(recruit: "trunk")` layered via `.over(...)`
  //    simultaneously with `Court.dribble` over live footwork — ZERO arm drop!
  //    Layup (`F ≈ 9.2..10.4 s`): True running one-foot layup (`Court.layup`, `feet: "left"`,
  //    `apex: 0.45 m`) cutting `Gait.run` directly onto Miyagi's left takeoff plant!
  //    Ending (`F ≈ 13.8..15.0 s`): Warm celebratory fist-pump/nod facing Sakuragi — ZERO `stand`!
  // ---------------------------------------------------------------------------
  const miyagiDribblePalm: IAutoMovieVector3 = { x: -0.27, y: 0.14, z: 0.2 };
  const miyagiDribbleStroke = 0.08;
  const miyagiDriveYaw = yawToward(
    COURT_MARKS.miyagiPassFakeStep,
    COURT_MARKS.miyagiDriveEnd,
  );

  const miyagiPreMeet = AutoMovieMotionHumanChain.subject("miyagi")
    // Pre-roll + Beat 1 (`P = 0.0..3.45 s`, `F = -1.5..+1.95 s`): Smooth straight attack dribble & crossover!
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
    // Beat 2 (`F ≈ 1.95..4.05 s`): Sakuragi crowds right lane -> tight low protect hesitation dribble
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
    // Beat 3a (`F ≈ 4.05..6.60 s`): Live probe dribble holding #6 tense during Sakuragi's under-rim sprint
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
    // Beat 3b (`F ≈ 6.60..7.68 s`): Pass-fake look (`recruit: "trunk"`) layered OVER live dribble — ZERO arm drop!
    // Finishes facing straight along `miyagiDriveYaw` so the running drive launches straight with 0 rad/s yaw turn!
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
    // Beat 4a (`F ≈ 7.7..8.6 s`): Straight-line explosive right-lane push-dribble sprint to gather!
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
    // Beat 4a-2 (`F ≈ 8.35..9.25 s`): Explosive Right-Left two-step gather stride (`3.44 m` fast walk cut at `share: 0.40` on flat left plant!)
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
    // Beat 4b (`F ≈ 9.20..10.00 s`): TRUE EXPLOSIVE RUNNING ONE-FOOT LAYUP (`feet: "left"`, `apex: 0.44 m`)!
    // Cuts directly out of the fast gather stride onto Miyagi's flat left plant, releasing at `clock 0.3` (`~9.68 s`)!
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
    // Elastic two-foot touchdown absorption (`0.36 s`) while watching the ball kiss glass & swish!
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
          target: {
            kind: "point",
            at: COURT_TARGETS.rimCenter,
            frame: "world",
          },
          recruit: "head",
          cue: "seen",
          duration: 0.36,
        },
      }),
    )
    // Beat 5a (`F ≈ 10.4..12.1 s`): Direct brisk rim-under walk into dead-center Shot 4 two-shot (`0.882 m` from Sakuragi)!
    .play({
      name: "walk",
      anchor: "miyagi-approach-sakuragi",
      template: Gait.walk,
      params: {
        to: pMiyagiMeet,
        pace: "normal",
        face: yawToward(pMiyagiMeet, pSakuragiMeet),
      },
    })
    // Beat 5b (`F ≈ 12.1..12.9 s`): Warm grin & crisp nod ("좋은 자리였어.") — straight into highFive with ZERO dead pause!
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

  // ---------------------------------------------------------------------------
  // 2. SAKURAGI (#10, 188 cm, iconic red hair):
  //    Pre-roll deep athletic crouch (`P = 0..2.7 s`, `F = -1.5..1.2 s`) ->
  //    surges into right lane (`F ≈ 1.2..2.0 s`) + big wave shouting ("나 줘!") (`F ≈ 2.0..3.8 s`) ->
  //    reads #12's foot & empty left block (`F ≈ 3.8..4.3 s`) ->
  //    EXPLOSIVE SPRINT under rim arriving BY `F ≈ 6.45 s` (BEFORE Miyagi's pass-fake!) ->
  //    wide open palms (`F ≈ 6.45..11.45 s`) -> step in & shrug -> decisive HIGH-FIVE (`~13.45 s`)!
  // ---------------------------------------------------------------------------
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
          at: {
            x: COURT_MARKS.def12HelpWall.x,
            y: 0.15,
            z: COURT_MARKS.def12HelpWall.z,
          },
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
          at: {
            x: COURT_MARKS.sakuragiLeftBlock.x,
            y: 0.6,
            z: COURT_MARKS.sakuragiLeftBlock.z,
          },
          frame: "world",
        },
        recruit: "trunk",
        cue: "seen",
        duration: 0.22,
      },
    })
    // Explosive full-speed sprint cleanly BEHIND #12 under the rim -> arrives BEFORE Miyagi's pass-fake!
    .play({
      name: "run",
      anchor: "sakuragi-cut-under-rim",
      template: Gait.run,
      params: {
        to: pSakuragiLeftBlock,
        via: [COURT_MARKS.sakuragiBehind12, COURT_MARKS.sakuragiUnderRim],
        pace: "sprint",
        face: yawToward(pSakuragiLeftBlock, COURT_MARKS.miyagiPassFakeStep),
      },
    })
    // Wide open passing-target palms held from `F ≈ 6.6 s` through Miyagi's fake, drive, and release (`~10.1 s`)!
    .play({
      name: "gesture",
      anchor: "sakuragi-open-palms",
      template: Everyday.gesture,
      params: {
        kind: "palmsUp",
        hold: 2.35,
        effort: { time: 0.65, weight: 0.4, flow: 0.3 },
      },
    })
    // Watches the buzzer-beater kiss glass & swish cleanly through the net (`~10.1..11.0 s`)!
    .play({
      name: "look",
      anchor: "sakuragi-watch-swish",
      template: Everyday.look,
      params: {
        target: {
          kind: "point",
          at: COURT_TARGETS.rimCenter,
          frame: "world",
        },
        recruit: "head",
        cue: "seen",
        duration: 0.75,
      },
    })
    // Clean celebratory step-in (`0.58 m`) into dead-center Shot 4 two-shot (`0.882 m` from Miyagi, `~11.0..12.0 s`)!
    .play({
      name: "walk",
      anchor: "sakuragi-step-in",
      template: Gait.walk,
      params: {
        to: pSakuragiMeet,
        pace: "normal",
        face: yawToward(pSakuragiMeet, pMiyagiMeet),
      },
    })
    // Mutual warm nod & grin (`~12.0..12.8 s`) — clean arm clearance straight into palm-to-palm high-five!
    .play({
      name: "gesture",
      anchor: "sakuragi-nod",
      template: Everyday.gesture,
      params: {
        kind: "nod",
        count: 1,
        effort: { time: 0.75, weight: 0.25, flow: 0.25 },
      },
    });

  // Coupled palm-to-palm high-five (`AutoMovieMotionHumanChain.together` + `Touch.highFive`)!
  const miyagiAndSakuragiMeet = AutoMovieMotionHumanChain.together([
    {
      chain: miyagiPreMeet,
      playing: {
        name: "highFive",
        anchor: "miyagi-high-five",
        template: Touch.highFive,
        params: {
          partner: "sakuragi",
          kind: "high" as const,
          hand: "right" as const,
        },
      },
    },
    {
      chain: sakuragiPreMeet,
      playing: {
        name: "highFive",
        anchor: "sakuragi-high-five",
        template: Touch.highFive,
        params: {
          partner: "miyagi",
          kind: "high" as const,
          hand: "right" as const,
        },
      },
    },
  ]);

  // Warm celebratory ending (`F ≈ 13.7..15.0+ s`) — continuous alive fist-pumps straight out of high-five rebound, ZERO freeze!
  const miyagiAndSakuragi = miyagiAndSakuragiMeet.next(
    AutoMovieMotionHumanChain.subject("miyagi")
      .play({
        name: "gesture",
        anchor: "miyagi-celebrate-end",
        template: Everyday.gesture,
        params: {
          kind: "fistPump",
          hand: "right",
          count: 3,
          pump: {
            place: { height: "shoulder", lateral: "outside", distance: "near" },
            drop: 0.16,
          },
          hold: 0.18,
          effort: { time: 0.85, weight: 0.5, flow: 0.4 },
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
            count: 3,
            pump: {
              place: { height: "crown", lateral: "outside", distance: "near" },
              drop: 0.2,
            },
            hold: 0.18,
            effort: { time: 0.85, weight: 0.55, flow: 0.4 },
          },
        }),
      ).node,
  );

  // ---------------------------------------------------------------------------
  // 3. DEFENDER #6: Tight hip-to-hip crouched guard (`gap: 0.94 m, bias: +0.32 m`, active hand!)
  //    from Pre-Roll through `F ≈ 7.1 s` -> outside-shoulder sprint chase clear of Miyagi's drive seam!
  // ---------------------------------------------------------------------------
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
      params: {
        at: COURT_TARGETS.rimCenter,
        manner: { pace: 1.3 },
      },
    })
    .play({
      name: "look",
      anchor: "def6-stare-scoreboard",
      template: Everyday.look,
      params: {
        target: {
          kind: "point",
          at: COURT_GEOMETRY.endWallScoreboardPos,
          frame: "world",
        },
        recruit: "head",
        cue: "seen",
        duration: 1.2,
      },
    })
    .play({
      name: "gesture",
      anchor: "def6-slump",
      template: Everyday.gesture,
      params: {
        kind: "slump",
        hold: 4.5,
      },
    });

  // ---------------------------------------------------------------------------
  // 4. HELP DEFENDER #12: Deep coiled paint help from Pre-Roll -> plants hard help-step (`F ≈ 4.1 s`)
  //    -> bites HARD on Miyagi's pass fake lunging left with outstretched arm ->
  //    half-beat late scramble & contest -> slumps hands-on-knees in shock!
  // ---------------------------------------------------------------------------
  const def12Chain = AutoMovieMotionHumanChain.subject("defender-12")
    .play({
      name: "boxOut",
      anchor: "def12-coil",
      template: Court.boxOut,
      params: {
        hold: 4.35,
        at: COURT_MARKS.miyagiOpen,
        depth: 0.105,
        pitch: 18,
        relax: 0,
      },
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
      params: {
        hold: 1.35,
        at: COURT_MARKS.miyagiProbe,
        depth: 0.105,
        pitch: 19,
        relax: 0,
      },
    })
    // Bites hard on pass fake: sprints into diagonal passing lane with outstretched arm!
    .play({
      name: "run",
      anchor: "def12-pass-lunge",
      template: Gait.run,
      params: {
        to: COURT_MARKS.def12PassLunge,
        pace: "run",
        face: yawToward(COURT_MARKS.def12PassLunge, pSakuragiLeftBlock),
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
    // Half-beat late recovery scramble back toward right-paint edge + crisp contest finished BEFORE Shot 4!
    .play({
      name: "run",
      anchor: "def12-recover",
      template: Gait.run,
      params: {
        to: pDef12LateContest,
        pace: "run",
        face: yawToward(pDef12LateContest, COURT_MARKS.miyagiTakeoff),
      },
    })
    .play({
      name: "highHandContest",
      anchor: "def12-late-contest",
      template: Court.highHandContest,
      params: {
        at: COURT_TARGETS.rimCenter,
        manner: { pace: 1.5 },
      },
    })
    .until({ type: "event", event: "relax" })
    .play({
      name: "crouch",
      anchor: "def12-shock-slump",
      template: Everyday.crouch,
      params: {
        depth: "partial",
        hold: 5.5,
      },
    });

  // ---------------------------------------------------------------------------
  // 5. PERIMETER 3 PAIRS (ZERO STATUES!):
  //    - Offensive teammates (`shohoku-4`, `shohoku-11`, `shohoku-14`) composed FIRST:
  //      deep athletic ready crouches (`depth: 0.15, pitch: 21-23`) + active spacing
  //      relocation walks (`Gait.walk`) -> explosive sustained celebration (`cheer`/`fistPump`)!
  //    - Perimeter defenders (`opp-15`, `opp-9`, `opp-8`) composed AFTER their matchup:
  //      real `Court.guard` tracking their man with active contest hand -> stunned `slump`!
  // ---------------------------------------------------------------------------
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
        params: {
          hold: holdBeforeCut + 0.3,
          at: COURT_MARKS.miyagiCrossover,
          depth: 0.1,
          pitch: 16,
          relax: 0,
        },
      })
      .play({
        name: "walk",
        template: Gait.walk,
        params: {
          to: relocMark,
          pace: "normal",
          face: yawToward(relocMark, COURT_TARGETS.rimCenter),
        },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: holdAfterCut + 0.3,
          at: COURT_TARGETS.rimCenter,
          depth: 0.1,
          pitch: 16,
          relax: 0,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          celebration === "cheer"
            ? {
                kind: "cheer",
                count: 6,
                hold: 0.25,
                effort: { time: 0.55, weight: 0.6, flow: 0.4 },
              }
            : {
                kind: "fistPump",
                hand: "right",
                count: 6,
                pump: {
                  place: { height: "crown", lateral: "outside", distance: "near" },
                  drop: 0.24,
                },
                hold: 0.25,
                effort: { time: 0.55, weight: 0.7, flow: 0.4 },
              },
      });

  const buildOppWingGuardChain = (
    subject: BasketballCastId,
    opponent: BasketballCastId,
    guardSeconds: number,
  ) =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: "guard",
        template: Court.guard,
        params: {
          opponent,
          protect: COURT_TARGETS.rimCenter,
          gap: 1.28,
          seconds: guardSeconds,
          reactionLag: 0.18,
        },
      })
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: 6.4,
          opponent,
          depth: 0.1,
          pitch: 16,
          relax: 0,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params: {
          kind: "slump",
          hold: 4.5,
        },
      });

  // ---------------------------------------------------------------------------
  // 6. SIDELINE COACH & BENCH (ZERO UPRIGHT SOLDIERS!):
  //    Deep athletic edge-of-court tension (`Court.ready(depth: 0.09-0.10, pitch: 15-16, relax: 0)`)
  //    tracking Miyagi -> explosive unified bench eruption at `F ≈ 11.2 s` through `15.0 s`!
  // ---------------------------------------------------------------------------
  const buildBenchPlayerChain = (
    subject: BasketballCastId,
    holdSeconds: number,
    celebration: "cheer" | "fistPump",
  ) =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: "ready",
        template: Court.ready,
        params: {
          hold: holdSeconds,
          opponent: "miyagi",
          depth: 0.095,
          pitch: 16,
          relax: 0,
        },
      })
      .play({
        name: "gesture",
        template: Everyday.gesture,
        params:
          celebration === "cheer"
            ? {
                kind: "cheer",
                count: 6,
                hold: 0.25,
                effort: { time: 0.65, weight: 0.65, flow: 0.45 },
              }
            : {
                kind: "fistPump",
                hand: "right",
                count: 6,
                pump: {
                  place: { height: "crown", lateral: "outside", distance: "near" },
                  drop: 0.24,
                },
                hold: 0.25,
                effort: { time: 0.65, weight: 0.7, flow: 0.45 },
              },
      });

  const coachChain = AutoMovieMotionHumanChain.subject("coach")
    .play({
      name: "ready",
      template: Court.ready,
      params: {
        hold: 12.1,
        opponent: "miyagi",
        depth: 0.085,
        pitch: 14,
        relax: 0,
      },
    })
    .play({
      name: "gesture",
      template: Everyday.gesture,
      params: {
        kind: "clap",
        count: 8,
        hold: 0.25,
        effort: { time: 0.4, weight: 0.5, flow: 0.35 },
      },
    });

  // Order matters for `Court.guard`: every offensive attacker MUST appear before their defender!
  const composition = {
    type: "parallel" as const,
    parts: [
      miyagiAndSakuragi.node,
      def6Chain.node,
      def12Chain.node,
      buildShohokuWingChain(
        "shohoku-4",
        pShohoku4Reloc,
        3.6,
        5.5,
        "cheer",
      ).node,
      buildOppWingGuardChain("opp-15", "shohoku-4", 6.2).node,
      buildShohokuWingChain(
        "shohoku-11",
        pShohoku11Reloc,
        4.4,
        4.7,
        "fistPump",
      ).node,
      buildOppWingGuardChain("opp-9", "shohoku-11", 6.4).node,
      buildShohokuWingChain(
        "shohoku-14",
        pShohoku14Reloc,
        3.9,
        5.1,
        "cheer",
      ).node,
      buildOppWingGuardChain("opp-8", "shohoku-14", 6.2).node,
      coachChain.node,
      buildBenchPlayerChain("bench-1", 12.15, "cheer").node,
      buildBenchPlayerChain("bench-2", 12.25, "fistPump").node,
      buildBenchPlayerChain("bench-3", 12.35, "cheer").node,
    ],
  };

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "bench-basketball-one-step-v5",
    performers,
    props,
    composition,
  });

  const performance = prepared.value;
  const errors = prepared.success ? [] : prepared.errors;
  const warnings = prepared.warnings ?? [];

  const layupSeg = performance
    .segments("miyagi")
    .find((s) => s.name === "jump" || s.name === "layup");
  const releaseEvent = layupSeg?.motion.events.find(
    (e) => e.name === "release",
  );
  const releaseAtPerf =
    layupSeg !== undefined && releaseEvent !== undefined
      ? layupSeg.offset + releaseEvent.time
      : preRoll + ONE_STEP_TIMING.releaseAt;
  const glassKissAtPerf = releaseAtPerf + 0.78;
  const releaseAt = releaseAtPerf - preRoll;
  const glassKissAt = glassKissAtPerf - preRoll;

  const highFiveSeg = performance
    .segments("miyagi")
    .find((s) => s.name === "highFive");
  const meetEvent = highFiveSeg?.motion.events.find((e) => e.name === "meet");
  const highFiveMeetAt =
    highFiveSeg !== undefined && meetEvent !== undefined
      ? highFiveSeg.offset + meetEvent.time - preRoll
      : ONE_STEP_TIMING.highFiveMeetAt;

  const propReader = performance.prop(GAME_BALL_ID);
  const kissFrame = propReader(glassKissAtPerf);

  const ballTransformAt = (filmSeconds: number): IAutoMovieRigidTransform => {
    const t = Math.max(0, Math.min(ONE_STEP_DURATION_SECONDS, filmSeconds));
    const perfT = preRoll + t;
    if (perfT <= glassKissAtPerf) {
      return propReader(perfT);
    }
    return evaluatePostKissBallTransform(t, kissFrame, glassKissAt);
  };

  void AutoMovieEngineBoneIndex;
  void AutoMovieEngineVector3;

  return {
    durationSeconds: ONE_STEP_DURATION_SECONDS,
    preRollSeconds: preRoll,
    subjects: subjectsRecord,
    performance,
    errors,
    warnings,
    releaseAt,
    glassKissAt,
    highFiveMeetAt,
    ballTransformAt,
  };
}
