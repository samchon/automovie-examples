import { TestValidator } from "@nestia/e2e";

import { prepareDecisivePassage } from "../../src/composition/scenes/night-margin/decisivePassage";
import { LIBRARY_LAYOUT } from "../../src/entities/hogwartsLibrary";

/**
 * Verify that the decisive passage prepares cleanly with zero HumanRefusal
 * errors, transfers custody in order across the conservation desk, lifts and
 * carries the manuscript box ergonomically, sets it squarely onto the side
 * table, seats Draco on the bench, plays the palm-pat seat invitation, and
 * reproduces identical transforms under out-of-order seeking.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exercises `prepareDecisivePassage` across seven checks: bounded passage duration (`10..35 s`), strict 7-event causal ordering, box start mark, desk handoff mark, desk-top lift clearance, side-table resting accuracy, and deterministic out-of-order seek replay.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by the package test runner (`test/features/test_decisive_passage.ts#test_decisive_passage`) using only in-memory motion preparation (no WebGL host), verifying causal event timing, two-handed box lift clearance, surface contacts, and replay invariance on out-of-order seeks.
 * @evidence contracts/development/testing.md#independent-expectations Derives expected prop locations directly from `LIBRARY_LAYOUT` (`boxStartMark`, `boxHandoffMark`, `desk.height + 0.06 m` lift clearance, `boxSideTableMark`) with independent metric error bounds (`< 0.02 m` / `< 0.03 m`) and exact causal sequence from `docs/research/conservation/manuscript-handling.md#transfer` and `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b02`..`#s01-b05`.
 */
export function test_decisive_passage(): void {
  const prepared = prepareDecisivePassage();
  const { performance } = prepared;

  TestValidator.predicate(
    "decisive passage has positive duration",
    () => prepared.durationSeconds > 10 && prepared.durationSeconds < 35,
  );
  TestValidator.predicate(
    "events play in strict causal order",
    () =>
      prepared.lidClosedAt < prepared.handoffPlacedAt &&
      prepared.handoffPlacedAt < prepared.handoffReleasedAt &&
      prepared.handoffReleasedAt < prepared.dracoLiftedAt &&
      prepared.dracoLiftedAt < prepared.sideTablePlacedAt &&
      prepared.sideTablePlacedAt < prepared.dracoSeatedAt &&
      prepared.dracoSeatedAt < prepared.seatPatAt,
  );

  const boxAt = performance.prop("manuscript-box");
  const startPos = boxAt(0).position;
  const handoffPos = boxAt(prepared.handoffReleasedAt).position;
  const liftedPos = boxAt(prepared.dracoLiftedAt).position;
  const tablePos = boxAt(prepared.sideTablePlacedAt + 0.25).position;

  TestValidator.predicate(
    "box starts on Rowan's desk side",
    () => Math.abs(startPos.z - LIBRARY_LAYOUT.boxStartMark.z) < 0.02,
  );
  TestValidator.predicate(
    "box rests flat at Draco's desk handoff mark after transfer",
    () =>
      Math.abs(handoffPos.z - LIBRARY_LAYOUT.boxHandoffMark.z) < 0.02 &&
      Math.abs(handoffPos.y - LIBRARY_LAYOUT.boxHandoffMark.y) < 0.02,
  );
  TestValidator.predicate(
    "Draco lifts box clearly above the desk top",
    () => liftedPos.y > LIBRARY_LAYOUT.desk.height + 0.06,
  );
  TestValidator.predicate(
    "box rests squarely on the side table after placement",
    () =>
      Math.hypot(
        tablePos.x - LIBRARY_LAYOUT.boxSideTableMark.x,
        tablePos.z - LIBRARY_LAYOUT.boxSideTableMark.z,
      ) < 0.03 &&
      Math.abs(tablePos.y - LIBRARY_LAYOUT.boxSideTableMark.y) < 0.02,
  );

  // Verify deterministic out-of-order seek replay on prop and performer poses
  const replayCheckAt = prepared.dracoLiftedAt;
  const dracoBefore = performance.pose("draco")(replayCheckAt).root;
  boxAt(prepared.seatPatAt);
  performance.pose("draco")(0);
  const boxAfter = boxAt(replayCheckAt).position;
  const dracoAfter = performance.pose("draco")(replayCheckAt).root;
  TestValidator.predicate(
    "out-of-order seek replays identical prop and performer positions",
    () =>
      dracoBefore !== null &&
      dracoAfter !== null &&
      Math.hypot(
        liftedPos.x - boxAfter.x,
        liftedPos.y - boxAfter.y,
        liftedPos.z - boxAfter.z,
      ) < 1e-9 &&
      Math.hypot(
        dracoBefore.translation.x - dracoAfter.translation.x,
        dracoBefore.translation.y - dracoAfter.translation.y,
        dracoBefore.translation.z - dracoAfter.translation.z,
      ) < 1e-9,
  );
}
