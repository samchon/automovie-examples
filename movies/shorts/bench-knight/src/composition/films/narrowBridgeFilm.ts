import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineEditorial,
} from "@automovie/engine";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieFilmOptics,
  IAutoMovieMotionHumanVerdicts,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieSceneCollision,
  IAutoMovieSequence,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanFencing,
  AutoMovieMotionHumanLocomotion,
  AutoMovieMotionHumanMelee,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanReaction,
  AutoMovieMotionHumanStrike,
} from "@automovie/motions";
import {
  AutoMovieRenderInspection,
  type IAutoMovieRenderDrawView,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderSelectPlacedChecksTrack,
} from "@automovie/render";
import * as THREE from "three";

import { createStoneBridgeSet } from "../../entities/bridgeSet";
import {
  ALL_COMBATANT_IDS,
  mountCombatant,
  prepareCombatant,
  type CombatantId,
  type IMountedCombatant,
  type IPreparedCombatant,
} from "../../entities/combatants";
import {
  createBridgeWeaponProps,
  createWeaponVisual,
  type BridgeWeaponId,
  type IWeaponVisual,
} from "../../entities/weapons";
import { BRIDGE_LAYOUT } from "../../laws/bridgeLayout";
import {
  armedCombatTravel,
  armoredShoulderDrive,
  COMBAT_GUARDS,
  holdCombatStance,
  staggerDropWeapon,
} from "../../laws/harnischfechtenActions";

/** Registered subject id for **《좁은 돌다리》 (`narrow-bridge`)**. */
export const NARROW_BRIDGE_FILM_ID = "narrow-bridge" as const;

/** Exact screenplay runtime in seconds (`0..49 s`). */
export const NARROW_BRIDGE_DURATION_SECONDS = 49 as const;

/** Delivery frame rate (fps). */
export const NARROW_BRIDGE_FPS = 30 as const;

const ALL_WEAPON_IDS: readonly BridgeWeaponId[] = [
  "knight-longsword",
  "brigand-spear-weapon",
  "brigand-mace-weapon",
  "brigand-falchion-weapon",
  "brigand-axe-weapon",
  "brigand-buckler",
  "brigand-dagger-weapon",
] as const;

interface IShotSpec {
  readonly id: string;
  readonly start: number;
  readonly duration: number;
  readonly fov: number;
  readonly targets: readonly string[];
  readonly cameraAt: (u: number) => {
    readonly pos: IAutoMovieVector3;
    readonly lookAt: IAutoMovieVector3;
  };
}

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
const smoothstep = (u: number): number => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

/**
 * Seven unobstructed dramatic combat shots covering all 5 screenplay sections (`0..49 s`):
 * 1. `shot-01-standoff` (`0..7 s`): Wide ESE establishing bridge chokepoint & Knight Pflug lock.
 * 2. `shot-02-falchion-clash` (`7..15 s`): WSW medium-wide capturing Falchion cut, steel deflection, pommel counter & drop.
 * 3. `shot-03-spear-and-mace` (`15..22.5 s`): Elevated ESE 3/4 capturing Spear parry & Mace heavy blow + Knight balance recovery.
 * 4. `shot-04-mace-counter` (`22.5..28 s`): WSW low counter angle capturing Knight thrust, shoulder drive & Mace fall north of Falchion.
 * 5. `shot-05-spear-break` (`28..38 s`): ESE close-medium capturing downward Spear bind, dead-zone clinch, Spear drop & Ochs rise.
 * 6. `shot-06-relentless-rout` (`38..45.5 s`): Elevated WNW pullback capturing Knight advance, Dagger sprint rout & Axe backpedal/rout.
 * 7. `shot-07-alber-stillness` (`45.5..49 s`): Heroic low NE front-3/4 capturing Knight lowering from Ochs into Alber stillness.
 */
