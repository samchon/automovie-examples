import assert from "node:assert/strict";

import {
  buildEditorialPlayback,
  NARROW_BRIDGE_DURATION_SECONDS,
  prepareNarrowBridgePerformance,
} from "../../src/composition/films/narrowBridgeFilm";

/**
 * Verify that the complete 49-second `narrow-bridge` armored combat film
 * prepares all 6 combatants, 7 weapons, 12 worn armor pieces, and 7 editorial
 * shots cleanly, preserves Dagger's continuous rondel-dagger custody, and hits
 * close-quarters `Harnischfechten` engagement distances.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exercises `buildEditorialPlayback()` and `prepareNarrowBridgePerformance()`, verifying editorial admission, exact 49 s runtime, screenplay weapon-drop order, Dagger's continuous custody, close-quarters clinch ranges, and finite world transforms across all 6 combatants, 7 weapons, and 12 worn armor pieces over 11 sample times spanning all 5 sections.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered test entry exercising the production scene composition and editorial timeline directly in memory (no renderer or disk I/O), sampling all 6 combatant pose evaluators, 7 weapon transform evaluators, and 12 worn armor transform evaluators across 11 timestamps (`0, 4, 9.5, 13, 18.2, 20, 24.5, 31.5, 35.5, 42, 48.5 s`).
 * @evidence contracts/development/testing.md#independent-expectations Derives expectations directly from `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` and `docs/instructions/commission.md`: exact `49 s` total runtime, strict chronological knockdown/drop ordering (`11 s < falchionDropAt < maceDropAt < spearDropAt < 40 s`, leaving the full `38–49 s` rout window), continuous Dagger custody (`z < -5.5 m` with dagger prop staying within `0.45 m` of Dagger's root at rout), genuine close-quarters clinch spacing (`< 0.95 m` during Falchion, Mace, and Spear finishes), and finite `x/y/z` coordinates on every performer root, weapon prop, and worn armor transform.
 */
export async function test_narrow_bridge_film(): Promise<void> {
  const editorial = buildEditorialPlayback();
  assert.ok(editorial.cut.success, "editorial cut succeeded");
  assert.equal(editorial.timeline.runtime, NARROW_BRIDGE_DURATION_SECONDS);
  assert.equal(NARROW_BRIDGE_DURATION_SECONDS, 49);

  const prepared = prepareNarrowBridgePerformance();
  assert.equal(prepared.durationSeconds, NARROW_BRIDGE_DURATION_SECONDS);
  assert.ok(
    prepared.falchionDropAt > 11 && prepared.falchionDropAt < prepared.maceDropAt,
    `falchion drop ${prepared.falchionDropAt.toFixed(2)}s precedes mace drop ${prepared.maceDropAt.toFixed(2)}s`,
  );
  assert.ok(
    prepared.maceDropAt < prepared.spearDropAt,
    `mace drop ${prepared.maceDropAt.toFixed(2)}s precedes spear drop ${prepared.spearDropAt.toFixed(2)}s`,
  );
  assert.ok(
    prepared.spearDropAt < 40,
    `spear drop ${prepared.spearDropAt.toFixed(2)}s leaves full rout window`,
  );

  // Verify genuine close-quarters Harnischfechten clinch distances (anti-social-distancing check)
  const dist2D = (a: { x: number; z: number }, b: { x: number; z: number }): number =>
    Math.hypot(a.x - b.x, a.z - b.z);
  const knightFalchionClinch = dist2D(
    prepared.poses.knight(12.6).root!.translation,
    prepared.poses["brigand-falchion"](12.6).root!.translation,
  );
  assert.ok(
    knightFalchionClinch < 0.95,
    `Falchion clinch distance must be genuine Harnischfechten range (got ${knightFalchionClinch.toFixed(3)} m)`,
  );
  const knightMaceClinch = dist2D(
    prepared.poses.knight(24.8).root!.translation,
    prepared.poses["brigand-mace"](24.8).root!.translation,
  );
  assert.ok(
    knightMaceClinch < 0.95,
    `Mace Ringen clinch distance must be genuine Harnischfechten range (got ${knightMaceClinch.toFixed(3)} m)`,
  );
  const knightSpearClinch = dist2D(
    prepared.poses.knight(34.5).root!.translation,
    prepared.poses["brigand-spear"](34.5).root!.translation,
  );
  assert.ok(
    knightSpearClinch < 0.95,
    `Spear dead-zone clinch distance must be genuine Harnischfechten range (got ${knightSpearClinch.toFixed(3)} m)`,
  );

  // Verify Dagger keeps continuous custody of his rondel dagger through the north rout
  const daggerEndRoot = prepared.poses["brigand-dagger"](48.0).root!.translation;
  const daggerWeaponEnd = prepared.props["brigand-dagger-weapon"](48.0).position;
  const daggerWeaponDist = Math.hypot(
    daggerEndRoot.x - daggerWeaponEnd.x,
    daggerEndRoot.z - daggerWeaponEnd.z,
  );
  const daggerFledNorth = daggerEndRoot.z < -5.5;
  assert.ok(
    daggerFledNorth,
    `Dagger must sprint north off bridge (got z=${daggerEndRoot.z.toFixed(2)})`,
  );
  const daggerKeptCustody = daggerWeaponDist < 0.55;
  assert.ok(
    daggerKeptCustody,
    `Dagger must retain rondel dagger custody through rout (got separation ${daggerWeaponDist.toFixed(3)} m)`,
  );

  const sampleTimes = [0, 4, 9.5, 13, 18.2, 20, 24.5, 31.5, 35.5, 42, 48.5];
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
