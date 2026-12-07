import type { IAutoMovieVector3 } from "@automovie/interface";

import type { IBasketballScoreboardState } from "../entities/props/scoreboard";
import type { IBasketballCourtLandmarks } from "../entities/set/gym";
import {
  createOneStepClockAnchors,
  evaluateOneStepBall,
  type IOneStepBallSample,
  type IOneStepClockAnchors,
} from "./basketballActions";

/**
 * Named editorial sections of `right-here` (`《여기 있어》`, 184.0 s) matching
 * the seven H2 acts in `docs/body/screenplay/right-here/010-gym.md`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Enumerates all seven screenplay acts in chronological order.
 * @evidence contracts/development/design.md#principled-representation Closed union of act identifiers shared by timeline, scene mounts, cameras and tests.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exactly the seven acts authored in the `right-here` screenplay.
 */
export type RightHereSectionId =
  | "lost-lead"
  | "timeout"
  | "two-back"
  | "a-stop"
  | "return-pass"
  | "steal"
  | "last-possession";

/**
 * Authoritative film-second timing anchors for `right-here` (`184.0 s`,
 * `30 fps` = `5,520` frames) binding every clock stop, score flip, rebound,
 * interception, steal and final-possession cue in
 * `docs/body/screenplay/right-here/010-gym.md`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Publishes exact film-clock timestamps for all seven acts of `right-here`.
 * @evidence contracts/development/design.md#principled-representation Single immutable timing source synchronizing scoreboard, ball physics, actors and camera cuts.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Minimal timing fields consumed by timeline evaluators, scene assembly and tests.
 */
export interface IRightHereAnchors {
  /** Total duration in seconds (`184.0 s`). */
  readonly durationSeconds: number;
  /** Section 1 (`#s010-lost-lead`) start (`0.0 s`). */
  readonly lostLeadStart: number;
  /** Section 1 turnover interception (`1:29` clock, `15.5 s`). */
  readonly turnoverInterceptSecond: number;
  /** Section 1 opponent fast-break score (`56-59`, `1:23` clock stop, `22.6 s`). */
  readonly opponentFastBreakScoreSecond: number;
  /** Section 2 (`#s010-timeout`) start (`24.0 s`). */
  readonly timeoutStart: number;
  /** Section 3 (`#s010-two-back`) start & inbound catch (`90.0 s`). */
  readonly twoBackStart: number;
  /** Section 3 Sakuragi offensive putback score (`58-59`, `1:04` stop, `105.5 s`). */
  readonly sakuragiPutbackScoreSecond: number;
  /** Section 4 (`#s010-a-stop`) start (`109.0 s`). */
  readonly aStopStart: number;
  /** Section 4 opponent inbound clock resume (`112.0 s`). */
  readonly aStopClockResumeSecond: number;
  /** Section 5 (`#s010-return-pass`) start (`43.0` rebound outlet, `133.0 s`). */
  readonly returnPassStart: number;
  /** Section 6 (`#s010-steal`) start (`24.0` transition, `152.0 s`). */
  readonly stealStart: number;
  /** Section 6 Miyagi pass deflection (`13.2` clock, `162.8 s`). */
  readonly stealDeflectionSecond: number;
  /** Section 7 (`#s010-last-possession`) start (`6.2` clock, `169.8 s`). */
  readonly lastPossessionStart: number;
  /** Section 7 layup release (`0.3` clock, `175.7 s`). */
  readonly finalReleaseSecond: number;
  /** Section 7 horn buzzer (`0.0` clock, `176.0 s`). */
  readonly finalBuzzerSecond: number;
  /** Section 7 final score flip (`60-59`, `176.9 s`). */
  readonly finalScoreFlipSecond: number;
}

/**
 * Live hand positions passed to `evaluateRightHereBall` so held/dribbled ball
 * phases stay coupled to displayed Polygon Man hands without intersections.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names world-space hand vectors used for continuous ball handoffs across acts.
 * @evidence contracts/development/design.md#principled-representation Plain coordinate record decoupled from Three.js scene graph types.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the active ball-handler hand anchors needed per frame.
 */