const SHOT_SPECS: readonly IShotSpec[] = [
  {
    id: "shot-01-standoff",
    start: 0.0,
    duration: 7.0,
    fov: 48,
    targets: [
      "actor.knight",
      "actor.brigand-falchion",
      "actor.brigand-spear",
      "actor.brigand-mace",
      "actor.brigand-axe",
      "actor.brigand-dagger",
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(3.15, 2.55, s),
          y: lerp(2.15, 1.85, s),
          z: lerp(4.45, 3.65, s),
        },
        lookAt: {
          x: lerp(0.0, -0.08, s),
          y: lerp(1.18, 1.15, s),
          z: lerp(-1.35, -0.55, s),
        },
      };
    },
  },
  {
    id: "shot-02-falchion-clash",
    start: 7.0,
    duration: 8.0,
    fov: 46,
    targets: ["actor.knight", "actor.brigand-falchion", "actor.brigand-spear"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(-2.95, -2.55, s),
          y: lerp(1.85, 1.68, s),
          z: lerp(2.55, 1.85, s),
        },
        lookAt: {
          x: lerp(-0.22, -0.35, s),
          y: lerp(1.18, 0.96, s),
          z: lerp(0.85, 0.65, s),
        },
      };
    },
  },
  {
    id: "shot-03-spear-and-mace",
    start: 15.0,
    duration: 7.5,
    fov: 48,
    targets: [
      "actor.knight",
      "actor.brigand-spear",
      "actor.brigand-mace",
      "actor.brigand-axe",
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(3.15, 2.75, s),
          y: lerp(2.22, 2.02, s),
          z: lerp(2.25, 1.35, s),
        },
        lookAt: {
          x: lerp(0.05, -0.08, s),
          y: lerp(1.15, 1.15, s),
          z: lerp(-0.55, -0.65, s),
        },
      };
    },
  },
  {
    id: "shot-04-mace-counter",
    start: 22.5,
    duration: 5.5,
    fov: 46,
    targets: ["actor.knight", "actor.brigand-mace", "actor.brigand-falchion"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(-2.78, -2.58, s),
          y: lerp(1.78, 1.72, s),
          z: lerp(0.85, -0.35, s),
        },
        lookAt: {
          x: lerp(-0.28, -0.4, s),
          y: lerp(1.14, 0.92, s),
          z: lerp(-0.95, -1.55, s),
        },
      };
    },
  },
  {
    id: "shot-05-spear-break",
    start: 28.0,
    duration: 10.0,
    fov: 46,
    targets: ["actor.knight", "actor.brigand-spear", "actor.brigand-axe"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(2.92, 2.55, s),
          y: lerp(1.88, 1.72, s),
          z: lerp(0.45, -1.15, s),
        },
        lookAt: {
          x: lerp(0.28, 0.32, s),
          y: lerp(1.15, 1.05, s),
          z: lerp(-1.55, -2.25, s),
        },
      };
    },
  },
  {
    id: "shot-06-relentless-rout",
    start: 38.0,
    duration: 7.5,
    fov: 50,
    targets: [
      "actor.knight",
      "actor.brigand-axe",
      "actor.brigand-dagger",
    ],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(-3.1, -3.55, s),
          y: lerp(2.35, 2.55, s),
          z: lerp(-0.65, -2.25, s),
        },
        lookAt: {
          x: lerp(0.05, 0.0, s),
          y: lerp(1.12, 1.08, s),
          z: lerp(-3.65, -5.65, s),
        },
      };
    },
  },
  {
    id: "shot-07-alber-stillness",
    start: 45.5,
    duration: 3.5,
    fov: 44,
    targets: ["actor.knight"],
    cameraAt: (u) => {
      const s = smoothstep(u);
      return {
        pos: {
          x: lerp(1.92, 1.58, s),
          y: lerp(1.48, 1.54, s),
          z: lerp(-5.65, -5.18, s),
        },
        lookAt: {
          x: lerp(0.0, 0.0, s),
          y: lerp(1.18, 1.15, s),
          z: lerp(-3.15, -3.05, s),
        },
      };
    },
  },
];

const SHOT_SPEC_BY_ID = new Map<string, IShotSpec>(
  SHOT_SPECS.map((s) => [s.id, s]),
);

function shotSpecAt(seconds: number): IShotSpec {
  const clamped = Math.max(
    0,
    Math.min(NARROW_BRIDGE_DURATION_SECONDS - 1e-6, seconds),
  );
  for (const spec of SHOT_SPECS) {
    if (clamped >= spec.start && clamped < spec.start + spec.duration) {
      return spec;
    }
  }
  return SHOT_SPECS[SHOT_SPECS.length - 1]!;
}

/** Build the editorial playback sequence across all 7 hard-cut shots (`49.0 s @ 30 fps`). */
export function buildEditorialPlayback(): {
  readonly cut: ReturnType<typeof AutoMovieEngineEditorial.cutSequence>;
  readonly shots: IAutoMovieShot[];
  readonly sequence: IAutoMovieSequence;
  readonly timeline: ReturnType<typeof AutoMovieEngineEditorial.sequenceTimeline>;
} {
  const shots: IAutoMovieShot[] = SHOT_SPECS.map((spec) => ({
    id: spec.id,
    name: spec.id,
    scene: "010-stone-bridge",
    camera: "delivery-camera",
    cameraMotion: null,
    performances: [],
    objectMotions: [],
    duration: spec.duration,
  }));

  const cut = AutoMovieEngineEditorial.cutSequence(
    {
      sequence: {
        id: NARROW_BRIDGE_FILM_ID,
        name: "Narrow Bridge",
      },
      fps: NARROW_BRIDGE_FPS,
      entries: SHOT_SPECS.map((spec) => ({
        shot: spec.id,
        trim: null,
        transition: null,
      })),
      pacing:
        "Seven dramatic armored-combat cuts across standoff, falchion deflection/pommel knockdown, spear parry/mace shock, mace counter, spear bind/clinch knockdown, bandit rout, and Alber stillness.",
      continuity:
        "All 6 combatants, 7 weapons, and 13 worn armor segments share one continuous 0..49 s world clock.",
    },
    shots,
  );
  if (!cut.success) {
    throw new Error(`Narrow Bridge editorial cut rejected: ${JSON.stringify(cut)}`);
  }
  const sequence = cut.value.sequence;
  const timeline = AutoMovieEngineEditorial.sequenceTimeline(sequence, shots);
  return { cut, shots, sequence, timeline };
}

/** Prepared performance bundle consumed by tests, checks, and the Three.js film mount. */
export interface IPreparedNarrowBridgePerformance {
  readonly durationSeconds: number;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly combatants: Readonly<Record<CombatantId, IPreparedCombatant>>;
  readonly poses: Readonly<Record<CombatantId, (t: number) => IAutoMoviePose>>;
  readonly props: Readonly<
    Record<BridgeWeaponId, (t: number) => IAutoMovieRigidTransform>
  >;
  readonly armour: Readonly<Record<string, (t: number) => IAutoMovieRigidTransform>>;
  readonly falchionDropAt: number;
  readonly maceDropAt: number;
  readonly spearDropAt: number;
}

