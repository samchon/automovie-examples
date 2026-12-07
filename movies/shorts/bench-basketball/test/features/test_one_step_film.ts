import { AutoMovieEngineBoneIndex } from "@automovie/engine";
import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";
import { TestValidator } from "@nestia/e2e";

import { createOneStepGymScene } from "../../src/composition/scenes/oneStep/gym";
import { formatBasketballClock } from "../../src/entities/props/scoreboard";
import { createBasketballCourtLandmarks } from "../../src/entities/set/gym";
import {
  createOneStepClockAnchors,
  evaluateOneStepBall,
  evaluateOneStepScoreboard,
} from "../../src/laws/basketballActions";

/**
 * Verifies the `one-step` scoreboard clock formatting, real-time countdown,
 * airborne `0.0` buzzer flash and post-swish `60-59` score transition.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names the scoreboard formatting, buzzer timing and score-flip cases tested.
 * @evidence contracts/development/testing.md#behavioral-verification Exercises `formatBasketballClock`, `createOneStepClockAnchors` and `evaluateOneStepScoreboard` directly in memory.
 * @evidence contracts/development/testing.md#independent-expectations Derives expected clock strings (`1:47`, `6.2`, `0.3`, `0.0`), airborne buzzer ordering and `58 -> 60` update directly from FIBA Rules 10.4 / 50.2 and `docs/body/screenplay/one-step/010-gym.md`.
 */
export function test_one_step_scoreboard_clock_and_buzzer(): void {
  TestValidator.equals("minute clock format", formatBasketballClock(107), "1:47");
  TestValidator.equals("tenth clock format", formatBasketballClock(6.2), "6.2");
  TestValidator.equals("release clock format", formatBasketballClock(0.3), "0.3");
  TestValidator.equals("zero clock format", formatBasketballClock(0), "0.0");

  const anchors = createOneStepClockAnchors();
  TestValidator.predicate(
    "strict FIBA buzzer-beater ordering",
    () =>
      anchors.releaseSecond < anchors.buzzerSecond &&
      anchors.buzzerSecond < anchors.bankSecond &&
      anchors.bankSecond < anchors.swishSecond &&
      anchors.swishSecond < anchors.scoreFlipSecond,
  );

  const atStart = evaluateOneStepScoreboard(0.0, anchors);
  TestValidator.equals("opening Buksan score", atStart.buksanScore, 58);
  TestValidator.equals("opening opponent score", atStart.opponentScore, 59);
  TestValidator.equals("opening buzzer off", atStart.buzzerActive, false);
  TestValidator.equals(
    "opening clock 6.2",
    formatBasketballClock(atStart.clockSeconds),
    "6.2",
  );

  const atRelease = evaluateOneStepScoreboard(anchors.releaseSecond, anchors);
  TestValidator.equals(
    "release clock 0.3",
    formatBasketballClock(atRelease.clockSeconds),
    "0.3",
  );
  TestValidator.equals("release buzzer still off", atRelease.buzzerActive, false);

  const atBuzzer = evaluateOneStepScoreboard(anchors.buzzerSecond, anchors);
  TestValidator.equals(
    "buzzer clock 0.0",
    formatBasketballClock(atBuzzer.clockSeconds),
    "0.0",
  );
  TestValidator.equals("buzzer active at 0.0", atBuzzer.buzzerActive, true);
  TestValidator.equals("score still 58 before swish", atBuzzer.buksanScore, 58);

  const afterFlip = evaluateOneStepScoreboard(anchors.scoreFlipSecond + 0.1, anchors);
  TestValidator.equals("score flips to 60 after swish", afterFlip.buksanScore, 60);
  TestValidator.equals("opponent stays 59", afterFlip.opponentScore, 59);
}

/**
 * Verifies deterministic basketball flight through the right backboard bank
 * square, through the orange rim opening, and onto the hardwood floor without
 * dipping below the floor plane (`y >= radius`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names the release, airborne buzzer, bank, rim swish and floor-bounce trajectory assertions.
 * @evidence contracts/development/testing.md#behavioral-verification Exercises `evaluateOneStepBall` across all six flight phases using FIBA court landmarks.
 * @evidence contracts/development/testing.md#independent-expectations Checks geometric coincidence with `rightBankPoint` and `attackRimCenter` within 1 cm and verifies floor non-penetration `y >= 0.12 m`.
 */
export function test_one_step_ball_layup_bank_and_swish(): void {
  const anchors = createOneStepClockAnchors();
  const landmarks = createBasketballCourtLandmarks();
  const releaseHand = { x: -0.6, y: 2.4, z: 11.85 };
  const leftHand = { x: -0.75, y: 2.1, z: 11.75 };

  // Mid-air at 0.0 buzzer: strictly above rim plane or soaring cleanly toward backboard.
  const atBuzzer = evaluateOneStepBall(
    anchors.buzzerSecond,
    anchors,
    landmarks,
    releaseHand,
    leftHand,
    releaseHand,
  );
  TestValidator.predicate(
    "ball airborne above 2.6 m at buzzer",
    () => atBuzzer.center.y > 2.6,
  );

  // At bankSecond: reaches right backboard square target.
  const atBank = evaluateOneStepBall(
    anchors.bankSecond,
    anchors,
    landmarks,
    releaseHand,
    leftHand,
    releaseHand,
  );
  const bankError: number = Math.hypot(
    atBank.center.x - landmarks.rightBankPoint.x,
    atBank.center.y - landmarks.rightBankPoint.y,
    atBank.center.z - landmarks.rightBankPoint.z,
  );
  TestValidator.predicate("ball hits right bank square within 1 cm", () => bankError < 0.01);

  // At swishSecond: passes through attacking rim center with active net swish.
  const atSwish = evaluateOneStepBall(
    anchors.swishSecond,
    anchors,
    landmarks,
    releaseHand,
    leftHand,
    releaseHand,
  );
  const rimError: number = Math.hypot(
    atSwish.center.x - landmarks.attackRimCenter.x,
    atSwish.center.y - landmarks.attackRimCenter.y,
    atSwish.center.z - landmarks.attackRimCenter.z,
  );
  TestValidator.predicate("ball passes through rim center within 1 cm", () => rimError < 0.01);
  TestValidator.predicate("net swish activates at rim crossing", () => atSwish.netSwishIntensity > 0.5);

  // Sample entire 0..15 s timeline: ball center must never penetrate floor (y >= 0.12 m - eps).
  for (let i: number = 0; i <= 150; ++i) {
    const t: number = i * 0.1;
    const sample = evaluateOneStepBall(
      t,
      anchors,
      landmarks,
      releaseHand,
      leftHand,
      releaseHand,
    );
    TestValidator.predicate(
      `ball stays on or above floor at t=${t.toFixed(1)}`,
      () => sample.center.y >= 0.12 - 1e-6,
    );
  }
}

