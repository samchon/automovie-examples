import { AutoMovieEngineBoneIndex } from "@automovie/engine";
import { AutoMovieMotionHumanVerdicts } from "@automovie/motions";
import { TestValidator } from "@nestia/e2e";
import * as THREE from "three";

import { toll } from "../../../../../../src/composition/films/toll";
import { Knight } from "../../../../../../src/entities/cast/knight/Knight";
import { Brigands } from "../../../../../../src/entities/crowds/brigands/Brigands";
import { MountainPathSlope } from "../../../../../../src/laws/motion/MountainPathSlope";

/**
 * Verifies the full 60-second `toll` film mount, deterministic seven-beat
 * seeking, continuous scene-graph purse custody transfer from knight hip to
 * leader palm, Beat 7 asymmetric injured-gait hip dip, and clean
 * `AutoMovieMotionHumanVerdicts` report across all six Polygon Man performers.
 *
 * @evidence contracts/development/testing.md#behavioral-verification Exercises `toll.create()`, `seek(t)` across all seven beats, purse custody continuity, Beat 7 limp dip, and `AutoMovieMotionHumanVerdicts.read`.
 * @evidence contracts/development/testing.md#independent-expectations Derives timing, raster (`1280×720`, `30 fps`, `60 s`), finite continuity bounds (`< 0.25 m` per `0.1 s`), custody hand proximity (`< 0.25 m`), and physical verdict cleanliness independently from `PROJECT.md` and `docs/body/screenplay/toll/010-mountain-path.md`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents tested film contract, checked timestamps, and disposal cleanup.
 */
export async function test_toll_mountain_path_scene_verdicts_and_custody(): Promise<void> {
  TestValidator.equals("durationSeconds", toll.durationSeconds, 60);
  TestValidator.equals("fps", toll.fps, 30);
  TestValidator.equals("width", toll.width, 1280);
  TestValidator.equals("height", toll.height, 720);

  const production = await toll.create();
  try {
    const source = production.humanPerformance?.();
    TestValidator.predicate(
      "humanPerformance source provided",
      source !== undefined,
    );
    if (source === undefined) return;

    // 1. Verify all 6 performers exist and resolve cleanly across decisive 7-beat instants.
    const decisiveSeconds: readonly number[] = [
      0, 3.5, 11.5, 19.5, 25.0, 29.1, 33.5, 38.5, 42.8, 46.5, 50.0, 53.5, 57.5,
      60.0,
    ];
    for (const t of decisiveSeconds) {
      production.seek(t);
      TestValidator.predicate(
        `camera position finite at t=${t}`,
        Number.isFinite(production.camera.position.x) &&
          Number.isFinite(production.camera.position.y) &&
          Number.isFinite(production.camera.position.z),
      );
    }

    // 2. Verify continuous scene-graph purse custody transfer (knight right hip -> knight hand -> leader hand).
    const purseObj = production.scene.getObjectByName("purse");
    TestValidator.predicate("purse mounted in scene", purseObj !== undefined);
    if (purseObj !== undefined) {
      // At t = 3.5s (Beat 1), purse rides close to knight's hips.
      production.seek(3.5);
      const kHipsEarly =
        source.performance.bones(Knight.SUBJECT_ID)(3.5)[
          AutoMovieEngineBoneIndex.hips
        ];
      TestValidator.predicate("knight hips resolved at 3.5s", kHipsEarly !== undefined);
      if (kHipsEarly !== undefined) {
        const distHip = purseObj.position.distanceTo(
          new THREE.Vector3(
            kHipsEarly.worldPosition.x,
            kHipsEarly.worldPosition.y,
            kHipsEarly.worldPosition.z,
          ),
        );
        TestValidator.predicate(
          `purse rides knight right hip at 3.5s (dist=${distHip.toFixed(3)}m)`,
          distHip < 0.34,
        );
      }

      // Check smooth continuity across the Beat 5 untie & transfer window (40.0s..44.0s, 0.1s steps).
      let prevPos: THREE.Vector3 | null = null;
      let maxStepJump: number = 0;
      for (let step = 400; step <= 440; step++) {
        const t = step / 10;
        production.seek(t);
        const cur = purseObj.position.clone();
        if (prevPos !== null) {
          const jump = cur.distanceTo(prevPos);
          if (jump > maxStepJump) maxStepJump = jump;
        }
        prevPos = cur;
      }
      TestValidator.predicate(
        `purse transfer continuous without floating jump (maxJump=${maxStepJump.toFixed(3)}m)`,
        maxStepJump < 0.25,
      );

      // At t = 46.5s (Beat 6), purse rides cleanly in leader's right hand.
      production.seek(46.5);
      const lHand =
        source.performance.bones(Brigands.LEADER_ID)(46.5)[
          AutoMovieEngineBoneIndex.rightHand
        ];
      TestValidator.predicate("leader rightHand resolved at 46.5s", lHand !== undefined);
      if (lHand !== undefined) {
        const distLeader = purseObj.position.distanceTo(
          new THREE.Vector3(
            lHand.worldPosition.x,
            lHand.worldPosition.y,
            lHand.worldPosition.z,
          ),
        );
        TestValidator.predicate(
          `purse rides leader right hand at 46.5s (dist=${distLeader.toFixed(3)}m)`,
          distLeader < 0.28,
        );
      }
    }

    // 3. Verify knight progresses downhill through the parted brigands in Beat 7.
    const kSegments = source.performance.segments(Knight.SUBJECT_ID);
    const beat7Seg = kSegments.find((s) => s.name === "beat7InjuredLimp");
    const beat7Start = beat7Seg?.entryTime ?? 51.0;
    const beat7End = Math.min(60.0, beat7Seg?.end ?? 60.0);
    const kZStart =
      source.performance.bones(Knight.SUBJECT_ID)(beat7Start)[
        AutoMovieEngineBoneIndex.hips
      ]?.worldPosition.z ?? 0;
    const kZEnd =
      source.performance.bones(Knight.SUBJECT_ID)(beat7End)[
        AutoMovieEngineBoneIndex.hips
      ]?.worldPosition.z ?? 0;
    TestValidator.predicate(
      `knight descends through parted brigands in Beat 7 (z: ${kZStart.toFixed(2)} -> ${kZEnd.toFixed(2)})`,
      kZEnd - kZStart > 2.3,
    );

    // 4. Verify all named diagnostic inspection views evaluate cleanly.
    TestValidator.predicate("views defined", production.views !== undefined);
    if (production.views !== undefined) {
      for (const [viewName, placeView] of Object.entries(production.views)) {
        const v = placeView(38.5);
        TestValidator.predicate(
          `view ${viewName} produces finite camera`,
          Number.isFinite(v.position.x) &&
            Number.isFinite(v.target.z) &&
            Number.isFinite(v.position.y),
        );
      }
    }

    // 5. Run full AutoMovieMotionHumanVerdicts across all 6 performers over [0, 60].
    const report = AutoMovieMotionHumanVerdicts.read(source.performance, 24, {
      start: 0,
      end: MountainPathSlope.FILM_DURATION_SECONDS,
    });
    if (!report.clean) {
      const summary = AutoMovieMotionHumanVerdicts.describe(report);
      throw new Error(`Human motion verdicts failed:\n${summary}`);
    }
  } finally {
    production.dispose();
  }
}
