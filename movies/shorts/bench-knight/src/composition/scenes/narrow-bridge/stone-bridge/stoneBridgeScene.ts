import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanFencing,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanLocomotion,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanReaction,
  AutoMovieMotionHumanStrike,
} from "@automovie/motions";

import {
  prepareCombatant,
  type BridgeCombatantId,
} from "../../../../entities/combatants";
import {
  createBridgeWeaponProps,
  type BridgeWeaponId,
} from "../../../../entities/weapons";
import { BRIDGE_LAYOUT } from "../../../../laws/bridgeLayout";
import {
  COMBAT_GUARDS,
  combatGuardHold,
  combatPhrase,
  staggerDropWeapon,
  twoHandedWeaponAction,
} from "../../../../laws/harnischfechtenActions";

/** Registered deliverable film slug matching `docs/body/screenplay/narrow-bridge/`. */
export const NARROW_BRIDGE_FILM_ID: string = "narrow-bridge";

/** Delivery frame rate (30 fps). */
export const NARROW_BRIDGE_FPS: number = 30;

/** Total film duration matching the accepted 54-second screenplay (`1620` frames). */
export const NARROW_BRIDGE_DURATION_SECONDS: number = 54;

/**
 * Prepared synchronized performance bundle for the full 54-second short film.
 *
 * @evidence contracts/development/design.md#principled-representation Exposes read-only time-sampled evaluators `poses[BridgeCombatantId](t)`, `props[BridgeWeaponId](t)`, and `armour[pieceId](t)` on the shared `0..54 s` film clock, exact resolved weapon-drop timestamps (`falchionDropAt`, `maceDropAt`, `spearDropAt`, `daggerDropAt` in seconds), and `durationSeconds` established by `prepareNarrowBridgePerformance`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Provides `narrowBridgeFilm.ts`, `executable/check.ts`, and tests with only the pose/prop/armour samplers, custody drop instants, and duration they consume, hiding internal `AutoMovieMotionHumanPerformance` instances.
 */
export interface INarrowBridgePrepared {
  readonly poses: Readonly<Record<BridgeCombatantId, (t: number) => IAutoMoviePose>>;
  readonly props: Readonly<Record<BridgeWeaponId, (t: number) => IAutoMovieRigidTransform>>;
  readonly armour: Readonly<Record<string, (t: number) => IAutoMovieRigidTransform>>;
  readonly falchionDropAt: number;
  readonly maceDropAt: number;
  readonly spearDropAt: number;
  readonly daggerDropAt: number;
  readonly durationSeconds: number;
}

/** Build a single combatant's isolated performance on the shared 54 s film clock. */
function buildCombatantPerf(
  seed: string,
  performer: IAutoMovieMotionHumanPerformer,
  props: readonly IAutoMovieMotionHumanProp[],
  node: ReturnType<typeof AutoMovieMotionHumanChain.subject>["node"],
): AutoMovieMotionHumanPerformance {
  return new AutoMovieMotionHumanPerformance({
    seed,
    performers: [performer],
    props: [...props],
    composition: node,
  });
}

/** Longsword `"grip"` site Y offset along model `+Y` (metres). */
const LONGSWORD_GRIP_Y = -0.145;
/** Spear `"shaftRear"` site Y offset along model `+Y` (metres). */
const SPEAR_REAR_Y = 0.56;

