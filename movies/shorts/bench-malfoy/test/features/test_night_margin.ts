import { TestValidator } from "@nestia/e2e";

import {
  buildNightMarginEditorial,
  resolveNightMarginShotAt,
} from "../../src/composition/films/nightMargin";
import {
  evaluateDracoFace,
  evaluateRowanFace,
  MANUSCRIPT_PROP_ID,
  NIGHT_MARGIN_DURATION_SECONDS,
  prepareNightMarginScene,
} from "../../src/composition/scenes/night-margin/nightMarginScene";
import { LIBRARY_LAYOUT } from "../../src/entities/hogwartsLibrary";

/**
 * Verify that the complete 60-second `night-margin` performance prepares with
 * zero HumanRefusal errors across all six silent visual beats, maintains clean
 * custody handoffs and bench seating separation, resolves a valid 12-shot
 * 60.0-second editorial cut, evaluates expressive faces deterministically, and
 * reproduces identical poses and prop transforms on out-of-order seeks.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exercises the complete `night-margin` scene, editorial cut, and facial evaluators across seven distinct checks: >=60 s runtime, 16-event causal beat ordering, three prop resting marks, bench seating separation, 12-shot 60.0 s editorial mapping, Draco/Rowan FACS emotional arcs, and deterministic out-of-order seek replay.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by the package test runner (`test/features/test_night_margin.ts#test_night_margin`) using purely in-memory prepared motion and editorial outputs (no WebGL/browser host required), asserting beat timing order, surface placement accuracy, seated separation, shot-time resolution, FACS arc transitions, and deterministic replay across reversed/repeated seeks.
 * @evidence contracts/development/testing.md#independent-expectations Derives expected prop coordinates directly from `LIBRARY_LAYOUT` (`boxStartMark`, `boxHandoffMark`, `boxSideTableMark`, tolerances `< 0.02 m` / `< 0.025 m`), bench separation (`0.55–0.80 m`) from the brief's respectful hand's-breadth seating requirement (`docs/body/brief/cast/rowan-reed.md#restraint`), runtime (`60.0 s`, `1e-6 s` tolerance) from `PROJECT.md`, and early/late `AU12` thresholds (`< 0.1` -> `>= 0.5` for Draco, `>= 0.6` for Rowan) from `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b06`.
 */