export interface IRightHereBallHands {
  /** Miyagi right hand world position. */
  readonly miyagiRight: IAutoMovieVector3;
  /** Miyagi left hand world position. */
  readonly miyagiLeft: IAutoMovieVector3;
  /** Miyagi right hand position sampled at final release (`175.7 s`). */
  readonly finalReleaseHand: IAutoMovieVector3;
  /** Sakuragi right hand world position. */
  readonly sakuragiRight: IAutoMovieVector3;
  /** Opponent #6 right hand world position. */
  readonly def6Right: IAutoMovieVector3;
  /** Opponent #12 right hand world position. */
  readonly def12Right: IAutoMovieVector3;
  /** Buksan #11 right hand world position. */
  readonly buksan11Right: IAutoMovieVector3;
  /** Referee right hand world position. */
  readonly refereeRight: IAutoMovieVector3;
}

const ONE_STEP_ANCHORS: IOneStepClockAnchors = createOneStepClockAnchors();

/**
 * Create the authoritative `right-here` (`184.0 s`) timing anchor table.
 *
 * @returns Immutable `IRightHereAnchors` matching `docs/body/screenplay/right-here/010-gym.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the exact 1:1 mapping between screenplay clock cues and film seconds.
 * @evidence contracts/development/implementation.md#principled-implementation Centralizes all 184-second clock and score milestones in one pure factory.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time immutable record construction.
 * @evidence contracts/development/behaviors.md#studied-laws Preserves FIBA live-ball countdown and dead-ball clock stops across timeout and made-basket throw-ins (`docs/research/basketball/last-possession.md#game-clock`).
 * @evidence contracts/development/behaviors.md#relational-goals Keeps Section 7 (`169.8 -> 184.0 s`) aligned with `one-step` (`6.2 -> 0.3 -> 0.0 -> 60-59`).
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure constant factory with zero mutable state.
 */
export function createRightHereAnchors(): IRightHereAnchors {
  return {
    durationSeconds: 184.0,
    lostLeadStart: 0.0,
    turnoverInterceptSecond: 15.5,
    opponentFastBreakScoreSecond: 22.6,
    timeoutStart: 24.0,
    twoBackStart: 90.0,
    sakuragiPutbackScoreSecond: 105.5,
    aStopStart: 109.0,
    aStopClockResumeSecond: 112.0,
    returnPassStart: 133.0,
    stealStart: 152.0,
    stealDeflectionSecond: 162.8,
    lastPossessionStart: 169.8,
    finalReleaseSecond: 175.7,
    finalBuzzerSecond: 176.0,
    finalScoreFlipSecond: 176.9,
  };
}

/**
 * Determine which of the seven `right-here` acts is active at film second `t`.
 *
 * @param seconds Film timestamp in `[0, 184]`.
 * @param anchors Timing anchors from `createRightHereAnchors`.
 * @returns Active `RightHereSectionId`.
 * @evidence contracts/development/common.md#meaningful-documentation Maps film seconds onto the seven screenplay acts.
 * @evidence contracts/development/implementation.md#principled-implementation Uses half-open `[start, nextStart)` intervals so section boundaries never overlap or gap.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time threshold classification.
 * @evidence contracts/development/behaviors.md#studied-laws Matches the seven H2 screenplay sections (`#s010-lost-lead` through `#s010-last-possession`).
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes scene section performance selection, camera cuts and scoreboard transitions.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure total function over `[0, 184]`.
 */
export function selectRightHereSection(
  seconds: number,
  anchors: IRightHereAnchors,
): RightHereSectionId {
  if (seconds < anchors.timeoutStart) return "lost-lead";
  if (seconds < anchors.twoBackStart) return "timeout";
  if (seconds < anchors.aStopStart) return "two-back";
  if (seconds < anchors.returnPassStart) return "a-stop";
  if (seconds < anchors.stealStart) return "return-pass";
  if (seconds < anchors.lastPossessionStart) return "steal";
  return "last-possession";
}

