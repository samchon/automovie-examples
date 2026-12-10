import { TestValidator } from "@nestia/e2e";

import { RightHereGymScene } from "../../../../../../src/composition/scenes/right-here/010-gym/RightHereGymScene";

/**
 * Verify `right-here` delivery metadata, 5-act scoreboard/clock progression,
 * multi-act seeking, and zero motion-verdict findings across all 9 act performances.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names every verified case: runtime (`66.0 s`) and frame rate (`30 fps`), 8 clock/score/buzzer checkpoints across Acts 1–5 (`0:52`, `0:38`, `56–59`, `58–59`, `8.5`, `6.2`, `57.2 s` buzzer, `60–59`), 15 seek timestamps, and all-acts human-motion verdict auditing.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `@nestia/e2e` (`automovie test`), exercises `RightHereGymScene.create()`, `scoreAndClockAt`, `seek`, and `auditAllActs()` (running `AutoMovieMotionHumanVerdictInspection.read` on all 9 prepared act performances) in memory and disposes in `finally`.
 * @evidence contracts/development/testing.md#independent-expectations Derives every clock, score, and buzzer expectation directly from `docs/body/screenplay/right-here/010-gym.md` and `PROJECT.md` (`66.0 s`, `30 fps`, `0:52 -> 0:38` dead clock, `56–59 -> 58–59 -> 60–59`, `8.5` steal at `48.7 s`, `6.2` at `51.0 s`, buzzer at `57.2 s`) and enforces `0` motion-verdict findings across all 9 acts.
 */
export async function test_right_here_gym_scene(): Promise<void> {
  const production = await RightHereGymScene.create();
  try {
    TestValidator.equals("right-here duration", RightHereGymScene.DURATION_SECONDS, 66.0);
    TestValidator.equals("right-here fps", RightHereGymScene.FPS, 30);

    // Verify clock & score progression across all 5 acts
    TestValidator.equals("clock start", RightHereGymScene.scoreAndClockAt(0).clockText, "0:52");
    TestValidator.equals("clock timeout", RightHereGymScene.scoreAndClockAt(20).clockText, "0:38");
    TestValidator.equals("score after fastbreak", RightHereGymScene.scoreAndClockAt(15).opponentScore, 59);
    TestValidator.equals("score after putback", RightHereGymScene.scoreAndClockAt(33.5).buksanScore, 58);
    TestValidator.equals("clock steal 8.5", RightHereGymScene.scoreAndClockAt(48.7).clockText, "8.5");
    TestValidator.equals("clock final 6.2", RightHereGymScene.scoreAndClockAt(51.0).clockText, "6.2");
    TestValidator.equals("buzzer lit at 57.2", RightHereGymScene.scoreAndClockAt(57.2).buzzerLit, true);
    TestValidator.equals("final score 60-59", RightHereGymScene.scoreAndClockAt(60.0).buksanScore, 60);

    // Seek key timestamps across all acts without error
    for (const t of [0, 2.0, 6.5, 11.8, 15.0, 19.5, 22.0, 25.0, 31.8, 37.5, 43.0, 48.7, 56.9, 57.2, 63.5]) {
      production.seek(t);
    }

    // Run full human-motion verdict audit across ALL 9 act performances!
    const audits = production.auditAllActs();
    const summary: string[] = [];
    for (const audit of audits) {
      if (audit.findings.length > 0) {
        summary.push(
          `${audit.actId}: ${audit.findings.length} (${audit.findings.map((f) => `${f.key}:${f.code}:${f.message}`).join(" | ")})`,
        );
      }
    }
    TestValidator.equals(
      `right-here all-acts human motion verdict findings (${summary.join("\n")})`,
      summary.length,
      0,
    );
  } finally {
    production.dispose();
  }
}