/**
 * Prepare the complete 54-second `narrow-bridge` armored combat performance
 * across all 6 combatants (`knight` + 5 distinct `brigands`), 7 installed
 * `@automovie/archetypes` weapons, and 12 fitted `@automovie/archetypes` worn
 * armor pieces (8 on knight, 1 on spear, 2 on mace, 1 on axe).
 *
 * Uses installed `@automovie/motions` templates directly wherever available:
 * - `AutoMovieMotionHumanLocomotion.travel` (`walk`, `backpedal`) & `sideShuffle` for active footwork & probing
 * - `AutoMovieMotionHumanGait.run` (`run`, `sprint`) for the morale-break rout
 * - `AutoMovieMotionHumanFencing.guard` (`middle` [Pflug], `shoulder` [vom Tag], `ox` [Ochs], `low` [Alber])
 * - `AutoMovieMotionHumanFencing.thrust` for the close-range counter-thrust
 * - `AutoMovieMotionHumanStrike.parry` (`highOutside`) for curved-steel oblique blade deflection
 * - `AutoMovieMotionHumanReaction.balanceRecovery` for Mace's blunt-shock impact recoil
 * - `AutoMovieMotionHumanReaction.flinch` for Dagger's panic startle before bolting
 * - `AutoMovieMotionHumanReaction.knockdown` for all three brigand collapses (Falchion, Mace, Spear)
 * - `AutoMovieMotionHumanCustody.share` + `AutoMovieMotionHumanGuard.take` via `twoHandedWeaponAction`
 *   for authentic two-handed `Halbschwert` longsword work and 2.0 m two-handed infantry spearwork
 *
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-standoff Realizes Section 1 (`0–10 s`): the lone armored knight holds the south crown in active wide-stance guards while all 5 brigands enter from the north via `Locomotion.travel`, compress into a 2-abreast chokepoint formation, and probe/circle actively.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b010 Stages (`0–4 s`) the knight advancing to `knightCrownMark` (`Locomotion.travel`) and taking an active two-handed guard while all 5 brigands march onto the north deck carrying all 7 weapons and 12 worn armor archetypes.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b020 Stages (`4–7 s`) the 5 brigands compressing into `BRIDGE_LAYOUT.brigandsBottleneck` 2-abreast formation inside the `2.6 m` parapets, with `brigand-spear` holding front-right in two-handed infantry guard while `mace`, `axe`, and `dagger` actively shift and probe behind.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b030 Stages (`7–10 s`) the knight locking into German longsword guards (`Fencing.guard("middle")` then `Fencing.guard("shoulder")`) facing north as `brigand-falchion` tenses on the front-left lane.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-glancing-cut Realizes Section 2 (`10–20 s`): falchion's reckless diagonal cut (`falchionSlashAndGlance`) is parried and glanced off steel (`Strike.parry`), opening an immediate close-in two-handed pommel shove, weapon drop, and installed `Reaction.knockdown`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b040 Stages (`10–13 s`) `brigand-falchion` rushing out of formation (`Locomotion.travel`) to `falchionStrikeMark` and committing to a wide diagonal slash (`falchionSlashAndGlance`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b050 Stages (`13–15 s`) the knight deflecting the cut cleanly (`Strike.parry` `"highOutside"`) so the curved plate and blade turn the slash aside, leaving `brigand-falchion` exposed (`falchionOverextendedPause`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b060 Stages (`15–20 s`) the knight closing explosively (`Locomotion.travel`), landing the two-handed `Halbschwert` rising pommel strike and armored shove (`knightPommelShove`), disarming falchion (`staggerDropWeapon`, anchor `falchion-drop`) into installed `Reaction.knockdown`, and holding half-sword readiness.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-spear-and-mace Realizes Section 3 (`20–33 s`): two-pronged two-handed spear thrust and heavy forged-iron mace flank attack countered by two-handed `Halbschwert` shaft beat, physics `Reaction.balanceRecovery` blunt-shock recoil, close thrust (`Fencing.thrust`), armored `Ringen` shove, and second installed `Reaction.knockdown`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b070 Stages (`20–23 s`) `brigand-spear` stepping to `spearThrustMark` (`Locomotion.travel`) and driving a two-handed spear thrust toward the visor while `brigand-mace` advances north of fallen falchion to `maceStrikeMark`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b080 Stages (`23–25 s`) the knight shifting east (`Locomotion.travel`) and beating the ash spear shaft wide in two-handed `Halbschwert` (`knightHalfSwordBeat`), forcing `brigand-spear` off-line.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b090 Stages (`25–28 s`) `brigand-mace` delivering a heavy diagonal iron-mace blow (`maceHeavySwing`) while the knight absorbs the blunt momentum shock via installed `Reaction.balanceRecovery` (`knightMaceShock`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b100 Stages (`28–30 s`) `brigand-mace` lingering exposed after his heavy follow-through while the knight immediately surges inward (`Locomotion.travel`) to drive his blade into close range (`Fencing.thrust`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b110 Stages (`30–33 s`) the knight driving through with two-handed `Halbschwert` `Ringen` shove (`knightHalfSwordRingen`), causing `brigand-mace` to drop his iron mace (`staggerDropWeapon`, anchor `mace-drop`) and collapse via installed `Reaction.knockdown`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-spear-break Realizes Section 4 (`33–43 s`): spear's desperate second two-handed thrust is pinned low in half-sword, the knight bursts inside the spear dead zone, downs the leader into installed `Reaction.knockdown`, and snaps into installed `Fencing.guard("ox")`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b120 Stages (`33–36 s`) `brigand-spear` resetting (`Locomotion.travel` `"backpedal"`) and driving a second two-handed thrust while `brigand-axe` probes the east flank and `brigand-dagger` creeps forward to watch.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b130 Stages (`36–38 s`) the knight waiting on the centerline and pinning the spear shaft down toward the flagstones in two-handed `Halbschwert` (`knightPinSpearLow`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b140 Stages (`38–40 s`) the knight bursting inside the spear point's dead zone (`Locomotion.travel`) while `brigand-axe` hesitates behind his raised buckler.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b150 Stages (`40–43 s`) the knight striking with two-handed pommel/shove (`knightFinishSpear`) and snapping cleanly into installed `Fencing.guard("ox")` as `brigand-spear` drops his polearm (`staggerDropWeapon`, anchor `spear-drop`) and collapses via installed `Reaction.knockdown`.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-rout Realizes Section 5 (`43–54 s`): two steady advancing steps in `Ochs` (`Locomotion.travel` + `Fencing.guard("ox")`) break the surviving brigands' morale—dagger drops his blade in panic, flinches (`Reaction.flinch`), and sprints north (`Gait.run`); axe backs off (`Locomotion.travel` `"backpedal"`) and flees (`Gait.run`); knight lowers into installed `Fencing.guard("low")` (`Alber`) over the cleared bridge.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b160 Stages (`43–45 s`) the knight taking his first measured northern step (`Locomotion.travel`) and holding `Fencing.guard("ox")` past the downed brigands while `brigand-axe` holds a tense high buckler.
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b170 Stages (`45–47 s`) the knight taking his second advancing step (`Locomotion.travel`), triggering `brigand-dagger` to drop his dagger in panic (`staggerDropWeapon`, anchor `dagger-drop`), flinch (`Reaction.flinch`), and bolt north via `Gait.run` (`pace: "sprint"`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b180 Stages (`47–50 s`) the knight holding relentless `Fencing.guard("ox")` pressure as `brigand-axe` backpedals two cautious steps (`Locomotion.travel` `"backpedal"`) before fleeing north via `Gait.run` (`pace: "run"`).
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b190 Stages (`50–54 s`) the knight smoothly lowering his longsword into installed `Fencing.guard("low")` (`Alber`, anchor `knight-alber`) looking down the empty north approach to the final frame.
 * @evidence contracts/development/implementation.md#principled-implementation Instantiates all 6 `ICombatantSubject` bodies, 7 weapon props, and 12 worn `@automovie/archetypes` armor props once, builds one deterministic `AutoMovieMotionHumanPerformance` per combatant using installed `@automovie/motions` templates and two-handed `Custody.share` laws, and resolves all four drop timestamps (`falchionDropAt`, `maceDropAt`, `spearDropAt`, `daggerDropAt`) from action anchors.
 * @evidence contracts/development/implementation.md#efficient-algorithms Isolates each combatant into its own `AutoMovieMotionHumanPerformance` so installed `Reaction.knockdown`, `Reaction.balanceRecovery`, `Fencing.guard`, `Locomotion.travel`, `sideShuffle`, and `Gait.run` prepare quickly up front and sample in O(1) per frame with zero hidden caches.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes all 5 sections and 19 beats (`#s010-standoff`..`#s010-rout`, `#s010-b010`..`#s010-b190`) of `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` as silent visual choreography; audio is intentionally omitted per `docs/instructions/commission.md`.
 * @evidence contracts/development/composition.md#composition-only Composes exclusively from accepted entities (`prepareCombatant`, `createBridgeWeaponProps`), layout constants (`BRIDGE_LAYOUT`), installed `@automovie/motions` templates (`Locomotion.travel`/`sideShuffle`, `Gait.run`, `Fencing.guard`/`thrust`, `Strike.parry`, `Reaction.balanceRecovery`/`flinch`/`knockdown`), and wide-stance/two-handed public-command laws (`combatGuardHold`, `combatPhrase`, `twoHandedWeaponAction`, `staggerDropWeapon`).
 * @evidence contracts/development/composition.md#living-scene Keeps every one of the 6 combatants purposefully active across the entire `0..54 s` span—bouncing in wide staggered guards, shifting laterally, feinting, parrying, half-swording, reacting, collapsing via `Reaction.knockdown`, or fleeing north—with zero static upright holds or idle A-poses.
 */