/**
 * Compute the exact wall-scoreboard readout (`quarter`, `buksanScore`,
 * `opponentScore`, `clockSeconds`, `buzzerActive`) at any second of
 * `right-here` (`1:47` -> `1:29` -> `1:23` [stopped during 60s timeout + throw-in]
 * -> `1:04` [`58-59`, stopped 3s] -> `43.0` -> `24.0` -> `13.2` -> `6.2` ->
 * `0.3` -> `0.0` [buzzer] -> `60-59`).
 *
 * @param seconds Film second in `[0, 184]`.
 * @param anchors Authoritative `right-here` anchors.
 * @returns Exact `IBasketballScoreboardState`.
 * @evidence contracts/development/common.md#meaningful-documentation Specifies every live countdown, dead-ball pause, score increment and final buzzer state across `right-here`.
 * @evidence contracts/development/implementation.md#principled-implementation Evaluates piecewise-linear game clock matching every screenplay cue (`1:47`, `1:23`, `1:04`, `43.0`, `24.0`, `13.2`, `6.2`, `0.3`, `0.0`).
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure O(1) arithmetic with zero allocations beyond the returned value object.
 * @evidence contracts/development/behaviors.md#studied-laws Honors FIBA 4th-quarter clock-stop rules during timeout and made-basket inbound preparation (`docs/research/basketball/last-possession.md#game-clock`).
 * @evidence contracts/development/behaviors.md#relational-goals Matches `56-57 -> 56-59 -> 58-59 -> 60-59` score transitions exactly when each ball passes through the net.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `(seconds, anchors)`.
 */
export function evaluateRightHereScoreboard(
  seconds: number,
  anchors: IRightHereAnchors,
): IBasketballScoreboardState {
  const t: number = Math.max(0, Math.min(anchors.durationSeconds, seconds));

  let buksanScore: number = 56;
  let opponentScore: number = 57;
  if (t >= anchors.opponentFastBreakScoreSecond) opponentScore = 59;
  if (t >= anchors.sakuragiPutbackScoreSecond) buksanScore = 58;
  if (t >= anchors.finalScoreFlipSecond) buksanScore = 60;

  let clockSeconds: number;
  if (t < anchors.opponentFastBreakScoreSecond) {
    // 1:47 (107s) -> 1:23 (83s) over 0.0 -> 22.6 s (hits ~1:29 at interception 15.5 s)
    const u: number = t / anchors.opponentFastBreakScoreSecond;
    clockSeconds = 107.0 - 24.0 * u;
  } else if (t < anchors.twoBackStart + 0.2) {
    // Clock stopped at 1:23 (83s) during entire 60s timeout + throw-in setup!
    clockSeconds = 83.0;
  } else if (t < anchors.sakuragiPutbackScoreSecond) {
    // 1:23 (83s) -> 1:04 (64s) during Buksan's putback possession
    const span: number =
      anchors.sakuragiPutbackScoreSecond - (anchors.twoBackStart + 0.2);
    const u: number = (t - (anchors.twoBackStart + 0.2)) / span;
    clockSeconds = 83.0 - 19.0 * u;
  } else if (t < anchors.aStopClockResumeSecond) {
    // Clock stopped at 1:04 (64s) after made putback until opponent touches inbound!
    clockSeconds = 64.0;
  } else if (t < anchors.finalBuzzerSecond) {
    // Exact 1:1 live countdown from 1:04 (112.0 s) -> 43.0 (133.0 s) -> 24.0 (152.0 s) -> 13.2 (162.8 s) -> 6.2 (169.8 s) -> 0.0 (176.0 s)!
    clockSeconds = Math.max(0, 64.0 - (t - anchors.aStopClockResumeSecond));
  } else {
    clockSeconds = 0.0;
  }

  return {
    quarterLabel: "4쿼터",
    buksanScore,
    opponentScore,
    clockSeconds,
    buzzerActive:
      t >= anchors.finalBuzzerSecond && t <= anchors.finalBuzzerSecond + 2.4,
  };
}