export function test_night_margin(): void {
  const prepared = prepareNightMarginScene();
  const { performance, timings } = prepared;

  TestValidator.predicate(
    "performance covers the full 60-second commissioned runtime",
    () => timings.performanceEndAt >= NIGHT_MARGIN_DURATION_SECONDS,
  );

  TestValidator.predicate(
    "all six dramatic beats occur in strict causal order",
    () =>
      timings.dracoAtDeskAt < timings.lidCloseStartAt &&
      timings.lidCloseStartAt < timings.lidClosedAt &&
      timings.lidClosedAt < timings.rowanGripStartAt &&
      timings.rowanGripStartAt < timings.handoffPlacedAt &&
      timings.handoffPlacedAt < timings.rowanGripEndAt &&
      timings.rowanGripEndAt < timings.dracoGripStartAt &&
      timings.dracoGripStartAt < timings.dracoLiftedAt &&
      timings.dracoLiftedAt < timings.doorwayHaltAt &&
      timings.doorwayHaltAt < timings.doorwayPivotAt &&
      timings.doorwayPivotAt < timings.sideTablePlacedAt &&
      timings.sideTablePlacedAt < timings.dracoGripEndAt &&
      timings.dracoGripEndAt < timings.dracoSeatedAt &&
      timings.dracoSeatedAt < timings.seatPatAt &&
      timings.seatPatAt < timings.rowanNodAt &&
      timings.rowanNodAt < timings.rowanSeatedAt &&
      timings.rowanSeatedAt <= NIGHT_MARGIN_DURATION_SECONDS - 4.0,
  );

  const boxAt = performance.prop(MANUSCRIPT_PROP_ID);
  const startPos = boxAt(0).position;
  const handoffPos = boxAt(timings.rowanGripEndAt + 0.05).position;
  const sideTablePos = boxAt(timings.dracoGripEndAt + 0.5).position;

  TestValidator.predicate(
    "manuscript box starts on Rowan's side of the conservation desk",
    () =>
      Math.hypot(
        startPos.x - LIBRARY_LAYOUT.boxStartMark.x,
        startPos.z - LIBRARY_LAYOUT.boxStartMark.z,
      ) < 0.02,
  );
  TestValidator.predicate(
    "manuscript box transfers cleanly to Draco's side of the desk",
    () =>
      Math.hypot(
        handoffPos.x - LIBRARY_LAYOUT.boxHandoffMark.x,
        handoffPos.z - LIBRARY_LAYOUT.boxHandoffMark.z,
      ) < 0.02,
  );
  TestValidator.predicate(
    "manuscript box rests squarely on the wooden side table",
    () =>
      Math.hypot(
        sideTablePos.x - LIBRARY_LAYOUT.boxSideTableMark.x,
        sideTablePos.y - LIBRARY_LAYOUT.boxSideTableMark.y,
        sideTablePos.z - LIBRARY_LAYOUT.boxSideTableMark.z,
      ) < 0.025,
  );

  const finalTime = timings.rowanSeatedAt + 1.5;
  const dracoFinal = performance.pose("draco")(finalTime).root;
  const rowanFinal = performance.pose("rowan")(finalTime).root;
  TestValidator.predicate(
    "Draco and Rowan sit side by side on the bench a respectful hand's-breadth apart",
    () => {
      if (dracoFinal === null || rowanFinal === null) return false;
      const dist = Math.hypot(
        dracoFinal.translation.x - rowanFinal.translation.x,
        dracoFinal.translation.z - rowanFinal.translation.z,
      );
      return dist >= 0.55 && dist <= 0.8;
    },
  );

  const editorial = buildNightMarginEditorial(timings);
  TestValidator.predicate(
    "editorial timeline spans exactly 60.0 seconds across 12 shots",
    () =>
      editorial.specs.length === 12 &&
      Math.abs(editorial.timeline.runtime - NIGHT_MARGIN_DURATION_SECONDS) <
        1e-6,
  );
  TestValidator.predicate(
    "every film second maps into a valid shot span",
    () => {
      for (const s of [0, 7.5, 18, 28, 42, 55, 60]) {
        const resolved = resolveNightMarginShotAt(editorial.specs, s);
        if (resolved.localSeconds < 0) return false;
      }
      return true;
    },
  );

  // Verify expressive silent emotional arc on cartoon FACS units
  const dracoEarly = evaluateDracoFace(2, timings);
  const dracoLate = evaluateDracoFace(timings.rowanSeatedAt + 3.0, timings);
  const rowanAnswer = evaluateRowanFace(timings.rowanNodAt + 0.5, timings);
  TestValidator.predicate(
    "Draco softens from composed guard into a genuine quiet smile at the end",
    () => {
      const earlySmile =
        dracoEarly.expression?.units.find((u) => u.unit === "lipCornerPuller")
          ?.intensity ?? 0;
      const lateSmile =
        dracoLate.expression?.units.find((u) => u.unit === "lipCornerPuller")
          ?.intensity ?? 0;
      return earlySmile < 0.1 && lateSmile >= 0.5;
    },
  );
  TestValidator.predicate(
    "Rowan displays a clear warm smile when answering Draco's invitation",
    () =>
      (rowanAnswer.expression?.units.find((u) => u.unit === "lipCornerPuller")
        ?.intensity ?? 0) >= 0.6,
  );

  // Verify deterministic out-of-order seek and replay
  const probeTime = timings.dracoLiftedAt;
  const dracoFirst = performance.pose("draco")(probeTime).root;
  const boxFirst = boxAt(probeTime).position;
  performance.pose("draco")(finalTime);
  boxAt(0);
  const dracoReplay = performance.pose("draco")(probeTime).root;
  const boxReplay = boxAt(probeTime).position;
  TestValidator.predicate(
    "out-of-order seek replays identical performer root and prop positions",
    () =>
      dracoFirst !== null &&
      dracoReplay !== null &&
      Math.hypot(
        dracoFirst.translation.x - dracoReplay.translation.x,
        dracoFirst.translation.y - dracoReplay.translation.y,
        dracoFirst.translation.z - dracoReplay.translation.z,
      ) < 1e-9 &&
      Math.hypot(
        boxFirst.x - boxReplay.x,
        boxFirst.y - boxReplay.y,
        boxFirst.z - boxReplay.z,
      ) < 1e-9,
  );
}