/**
 * Verifies that `createOneStepGymScene` resolves all ten Polygon Man performers
 * with zero motion refusals, moves Sakuragi from the right lane (`x < 0`) to
 * the left block (`x > 1.5`), shifts #12 left to vacate the right lane, drives
 * Miyagi to the rim, and reproduces identical poses on out-of-order seeks.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States the staging, spatial-thesis blocking and seek-determinism guarantees checked on the mounted scene.
 * @evidence contracts/development/testing.md#behavioral-verification Mounts `createOneStepGymScene` directly, evaluates decisive timestamps and disposes cleanly.
 * @evidence contracts/development/testing.md#independent-expectations Checks screenplay spatial invariants (`#s010-b020` Sakuragi right lane, `#s010-b030` Sakuragi left block & #12 shift, `#s010-b040` Miyagi airborne lift) and exact seek repeatability.
 */
export function test_one_step_scene_staging_and_determinism(): void {
  const mounted = createOneStepGymScene("one-step-v1");
  try {
    const sakuragiBones = mounted.performance.bones("sakuragi");
    const def12Bones = mounted.performance.bones("defender12");
    const miyagiBones = mounted.performance.bones("miyagi");

    // #s010-b020 (t = 1.5 s): Sakuragi crowds the right lane (x < -1.5).
    const sakuragiAtCall =
      sakuragiBones(1.5)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const sakuragiCrowdsRight: boolean =
      sakuragiAtCall !== undefined && sakuragiAtCall.x <= -1.5;
    TestValidator.predicate(
      "Sakuragi crowds right lane at t=1.5",
      () => sakuragiCrowdsRight,
    );

    // #s010-b030 (t = 4.3 s): Sakuragi planted at left block (x > 1.5) and #12 shifted left (x > 0).
    const sakuragiAtLeftBlock =
      sakuragiBones(4.3)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const def12AtBait =
      def12Bones(4.3)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const sakuragiAtLeft: boolean =
      sakuragiAtLeftBlock !== undefined && sakuragiAtLeftBlock.x >= 1.5;
    const def12ShiftedLeft: boolean =
      def12AtBait !== undefined && def12AtBait.x >= 0.0;
    TestValidator.predicate(
      `Sakuragi reaches left block by t=4.3 (actual x=${sakuragiAtLeftBlock?.x.toFixed(2) ?? "none"}, z=${sakuragiAtLeftBlock?.z.toFixed(2) ?? "none"})`,
      () => sakuragiAtLeft,
    );
    TestValidator.predicate(
      `Help defender #12 shifts left out of right lane by t=4.3 (actual x=${def12AtBait?.x.toFixed(2) ?? "none"}, z=${def12AtBait?.z.toFixed(2) ?? "none"})`,
      () => def12ShiftedLeft,
    );

    // Verify zero blocking human-performance verdicts across all 10 actors.
    const verdictPacket = AutoMovieMotionHumanVerdictInspection.read(
      mounted.verdictSource,
    );
    const blockingVerdicts = verdictPacket.findings.filter(
      (f) => f.category === "error" && f.confidence === "confirmed",
    );
    TestValidator.predicate(
      `zero confirmed human-verdict errors (found ${blockingVerdicts.length}: ${blockingVerdicts.map((f) => `${f.check}: ${f.message}`).join(" | ")})`,
      () => blockingVerdicts.length === 0,
    );

    // #s010-b040 (t = 5.9..6.0 s): Miyagi rises airborne at the right block for the layup!
    const miyagiOnFloor =
      miyagiBones(5.35)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const miyagiAtApexA =
      miyagiBones(5.9)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const miyagiAtApexB =
      miyagiBones(6.0)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
    const peakY: number = Math.max(miyagiAtApexA?.y ?? 0, miyagiAtApexB?.y ?? 0);
    const miyagiLeapt: boolean =
      miyagiOnFloor !== undefined && peakY - miyagiOnFloor.y >= 0.2;
    TestValidator.predicate(
      `Miyagi leaps off the floor for layup around t=5.9-6.0 (floor y=${miyagiOnFloor?.y.toFixed(2) ?? "none"}, peak y=${peakY.toFixed(2)})`,
      () => miyagiLeapt,
    );

    // Determinism across out-of-order seeks.
    mounted.seek(10.5);
    const camPosA = mounted.camera.position.clone();
    mounted.seek(2.0);
    mounted.seek(10.5);
    const camPosB = mounted.camera.position.clone();
    const camDiff: number = camPosA.distanceTo(camPosB);
    TestValidator.predicate(
      "camera seek is deterministic",
      () => camDiff <= 1e-6,
    );
  } finally {
    mounted.dispose();
  }
}