/**
 * Evaluate the continuous court-wide basketball world position, spin and net
 * swish state across all seven sections of `right-here` (`0.0 -> 184.0 s`).
 *
 * Delegates Section 7 (`169.8 -> 184.0 s`) directly to the proven
 * `evaluateOneStepBall` law so the culminating final possession maintains
 * exact fidelity with `one-step`.
 *
 * @param seconds Film second in `[0, 184]`.
 * @param anchors Authoritative `right-here` anchors.
 * @param landmarks Court landmarks (`attackRimCenter`, `defendRimCenter`, bank points).
 * @param hands Current world hand positions of active players & referee.
 * @returns Sampled `IOneStepBallSample`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents ball trajectory phases across all seven sections of `right-here`.
 * @evidence contracts/development/implementation.md#principled-implementation Uses closed-form ballistic arcs for every shot, pass, rebound, putback and deflection, delegating Section 7 to `evaluateOneStepBall`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time piecewise evaluation with zero frame-history state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes every rebound, pass interception, fast-break layup, offensive putback, box-out stop, extra pass, midcourt steal and final buzzer layup in `docs/body/screenplay/right-here/010-gym.md`.
 * @evidence contracts/development/behaviors.md#relational-goals Keeps the ball cleanly clear of hands and heads during dribbles/holds and precisely routed through both rims.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of `(seconds, anchors, landmarks, hands)`.
 */