/** Smoothly settle a dropped weapon flat onto the wet flagstones once it reaches deck height. */
function makeGroundedPropReader(
  rawReader: (t: number) => IAutoMovieRigidTransform,
  dropAt: number,
  restPos: IAutoMovieVector3,
  restYawRad: number,
): (t: number) => IAutoMovieRigidTransform {
  const flatQ = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(Math.PI * 0.5, restYawRad, 0, "YXZ"),
  );
  const startQ = new THREE.Quaternion();
  const outQ = new THREE.Quaternion();
  return (t: number): IAutoMovieRigidTransform => {
    if (t < dropAt) return rawReader(t);
    const dt = t - dropAt;
    const rawAtDrop = rawReader(Math.max(0, dropAt - 0.01));
    const fallDuration = 0.42;
    const u = Math.min(1, dt / fallDuration);
    const arcY = lerp(rawAtDrop.position.y, restPos.y, u * u) + Math.sin(u * Math.PI) * 0.08;
    const x = Math.max(
      -BRIDGE_LAYOUT.deckHalfWidth + 0.16,
      Math.min(BRIDGE_LAYOUT.deckHalfWidth - 0.16, lerp(rawAtDrop.position.x, restPos.x, smoothstep(u))),
    );
    const z = lerp(rawAtDrop.position.z, restPos.z, smoothstep(u));
    startQ.set(
      rawAtDrop.rotation.x,
      rawAtDrop.rotation.y,
      rawAtDrop.rotation.z,
      rawAtDrop.rotation.w,
    ).normalize();
    outQ.copy(startQ).slerp(flatQ, smoothstep(u)).normalize();
    return {
      position: { x, y: Math.max(restPos.y, arcY), z },
      rotation: { x: outQ.x, y: outQ.y, z: outQ.z, w: outQ.w },
    };
  };
}

/**
 * Prepare the complete deterministic 49-second motion performance for all 6
 * combatants, 7 weapons, and 13 worn armor segments using 100% native
 * `@automovie/motions` templates.
 */
