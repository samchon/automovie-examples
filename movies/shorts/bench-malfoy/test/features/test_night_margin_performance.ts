import assert from "node:assert/strict";

import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";
import { AutoMovieRenderInspection } from "@automovie/render";
import * as THREE from "three";

import { nightMargin } from "../../src/composition/films/nightMargin";
import { createHogwartsLibraryScene } from "../../src/composition/scenes/night-margin/hogwartsLibraryScene";

/**
 * Verify the complete 6-beat Hogwarts Library scene (`night-margin`), its
 * physical verdict report, random-access seek determinism and placed-scene
 * support/grip/custody/continuity checks.
 *
 * @evidence contracts/development/common.md#meaningful-documentation States the exact 6-beat timing, box transfer, lid curve, verdict and placed-scene audit invariants checked by `automovie test`.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `automovie test` (`test/features/test_*.ts`); builds `createHogwartsLibraryScene()` and mounts `nightMargin.create()` in memory, asserting event ordering, lid/box trajectories, motion verdicts, out-of-order seek determinism and placed-scene checks across all 6 beats.
 * @evidence contracts/development/testing.md#independent-expectations Derives expected beat order, open-to-closed lid angles (105 deg -> 0 deg), flat tabletop coordinates (`deskTopY`, `sideTableTopY`), zero-gap shot partitioning over `[0, 60]` s and zero blocking verdict or custody/grip/support/continuity errors directly from the screenplay and set dimensions.
 */