export function evaluateRightHereBall(
  seconds: number,
  anchors: IRightHereAnchors,
  landmarks: IBasketballCourtLandmarks,
  hands: IRightHereBallHands,
): IOneStepBallSample {
  const t: number = Math.max(0, Math.min(anchors.durationSeconds, seconds));
  const r: number = 0.12;
  const g: number = 9.81;
  const attackRim: IAutoMovieVector3 = landmarks.attackRimCenter;
  const defendRim: IAutoMovieVector3 = {
    x: 0,
    y: attackRim.y,
    z: -attackRim.z,
  };

  // ── Section 7 (`169.8 -> 184.0 s`): Reuse proven `one-step` final-possession ball law! ──
  if (t >= anchors.lastPossessionStart) {
    const tLocal: number = t - anchors.lastPossessionStart;
    return evaluateOneStepBall(
      tLocal,
      ONE_STEP_ANCHORS,
      landmarks,
      hands.miyagiRight,
      hands.miyagiLeft,
      hands.finalReleaseHand,
    );
  }

  // ── Section 1 (`0.0 -> 24.0 s`): #6 miss -> Sakuragi rebound -> outlet -> Miyagi dribble -> #12 intercept (1:29) -> #6 fast-break layup (56-59, 1:23) ──
  if (t < anchors.timeoutStart) {
    if (t < 2.0) {
      // #6 jumper toward Buksan defending rim (-Z), starting cleanly clear of #6's chest/head
      const p: IAutoMovieVector3 = ballistic(
        { x: -2.75, y: 2.35, z: -9.05 },
        { x: 0.08, y: 3.24, z: defendRim.z - 0.16 },
        2.0,
        t,
        g,
      );
      return { center: p, spinX: -t * 7, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 3.4) {
      // High rebound bounce off back rim into Sakuragi's outstretched hands (clear of head & rim ring!)
      const p: IAutoMovieVector3 = ballistic(
        { x: 0.08, y: 3.24, z: defendRim.z - 0.16 },
        { x: 0.8, y: 2.62, z: -10.45 },
        1.4,
        t - 2.0,
        g,
      );
      return { center: p, spinX: -t * 5, spinZ: 1.2, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 5.0) {
      // Sakuragi lands holding ball at chest, then outlets to Miyagi on sideline
      return heldClear(hands.sakuragiRight, 0.0, 0.14, 0.22, t * 2);
    }
    if (t < 6.2) {
      // Outlet pass from Sakuragi to Miyagi
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.sakuragiRight, 0, 0.14, 0.22),
        offsetPos(hands.miyagiRight, -0.16, 0.05, 0.22),
        1.2,
        t - 5.0,
        g * 0.45,
      );
      return { center: p, spinX: t * 5, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 14.2) {
      // Miyagi dribbles past half-court into attacking right wing (+Z)
      return dribbleSample(hands.miyagiRight, t, 2.0, -0.18, 0.24, r);
    }
    if (t < anchors.turnoverInterceptSecond) {
      // Miyagi throws pass toward Sakuragi -> #12 steps in and steals it at 15.5 s (1:29)!
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.miyagiRight, -0.1, 0.1, 0.22),
        offsetPos(hands.def12Right, 0, 0.12, -0.24),
        anchors.turnoverInterceptSecond - 14.2,
        t - 14.2,
        g * 0.35,
      );
      return { center: p, spinX: t * 6, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 16.6) {
      // #12 secures steal and pivots to launch long outlet
      return heldClear(hands.def12Right, 0, 0.12, -0.24, t * 2);
    }
    if (t < 18.2) {
      // Long fast-break outlet pass from #12 to streaking #6
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.def12Right, 0, 0.14, -0.24),
        offsetPos(hands.def6Right, 0.14, 0.1, -0.24),
        1.6,
        t - 16.6,
        g * 0.65,
      );
      return { center: p, spinX: -t * 6, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 21.4) {
      // #6 drives downcourt dribbling to defending hoop (-Z)
      return dribbleSample(hands.def6Right, t, 2.2, 0.16, -0.24, r);
    }
    if (t < 22.1) {
      // #6 layup up to defending backboard
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.def6Right, 0, 0.22, -0.18),
        { x: -0.22, y: 3.32, z: -landmarks.attackBackboardFaceZ + r + 0.02 },
        0.7,
        t - 21.4,
        g,
      );
      return { center: p, spinX: -t * 8, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < anchors.opponentFastBreakScoreSecond) {
      // Bank into defending rim (`56-59`, `1:23`)
      const u: number = (t - 22.1) / (anchors.opponentFastBreakScoreSecond - 22.1);
      return {
        center: {
          x: lerp(-0.22, defendRim.x, u),
          y: lerp(3.32, defendRim.y - 0.1, u),
          z: lerp(-landmarks.attackBackboardFaceZ + r + 0.02, defendRim.z, u),
        },
        spinX: -t * 5,
        spinZ: 0,
        netSwishIntensity: 0.4,
        netSwishPhase: u * Math.PI,
      };
    }
    // Ball drops cleanly through defending net and bounces on floor as whistle stops play
    const dt: number = t - anchors.opponentFastBreakScoreSecond;
    const bounceY: number = Math.max(
      r,
      defendRim.y - 0.1 - 0.5 * g * Math.min(dt, 0.76) * Math.min(dt, 0.76),
    );
    const settledY: number =
      dt <= 0.76 ? bounceY : r + 0.35 * Math.abs(Math.sin((dt - 0.76) * 4.5)) * Math.exp(-(dt - 0.76) * 1.4);
    return {
      center: { x: defendRim.x, y: settledY, z: defendRim.z + Math.min(0.8, dt * 0.4) },
      spinX: -dt * 3,
      spinZ: 0,
      netSwishIntensity: Math.exp(-dt * 2.5),
      netSwishPhase: dt * 10,
    };
  }

  // ── Section 2 (`24.0 -> 90.0 s`): Timeout! Ball rests at scorer's table/referee, then handed to inbounder at 85 s & thrown in at 88.5 s! ──
  if (t < anchors.twoBackStart) {
    if (t < 82.0) {
      // Resting cleanly 2 cm above scorer's table surface (`top y = 0.80 m` -> `0.82 + r = 0.94 m`, zero overlap!)
      return {
        center: { x: -8.35, y: 0.82 + r, z: 0.4 },
        spinX: 0,
        spinZ: 0,
        netSwishIntensity: 0,
        netSwishPhase: 0,
      };
    }
    if (t < 88.2) {
      // Referee holds ball clear at -Z baseline ready for throw-in
      return heldClear(hands.refereeRight, 0.18, 0.08, 0.24, 0);
    }
    // Inbound pass from Buksan endline toward Miyagi on court
    const p: IAutoMovieVector3 = ballistic(
      offsetPos(hands.refereeRight, 0.18, 0.18, 0.24),
      offsetPos(hands.miyagiRight, -0.16, 0.08, 0.22),
      anchors.twoBackStart - 88.2,
      t - 88.2,
      g * 0.45,
    );
    return { center: p, spinX: t * 4, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
  }

  // ── Section 3 (`90.0 -> 109.0 s`): Miyagi dribble -> pass to #11 -> miss off front rim -> Sakuragi offensive putback (`58-59`, `1:04`)! ──
  if (t < anchors.aStopStart) {
    if (t < 96.0) {
      return dribbleSample(hands.miyagiRight, t, 2.1, -0.18, 0.24, r);
    }
    if (t < 97.4) {
      // Pass from Miyagi to cutting #11 at free-throw line
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.miyagiRight, -0.1, 0.12, 0.22),
        offsetPos(hands.buksan11Right, 0.14, 0.12, 0.22),
        1.4,
        t - 96.0,
        g * 0.4,
      );
      return { center: p, spinX: t * 5, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 99.0) {
      // #11 rises for jumper
      return heldClear(hands.buksan11Right, 0.06, 0.22, 0.18, t * 2);
    }
    if (t < 101.2) {
      // Jumper misses off front of attacking rim (y = 3.24 stays 5.5 cm clear of 3.065 rim ring top!)
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.buksan11Right, 0.06, 0.24, 0.26),
        { x: 0.1, y: 3.24, z: attackRim.z - 0.2 },
        2.2,
        t - 99.0,
        g,
      );
      return { center: p, spinX: -t * 7, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 102.6) {
      // Rebound bounces off front rim straight to Sakuragi at right block
      const p: IAutoMovieVector3 = ballistic(
        { x: 0.1, y: 3.24, z: attackRim.z - 0.2 },
        offsetPos(hands.sakuragiRight, -0.06, 0.22, 0.26),
        1.4,
        t - 101.2,
        g,
      );
      return { center: p, spinX: -t * 4, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 104.2) {
      // Sakuragi gathers and leaps back up for putback off glass!
      return heldClear(hands.sakuragiRight, -0.06, 0.24, 0.18, t * 3);
    }
    if (t < 104.9) {
      // Soft putback onto right bank square
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.sakuragiRight, -0.04, 0.26, 0.18),
        landmarks.rightBankPoint,
        0.7,
        t - 104.2,
        g,
      );
      return { center: p, spinX: -t * 8, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < anchors.sakuragiPutbackScoreSecond) {
      const u: number = (t - 104.9) / (anchors.sakuragiPutbackScoreSecond - 104.9);
      return {
        center: {
          x: lerp(landmarks.rightBankPoint.x, attackRim.x, u),
          y: lerp(landmarks.rightBankPoint.y, attackRim.y - 0.12, u),
          z: lerp(landmarks.rightBankPoint.z, attackRim.z, u),
        },
        spinX: -t * 5,
        spinZ: 0,
        netSwishIntensity: 0.65,
        netSwishPhase: u * Math.PI * 1.5,
      };
    }
    const dt: number = t - anchors.sakuragiPutbackScoreSecond;
    const dropY: number = Math.max(r, attackRim.y - 0.12 - 0.5 * g * Math.min(dt, 0.76) * Math.min(dt, 0.76));
    const y: number = dt <= 0.76 ? dropY : r + 0.25 * Math.abs(Math.sin((dt - 0.76) * 4.5)) * Math.exp(-(dt - 0.76) * 1.5);
    return {
      center: { x: attackRim.x, y, z: attackRim.z - Math.min(0.6, dt * 0.25) },
      spinX: dt * 2.5,
      spinZ: 0,
      netSwishIntensity: Math.exp(-dt * 2.5),
      netSwishPhase: dt * 11,
    };
  }

  // ── Section 4 (`109.0 -> 133.0 s`): Opponent inbound (1:04) -> perimeter swing -> wing miss -> Sakuragi box-out rebound (`43.0`)! ──
  if (t < anchors.returnPassStart) {
    if (t < 112.0) {
      // Opponent inbound pass to #6
      const p: IAutoMovieVector3 = ballistic(
        { x: 1.6, y: 1.5, z: 14.35 },
        offsetPos(hands.def6Right, 0.16, 0.08, -0.22),
        3.0,
        t - 109.0,
        g * 0.3,
      );
      return { center: p, spinX: -t * 4, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 121.0) {
      // #6 brings ball into Buksan's defending half (-Z)
      return dribbleSample(hands.def6Right, t, 2.0, 0.18, -0.24, r);
    }
    if (t < 126.5) {
      // Perimeter swing right wing -> top -> left wing (0.78 m in front of opponent8 at (5.1, -7.8)!)
      const wingFrom: IAutoMovieVector3 = offsetPos(hands.def6Right, 0.2, 0.12, -0.28);
      const wingTo: IAutoMovieVector3 = { x: 4.55, y: 1.55, z: -8.35 };
      const u: number = Math.min(1, (t - 121.0) / 3.0);
      return {
        center: {
          x: lerp(wingFrom.x, wingTo.x, u),
          y: lerp(wingFrom.y, wingTo.y, u) + 0.35 * Math.sin(u * Math.PI),
          z: lerp(wingFrom.z, wingTo.z, u),
        },
        spinX: -t * 5,
        spinZ: 0,
        netSwishIntensity: 0,
        netSwishPhase: 0,
      };
    }
    if (t < 128.8) {
      // Left-wing jumper clangs long off Buksan's defending rim (clear of opponent8 & rim ring!)
      const p: IAutoMovieVector3 = ballistic(
        { x: 4.55, y: 2.35, z: -8.35 },
        { x: -0.12, y: 3.24, z: defendRim.z + 0.18 },
        2.3,
        t - 126.5,
        g,
      );
      return { center: p, spinX: -t * 7, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 130.5) {
      // Long rebound into Sakuragi's two-hand box-out catch!
      const p: IAutoMovieVector3 = ballistic(
        { x: -0.12, y: 3.24, z: defendRim.z + 0.18 },
        offsetPos(hands.sakuragiRight, -0.06, 0.2, 0.28),
        1.7,
        t - 128.8,
        g,
      );
      return { center: p, spinX: -t * 4, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    return heldClear(hands.sakuragiRight, -0.06, 0.14, 0.24, 0);
  }

  // ── Section 5 (`133.0 -> 152.0 s`): Sakuragi outlet -> Miyagi pass to left elbow -> Sakuragi extra pass to #11 -> miss -> #6 rebound (`24.0`)! ──
  if (t < anchors.stealStart) {
    if (t < 134.8) {
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.sakuragiRight, -0.06, 0.14, 0.24),
        offsetPos(hands.miyagiRight, -0.16, 0.08, 0.22),
        1.8,
        t - 133.0,
        g * 0.4,
      );
      return { center: p, spinX: t * 5, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 140.4) {
      return dribbleSample(hands.miyagiRight, t, 2.0, -0.18, 0.24, r);
    }
    if (t < 141.6) {
      // Crisp pass from Miyagi into Sakuragi's wide two-hand target at left elbow!
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.miyagiRight, -0.1, 0.12, 0.22),
        offsetPos(hands.sakuragiRight, 0.08, 0.12, -0.24),
        1.2,
        t - 140.4,
        g * 0.35,
      );
      return { center: p, spinX: t * 6, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 144.2) {
      // Sakuragi sees #12 close out, lowers shot fake & prepares extra pass
      return heldClear(hands.sakuragiRight, 0.08, 0.14, -0.24, t);
    }
    if (t < 145.6) {
      // Extra pass to open Buksan #11 on left wing!
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.sakuragiRight, 0.08, 0.14, -0.24),
        offsetPos(hands.buksan11Right, 0.16, 0.12, 0.22),
        1.4,
        t - 144.2,
        g * 0.35,
      );
      return { center: p, spinX: t * 6, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 148.6) {
      // #11's wing jumper clangs long off back of attacking rim (y = 3.24 clear of rim ring!)
      const p: IAutoMovieVector3 = ballistic(
        offsetPos(hands.buksan11Right, 0.14, 0.26, 0.24),
        { x: -0.12, y: 3.24, z: attackRim.z + 0.18 },
        3.0,
        t - 145.6,
        g,
      );
      return { center: p, spinX: -t * 7, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    if (t < 150.4) {
      // Long rebound to #6
      const p: IAutoMovieVector3 = ballistic(
        { x: -0.12, y: 3.24, z: attackRim.z + 0.18 },
        offsetPos(hands.def6Right, 0.18, 0.14, -0.28),
        1.8,
        t - 148.6,
        g,
      );
      return { center: p, spinX: -t * 5, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
    }
    return heldClear(hands.def6Right, 0.14, 0.12, -0.22, 0);
  }

  // ── Section 6 (`152.0 -> 169.8 s`): #6 brings ball up -> diagonal pass to #12 -> Miyagi STEALS at 162.8 s (`13.2`) -> push to right arc (`6.2`)! ──
  if (t < 161.6) {
    return dribbleSample(hands.def6Right, t, 1.9, 0.18, -0.24, r);
  }
  if (t < anchors.stealDeflectionSecond) {
    // #6 throws diagonal pass toward #12; Miyagi jumps the lane and deflects at 162.8 s (`13.2`)!
    const p: IAutoMovieVector3 = ballistic(
      offsetPos(hands.def6Right, 0.12, 0.14, -0.22),
      offsetPos(hands.miyagiRight, -0.14, 0.14, 0.22),
      anchors.stealDeflectionSecond - 161.6,
      t - 161.6,
      g * 0.3,
    );
    return { center: p, spinX: -t * 7, spinZ: 0, netSwishIntensity: 0, netSwishPhase: 0 };
  }
  if (t < 164.6) {
    // Loose ball bounces cleanly across half-court ahead of sprinting Miyagi!
    const p: IAutoMovieVector3 = ballistic(
      offsetPos(hands.miyagiRight, -0.14, 0.14, 0.22),
      offsetPos(hands.miyagiRight, -0.18, 0.12, 0.28),
      1.8,
      t - anchors.stealDeflectionSecond,
      g * 0.75,
    );
    return {
      center: { x: p.x, y: Math.max(r, p.y), z: p.z },
      spinX: t * 8,
      spinZ: 0.4,
      netSwishIntensity: 0,
      netSwishPhase: 0,
    };
  }
  // Miyagi scoops loose ball and drives back into Buksan's attacking frontcourt arriving at `6.2`!
  return dribbleSample(hands.miyagiRight, t, 2.2, -0.18, 0.24, r);
}

function dribbleSample(
  hand: IAutoMovieVector3,
  seconds: number,
  freq: number,
  dx: number,
  dz: number,
  r: number,
): IOneStepBallSample {
  const phase: number = (seconds * freq) % 1;
  const u: number = 2 * phase - 1;
  const handY: number = Math.max(0.72, hand.y - 0.14);
  const y: number = r + (handY - r) * (u * u);
  return {
    center: { x: hand.x + dx, y, z: hand.z + dz },
    spinX: seconds * 4.5,
    spinZ: -seconds * 1.2,
    netSwishIntensity: 0,
    netSwishPhase: 0,
  };
}

function heldClear(
  hand: IAutoMovieVector3,
  dx: number,
  dy: number,
  dz: number,
  spinX: number,
): IOneStepBallSample {
  return {
    center: {
      x: hand.x + dx,
      y: Math.max(0.24, hand.y + dy),
      z: hand.z + dz,
    },
    spinX,
    spinZ: 0,
    netSwishIntensity: 0,
    netSwishPhase: 0,
  };
}

function offsetPos(
  p: IAutoMovieVector3,
  dx: number,
  dy: number,
  dz: number,
): IAutoMovieVector3 {
  return { x: p.x + dx, y: p.y + dy, z: p.z + dz };
}

function ballistic(
  from: IAutoMovieVector3,
  to: IAutoMovieVector3,
  duration: number,
  tau: number,
  g: number,
): IAutoMovieVector3 {
  const dt: number = Math.max(1e-4, duration);
  const s: number = Math.max(0, Math.min(dt, tau));
  const vx: number = (to.x - from.x) / dt;
  const vz: number = (to.z - from.z) / dt;
  const vy: number = (to.y - from.y + 0.5 * g * dt * dt) / dt;
  return {
    x: from.x + vx * s,
    y: Math.max(0.12, from.y + vy * s - 0.5 * g * s * s),
    z: from.z + vz * s,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