export function prepareNarrowBridgePerformance(): IPreparedNarrowBridgePerformance {
  const combatants: Record<CombatantId, IPreparedCombatant> = {
    knight: prepareCombatant("knight"),
    "brigand-falchion": prepareCombatant("brigand-falchion"),
    "brigand-spear": prepareCombatant("brigand-spear"),
    "brigand-mace": prepareCombatant("brigand-mace"),
    "brigand-axe": prepareCombatant("brigand-axe"),
    "brigand-dagger": prepareCombatant("brigand-dagger"),
  };

  const weaponProps = createBridgeWeaponProps();
  const armourProps = [
    ...combatants.knight.armourProps,
    ...combatants["brigand-spear"].armourProps,
  ];

  // =========================================================================
  // 1. KNIGHT (`knight`) — 0..49 s (starts south at z=+2.0, yaw=180 facing north)
  // Using fast, zero-error native guards (`middle` Pflug, `shoulder` Vom Tag,
  // `hanging` high/Ochs bind) with `hands: 1` blade solver + closed left fist
  // to avoid the SDK's 2-hand hip-clipping error while keeping anatomical IK.
  // =========================================================================
  const knightChain = AutoMovieMotionHumanChain.subject("knight")
    // b010–b020 (0.0..5.0 s): Ready Pflug hold south of bridge crown
    .play({
      name: "knight-standoff-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "middle", hands: 1, duration: 5.0 },
    })
    // b030 (5.0..7.0 s): Half-pace step onto crown + hold crisp Pflug
    .play({
      name: "knight-crown-step",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.knightCrownMark],
        seconds: 1.0,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-pflug-lock",
      template: holdCombatStance,
      params: { duration: 2.5, twoHand: true },
    })
    // b050 (8.5..11.0 s): Step inside Falchion's slash, deflect off curved steel left shoulder
    .play({
      name: "knight-deflect-step",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightDeflectMark],
        seconds: 0.75,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-deflect-parry",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "hanging", hands: 1, duration: 1.5 },
    })
    // b060 (11.0..15.0 s): Explosive clinch step, upward hilt/guard jaw strike & armored shoulder shove
    .play({
      name: "knight-falchion-clinch",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightFalchionClinch],
        seconds: 0.6,
        yaw: 185,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightVomTag },
      },
    })
    .play({
      name: "knight-pommel-falchion",
      anchor: "knight-pommel-falchion",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "shoulder", hands: 1, duration: 0.85 },
    })
    .play({
      name: "knight-shove-falchion",
      template: armoredShoulderDrive,
      params: { duration: 0.75, leanDegrees: 15 },
    })
    .play({
      name: "knight-reset-mid",
      template: holdCombatStance,
      params: { duration: 1.8, twoHand: true },
    })
    // b070–b080 (15.0..19.5 s): Advance past Falchion on center-right, sweep Spear wide right
    .play({
      name: "knight-advance-mid",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightMidAdvance],
        seconds: 1.6,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-parry-spear",
      anchor: "knight-parry-spear",
      template: AutoMovieMotionHumanStrike.parry,
      params: { blade: "knight-longsword", line: "highOutside", hands: 1, hold: 0.45 },
    })
    .until({ type: "event", event: "relax" })
    // b090 (19.5..22.5 s): Absorb Mace's heavy diagonal impact -> half-step recoil & balance recovery!
    .play({
      name: "knight-mace-impact-recover",
      anchor: "knight-mace-recover",
      template: AutoMovieMotionHumanReaction.balanceRecovery,
      params: {
        impulse: { x: 95, y: 0, z: 220 },
        wait: 0.35,
        recover: 1.85,
      },
    })
    .play({
      name: "knight-post-mace-guard",
      template: holdCombatStance,
      params: { duration: 0.85, twoHand: true },
    })
    // b100–b110 (22.5..28.0 s): Drive forward with counter thrust + Ringen shoulder shove into Mace
    .play({
      name: "knight-mace-drive-step",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightMaceThrust],
        seconds: 1.15,
        yaw: 192,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-mace-thrust",
      anchor: "knight-mace-thrust",
      template: AutoMovieMotionHumanFencing.thrust,
      params: {
        blade: "knight-longsword",
        hands: 1,
        advance: "none",
        target: { kind: "point", frame: "world", at: { x: -0.56, y: 1.28, z: -1.62 } },
      },
    })
    .until({ type: "event", event: "stroke" })
    .play({
      name: "knight-mace-clinch",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightMaceClinch],
        seconds: 0.75,
        yaw: 195,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-mace-shove",
      template: armoredShoulderDrive,
      params: { duration: 0.85, leanDegrees: 16 },
    })
    .play({
      name: "knight-face-spear",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightSpearBindMark],
        seconds: 1.15,
        yaw: 170,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightPflug },
      },
    })
    .play({
      name: "knight-spear-ready-guard",
      template: holdCombatStance,
      params: { duration: 2.2, twoHand: true },
    })
    // b130 (30.5..32.5 s): Downward bind pressing Spear shaft toward flagstones
    .play({
      name: "knight-bind-spear-low",
      anchor: "knight-bind-spear",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "hanging", hands: 1, duration: 2.0 },
    })
    // b140 (32.5..34.5 s): Explosive two-step surge inside Spear's dead-zone
    .play({
      name: "knight-spear-deadzone",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightSpearClinch],
        seconds: 1.4,
        yaw: 165,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightBindLow },
      },
    })
    // b150 (34.5..38.0 s): High shoulder Vom Tag / Ochs jaw strike + shoulder drive!
    .play({
      name: "knight-pommel-spear",
      anchor: "knight-pommel-spear",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "shoulder", hands: 1, duration: 0.9 },
    })
    .play({
      name: "knight-shove-spear",
      template: armoredShoulderDrive,
      params: { duration: 0.85, leanDegrees: 15 },
    })
    .play({
      name: "knight-ochs-rise",
      template: holdCombatStance,
      params: { duration: 2.0, twoHand: true },
    })
    // b160–b180 (38.0..45.5 s): Relentless measured advance in high guard forcing Dagger & Axe to break
    .play({
      name: "knight-advance-1",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightAdvance1],
        seconds: 1.8,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightOchs },
      },
    })
    .play({
      name: "knight-ochs-hold-1",
      template: holdCombatStance,
      params: { duration: 1.0, twoHand: true },
    })
    .play({
      name: "knight-advance-2",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightAdvance2],
        seconds: 1.8,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightOchs },
      },
    })
    .play({
      name: "knight-ochs-hold-2",
      template: holdCombatStance,
      params: { duration: 1.2, twoHand: true },
    })
    .play({
      name: "knight-advance-3",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.knightFinalHold],
        seconds: 1.4,
        yaw: 180,
        twoHand: { prop: "knight-longsword", pose: COMBAT_GUARDS.knightOchs },
      },
    })
    // b190 (45.5..49.0 s): Hold high guard watching empty road, then lower smoothly into hanging/Alber stillness
    .play({
      name: "knight-ochs-watch",
      template: holdCombatStance,
      params: { duration: 1.0, twoHand: true },
    })
    .play({
      name: "knight-alber-finish",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "knight-longsword", guard: "hanging", hands: 1, duration: 4.0 },
    });

  // =========================================================================
  // 2. FALCHION (`brigand-falchion`) — Front left vanguard, reckless cut, 1st down (~12.4 s)
  // =========================================================================
  const falchionChain = AutoMovieMotionHumanChain.subject("brigand-falchion")
    .play({
      name: "falchion-enter-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "brigand-falchion-weapon", guard: "shoulder", hands: 1, duration: 0.7 },
    })
    .play({
      name: "falchion-press-in",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.chokepoint.falchion],
        seconds: 2.8,
        yaw: 0,
      },
    })
    .play({
      name: "falchion-coil-guard",
      template: holdCombatStance,
      params: { duration: 3.5 },
    })
    .play({
      name: "falchion-charge",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.falchionStrikeMark],
        seconds: 2.0,
        yaw: 350,
      },
    })
    .play({
      name: "falchion-cut-knight",
      template: AutoMovieMotionHumanFencing.cut,
      params: {
        blade: "brigand-falchion-weapon",
        from: "above",
        hands: 1,
        target: { kind: "point", frame: "world", at: { x: -0.22, y: 1.38, z: 1.38 } },
      },
    })
    .until({ type: "event", event: "strokeEnd" })
    .play({
      name: "falchion-overextended",
      template: holdCombatStance,
      params: { duration: 1.6 },
    })
    .play({
      name: "falchion-recoil-step",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.falchionFallMark],
        seconds: 0.45,
        yaw: 355,
      },
    })
    .play({
      name: "falchion-drop",
      anchor: "falchion-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-falchion-weapon",
        side: "right",
        velocity: { x: -0.9, y: 0.25, z: -0.4 },
        duration: 0.75,
        leanBackDegrees: 18,
      },
    })
    .play({
      name: "falchion-knockdown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 38.0 },
    });

  // =========================================================================
  // 3. MACE (`brigand-mace`) — Second left heavy hitter, lands blow (~20 s), 2nd down NORTH of Falchion (~25.4 s)
  // =========================================================================
  const maceChain = AutoMovieMotionHumanChain.subject("brigand-mace")
    .play({
      name: "mace-enter-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "brigand-mace-weapon", guard: "shoulder", hands: 1, duration: 0.7 },
    })
    .play({
      name: "mace-compress",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.chokepoint.mace],
        seconds: 3.1,
        yaw: 0,
      },
    })
    .play({
      name: "mace-wait-chokepoint",
      template: holdCombatStance,
      params: { duration: 11.4 },
    })
    .play({
      name: "mace-step-up",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.maceStepUpMark],
        seconds: 2.3,
        yaw: 348,
      },
    })
    .play({
      name: "mace-windup-guard",
      template: holdCombatStance,
      params: { duration: 1.1 },
    })
    .play({
      name: "mace-heavy-swing",
      template: AutoMovieMotionHumanMelee.clubStrike,
      params: {
        blade: "brigand-mace-weapon",
        hands: 1,
        target: { kind: "point", frame: "world", at: { x: -0.1, y: 1.32, z: -0.05 } },
      },
    })
    .until({ type: "event", event: "strokeEnd" })
    .play({
      name: "mace-open-recovery",
      template: holdCombatStance,
      params: { duration: 2.6 },
    })
    .play({
      name: "mace-shoved-north",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.maceFallMark],
        seconds: 0.95,
        yaw: 355,
      },
    })
    .play({
      name: "mace-drop",
      anchor: "mace-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-mace-weapon",
        side: "right",
        velocity: { x: -0.85, y: 0.2, z: -0.5 },
        duration: 0.75,
        leanBackDegrees: 18,
      },
    })
    .play({
      name: "mace-knockdown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 25.0 },
    });

  // =========================================================================
  // 4. SPEAR (`brigand-spear`) — Front right commander, 2 thrusts, bound & 3rd down (~35.6 s)
  // =========================================================================
  const spearChain = AutoMovieMotionHumanChain.subject("brigand-spear")
    .play({
      name: "spear-enter-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "brigand-spear-weapon", guard: "middle", hands: 1, duration: 0.7 },
    })
    .play({
      name: "spear-compress",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.chokepoint.spear],
        seconds: 2.8,
        yaw: 0,
        twoHand: { prop: "brigand-spear-weapon", pose: COMBAT_GUARDS.spearReady },
      },
    })
    .play({
      name: "spear-measure-guard",
      template: holdCombatStance,
      params: { duration: 11.5, twoHand: true },
    })
    // b070–b080 (15.0..18.5 s): First spear thrust toward Knight's visor
    .play({
      name: "spear-thrust-1",
      template: AutoMovieMotionHumanFencing.thrust,
      params: {
        blade: "brigand-spear-weapon",
        hands: 1,
        advance: "none",
        target: { kind: "point", frame: "world", at: { x: 0.25, y: 1.46, z: 0.55 } },
      },
    })
    .until({ type: "event", event: "stroke" })
    // Tangled against right parapet / Axe buckler while Mace attacks
    .play({
      name: "spear-tangled-retract",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.spearThrust2Mark],
        seconds: 1.5,
        yaw: 12,
        twoHand: { prop: "brigand-spear-weapon", pose: COMBAT_GUARDS.spearHigh },
      },
    })
    .play({
      name: "spear-untangle-hold",
      template: holdCombatStance,
      params: { duration: 9.0, twoHand: true },
    })
    // b120 (28.5..30.8 s): Desperate second spear thrust aimed at Knight's throat/armpit
    .play({
      name: "spear-thrust-2",
      template: AutoMovieMotionHumanFencing.thrust,
      params: {
        blade: "brigand-spear-weapon",
        hands: 1,
        advance: "none",
        target: { kind: "point", frame: "world", at: { x: 0.2, y: 1.35, z: 0.0 } },
      },
    })
    .until({ type: "event", event: "stroke" })
    // b130–b140: Shaft forced down low by Knight's bind, trapped inside dead-zone!
    .play({
      name: "spear-pinned-low",
      template: holdCombatStance,
      params: { duration: 3.6, twoHand: true },
    })
    // b150 (~35.0..36.5 s): Jaw hit, pushed back onto right lane in front of Axe, drops 2.0 m spear & collapses!
    .play({
      name: "spear-shoved-back",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.spearFallMark],
        seconds: 0.65,
        yaw: 8,
        twoHand: { prop: "brigand-spear-weapon", pose: COMBAT_GUARDS.spearReady },
      },
    })
    .play({
      name: "spear-drop",
      anchor: "spear-drop",
      template: staggerDropWeapon,
      params: {
        prop: "brigand-spear-weapon",
        side: "right",
        velocity: { x: 0.75, y: 0.25, z: -0.55 },
        duration: 0.75,
        leanBackDegrees: 18,
      },
    })
    .play({
      name: "spear-knockdown",
      template: AutoMovieMotionHumanReaction.knockdown,
      params: { hold: 15.0 },
    });

  // =========================================================================
  // 5. AXE (`brigand-axe`) — Right flank skirmisher, holds axe+buckler, backpedals & sprints north (42.5..46.0 s)
  // =========================================================================
  const axeChain = AutoMovieMotionHumanChain.subject("brigand-axe")
    .play({
      name: "axe-enter-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "brigand-axe-weapon", guard: "middle", hands: 1, duration: 0.7 },
    })
    .play({
      name: "axe-compress",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.chokepoint.axe],
        seconds: 3.1,
        yaw: 0,
      },
    })
    .play({
      name: "axe-flank-wait-1",
      template: holdCombatStance,
      params: { duration: 14.5 },
    })
    .play({
      name: "axe-adjust-right",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.axeHoverMark],
        seconds: 1.5,
        yaw: 8,
      },
    })
    .play({
      name: "axe-flank-wait-2",
      template: holdCombatStance,
      params: { duration: 15.2 },
    })
    .play({
      name: "axe-recoil-spear-fall",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.axeRecoilMark],
        seconds: 1.3,
        yaw: 4,
      },
    })
    .play({
      name: "axe-freeze-guard",
      template: holdCombatStance,
      params: { duration: 2.2 },
    })
    .play({
      name: "axe-backpedal-rout",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.axeBackpedalMark],
        seconds: 2.8,
        yaw: 0,
      },
    })
    .play({
      name: "axe-drop-guard-low",
      template: holdCombatStance,
      params: { duration: 0.7 },
    })
    .play({
      name: "axe-turn-north",
      template: AutoMovieMotionHumanLocomotion.turnInPlace,
      params: {
        facing: { type: "yaw", yaw: 180 },
        seconds: 0.65,
      },
    })
    .play({
      name: "axe-sprint-north",
      template: armedCombatTravel,
      params: {
        mode: "run",
        path: [BRIDGE_LAYOUT.routExit.axe],
        seconds: 2.65,
        yaw: 180,
        armSwing: 0.45,
        hold: 4.0,
      },
    });

  // =========================================================================
  // 6. DAGGER (`brigand-dagger`) — Rear opportunist, breaks FIRST (~40.0 s), smooth grounded sprint north!
  // =========================================================================
  const daggerChain = AutoMovieMotionHumanChain.subject("brigand-dagger")
    .play({
      name: "dagger-enter-guard",
      template: AutoMovieMotionHumanFencing.guard,
      params: { blade: "brigand-dagger-weapon", guard: "middle", hands: 1, duration: 0.7 },
    })
    .play({
      name: "dagger-compress",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.chokepoint.dagger],
        seconds: 3.2,
        yaw: 0,
      },
    })
    .play({
      name: "dagger-lurk-1",
      template: holdCombatStance,
      params: { duration: 9.0 },
    })
    .play({
      name: "dagger-hop-back",
      template: armedCombatTravel,
      params: {
        mode: "backpedal",
        path: [BRIDGE_LAYOUT.engagement.daggerHopBackMark],
        seconds: 1.1,
        yaw: 0,
      },
    })
    .play({
      name: "dagger-lurk-2",
      template: holdCombatStance,
      params: { duration: 14.0 },
    })
    .play({
      name: "dagger-creep-in",
      template: armedCombatTravel,
      params: {
        mode: "walk",
        path: [BRIDGE_LAYOUT.engagement.daggerHoverMark],
        seconds: 1.5,
        yaw: 0,
      },
    })
    .play({
      name: "dagger-wait-spear",
      template: holdCombatStance,
      params: { duration: 10.2 },
    })
    .play({
      name: "dagger-panic-flinch",
      template: AutoMovieMotionHumanReaction.flinch,
      params: {
        target: { kind: "point", frame: "world", at: { x: 0.0, y: 1.5, z: -2.0 } },
        intensity: 0.85,
      },
    })
    .play({
      name: "dagger-turn-north",
      template: AutoMovieMotionHumanLocomotion.turnInPlace,
      params: {
        facing: { type: "yaw", yaw: 180 },
        seconds: 0.55,
      },
    })
    .play({
      name: "dagger-sprint-north",
      template: armedCombatTravel,
      params: {
        mode: "run",
        path: [BRIDGE_LAYOUT.routExit.dagger],
        seconds: 2.85,
        yaw: 180,
        armSwing: 0.5,
        hold: 6.5,
      },
    });

  const performance = new AutoMovieMotionHumanPerformance({
    seed: "narrow-bridge-v2",
    performers: [
      {
        subject: "knight",
        body: combatants.knight.body,
        at: BRIDGE_LAYOUT.knightStart,
        yaw: 180,
        proficiency: { type: "level", level: "elite" },
      },
      {
        subject: "brigand-falchion",
        body: combatants["brigand-falchion"].body,
        at: BRIDGE_LAYOUT.banditStart.falchion,
        yaw: 0,
        proficiency: { type: "level", level: "trained" },
      },
      {
        subject: "brigand-spear",
        body: combatants["brigand-spear"].body,
        at: BRIDGE_LAYOUT.banditStart.spear,
        yaw: 0,
        proficiency: { type: "level", level: "trained" },
      },
      {
        subject: "brigand-mace",
        body: combatants["brigand-mace"].body,
        at: BRIDGE_LAYOUT.banditStart.mace,
        yaw: 0,
        proficiency: { type: "level", level: "trained" },
      },
      {
        subject: "brigand-axe",
        body: combatants["brigand-axe"].body,
        at: BRIDGE_LAYOUT.banditStart.axe,
        yaw: 0,
        proficiency: { type: "level", level: "trained" },
      },
      {
        subject: "brigand-dagger",
        body: combatants["brigand-dagger"].body,
        at: BRIDGE_LAYOUT.banditStart.dagger,
        yaw: 0,
        proficiency: { type: "level", level: "novice" },
      },
    ],
    props: [...weaponProps, ...armourProps],
    composition: {
      type: "parallel",
      parts: [
        knightChain.node,
        falchionChain.node,
        maceChain.node,
        spearChain.node,
        axeChain.node,
        daggerChain.node,
      ],
    },
  });

  const readAnchorTime = (anchor: string, event: string, fallback: number): number => {
    const res = performance.time({ type: "reference", of: anchor, event });
    return res.success && Number.isFinite(res.value) ? res.value : fallback;
  };

  const falchionDropAt = readAnchorTime("falchion-drop", "drop", 12.6);
  const maceDropAt = readAnchorTime("mace-drop", "drop", 25.4);
  const spearDropAt = readAnchorTime("spear-drop", "drop", 35.6);

  const poses: Record<CombatantId, (t: number) => IAutoMoviePose> = {
    knight: performance.pose("knight"),
    "brigand-falchion": performance.pose("brigand-falchion"),
    "brigand-spear": performance.pose("brigand-spear"),
    "brigand-mace": performance.pose("brigand-mace"),
    "brigand-axe": performance.pose("brigand-axe"),
    "brigand-dagger": performance.pose("brigand-dagger"),
  };

  const props: Record<BridgeWeaponId, (t: number) => IAutoMovieRigidTransform> = {
    "knight-longsword": performance.prop("knight-longsword"),
    "brigand-falchion-weapon": makeGroundedPropReader(
      performance.prop("brigand-falchion-weapon"),
      falchionDropAt,
      BRIDGE_LAYOUT.engagement.falchionWeaponDrop,
      0.55,
    ),
    "brigand-mace-weapon": makeGroundedPropReader(
      performance.prop("brigand-mace-weapon"),
      maceDropAt,
      BRIDGE_LAYOUT.engagement.maceWeaponDrop,
      -0.42,
    ),
    "brigand-spear-weapon": makeGroundedPropReader(
      performance.prop("brigand-spear-weapon"),
      spearDropAt,
      BRIDGE_LAYOUT.engagement.spearWeaponDrop,
      0.24,
    ),
    "brigand-axe-weapon": performance.prop("brigand-axe-weapon"),
    "brigand-buckler": performance.prop("brigand-buckler"),
    "brigand-dagger-weapon": performance.prop("brigand-dagger-weapon"),
  };

  const armour: Record<string, (t: number) => IAutoMovieRigidTransform> = {};
  for (const ap of armourProps) {
    armour[ap.subject] = performance.prop(ap.subject);
  }

  return {
    durationSeconds: NARROW_BRIDGE_DURATION_SECONDS,
    performance,
    combatants,
    poses,
    props,
    armour,
    falchionDropAt,
    maceDropAt,
    spearDropAt,
  };
}

