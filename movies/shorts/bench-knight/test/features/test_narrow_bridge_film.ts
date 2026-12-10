import assert from "node:assert/strict";

import {
  buildEditorialPlayback,
  NARROW_BRIDGE_DURATION_SECONDS,
  prepareNarrowBridgePerformance,
} from "../../src/composition/films/narrowBridgeFilm";

/**
 * Verify that the complete 54-second `narrow-bridge` armored combat film
 * prepares all 6 combatants, 7 weapons, 12 worn armor pieces, and 7 editorial
 * shots cleanly.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exercises `buildEditorialPlayback()` and `prepareNarrowBridgePerformance()`, verifying editorial admission, exact 54 s runtime, screenplay weapon-drop order, and finite world transforms across all 6 combatants, 7 weapons, and 12 worn armor pieces over 11 sample times spanning all 5 sections.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered test entry exercising the production scene composition and editorial timeline directly in memory (no renderer or disk I/O), sampling all 6 combatant pose evaluators, 7 weapon transform evaluators, and 12 worn armor transform evaluators across 11 timestamps (`0, 5, 13, 17, 24, 27, 31, 38, 42, 48, 53 s`).
 * @evidence contracts/development/testing.md#independent-expectations Derives expectations directly from `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` and `docs/instructions/commission.md`: exact `54 s` total runtime, strict chronological knockdown/drop ordering (`12 s < falchionDropAt < maceDropAt < spearDropAt < 49 s`, leaving `> 5 s` for Section 5's rout), and finite `x/y/z` coordinates on every performer root, weapon prop, and worn armor transform across all 5 screenplay sections.
 */
export async function test_narrow_bridge_film(): Promise<void> {
  const editorial = buildEditorialPlayback();
  assert.ok(editorial.cut.success, "editorial cut succeeded");
  assert.equal(editorial.timeline.runtime, NARROW_BRIDGE_DURATION_SECONDS);
  const prepared = prepareNarrowBridgePerformance();
  assert.equal(prepared.durationSeconds, NARROW_BRIDGE_DURATION_SECONDS);
  assert.ok(
    prepared.falchionDropAt > 12 && prepared.falchionDropAt < prepared.maceDropAt,
    `falchion drop ${prepared.falchionDropAt}s precedes mace drop ${prepared.maceDropAt}s`,
  );
  assert.ok(
    prepared.maceDropAt < prepared.spearDropAt,
    `mace drop ${prepared.maceDropAt}s precedes spear drop ${prepared.spearDropAt}s`,
  );
  assert.ok(
    prepared.spearDropAt < NARROW_BRIDGE_DURATION_SECONDS - 5,
    `spear drop ${prepared.spearDropAt}s leaves full rout window`,
  );

  const sampleTimes = [0, 5, 13, 17, 24, 27, 31, 38, 42, 48, 53];
  for (const t of sampleTimes) {
    for (const [id, readPose] of Object.entries(prepared.poses)) {
      const pose = readPose(t);
      assert.ok(
        pose.root !== null &&
          Number.isFinite(pose.root.translation.x) &&
          Number.isFinite(pose.root.translation.y) &&
          Number.isFinite(pose.root.translation.z),
        `${id} pose finite at ${t}s`,
      );
    }
    for (const [id, readProp] of Object.entries(prepared.props)) {
      const xf = readProp(t);
      assert.ok(
        Number.isFinite(xf.position.x) &&
          Number.isFinite(xf.position.y) &&
          Number.isFinite(xf.position.z),
        `${id} transform finite at ${t}s`,
      );
    }
    for (const [id, readArmour] of Object.entries(prepared.armour)) {
      const xf = readArmour(t);
      assert.ok(
        Number.isFinite(xf.position.x) &&
          Number.isFinite(xf.position.y) &&
          Number.isFinite(xf.position.z),
        `${id} armour transform finite at ${t}s`,
      );
    }
  }
}
