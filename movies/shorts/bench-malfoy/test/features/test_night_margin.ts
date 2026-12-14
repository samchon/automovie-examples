import { TestValidator } from "@nestia/e2e";

import { buildNightMarginEditorial } from "../../src/composition/films/nightMargin";
import {
  MANUSCRIPT_PROP_ID,
  NIGHT_MARGIN_DURATION_SECONDS,
  prepareNightMarginScene,
  toPerformanceSeconds,
} from "../../src/composition/scenes/night-margin/nightMarginScene";
import { LIBRARY_LAYOUT } from "../../src/entities/hogwartsLibrary";

/**
 * Verify that the clean-slate 52.0 s `night-margin` performance prepares
 * cleanly across all six screenplay beats with in-motion opening, intimate
 * reading-nook geometry, exact prop placement, 0.48–0.56 m bench hip spacing,
 * exact 52.0 s editorial runtime, and deterministic out-of-order replay.
 */
export function test_night_margin(): void {
  const prepared = prepareNightMarginScene();
  const { performance, timings } = prepared;

  const deskToBenchDist = Math.hypot(
    LIBRARY_LAYOUT.bench.center.x - LIBRARY_LAYOUT.desk.center.x,
    LIBRARY_LAYOUT.bench.center.z - LIBRARY_LAYOUT.desk.center.z,
  );
  TestValidator.predicate(
    "reading nook keeps intimate 1.8-2.1 m desk-to-bench spacing",
    () => deskToBenchDist >= 1.8 && deskToBenchDist <= 2.1,
  );

  TestValidator.predicate(
    "all six dramatic beats occur in strict causal order within 52.0 s",
    () =>
      timings.dracoAtDeskAt > 0.5 &&
      timings.dracoAtDeskAt < timings.lidCloseStartAt &&
      timings.lidCloseStartAt < timings.lidClosedAt &&
      timings.lidClosedAt < timings.rowanGripStartAt &&
      timings.rowanGripStartAt < timings.handoffPlacedAt &&
      timings.handoffPlacedAt < timings.rowanGripEndAt &&
      timings.rowanGripEndAt < timings.dracoGripStartAt &&
      timings.dracoGripStartAt < timings.dracoLiftedAt &&
      timings.dracoLiftedAt < timings.partingGlanceAt &&
      timings.partingGlanceAt < timings.doorwayHaltAt &&
      timings.doorwayHaltAt < timings.doorwayPivotAt &&
      timings.doorwayPivotAt < timings.sideTablePlacedAt &&
      timings.sideTablePlacedAt < timings.dracoGripEndAt &&
      timings.dracoGripEndAt < timings.dracoSeatedAt &&
      timings.dracoSeatedAt < timings.boxGlanceAt &&
      timings.boxGlanceAt < timings.seatPatAt &&
      timings.seatPatAt < timings.rowanNodAt &&
      timings.rowanNodAt < timings.rowanSeatedAt &&
      timings.rowanSeatedAt < NIGHT_MARGIN_DURATION_SECONDS - 3.0,
  );

  const boxAt = performance.prop(MANUSCRIPT_PROP_ID);
  const startPos = boxAt(toPerformanceSeconds(0, timings)).position;
  const handoffPos = boxAt(
    toPerformanceSeconds(timings.rowanGripEndAt + 0.05, timings),
  ).position;
  const sideTablePos = boxAt(
    toPerformanceSeconds(timings.dracoGripEndAt + 0.5, timings),
  ).position;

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
      ) < 0.03,
  );

  const finalPerfTime = toPerformanceSeconds(
    timings.rowanSeatedAt + 1.0,
    timings,
  );
  const dracoFinal = performance.pose("draco")(finalPerfTime).root;
  const rowanFinal = performance.pose("rowan")(finalPerfTime).root;
  TestValidator.predicate(
    "Draco and Rowan sit side by side on the bench at 0.48-0.56 m hip centers",
    () => {
      if (dracoFinal === null || rowanFinal === null) return false;
      const dist = Math.hypot(
        dracoFinal.translation.x - rowanFinal.translation.x,
        dracoFinal.translation.z - rowanFinal.translation.z,
      );
      return dist >= 0.48 && dist <= 0.56;
    },
  );

  const editorial = buildNightMarginEditorial(timings);
  TestValidator.predicate(
    "editorial timeline spans exactly 52.0 seconds",
    () =>
      Math.abs(editorial.timeline.runtime - NIGHT_MARGIN_DURATION_SECONDS) <
      1e-6,
  );

  // Verify deterministic out-of-order seek and replay
  const probePerfTime = toPerformanceSeconds(timings.dracoLiftedAt, timings);
  const dracoFirst = performance.pose("draco")(probePerfTime).root;
  const boxFirst = boxAt(probePerfTime).position;
  performance.pose("draco")(finalPerfTime);
  boxAt(0);
  const dracoReplay = performance.pose("draco")(probePerfTime).root;
  const boxReplay = boxAt(probePerfTime).position;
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