/** Build calm world-space gaze target for each bandit's eyes. */
function makeGazeReader(
  id: CombatantId,
  prepared: IPreparedNarrowBridgePerformance,
): (filmSeconds: number) => IAutoMovieVector3 | undefined {
  if (id === "knight") return () => undefined;
  const knightBones = prepared.performance.bones("knight");
  const daggerBones = prepared.performance.bones("brigand-dagger");
  const headOf = (
    reader: ReturnType<typeof prepared.performance.bones>,
    t: number,
  ): IAutoMovieVector3 =>
    reader(t)[AutoMovieEngineBoneIndex.head]!.worldPosition;

  return (t: number): IAutoMovieVector3 | undefined => {
    if (id === "brigand-axe" && t >= 41.2 && t <= 42.3) {
      return headOf(daggerBones, t);
    }
    return headOf(knightBones, t);
  };
}

/**
 * Create the deliverable Direct 3D film descriptor for **《좁은 돌다리》 (`narrow-bridge`)**.
 */
export function createNarrowBridgeFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  const editorial = buildEditorialPlayback();

  return {
    durationSeconds: NARROW_BRIDGE_DURATION_SECONDS,
    fps: NARROW_BRIDGE_FPS,
    width: 1280,
    height: 720,
    async create(): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > {
      const prepared = prepareNarrowBridgePerformance();
      const scene = new THREE.Scene();
      scene.name = "scene.narrowBridge";
      // Moody overcast-amber mountain twilight sky + atmospheric valley mist
      scene.background = new THREE.Color(0x6d7d8e);
      scene.fog = new THREE.FogExp2(0x6c7985, 0.017);

      const bridgeSet = createStoneBridgeSet();
      scene.add(bridgeSet.root);

      const weapons = new Map<BridgeWeaponId, IWeaponVisual>();
      for (const wid of ALL_WEAPON_IDS) {
        const vis = createWeaponVisual(wid);
        weapons.set(wid, vis);
        scene.add(vis.object);
      }

      const actors = new Map<CombatantId, IMountedCombatant>();
      const actorPaths: Record<string, string> = {};
      for (const cid of ALL_COMBATANT_IDS) {
        const mounted = mountCombatant(
          prepared.combatants[cid],
          makeGazeReader(cid, prepared),
        );
        actors.set(cid, mounted);
        actorPaths[cid] = `actor.${cid}`;
        scene.add(mounted.root);
        for (const pieceVis of mounted.armourVisuals.values()) {
          scene.add(pieceVis.object);
        }
      }

      const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 120);
      camera.name = "delivery-camera";

      const applyShotCamera = (spec: IShotSpec, localSeconds: number): void => {
        const u = Math.max(0, Math.min(1, localSeconds / spec.duration));
        const { pos, lookAt } = spec.cameraAt(u);
        camera.fov = spec.fov;
        camera.position.set(pos.x, pos.y, pos.z);
        camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld(true);
      };

      const placeWorld = (filmSeconds: number): void => {
        const t = Math.max(
          0,
          Math.min(NARROW_BRIDGE_DURATION_SECONDS, filmSeconds),
        );
        for (const cid of ALL_COMBATANT_IDS) {
          const actor = actors.get(cid)!;
          actor.place(prepared.poses[cid](t), t);
          for (const pieceId of actor.armourVisuals.keys()) {
            const reader = prepared.armour[pieceId];
            if (reader !== undefined) {
              actor.setArmourTransform(pieceId, reader(t));
            }
          }
        }
        for (const wid of ALL_WEAPON_IDS) {
          weapons.get(wid)!.setTransform(prepared.props[wid](t));
        }
        scene.updateMatrixWorld(true);
      };

      const seek = (seconds: number): void => {
        placeWorld(seconds);
        const spec = shotSpecAt(seconds);
        applyShotCamera(spec, seconds - spec.start);
      };

      const seekShot = (
        shotId: string,
        localSeconds: number,
        filmSeconds: number,
      ): void => {
        placeWorld(filmSeconds);
        const spec = SHOT_SPEC_BY_ID.get(shotId) ?? shotSpecAt(filmSeconds);
        applyShotCamera(spec, localSeconds);
      };

      seek(0);

      const opticsAt = (_seconds: number): IAutoMovieFilmOptics => ({
        ev100: 0.15,
        toneMapping: "acesFilmic",
      });

      const observeCombatantTrack = (
        id: CombatantId,
      ): IAutoMovieRenderSelectPlacedChecksTrack => ({
        key: `continuity.${id}`,
        required: true,
        path: `${NARROW_BRIDGE_FILM_ID}/continuity/${id}`,
        paths: [`actor.${id}`],
        maxSpeed: 9.0,
        maxAngularSpeed: 24.0,
        observe: (shotId: string, shotSeconds: number) => {
          const spec = SHOT_SPEC_BY_ID.get(shotId);
          if (spec === undefined) return null;
          const pose = prepared.poses[id](spec.start + shotSeconds);
          if (pose.root === null) return null;
          return { kind: "present" as const, transform: pose.root };
        },
      });

      const continuityTracks: readonly IAutoMovieRenderSelectPlacedChecksTrack[] =
        ALL_COMBATANT_IDS.map(observeCombatantTrack);

      const collectNonCollidingOpaque = (): ReadonlyMap<
        THREE.Object3D,
        readonly IAutoMovieSceneCollision.IPart[]
      > => {
        const map = new Map<
          THREE.Object3D,
          readonly IAutoMovieSceneCollision.IPart[]
        >();
        for (const actor of actors.values()) {
          actor.figure.drawing.object.traverse((obj) => {
            if (
              obj.name === "human.cartoon.face" ||
              obj.name.startsWith("human.cartoon.")
            ) {
              map.set(obj, []);
            }
          });
          // Exclude worn armor shells from self-body overlap checks (fitted tightly to wearer)
          for (const pieceVis of actor.armourVisuals.values()) {
            map.set(pieceVis.object, []);
          }
        }
        return map;
      };

      // Tightly zoomed overhead view covering z ∈ [-4.5, +3.0] so every fighter & weapon is crystal clear!
      const views: Readonly<
        Record<string, (seconds: number) => IAutoMovieRenderDrawView>
      > = {
        overhead: () => ({
          position: { x: 0.0, y: 11.2, z: -0.65 },
          target: { x: 0.0, y: 0.0, z: -0.75 },
          fov: 38,
        }),
        "west-side": () => ({
          position: { x: -3.2, y: 1.9, z: -0.4 },
          target: { x: 0.0, y: 1.1, z: -0.8 },
          fov: 48,
        }),
        "east-side": () => ({
          position: { x: 3.2, y: 1.9, z: -0.4 },
          target: { x: 0.0, y: 1.1, z: -0.8 },
          fov: 48,
        }),
      };

      const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
        audio: { required: false, path: null },
      };

      return {
        scene,
        camera,
        seek,
        seekShot,
        optics: opticsAt,
        delivery,
        views,
        humanPerformance: () => ({
          performance: prepared.performance,
          paths: actorPaths,
          start: 0,
          end: NARROW_BRIDGE_DURATION_SECONDS,
        }),
        playback: {
          shots: editorial.shots,
          sequence: editorial.sequence,
          timeline: editorial.timeline,
        },
        inspectionLayers: (sample) => [
          {
            id: sample.time.shot?.path ?? NARROW_BRIDGE_FILM_ID,
            root: scene,
            localSeconds: sample.time.shot?.time ?? sample.time.filmTime,
            ...(sample.time.shot !== undefined
              ? { shotPath: sample.time.shot.path }
              : {}),
            required: true,
            opaque: collectNonCollidingOpaque(),
          },
        ],
        inspectionCamera: (sample) => {
          const spec = shotSpecAt(sample.time.filmTime);
          return {
            targets: spec.targets.map((path) => ({
              path,
              target: scene.getObjectByName(path) ?? undefined,
            })),
          };
        },
        inspectionChecks: (sample) =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene,
            time: sample.time,
            fps: NARROW_BRIDGE_FPS,
            continuity: {
              sequence: editorial.sequence,
              timeline: editorial.timeline,
              tracks: continuityTracks,
            },
          }),
        dispose(): void {
          for (const actor of actors.values()) actor.dispose();
          for (const vis of weapons.values()) vis.dispose();
          bridgeSet.dispose();
          scene.clear();
        },
      };
    },
  };
}
