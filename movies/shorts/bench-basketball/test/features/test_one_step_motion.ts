import assert from "node:assert/strict";
import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import { AutoMovieMotionHumanVerdicts } from "@automovie/motions";

import { prepareOneStepScene } from "../../src/composition/scenes/one-step/010-gym/oneStepScene";

/**
 * Probe and verify the full 14-player SDK motion performance for `one-step`.
 */
export function test_one_step_motion_preparation(): void {
  const t0 = performance.now();
  const scene = prepareOneStepScene();
  const prepareMs = performance.now() - t0;
  const preRoll = scene.preRollSeconds;
  console.log("=== ONE-STEP MOTION PREPARATION REPORT ===");
  console.log(`prepareOneStepScene: ${(prepareMs / 1000).toFixed(2)} s | PreRoll: ${preRoll.toFixed(2)} s | Errors (${scene.errors.length}):`, JSON.stringify(scene.errors, null, 2));
  console.log(`Warnings (${scene.warnings.length}):`, JSON.stringify(scene.warnings.slice(0, 10), null, 2));
  console.log(`Film times -> Release: ${scene.releaseAt.toFixed(3)} s, Glass kiss: ${scene.glassKissAt.toFixed(3)} s, High-five meet: ${scene.highFiveMeetAt.toFixed(3)} s`);

  for (const id of ["miyagi", "sakuragi", "defender-6", "defender-12"] as const) {
    const segs = scene.performance.segments(id).map((s) => ({
      name: s.name,
      filmStart: Number((s.offset - preRoll).toFixed(3)),
      filmEnd: Number((s.end - preRoll).toFixed(3)),
      events: s.motion.events
        .filter((e) => !e.name.includes("Toe") && (!e.name.includes("Heel") || s.name === "run"))
        .map((e) => `${e.name}@${(s.offset + e.time - preRoll).toFixed(2)}`),
    }));
    console.log(`Segments[${id}]:`, JSON.stringify(segs));
  }
  const gatherSeg = scene.performance.segments("miyagi").find((s) => s.name === "walk" && s.offset - preRoll > 8.0);
  if (gatherSeg !== undefined) {
    console.log("Miyagi gather contacts:", JSON.stringify(gatherSeg.motion.contacts.filter((c) => c.part === "leftFoot" || c.part === "rightFoot").map((c) => ({ part: c.part, kind: c.kind, s: Number(c.start.toFixed(3)), e: Number(c.end.toFixed(3)) }))));
  }

  // Check high-five palm-to-palm distance at meet!
  const meetPerfT = preRoll + scene.highFiveMeetAt;
  const miyagiBonesAtMeet = scene.performance.bones("miyagi")(meetPerfT);
  const sakuragiBonesAtMeet = scene.performance.bones("sakuragi")(meetPerfT);
  const mHand = miyagiBonesAtMeet[AutoMovieEngineBoneIndex.rightHand]!.worldPosition;
  const sHand = sakuragiBonesAtMeet[AutoMovieEngineBoneIndex.rightHand]!.worldPosition;
  const handDist = AutoMovieEngineVector3.distance(mHand, sHand);
  const mRoot = miyagiBonesAtMeet[AutoMovieEngineBoneIndex.hips]!.worldPosition;
  const sRoot = sakuragiBonesAtMeet[AutoMovieEngineBoneIndex.hips]!.worldPosition;
  const bodyDist = Math.hypot(mRoot.x - sRoot.x, mRoot.z - sRoot.z);
  console.log(`High-five meet @ film ${scene.highFiveMeetAt.toFixed(3)}s: handDist=${handDist.toFixed(4)}m, bodyDist=${bodyDist.toFixed(3)}m`);

  // Check verdicts across the visible film span (`preRoll..preRoll + 15.0 s`)!
  const verdict = AutoMovieMotionHumanVerdicts.read(scene.performance, 8, {
    start: preRoll,
    end: preRoll + scene.durationSeconds,
  });
  console.log(`Verdicts clean=${verdict.clean}, findings=${verdict.findings.length}`);
  if (!verdict.clean) {
    console.log(AutoMovieMotionHumanVerdicts.describe(verdict).split("\n").slice(0, 30).join("\n"));
  }

  assert.equal(scene.errors.length, 0, `Expected zero preparation errors: ${JSON.stringify(scene.errors)}`);
}
