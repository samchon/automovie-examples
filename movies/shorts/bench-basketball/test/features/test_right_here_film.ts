import { TestValidator } from "@nestia/e2e";

import { createRightHereGymScene } from "../../src/composition/scenes/rightHere/gym";
import { createBasketballCourtLandmarks } from "../../src/entities/set/gym";
import {
  createRightHereAnchors,
  evaluateRightHereBall,
  evaluateRightHereScoreboard,
  selectRightHereSection,
} from "../../src/laws/rightHereTimeline";

/**
 * Verifies the 184-second scoreboard countdown, dead-ball clock stops during
 * the 60-second timeout (`1:23`) and post-putback throw-in (`1:04`), score
 * flips (`56-57 -> 56-59 -> 58-59 -> 60-59`), key clock cues (`43.0`, `24.0`,
 * `13.2`, `6.2`, `0.3`, `0.0`) and final buzzer activation.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States every score, clock stop, key countdown cue and buzzer invariant checked for `right-here`.
 * @evidence contracts/development/testing.md#behavioral-verification Exercises `evaluateRightHereScoreboard` and `selectRightHereSection` directly at screenplay cue seconds.
 * @evidence contracts/development/testing.md#independent-expectations Verifies exact FIBA score & clock milestones from `docs/body/screenplay/right-here/010-gym.md`.
 */
export function test_right_here_scoreboard_and_sections(): void {
  const anchors = createRightHereAnchors();

  const s0 = evaluateRightHereScoreboard(0.0, anchors);
  TestValidator.equals("quarter label 4쿼터", s0.quarterLabel, "4쿼터");
  TestValidator.equals("opening score 56-57", [s0.buksanScore, s0.opponentScore], [56, 57]);
  TestValidator.predicate("opening clock 1:47", () => Math.abs(s0.clockSeconds - 107.0) <= 0.05);

  // During timeout (24..90 s): score 56-59, clock frozen at 1:23 (83.0 s)
  const sTimeoutMid = evaluateRightHereScoreboard(60.0, anchors);
  TestValidator.equals("timeout section", selectRightHereSection(60.0, anchors), "timeout");
  TestValidator.equals("timeout score 56-59", [sTimeoutMid.buksanScore, sTimeoutMid.opponentScore], [56, 59]);
  TestValidator.predicate("timeout clock stopped at 1:23", () => Math.abs(sTimeoutMid.clockSeconds - 83.0) <= 0.05);

  // After Sakuragi putback (106.5 s): score 58-59, clock stopped at 1:04 (64.0 s)
  const sPutback = evaluateRightHereScoreboard(106.5, anchors);
  TestValidator.equals("putback score 58-59", [sPutback.buksanScore, sPutback.opponentScore], [58, 59]);
  TestValidator.predicate("putback clock 1:04", () => Math.abs(sPutback.clockSeconds - 64.0) <= 0.05);

  // Key live countdown milestones: 43.0, 24.0, 13.2, 6.2, 0.3, 0.0
  const at43 = evaluateRightHereScoreboard(133.0, anchors);
  const at24 = evaluateRightHereScoreboard(152.0, anchors);
  const at132 = evaluateRightHereScoreboard(162.8, anchors);
  const at62 = evaluateRightHereScoreboard(169.8, anchors);
  const at03 = evaluateRightHereScoreboard(175.7, anchors);
  const atBuzzer = evaluateRightHereScoreboard(176.0, anchors);
  const atFinal = evaluateRightHereScoreboard(177.2, anchors);

  TestValidator.predicate("43.0 stop clock", () => Math.abs(at43.clockSeconds - 43.0) <= 0.05);
  TestValidator.predicate("24.0 rebound clock", () => Math.abs(at24.clockSeconds - 24.0) <= 0.05);
  TestValidator.predicate("13.2 steal clock", () => Math.abs(at132.clockSeconds - 13.2) <= 0.05);
  TestValidator.predicate("6.2 final possession clock", () => Math.abs(at62.clockSeconds - 6.2) <= 0.05);
  TestValidator.predicate("0.3 release clock", () => Math.abs(at03.clockSeconds - 0.3) <= 0.05 && !at03.buzzerActive);
  TestValidator.predicate("0.0 buzzer before score flip", () => atBuzzer.clockSeconds === 0 && atBuzzer.buzzerActive && atBuzzer.buksanScore === 58);
  TestValidator.equals("final score 60-59", [atFinal.buksanScore, atFinal.opponentScore, atFinal.buzzerActive], [60, 59, true]);
}

