import assert from "node:assert/strict";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanFencing,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanReaction,
  AutoMovieMotionHumanStrike,
} from "@automovie/motions";

import { prepareCombatant } from "../../src/entities/combatants";
import { createBridgeWeaponProps } from "../../src/entities/weapons";
import { BRIDGE_LAYOUT } from "../../src/laws/bridgeLayout";
import {
  armedCombatTravel,
  COMBAT_GUARDS,
  staggerDropWeapon,
} from "../../src/laws/harnischfechtenActions";

/**
 * Verifies the core installed `@automovie/motions` templates
 * (`Fencing.guard`, `Strike.parry`, `Reaction.knockdown`, `Reaction.flinch`,
 * `Gait.run`) plus `armedCombatTravel` with canonical Polygon Man bodies and
 * installed `@automovie/archetypes` worn armor and weapon props, including
 * Dagger's continuous rondel-dagger custody through `Reaction.flinch` and
 * `Gait.run("sprint")`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exercises three isolated single-performer chains covering `armedCombatTravel`, installed `@automovie/motions` templates (`Fencing.guard`, `Strike.parry`, `Reaction.knockdown`, `Reaction.flinch`, `Gait.run`), and `staggerDropWeapon` on `knight`, `brigand-falchion`, and `brigand-dagger` with fitted `@automovie/archetypes` armor and weapon props.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered test entry building three minimal in-memory `AutoMovieMotionHumanPerformance` fixtures—(1) `knight` `armedCombatTravel` + `Fencing.guard("middle")` + `Strike.parry("highOutside")` carrying `knight-longsword` and all 12 rigid sub-props assembled from the 8 museum armor pieces, (2) `brigand-falchion` `staggerDropWeapon` + `Reaction.knockdown`, and (3) `brigand-dagger` `Reaction.flinch` + `Gait.run("sprint")` keeping continuous custody of `brigand-dagger-weapon`—directly verifying motion solving without mounting Three.js or a renderer.
 * @evidence contracts/development/testing.md#independent-expectations Derives expectations from geometry and template contracts: `knightPerf.end > 3.0 s` from explicit armed walk (`1.2 s`), guard (`1.4 s`), and parry phases, exact count of `12` worn armor sub-props emitted by `assembleCostumeArmour` for the 8 museum armor pieces with finite world positions and elevated held longsword (`y > 0.4 m`), `Reaction.knockdown` lowering falchion's pelvis root near the `y = 0` deck (`y < 0.45 m`), and `Gait.run("sprint")` carrying dagger north off the bridge (`z < -6.0 m` toward `BRIDGE_LAYOUT.routExit.dagger.z = -6.95 m`) while keeping `brigand-dagger-weapon` in hand (`separation < 0.55 m`).
 */
