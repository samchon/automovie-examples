import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";
import { TestValidator } from "@nestia/e2e";

import { OneStepGymScene } from "../../../../../../src/composition/scenes/one-step/010-gym/OneStepGymScene";

/**
 * Verify that `one-step` constructs cleanly, passes every human motion verdict
 * with zero findings, and seeks smoothly across all decisive beats.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names the tested `OneStepGymScene.create` production, the `humanPerformance` presence check, zero-finding `AutoMovieMotionHumanVerdictInspection.read` audit, and 10 decisive seek timestamps across `[0, 15.0] s`.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `@nestia/e2e` (`automovie test`), constructs the in-memory `one-step` scene production with no browser/GPU dependency, audits the full 10-performer motion verdict boundary via `AutoMovieMotionHumanVerdictInspection.read`, seeks 10 beat landmarks (`0` through `15.0 s`), and disposes cleanly in `finally`.
 * @evidence contracts/development/testing.md#independent-expectations Asserts the strict independent motion-quality requirement (`packet.findings.length === 0`) defined by `@automovie/motions` verdict rules (balance, contact, joint limits, and continuity) alongside non-throwing seeks at exact screenplay cue timestamps (`5.9`, `6.2`, `6.82`, `7.5`, `12.6`, `15.0 s`).
 */
export async function test_one_step_gym_scene(): Promise<void> {
  const prod = await OneStepGymScene.create();
  try {
    TestValidator.predicate(
      "one-step supplies humanPerformance for verdict audit",
      prod.humanPerformance !== undefined,
    );
    const source = prod.humanPerformance!();
    for (const id of [
      "cast.miyagi",
      "cast.sakuragi",
      "cast.onBallDefender",
      "cast.helpDefender",
    ]) {
      const segs = source.performance
        .segments(id)
        .map((s) => `${s.name}[${s.entryTime.toFixed(2)}..${s.end.toFixed(2)}]`);
      console.log(`${id}: ${segs.join(" -> ")}`);
    }
    const packet = AutoMovieMotionHumanVerdictInspection.read(source);
    TestValidator.equals(
      `one-step human motion verdict findings (${JSON.stringify(packet.findings)})`,
      packet.findings.length,
      0,
    );
    for (const t of [0, 1.5, 3.2, 4.6, 5.9, 6.2, 6.82, 7.5, 12.6, 15.0]) {
      prod.seek(t);
    }
  } finally {
    prod.dispose();
  }
}