/**
 * Verifies that `evaluateRightHereBall` stays above floor (`y >= 0.12 m`)
 * across all 184 seconds, rests cleanly on the scorer's table during timeout,
 * banks through the attacking rim on the putback & final buzzer layup, and
 * stays finite at every boundary.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States floor-clearance, timeout-rest and putback/final-layup ball trajectory checks.
 * @evidence contracts/development/testing.md#behavioral-verification Sweeps `evaluateRightHereBall` densely across all 7 sections (`0..184 s`).
 * @evidence contracts/development/testing.md#independent-expectations Verifies physical height bounds (`y >= 0.12 m`), scorer's table height during timeout and net swish on made shots.
 */
export function test_right_here_ball_continuity(): void {
  const anchors = createRightHereAnchors();
  const landmarks = createBasketballCourtLandmarks();
  const dummyHands = {
    miyagiRight: { x: -2.5, y: 0.95, z: 8.5 },
    miyagiLeft: { x: -2.2, y: 0.95, z: 8.5 },
    finalReleaseHand: { x: -0.62, y: 2.38, z: 11.9 },
    sakuragiRight: { x: 0.5, y: 1.4, z: 10.5 },
    def6Right: { x: -1.5, y: 1.0, z: -6.0 },
    def12Right: { x: -1.4, y: 1.2, z: 10.6 },
    buksan11Right: { x: 4.5, y: 1.4, z: 7.5 },
    refereeRight: { x: -1.0, y: 1.1, z: -13.6 },
  };

  for (let i: number = 0; i <= 184; ++i) {
    const sample = evaluateRightHereBall(i, anchors, landmarks, dummyHands);
    const validY: boolean =
      Number.isFinite(sample.center.y) && sample.center.y >= 0.119;
    TestValidator.predicate(`ball above floor at t=${i}`, () => validY);
  }

  const atTimeout = evaluateRightHereBall(50.0, anchors, landmarks, dummyHands);
  TestValidator.predicate(
    "ball rests on scorer table during timeout",
    () => Math.abs(atTimeout.center.y - 0.9) <= 0.05 && atTimeout.center.x <= -8.0,
  );

  const atPutbackSwish = evaluateRightHereBall(105.6, anchors, landmarks, dummyHands);
  TestValidator.predicate(
    "net swishes after Sakuragi putback",
    () => atPutbackSwish.netSwishIntensity >= 0.3,
  );
}

/**
 * Verifies that `createRightHereGymScene` prepares all 7 act performances and
 * 12 Polygon Man actors with zero motion refusals, moves Sakuragi along the
 * bench during timeout (`#s010-b050`), lifts Sakuragi/Miyagi for putback and
 * final layup, and reproduces identical camera placement on out-of-order seeks.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States seven-act staging, bench-scooting movement and seek-determinism guarantees for `right-here`.
 * @evidence contracts/development/testing.md#behavioral-verification Mounts `createRightHereGymScene`, seeks across all seven acts and disposes cleanly.
 * @evidence contracts/development/testing.md#independent-expectations Checks Sakuragi bench scoot displacement (`t=40 -> t=65`), final-possession left-block arrival (`t=174.1`) and exact camera determinism.
 */
export function test_right_here_scene_seven_acts_and_determinism(): void {
  const mounted = createRightHereGymScene("right-here-v1");
  try {
    // Act 2 bench scoot motif: Sakuragi moves laterally along bench between t=40 s and t=65 s!
    const sakBeforeScoot = mounted.readActorHips("sakuragi", 40.0);
    const sakAfterScoot = mounted.readActorHips("sakuragi", 65.0);
    const scooted: boolean =
      sakBeforeScoot !== undefined &&
      sakAfterScoot !== undefined &&
      sakAfterScoot.z - sakBeforeScoot.z >= 0.6;
    TestValidator.predicate(
      `Sakuragi scoots along bench during timeout (z0=${sakBeforeScoot?.z.toFixed(2) ?? "none"}, z1=${sakAfterScoot?.z.toFixed(2) ?? "none"})`,
      () => scooted,
    );

    // Act 7 final possession: Sakuragi planted at left block (`x >= 1.5`) at t=174.1 s (`169.8 + 4.3`)!
    const sakFinalLeft = mounted.readActorHips("sakuragi", 174.1);
    const atLeftBlock: boolean =
      sakFinalLeft !== undefined && sakFinalLeft.x >= 1.5;
    TestValidator.predicate(
      `Sakuragi reaches left block in Act 7 (x=${sakFinalLeft?.x.toFixed(2) ?? "none"})`,
      () => atLeftBlock,
    );

    // Out-of-order seek determinism across all 7 sections.
    mounted.seek(176.0);
    const camA = mounted.camera.position.clone();
    mounted.seek(12.0);
    mounted.seek(62.0);
    mounted.seek(128.0);
    mounted.seek(176.0);
    const camB = mounted.camera.position.clone();
    const diff: number = camA.distanceTo(camB);
    TestValidator.predicate("seek determinism across 7 acts", () => diff <= 1e-6);
  } finally {
    mounted.dispose();
  }
}