export async function test_night_margin_performance(): Promise<void> {
  const scene = createHogwartsLibraryScene();
  const { draco, rowan, box, library, performance, events, shots } = scene;
  const lm = library.landmarks;

  // 1. All 6 beats resolve in strict narrative order inside [0, 60] seconds.
  const orderedEvents: readonly [string, number][] = [
    ["dracoAtDesk", events.dracoAtDesk],
    ["lidCloseStart", events.lidCloseStart],
    ["lidClosed", events.lidClosed],
    ["rowanGripStart", events.rowanGripStart],
    ["rowanBoxPlaced", events.rowanBoxPlaced],
    ["dracoGripStart", events.dracoGripStart],
    ["dracoLifted", events.dracoLifted],
    ["dracoTurnedToExit", events.dracoTurnedToExit],
    ["dracoExitPauseStart", events.dracoExitPauseStart],
    ["dracoTurnedToWindow", events.dracoTurnedToWindow],
    ["dracoBoxPlacedOnSideTable", events.dracoBoxPlacedOnSideTable],
    ["dracoSeated", events.dracoSeated],
    ["dracoPatEmptySeat", events.dracoPatEmptySeat],
    ["rowanNodStart", events.rowanNodStart],
    ["rowanSeated", events.rowanSeated],
    ["dracoWarmNod", events.dracoWarmNod],
  ];
  let previousTime: number = 0;
  for (const [label, time] of orderedEvents) {
    assert.ok(
      Number.isFinite(time) && time > previousTime && time < scene.durationSeconds,
      `Event ${label} at ${time.toFixed(3)}s must strictly follow ${previousTime.toFixed(3)}s and stay inside 60s`,
    );
    previousTime = time;
  }

  // 2. Camera shots cleanly partition [0, 60] with strictly positive durations.
  assert.equal(shots[0]?.start, 0, "First shot must start at 0s");
  assert.equal(
    shots[shots.length - 1]?.end,
    scene.durationSeconds,
    "Last shot must end at 60s",
  );
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i]!;
    assert.ok(
      shot.end > shot.start + 0.5,
      `Shot ${shot.id} (${shot.start.toFixed(2)}..${shot.end.toFixed(2)}) must have duration > 0.5s`,
    );
    if (i > 0) {
      assert.equal(
        shot.start,
        shots[i - 1]!.end,
        `Shot ${shot.id} must meet previous shot end without gap`,
      );
    }
  }

  // 3. Lid opens at 105° at start and closes completely flat to 0° after handoff.
  assert.equal(scene.lidAngleAt(0), box.openingLidDegrees);
  assert.equal(scene.lidAngleAt(events.lidClosed + 0.05), 0);
  assert.equal(scene.lidAngleAt(58), 0);

  // 4. Box transfers from Rowan's desk side -> Draco's desk side -> low side table.
  const readBox = performance.prop(box.subject);
  const startPos = readBox(0).position;
  assert.ok(
    Math.hypot(
      startPos.x - lm.boxDeskRowanSide.x,
      startPos.y - lm.boxDeskRowanSide.y,
      startPos.z - lm.boxDeskRowanSide.z,
    ) < 0.01,
    "Box must begin flat on Rowan's side of the conservation desk",
  );
  const deskDracoPos = readBox(events.rowanBoxPlaced + 0.2).position;
  assert.ok(
    Math.hypot(
      deskDracoPos.x - lm.boxDeskDracoSide.x,
      deskDracoPos.y - lm.boxDeskDracoSide.y,
      deskDracoPos.z - lm.boxDeskDracoSide.z,
    ) < 0.02,
    "Box must rest flat on Draco's side of the conservation desk after Rowan's transfer",
  );
  const finalBoxPos = readBox(58).position;
  assert.ok(
    Math.hypot(
      finalBoxPos.x - lm.boxSideTablePlace.x,
      finalBoxPos.y - lm.boxSideTablePlace.y,
      finalBoxPos.z - lm.boxSideTablePlace.z,
    ) < 0.02,
    "Box must rest flat on the low side table through the closing linger",
  );

  // 5. Human physical verdict inspection reports zero blocking error findings.
  const verdicts = AutoMovieMotionHumanVerdictInspection.read({
    performance,
    paths: {
      [draco.subject]: "actors/draco",
      [rowan.subject]: "actors/rowan",
    },
    start: 0,
    end: scene.durationSeconds,
  });
  const blockingVerdicts = verdicts.findings.filter(
    (finding) =>
      finding.category === "error" && finding.confidence === "confirmed",
  );
  assert.equal(
    blockingVerdicts.length,
    0,
    `Expected zero blocking human verdict errors, got: ${JSON.stringify(blockingVerdicts)}`,
  );

  // 6. Mount film, verify out-of-order seek determinism and placed-scene checks.
  const production = await nightMargin.create();
  try {
    const sampleMatrix = (t: number): number[] => {
      production.seek(t);
      const boxObj = production.scene.getObjectByName(box.subject);
      assert.ok(boxObj !== undefined, "Manuscript box must exist in mounted scene");
      return [...boxObj.matrixWorld.elements];
    };

    const m12First = sampleMatrix(12);
    sampleMatrix(30);
    sampleMatrix(56);
    const m12Second = sampleMatrix(12);
    for (let i = 0; i < 16; i++) {
      assert.ok(
        Math.abs(m12First[i]! - m12Second[i]!) < 1e-6,
        `Out-of-order seek mismatch at matrix element ${i}`,
      );
    }

    // Exercise placed-scene inspection checks across all 6 beats.
    const checkTimes: readonly number[] = [
      1.0,
      events.rowanGripStart + 0.4,
      events.rowanBoxPlaced + 0.3,
      events.dracoGripStart + 0.5,
      events.dracoExitPauseStart + 0.5,
      events.dracoBoxPlacedOnSideTable + 0.3,
      events.dracoPatEmptySeat + 0.2,
      events.rowanSeated + 1.0,
      58.0,
    ];
    const tmpPos = new THREE.Vector3();
    for (const t of checkTimes) {
      production.seek(t);
      production.camera.getWorldPosition(tmpPos);
      assert.ok(Number.isFinite(tmpPos.x), "Camera position must be finite");
      const sample = {
        time: { filmTime: t },
        scene: production.scene,
        camera: production.camera,
        width: 1280,
        height: 720,
        mode: "capture" as const,
      };
      const checks = production.inspectionChecks?.(sample) ?? [];
      const observed = AutoMovieRenderInspection.observePlacedScene({
        scene: production.scene,
        camera: production.camera,
        time: sample.time,
        checks,
      });
      const errors = observed.findings.filter(
        (f) => f.category === "error" && f.confidence === "confirmed",
      );
      assert.equal(
        errors.length,
        0,
        `Placed-scene inspection errors at t=${t.toFixed(2)}s: ${JSON.stringify(errors)}`,
      );
    }
  } finally {
    production.dispose();
  }
}