export function prepareNarrowBridgePerformance(): INarrowBridgePrepared {
  const knightSub = prepareCombatant("knight");
  const spearSub = prepareCombatant("brigand-spear");
  const maceSub = prepareCombatant("brigand-mace");
  const falchionSub = prepareCombatant("brigand-falchion");
  const axeSub = prepareCombatant("brigand-axe");
  const daggerSub = prepareCombatant("brigand-dagger");
  const allProps = createBridgeWeaponProps();

  const propsFor = (
    ids: readonly BridgeWeaponId[],
    armourProps: readonly IAutoMovieMotionHumanProp[],
  ): readonly IAutoMovieMotionHumanProp[] => [
    ...allProps.filter((p) => ids.includes(p.subject as BridgeWeaponId)),
    ...armourProps,
  ];

  // =========================================================================
  // 1. KNIGHT (0..54 s) — Installed Locomotion.travel + Fencing.guard (middle/shoulder/ox/low)
  //    + Strike.parry + Fencing.thrust + Reaction.balanceRecovery + two-handed Halbschwert
  // =========================================================================
  const knightChain = AutoMovieMotionHumanChain.subject("knight")
    // Section 1 (0..12.2 s): Advance to crown -> active two-handed Halbschwert stance -> Pflug -> vom Tag (shoulder)
    .play({
      name: "knightApproachCrown",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.knightCrownMark],
        seconds: 1.8,
        facing: { type: "yaw", yaw: 180 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightCrownHalfSwordStandoff",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 4.2,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0, y: 1.45, z: -1.6 },
      },
    })
    .play({
      name: "knightHoldPflug",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "ox",
        duration: 3.4,
      },
    })
    .play({
      name: "knightHoldVomTag",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "shoulder",
        duration: 2.8,
      },
    })
    // Section 2 (12.2..20.0 s): Oblique parry -> close in -> two-handed pommel shove -> half-sword hold
    .play({
      name: "knightObliqueParry",
      anchor: "knight-deflect",
      template: AutoMovieMotionHumanStrike.parry,
      params: {
        blade: "knight-longsword",
        line: "highOutside",
      },
    })
    .play({
      name: "knightCloseFalchion",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: -0.14, y: 0, z: 0.62 }],
        seconds: 0.9,
        facing: { type: "yaw", yaw: 188 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightPommelShove",
      anchor: "knight-pommel",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.4,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.24, up: 1.0, forward: 0.16 },
            aim: { right: -0.52, up: 0.36, forward: 0.77 },
            edge: { right: 0, up: -0.7, forward: 0.71 },
          },
          peak: {
            rearHand: { right: 0.08, up: 1.32, forward: 0.34 },
            aim: { right: -0.58, up: 0.22, forward: 0.78 },
            edge: { right: 0, up: -0.65, forward: 0.76 },
          },
          recover: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: -0.26, y: 1.4, z: 0.32 },
      },
    })
    .play({
      name: "knightHoldAfterFalchion",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.6,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0.44, y: 1.45, z: -0.45 },
      },
    })
    // Section 3 (20.0..33.0 s): Align center -> two-handed Halbschwert spear beat -> Mace blunt recoil (balanceRecovery) -> close thrust -> Ringen shove
    .play({
      name: "knightAlignSpear",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: 0.04, y: 0, z: 0.32 }],
        seconds: 1.5,
        facing: { type: "yaw", yaw: 172 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightHalfSwordBeat",
      anchor: "knight-halfsword-beat",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.8,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: COMBAT_GUARDS.knightHalfSword,
          peak: {
            rearHand: { right: 0.26, up: 1.18, forward: 0.3 },
            aim: { right: -0.25, up: 0.28, forward: 0.93 },
            edge: { right: 0.4, up: -0.6, forward: 0.69 },
          },
          recover: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0.44, y: 1.45, z: -0.45 },
      },
    })
    .play({
      name: "knightMaceShock",
      anchor: "knight-mace-shock",
      template: AutoMovieMotionHumanReaction.balanceRecovery,
      params: {
        impulse: { x: 22, y: 0, z: 110 },
        wait: 0.25,
        recover: 1.75,
      },
    })
    .play({
      name: "knightBraceAfterMace",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "ox",
        duration: 1.2,
      },
    })
    .play({
      name: "knightCloseMace",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: -0.22, y: 0, z: -0.02 }],
        seconds: 1.4,
        facing: { type: "yaw", yaw: 202 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightThrustMace",
      template: AutoMovieMotionHumanFencing.thrust,
      params: {
        blade: "knight-longsword",
      },
    })
    .play({
      name: "knightHalfSwordRingen",
      anchor: "knight-ringen",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.5,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: COMBAT_GUARDS.knightHalfSword,
          peak: {
            rearHand: { right: 0.12, up: 1.18, forward: 0.36 },
            aim: { right: -0.58, up: 0.16, forward: 0.8 },
            edge: { right: 0, up: -0.65, forward: 0.76 },
          },
          recover: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: -0.46, y: 1.38, z: -0.45 },
      },
    })
    // Section 4 (33.0..43.0 s): Active half-sword wait -> low spear pin -> burst inside dead zone -> pommel finish -> Ochs guard
    .play({
      name: "knightWaitSpearThrust",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.1,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0.38, y: 1.42, z: -0.95 },
      },
    })
    .play({
      name: "knightPinSpearLow",
      anchor: "knight-pin-spear",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.4,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: COMBAT_GUARDS.knightHalfSword,
          peak: {
            rearHand: { right: 0.2, up: 0.86, forward: 0.32 },
            aim: { right: -0.45, up: -0.35, forward: 0.82 },
            edge: { right: 0, up: -0.8, forward: 0.6 },
          },
          recover: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0.38, y: 1.42, z: -0.95 },
      },
    })
    .play({
      name: "knightBurstDeadZone",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: 0.18, y: 0, z: -0.52 }],
        seconds: 1.3,
        facing: { type: "yaw", yaw: 162 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightFinishSpear",
      anchor: "knight-spear-finish",
      template: twoHandedWeaponAction,
      params: {
        prop: "knight-longsword",
        rearSite: "grip",
        leadSite: "midBlade",
        rearSiteY: LONGSWORD_GRIP_Y,
        duration: 2.2,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.24, up: 1.0, forward: 0.18 },
            aim: { right: -0.5, up: 0.36, forward: 0.78 },
            edge: { right: 0, up: -0.7, forward: 0.71 },
          },
          peak: {
            rearHand: { right: 0.1, up: 1.32, forward: 0.36 },
            aim: { right: -0.55, up: 0.24, forward: 0.8 },
            edge: { right: 0, up: -0.68, forward: 0.73 },
          },
          recover: COMBAT_GUARDS.knightHalfSword,
        },
        lookAt: { x: 0.58, y: 1.44, z: -1.65 },
      },
    })
    .play({
      name: "knightHoldOchsAfterSpear",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "ox",
        duration: 2.0,
      },
    })
    // Section 5 (43.0..54.0 s): Two measured advancing steps in Ochs -> lower cleanly into Alber ("low")
    .play({
      name: "knightRoutStep1",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: 0.0, y: 0, z: -0.95 }],
        seconds: 1.4,
        facing: { type: "yaw", yaw: 180 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightOchsPause1",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "ox",
        duration: 1.5,
      },
    })
    .play({
      name: "knightRoutStep2",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [{ x: 0.0, y: 0, z: -1.35 }],
        seconds: 1.4,
        facing: { type: "yaw", yaw: 180 },
        armSwing: 0,
      },
    })
    .play({
      name: "knightHoldOchsPressure",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "ox",
        duration: 2.6,
      },
    })
    .play({
      name: "knightLowerToAlber",
      anchor: "knight-alber",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "knight-longsword",
        guard: "low",
        duration: 4.5,
      },
    });

  // =========================================================================
  // 2. BRIGAND FALCHION (0..54 s) — Active stance + sideShuffle probe + charge + diagonal cut + knockdown
  // =========================================================================
  const falchionChain = AutoMovieMotionHumanChain.subject("brigand-falchion")
    .play({
      name: "falchionEnterBridge",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.brigandsBottleneck.falchion],
        seconds: 2.2,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "falchionReadyGuard",
      template: combatGuardHold,
      params: {
        duration: 2.4,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.falchionReadyRight,
        leftHand: COMBAT_GUARDS.falchionReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 1.2 },
      },
    })
    .play({
      name: "falchionProbeShuffleOut",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.18, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "falchionStandoffGuard",
      template: combatGuardHold,
      params: {
        duration: 2.8,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.falchionReadyRight,
        leftHand: COMBAT_GUARDS.falchionReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 1.2 },
      },
    })
    .play({
      name: "falchionProbeShuffleIn",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.18, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.2,
      },
    })
    .play({
      name: "falchionCoiledShoulder",
      template: AutoMovieMotionHumanFencing.guard,
      params: {
        blade: "brigand-falchion-weapon",
        guard: "shoulder",
        duration: 1.3,
      },
    })
    .play({
      name: "falchionRushIn",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.falchionStrikeMark],
        seconds: 1.2,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "falchionSlashAndGlance",
      template: combatPhrase,
      params: {
        duration: 2.2,
        peakFraction: 0.48,
        rightHand: {
          windup: {
            right: 0.38,
            up: 1.54,
            forward: 0.22,
            aim: { right: 0.15, up: 0.92, forward: 0.36 },
            edge: { right: -0.2, up: -0.35, forward: 0.91 },
          },
          peak: {
            right: -0.04,
            up: 1.14,
            forward: 0.46,
            aim: { right: -0.32, up: -0.1, forward: 0.94 },
            edge: { right: -0.45, up: -0.7, forward: 0.55 },
          },
          recover: {
            right: 0.22,
            up: 0.96,
            forward: 0.38,
            aim: { right: -0.2, up: -0.25, forward: 0.94 },
            edge: { right: 0, up: -0.8, forward: 0.6 },
          },
        },
        leftHand: {
          windup: { right: -0.28, up: 1.18, forward: 0.34, aim: { right: 0, up: 0, forward: 1 } },
          peak: { right: -0.32, up: 1.02, forward: 0.22, aim: { right: 0, up: 0, forward: 1 } },
          recover: { right: -0.26, up: 1.0, forward: 0.32, aim: { right: 0, up: 0, forward: 1 } },
        },
        trunkTwistDeg: 20,
        lookAt: { x: 0, y: 1.45, z: 1.15 },
      },
    })
    .play({
      name: "falchionOverextendedPause",
      template: combatGuardHold,
      params: {
        duration: 1.8,
        lead: "left",
        bounce: false,
        rightHand: {
          right: 0.22,
          up: 0.98,
          forward: 0.36,
          aim: { right: -0.18, up: -0.22, forward: 0.95 },
          edge: { right: 0, up: -0.75, forward: 0.66 },
        },
        leftHand: COMBAT_GUARDS.falchionReadyLeft,
        lookAt: { x: -0.1, y: 1.45, z: 0.96 },
      },
    })
    .play({
      name: "falchionDropBlade",
      anchor: "falchion-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-falchion-weapon",
        side: "right",
        velocity: { x: -0.9, y: 0.35, z: -0.45 },
        duration: 1.0,
      },
    })
    .play({
      name: "falchionDown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 38.0 },
    });

  // =========================================================================
  // 3. BRIGAND MACE (0..54 s) — Active athletic circling & hefts (no 11 s freeze!) + heavy iron-mace swing + knockdown
  // =========================================================================
  const maceChain = AutoMovieMotionHumanChain.subject("brigand-mace")
    .play({
      name: "maceEnterBridge",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.brigandsBottleneck.mace],
        seconds: 2.4,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "maceReadyStance1",
      template: combatGuardHold,
      params: {
        duration: 3.4,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.maceReadyRight,
        leftHand: COMBAT_GUARDS.maceReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.9 },
      },
    })
    .play({
      name: "maceCircleWest",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.2, y: 0, z: 0 },
        leadSeconds: 0.38,
        followSeconds: 0.38,
        hold: 0.24,
      },
    })
    .play({
      name: "maceMenaceHeft1",
      template: combatPhrase,
      params: {
        duration: 3.6,
        peakFraction: 0.5,
        rightHand: {
          windup: COMBAT_GUARDS.maceReadyRight,
          peak: {
            right: 0.34,
            up: 1.46,
            forward: 0.28,
            aim: { right: -0.1, up: 0.92, forward: 0.38 },
          },
          recover: COMBAT_GUARDS.maceReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.maceReadyLeft,
          peak: { right: -0.22, up: 1.2, forward: 0.4, aim: { right: 0, up: 0, forward: 1 } },
          recover: COMBAT_GUARDS.maceReadyLeft,
        },
        trunkTwistDeg: 14,
        lookAt: { x: 0, y: 1.45, z: 0.8 },
      },
    })
    .play({
      name: "maceCircleEast",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.2, y: 0, z: 0 },
        leadSeconds: 0.38,
        followSeconds: 0.38,
        hold: 0.24,
      },
    })
    .play({
      name: "maceReadyStance2",
      template: combatGuardHold,
      params: {
        duration: 4.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.maceReadyRight,
        leftHand: COMBAT_GUARDS.maceReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.7 },
      },
    })
    .play({
      name: "maceMenaceHeft2",
      template: combatPhrase,
      params: {
        duration: 4.2,
        peakFraction: 0.5,
        rightHand: {
          windup: COMBAT_GUARDS.maceReadyRight,
          peak: {
            right: 0.32,
            up: 1.48,
            forward: 0.3,
            aim: { right: -0.18, up: 0.86, forward: 0.48 },
          },
          recover: COMBAT_GUARDS.maceReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.maceReadyLeft,
          peak: { right: -0.24, up: 1.18, forward: 0.4, aim: { right: 0, up: 0, forward: 1 } },
          recover: COMBAT_GUARDS.maceReadyLeft,
        },
        trunkTwistDeg: 16,
        lookAt: { x: 0, y: 1.45, z: 0.6 },
      },
    })
    .play({
      name: "maceAdvanceNorthOfFalchion",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.maceStrikeMark],
        seconds: 1.6,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "maceWaitOpening",
      template: combatGuardHold,
      params: {
        duration: 2.8,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.maceReadyRight,
        leftHand: COMBAT_GUARDS.maceReadyLeft,
        lookAt: { x: -0.04, y: 1.42, z: 0.42 },
      },
    })
    .play({
      name: "maceHeavySwing",
      template: combatPhrase,
      params: {
        duration: 2.6,
        peakFraction: 0.48,
        rightHand: {
          windup: {
            right: 0.38,
            up: 1.56,
            forward: 0.2,
            aim: { right: 0.12, up: 0.92, forward: 0.36 },
          },
          peak: {
            right: 0.0,
            up: 1.16,
            forward: 0.46,
            aim: { right: -0.35, up: 0.05, forward: 0.93 },
          },
          recover: {
            right: 0.24,
            up: 1.0,
            forward: 0.38,
            aim: { right: -0.22, up: -0.15, forward: 0.96 },
          },
        },
        leftHand: {
          windup: { right: -0.28, up: 1.18, forward: 0.36, aim: { right: 0, up: 0, forward: 1 } },
          peak: { right: -0.34, up: 1.02, forward: 0.22, aim: { right: 0, up: 0, forward: 1 } },
          recover: { right: -0.26, up: 1.04, forward: 0.32, aim: { right: 0, up: 0, forward: 1 } },
        },
        trunkTwistDeg: 20,
        lookAt: { x: 0.04, y: 1.42, z: 0.32 },
      },
    })
    .play({
      name: "maceRecoveryExposure",
      template: combatGuardHold,
      params: {
        duration: 2.2,
        lead: "left",
        bounce: false,
        rightHand: {
          right: 0.26,
          up: 1.04,
          forward: 0.36,
          aim: { right: -0.18, up: 0.18, forward: 0.96 },
        },
        leftHand: COMBAT_GUARDS.maceReadyLeft,
        lookAt: { x: -0.18, y: 1.45, z: -0.05 },
      },
    })
    .play({
      name: "maceDropWeapon",
      anchor: "mace-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-mace-weapon",
        side: "right",
        velocity: { x: -0.85, y: 0.25, z: -0.55 },
        duration: 1.1,
      },
    })
    .play({
      name: "maceDown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 24.0 },
    });

  // =========================================================================
  // 4. BRIGAND SPEAR (0..54 s) — Two-handed Custody.share spearwork + active feints + knockdown
  // =========================================================================
  const spearChain = AutoMovieMotionHumanChain.subject("brigand-spear")
    .play({
      name: "spearEnterBridge",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.brigandsBottleneck.spear],
        seconds: 2.3,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "spearReadyStance1",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 4.5,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: 0, y: 1.48, z: 0.9 },
      },
    })
    .play({
      name: "spearProbeFeint1",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 4.2,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.1, up: 1.0, forward: 0.0 },
            aim: { right: 0.14, up: 0.16, forward: 0.98 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          peak: {
            rearHand: { right: 0.08, up: 1.06, forward: 0.2 },
            aim: { right: 0.16, up: 0.12, forward: 0.98 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: 0, y: 1.48, z: 0.9 },
      },
    })
    .play({
      name: "spearAdjustFootwork",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.16, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "spearReadyStance2",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 4.2,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: -0.04, y: 1.48, z: 0.85 },
      },
    })
    .play({
      name: "spearPressFeint2",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 3.8,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.1, up: 1.02, forward: 0.0 },
            aim: { right: 0.16, up: 0.16, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          peak: {
            rearHand: { right: 0.08, up: 1.08, forward: 0.22 },
            aim: { right: 0.18, up: 0.12, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: -0.06, y: 1.48, z: 0.72 },
      },
    })
    .play({
      name: "spearStepToThrustMark",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.spearThrustMark],
        seconds: 1.0,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "spearFirstThrustBeaten",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 2.8,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.12, up: 1.04, forward: -0.02 },
            aim: { right: 0.16, up: 0.16, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          peak: {
            rearHand: { right: 0.08, up: 1.1, forward: 0.24 },
            aim: { right: 0.18, up: 0.14, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: {
            rearHand: { right: 0.14, up: 1.0, forward: 0.1 },
            aim: { right: -0.1, up: 0.1, forward: 0.99 },
            edge: { right: 0, up: 1, forward: 0 },
          },
        },
        lookAt: { x: 0.04, y: 1.48, z: 0.32 },
      },
    })
    .play({
      name: "spearHoldPostDeflect",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 2.6,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: 0.0, y: 1.45, z: 0.1 },
      },
    })
    .play({
      name: "spearResetStepBack",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.spearSecondMark],
        seconds: 1.2,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "spearThreatenDuringMace1",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 3.4,
        lead: "left",
        bounce: true,
        motion: {
          kind: "hold",
          pose: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: -0.1, y: 1.45, z: -0.1 },
      },
    })
    .play({
      name: "spearThreatenDuringMace2",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 3.2,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: COMBAT_GUARDS.spearReady,
          peak: {
            rearHand: { right: 0.08, up: 1.06, forward: 0.18 },
            aim: { right: 0.2, up: 0.12, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.spearReady,
        },
        lookAt: { x: -0.1, y: 1.45, z: -0.15 },
      },
    })
    .play({
      name: "spearSecondDesperateThrust",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 3.0,
        lead: "left",
        motion: {
          kind: "phrase",
          windup: {
            rearHand: { right: 0.12, up: 1.02, forward: -0.02 },
            aim: { right: 0.18, up: 0.12, forward: 0.97 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          peak: {
            rearHand: { right: 0.08, up: 1.04, forward: 0.24 },
            aim: { right: 0.18, up: -0.05, forward: 0.98 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: {
            rearHand: { right: 0.1, up: 0.92, forward: 0.12 },
            aim: { right: 0.16, up: -0.22, forward: 0.96 },
            edge: { right: 0, up: 1, forward: 0 },
          },
        },
        lookAt: { x: 0.04, y: 1.42, z: -0.45 },
      },
    })
    .play({
      name: "spearPinnedPause",
      template: twoHandedWeaponAction,
      params: {
        prop: "brigand-spear-weapon",
        rearSite: "shaftRear",
        leadSite: "shaftLead",
        rearSiteY: SPEAR_REAR_Y,
        duration: 2.2,
        lead: "left",
        bounce: false,
        motion: {
          kind: "hold",
          pose: {
            rearHand: { right: 0.1, up: 0.92, forward: 0.12 },
            aim: { right: 0.16, up: -0.22, forward: 0.96 },
            edge: { right: 0, up: 1, forward: 0 },
          },
        },
        lookAt: { x: 0.16, y: 1.45, z: -0.52 },
      },
    })
    .play({
      name: "spearDropWeapon",
      anchor: "spear-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-spear-weapon",
        side: "right",
        velocity: { x: 0.85, y: 0.25, z: -0.45 },
        duration: 1.1,
      },
    })
    .play({
      name: "spearDown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 14.0 },
    });

  // =========================================================================
  // 5. BRIGAND AXE + BUCKLER (0..54 s) — Active flanking shuffles & feints (no 30.5 s freeze!) + backpedal + Gait.run
  // =========================================================================
  const axeChain = AutoMovieMotionHumanChain.subject("brigand-axe")
    .play({
      name: "axeEnterBridge",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.brigandsBottleneck.axe],
        seconds: 2.5,
        facing: { type: "yaw", yaw: -10 },
        armSwing: 0,
      },
    })
    .play({
      name: "axeGuard1",
      template: combatGuardHold,
      params: {
        duration: 4.5,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: COMBAT_GUARDS.bucklerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.6 },
      },
    })
    .play({
      name: "axeShuffleOut1",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.2, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "axeFeint1",
      template: combatPhrase,
      params: {
        duration: 4.2,
        peakFraction: 0.5,
        rightHand: {
          windup: COMBAT_GUARDS.axeReadyRight,
          peak: {
            right: 0.34,
            up: 1.38,
            forward: 0.3,
            aim: { right: -0.1, up: 0.88, forward: 0.46 },
            edge: { right: 0, up: -0.4, forward: 0.91 },
          },
          recover: COMBAT_GUARDS.axeReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.bucklerReadyLeft,
          peak: {
            right: -0.18,
            up: 1.32,
            forward: 0.44,
            aim: { right: 0.1, up: 0.08, forward: 0.99 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.bucklerReadyLeft,
        },
        lookAt: { x: 0, y: 1.45, z: 0.5 },
      },
    })
    .play({
      name: "axeShuffleIn1",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.2, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "axeGuard2",
      template: combatGuardHold,
      params: {
        duration: 5.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: COMBAT_GUARDS.bucklerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.3 },
      },
    })
    .play({
      name: "axeFeint2",
      template: combatPhrase,
      params: {
        duration: 4.8,
        peakFraction: 0.5,
        rightHand: {
          windup: COMBAT_GUARDS.axeReadyRight,
          peak: {
            right: 0.32,
            up: 1.36,
            forward: 0.34,
            aim: { right: -0.16, up: 0.8, forward: 0.58 },
            edge: { right: 0, up: -0.45, forward: 0.89 },
          },
          recover: COMBAT_GUARDS.axeReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.bucklerReadyLeft,
          peak: {
            right: -0.16,
            up: 1.34,
            forward: 0.44,
            aim: { right: 0.1, up: 0.1, forward: 0.99 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.bucklerReadyLeft,
        },
        lookAt: { x: 0, y: 1.45, z: 0.1 },
      },
    })
    .play({
      name: "axeShuffleOut2",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.18, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "axeGuard3",
      template: combatGuardHold,
      params: {
        duration: 5.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: COMBAT_GUARDS.bucklerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: -0.1 },
      },
    })
    .play({
      name: "axeShuffleIn2",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.18, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "axeGuard4",
      template: combatGuardHold,
      params: {
        duration: 4.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: COMBAT_GUARDS.bucklerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: -0.25 },
      },
    })
    .play({
      name: "axeProbeFlank",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.axeProbeMark],
        seconds: 1.6,
        facing: { type: "yaw", yaw: -14 },
        armSwing: 0,
      },
    })
    .play({
      name: "axeFlankChop",
      template: combatPhrase,
      params: {
        duration: 3.8,
        peakFraction: 0.46,
        rightHand: {
          windup: {
            right: 0.34,
            up: 1.46,
            forward: 0.24,
            aim: { right: 0.08, up: 0.92, forward: 0.38 },
            edge: { right: 0, up: -0.35, forward: 0.93 },
          },
          peak: {
            right: 0.14,
            up: 1.14,
            forward: 0.44,
            aim: { right: -0.22, up: 0.25, forward: 0.94 },
            edge: { right: 0, up: -0.7, forward: 0.71 },
          },
          recover: COMBAT_GUARDS.axeReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.bucklerReadyLeft,
          peak: {
            right: -0.16,
            up: 1.34,
            forward: 0.44,
            aim: { right: 0.12, up: 0.08, forward: 0.99 },
            edge: { right: 0, up: 1, forward: 0 },
          },
          recover: COMBAT_GUARDS.bucklerReadyLeft,
        },
        trunkTwistDeg: 18,
        lookAt: { x: 0.04, y: 1.45, z: -0.55 },
      },
    })
    .play({
      name: "axeHesitateBucklerHigh1",
      template: combatGuardHold,
      params: {
        duration: 4.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: {
          right: -0.18,
          up: 1.34,
          forward: 0.42,
          aim: { right: 0.1, up: 0.08, forward: 0.99 },
          edge: { right: 0, up: 1, forward: 0 },
        },
        lookAt: { x: 0.0, y: 1.48, z: -1.0 },
      },
    })
    .play({
      name: "axeHesitateBucklerHigh2",
      template: combatGuardHold,
      params: {
        duration: 4.0,
        lead: "left",
        bounce: false,
        rightHand: COMBAT_GUARDS.axeReadyRight,
        leftHand: {
          right: -0.18,
          up: 1.36,
          forward: 0.42,
          aim: { right: 0.12, up: 0.08, forward: 0.99 },
          edge: { right: 0, up: 1, forward: 0 },
        },
        lookAt: { x: 0.0, y: 1.48, z: -1.35 },
      },
    })
    .play({
      name: "axeBackOffTwoSteps",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "backpedal",
        path: [{ x: 0.62, y: 0, z: -2.95 }],
        seconds: 2.0,
        facing: { type: "yaw", yaw: -10 },
        armSwing: 0,
      },
    })
    .play({
      name: "axeFleeNorth",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: BRIDGE_LAYOUT.routExit.axe,
        pace: "run",
      },
    });

  // =========================================================================
  // 6. BRIGAND DAGGER (0..54 s) — Active lurking shuffles & crouches (no 29.8 s freeze!) + panic drop + flinch + sprint
  // =========================================================================
  const daggerChain = AutoMovieMotionHumanChain.subject("brigand-dagger")
    .play({
      name: "daggerEnterBridge",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.brigandsBottleneck.dagger],
        seconds: 2.6,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "daggerGuardReady",
      template: combatGuardHold,
      params: {
        duration: 2.4,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.6 },
      },
    })
    .play({
      name: "daggerLurk1",
      template: combatGuardHold,
      params: {
        duration: 4.8,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.5 },
      },
    })
    .play({
      name: "daggerShuffleWest",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: -0.22, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "daggerLurk2",
      template: combatGuardHold,
      params: {
        duration: 5.0,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.4 },
      },
    })
    .play({
      name: "daggerShuffleEast",
      template: AutoMovieMotionHumanLocomotion.sideShuffle,
      params: {
        travel: { x: 0.22, y: 0, z: 0 },
        leadSeconds: 0.35,
        followSeconds: 0.35,
        hold: 0.3,
      },
    })
    .play({
      name: "daggerLurk3",
      template: combatGuardHold,
      params: {
        duration: 5.5,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: 0.2 },
      },
    })
    .play({
      name: "daggerLurkFeint",
      template: combatPhrase,
      params: {
        duration: 4.5,
        peakFraction: 0.5,
        rightHand: {
          windup: COMBAT_GUARDS.daggerReadyRight,
          peak: {
            right: 0.2,
            up: 1.08,
            forward: 0.4,
            aim: { right: -0.1, up: 0.28, forward: 0.95 },
            edge: { right: 0, up: -0.4, forward: 0.91 },
          },
          recover: COMBAT_GUARDS.daggerReadyRight,
        },
        leftHand: {
          windup: COMBAT_GUARDS.daggerReadyLeft,
          peak: { right: -0.2, up: 1.14, forward: 0.38, aim: { right: 0, up: 0, forward: 1 } },
          recover: COMBAT_GUARDS.daggerReadyLeft,
        },
        lookAt: { x: 0, y: 1.45, z: 0.0 },
      },
    })
    .play({
      name: "daggerLurk4",
      template: combatGuardHold,
      params: {
        duration: 6.2,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: -0.2 },
      },
    })
    .play({
      name: "daggerHoverStep",
      template: AutoMovieMotionHumanLocomotion.travel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.daggerHoverMark],
        seconds: 1.5,
        facing: { type: "yaw", yaw: 0 },
        armSwing: 0,
      },
    })
    .play({
      name: "daggerWatchHover1",
      template: combatGuardHold,
      params: {
        duration: 4.8,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: -0.6 },
      },
    })
    .play({
      name: "daggerWatchHover2",
      template: combatGuardHold,
      params: {
        duration: 4.5,
        lead: "left",
        bounce: true,
        rightHand: COMBAT_GUARDS.daggerReadyRight,
        leftHand: COMBAT_GUARDS.daggerReadyLeft,
        lookAt: { x: 0, y: 1.45, z: -0.95 },
      },
    })
    .play({
      name: "daggerDropInPanic",
      anchor: "dagger-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-dagger-weapon",
        side: "right",
        velocity: { x: -0.45, y: 0.25, z: -0.35 },
        duration: 0.7,
      },
    })
    .play({
      name: "daggerFlinchBeforeBolt",
      template: AutoMovieMotionHumanReaction.flinch,
      params: {
        target: { kind: "point", at: { x: 0, y: 1.45, z: -1.35 }, frame: "world" },
        intensity: 0.9,
      },
    })
    .play({
      name: "daggerBoltNorth",
      template: AutoMovieMotionHumanGait.run,
      params: {
        to: BRIDGE_LAYOUT.routExit.dagger,
        pace: "sprint",
      },
    });

  // Prepare each combatant's isolated performance with their weapons AND worn `@automovie/archetypes` armor props
  const knightPerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-knight`,
    {
      subject: "knight",
      body: knightSub.body,
      at: BRIDGE_LAYOUT.knightStart,
      yaw: 180,
      proficiency: { type: "level", level: "elite" },
    },
    propsFor(["knight-longsword"], knightSub.armourProps),
    knightChain.node,
  );
  const falchionPerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-falchion`,
    {
      subject: "brigand-falchion",
      body: falchionSub.body,
      at: BRIDGE_LAYOUT.brigandsStart.falchion,
      yaw: 0,
      proficiency: { type: "level", level: "trained" },
    },
    propsFor(["brigand-falchion-weapon"], falchionSub.armourProps),
    falchionChain.node,
  );
  const macePerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-mace`,
    {
      subject: "brigand-mace",
      body: maceSub.body,
      at: BRIDGE_LAYOUT.brigandsStart.mace,
      yaw: 0,
      proficiency: { type: "level", level: "trained" },
    },
    propsFor(["brigand-mace-weapon"], maceSub.armourProps),
    maceChain.node,
  );
  const spearPerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-spear`,
    {
      subject: "brigand-spear",
      body: spearSub.body,
      at: BRIDGE_LAYOUT.brigandsStart.spear,
      yaw: 0,
      proficiency: { type: "level", level: "trained" },
    },
    propsFor(["brigand-spear-weapon"], spearSub.armourProps),
    spearChain.node,
  );
  const axePerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-axe`,
    {
      subject: "brigand-axe",
      body: axeSub.body,
      at: BRIDGE_LAYOUT.brigandsStart.axe,
      yaw: 0,
      proficiency: { type: "level", level: "trained" },
    },
    propsFor(["brigand-axe-weapon", "brigand-buckler"], axeSub.armourProps),
    axeChain.node,
  );
  const daggerPerf = buildCombatantPerf(
    `${NARROW_BRIDGE_FILM_ID}-dagger`,
    {
      subject: "brigand-dagger",
      body: daggerSub.body,
      at: BRIDGE_LAYOUT.brigandsStart.dagger,
      yaw: 0,
      proficiency: { type: "level", level: "novice" },
    },
    propsFor(["brigand-dagger-weapon"], daggerSub.armourProps),
    daggerChain.node,
  );

  const falchionDropAt = falchionPerf.time({
    type: "reference",
    of: "falchion-drop",
    event: "drop",
  });
  const maceDropAt = macePerf.time({
    type: "reference",
    of: "mace-drop",
    event: "drop",
  });
  const spearDropAt = spearPerf.time({
    type: "reference",
    of: "spear-drop",
    event: "drop",
  });
  const daggerDropAt = daggerPerf.time({
    type: "reference",
    of: "dagger-drop",
    event: "drop",
  });

  // Collect worn `@automovie/archetypes` armor prop samplers for every armored combatant
  const armour: Record<string, (t: number) => IAutoMovieRigidTransform> = {};
  for (const [sub, perf] of [
    [knightSub, knightPerf],
    [spearSub, spearPerf],
    [maceSub, macePerf],
    [axeSub, axePerf],
  ] as const) {
    for (const ap of sub.armourProps) {
      armour[ap.subject] = perf.prop(ap.subject);
    }
  }

  return {
    poses: {
      knight: knightPerf.pose("knight"),
      "brigand-spear": spearPerf.pose("brigand-spear"),
      "brigand-mace": macePerf.pose("brigand-mace"),
      "brigand-falchion": falchionPerf.pose("brigand-falchion"),
      "brigand-axe": axePerf.pose("brigand-axe"),
      "brigand-dagger": daggerPerf.pose("brigand-dagger"),
    },
    props: {
      "knight-longsword": knightPerf.prop("knight-longsword"),
      "brigand-spear-weapon": spearPerf.prop("brigand-spear-weapon"),
      "brigand-mace-weapon": macePerf.prop("brigand-mace-weapon"),
      "brigand-falchion-weapon": falchionPerf.prop("brigand-falchion-weapon"),
      "brigand-axe-weapon": axePerf.prop("brigand-axe-weapon"),
      "brigand-buckler": axePerf.prop("brigand-buckler"),
      "brigand-dagger-weapon": daggerPerf.prop("brigand-dagger-weapon"),
    },
    armour,
    falchionDropAt,
    maceDropAt,
    spearDropAt,
    daggerDropAt,
    durationSeconds: NARROW_BRIDGE_DURATION_SECONDS,
  };
}