export async function test_decisive_passage(): Promise<void> {
  const allProps = createBridgeWeaponProps();
  const knight = prepareCombatant("knight");
  const falchion = prepareCombatant("brigand-falchion");
  const dagger = prepareCombatant("brigand-dagger");

  // 1. armedCombatTravel + Fencing.guard(middle) + Strike.parry on Knight with all 8 worn armor archetypes
  const knightChain = AutoMovieMotionHumanChain.subject("knight")
    .play({
      name: "approach",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.knightCrownMark],
        seconds: 1.2,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "middle",
        duration: 1.4,
      },
    })
    .play({
      name: "parry",
      template: AutoMovieMotionHumanStrike.parry,
      params: {
        blade: "knight-longsword",
        line: "highOutside",
      },
    });
  const knightPerf = new AutoMovieMotionHumanPerformance({
    seed: "decisive-knight",
    performers: [
      {
        subject: "knight",
        body: knight.body,
        at: BRIDGE_LAYOUT.knightStart,
        yaw: 180,
        proficiency: { type: "level", level: "elite" },
      },
    ],
    props: [
      ...allProps.filter((p) => p.subject === "knight-longsword"),
      ...knight.armourProps,
    ],
    composition: knightChain.node,
  });
  assert.ok(knightPerf.end > 3.0);
  assert.equal(knight.armourProps.length, 12);
  for (const ap of knight.armourProps) {
    const tr = knightPerf.prop(ap.subject)(1.8);
    assert.ok(
      Number.isFinite(tr.position.x) &&
        Number.isFinite(tr.position.y) &&
        Number.isFinite(tr.position.z),
      `Worn armor ${ap.subject} transform must be finite`,
    );
  }
  const swordTr = knightPerf.prop("knight-longsword")(1.8);
  assert.ok(Number.isFinite(swordTr.position.y) && swordTr.position.y > 0.4);

  // 2. Installed Reaction.knockdown after combat weapon release (Brigand Falchion)
  const falchionChain = AutoMovieMotionHumanChain.subject("brigand-falchion")
    .play({
      name: "drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-falchion-weapon",
        side: "right",
        velocity: { x: -0.9, y: 0.35, z: -0.45 },
        duration: 0.9,
      },
    })
    .play({
      name: "kd",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 2.0 },
    });
  const falchionPerf = new AutoMovieMotionHumanPerformance({
    seed: "decisive-falchion",
    performers: [
      {
        subject: "brigand-falchion",
        body: falchion.body,
        at: BRIDGE_LAYOUT.engagement.falchionStrikeMark,
        yaw: 0,
        proficiency: { type: "level", level: "trained" },
      },
    ],
    props: allProps.filter((p) => p.subject === "brigand-falchion-weapon"),
    composition: falchionChain.node,
  });
  const downPose = falchionPerf.pose("brigand-falchion")(falchionPerf.end - 0.5);
  assert.ok(downPose.root !== null, "Installed Reaction.knockdown must emit a root transform");
  const downRootY = downPose.root.translation.y;
  assert.ok(
    downRootY < 0.45,
    `Installed Reaction.knockdown must lower root to floor (got y=${downRootY.toFixed(3)})`,
  );

  // 3. Installed Reaction.flinch + Gait.run sprint rout KEEPING rondel dagger custody (Brigand Dagger)
  const daggerChain = AutoMovieMotionHumanChain.subject("brigand-dagger")
    .play({
      name: "flinch",
      template: AutoMovieMotionHumanReaction.flinch,
      params: {
        target: { kind: "point", at: { x: 0, y: 1.44, z: -1.9 }, frame: "world" },
        intensity: 0.9,
      },
    })
    .play({
      name: "sprint",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: BRIDGE_LAYOUT.routExit.dagger,
        pace: "sprint",
      },
    });
  const daggerPerf = new AutoMovieMotionHumanPerformance({
    seed: "decisive-dagger",
    performers: [
      {
        subject: "brigand-dagger",
        body: dagger.body,
        at: BRIDGE_LAYOUT.engagement.daggerHoverMark,
        yaw: 0,
        proficiency: { type: "level", level: "novice" },
      },
    ],
    props: allProps.filter((p) => p.subject === "brigand-dagger-weapon"),
    composition: daggerChain.node,
  });
  const fledPose = daggerPerf.pose("brigand-dagger")(daggerPerf.end);
  assert.ok(fledPose.root !== null, "Installed Gait.run sprint must emit a root transform");
  const fledRootZ = fledPose.root.translation.z;
  const hasFledNorth = fledRootZ < -6.0;
  assert.ok(
    hasFledNorth,
    `Installed Gait.run sprint must carry dagger north off the bridge (got z=${fledRootZ.toFixed(2)})`,
  );
  const daggerPropEnd = daggerPerf.prop("brigand-dagger-weapon")(daggerPerf.end).position;
  const daggerSep = Math.hypot(
    fledPose.root.translation.x - daggerPropEnd.x,
    fledPose.root.translation.z - daggerPropEnd.z,
  );
  const daggerKeptWeapon = daggerSep < 0.55;
  assert.ok(
    daggerKeptWeapon,
    `Dagger must retain rondel dagger through sprint rout (got sep=${daggerSep.toFixed(3)} m)`,
  );
}
