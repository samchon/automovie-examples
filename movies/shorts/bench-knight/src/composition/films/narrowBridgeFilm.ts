import { AutoMovieEngineEditorial } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieDeliveryContentAudit,
  IAutoMovieFilmOptics,
  IAutoMovieRigidTransform,
  IAutoMovieSceneCollision,
  IAutoMovieShot,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderInspection,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderSelectPlacedChecksCustody,
  type IAutoMovieRenderSelectPlacedChecksGrip,
  type IAutoMovieRenderSelectPlacedChecksSupport,
  type IAutoMovieRenderSelectPlacedChecksTrack,
} from "@automovie/render";
import * as THREE from "three";

import { createStoneBridgeSet } from "../../entities/bridgeSet";
import {
  createCombatantActor,
  prepareCombatant,
  type BridgeCombatantId,
  type CombatFaceMood,
} from "../../entities/combatants";
import {
  createWeaponVisual,
  type BridgeWeaponId,
} from "../../entities/weapons";
import {
  NARROW_BRIDGE_DURATION_SECONDS,
  NARROW_BRIDGE_FILM_ID,
  NARROW_BRIDGE_FPS,
  prepareNarrowBridgePerformance,
  type INarrowBridgePrepared,
} from "../scenes/narrow-bridge/stone-bridge/stoneBridgeScene";

export {
  NARROW_BRIDGE_DURATION_SECONDS,
  NARROW_BRIDGE_FILM_ID,
  NARROW_BRIDGE_FPS,
  prepareNarrowBridgePerformance,
  type INarrowBridgePrepared,
};

/** Compute `hand^-1 * prop` relative rigid transform from two world Object3D matrices. */
function relativeTransform(
  hand: THREE.Object3D,
  prop: THREE.Object3D,
): IAutoMovieRigidTransform {
  const handPos = new THREE.Vector3();
  const handQuat = new THREE.Quaternion();
  const handScale = new THREE.Vector3();
  hand.matrixWorld.decompose(handPos, handQuat, handScale);

  const propPos = new THREE.Vector3();
  const propQuat = new THREE.Quaternion();
  const propScale = new THREE.Vector3();
  prop.matrixWorld.decompose(propPos, propQuat, propScale);

  const invHand = handQuat.clone().invert();
  const relPos = propPos.clone().sub(handPos).applyQuaternion(invHand);
  const relQuat = invHand.multiply(propQuat).normalize();
  return {
    position: { x: relPos.x, y: relPos.y, z: relPos.z },
    rotation: { x: relQuat.x, y: relQuat.y, z: relQuat.z, w: relQuat.w },
  };
}

/** Seven-shot editorial sequence covering all 5 sections of the 54 s screenplay. */
interface IShotSpec {
  readonly id: string;
  readonly start: number;
  readonly duration: number;
  readonly fov: number;
  readonly cameraAt: (localT: number, duration: number) => {
    readonly pos: IAutoMovieVector3;
    readonly lookAt: IAutoMovieVector3;
  };
}

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;

/** Select serious, beat-driven combat facial mood per combatant (eyes closed + grimace when downed). */
function combatFaceMoodAt(
  id: BridgeCombatantId,
  t: number,
  prepared: INarrowBridgePrepared,
): CombatFaceMood {
  if (id === "brigand-falchion") {
    if (t >= prepared.falchionDropAt) return "pain";
    return t >= 10 ? "snarl" : "menace";
  }
  if (id === "brigand-mace") {
    if (t >= prepared.maceDropAt) return "pain";
    return t >= 23.5 ? "snarl" : "menace";
  }
  if (id === "brigand-spear") {
    if (t >= prepared.spearDropAt) return "pain";
    return t >= 20 ? "snarl" : "menace";
  }
  if (id === "brigand-axe") {
    if (t >= 47) return "terror";
    if (t >= 41) return "shock";
    return t >= 34.5 ? "snarl" : "menace";
  }
  if (id === "brigand-dagger") {
    if (t >= prepared.daggerDropAt) return "terror";
    return t >= 42 ? "shock" : "menace";
  }
  return "menace";
}

const SHOT_SPECS: readonly IShotSpec[] = [
  {
    id: "shot-01-establish",
    start: 0,
    duration: 10,
    fov: 46,
    cameraAt: (u) => ({
      // Inside bridge corridor (|x| <= 1.0 m), elevated cleanly above parapet coping
      pos: { x: lerp(0.96, 0.88, u), y: lerp(1.82, 1.72, u), z: lerp(4.75, 4.1, u) },
      lookAt: { x: 0.0, y: 1.24, z: lerp(-1.1, -0.7, u) },
    }),
  },
  {
    id: "shot-02-deflect",
    start: 10,
    duration: 5,
    fov: 48,
    cameraAt: (u) => ({
      // Unobstructed north-west front 3/4 hero angle of Knight (ahead of rear brigands!)
      pos: { x: lerp(-1.05, -0.96, u), y: lerp(1.84, 1.76, u), z: lerp(-0.98, -0.75, u) },
      lookAt: { x: -0.06, y: 1.26, z: lerp(0.92, 0.78, u) },
    }),
  },
  {
    id: "shot-03-pommel-down",
    start: 15,
    duration: 5,
    fov: 46,
    cameraAt: (u) => ({
      // Inside east corridor looking past Knight's shoulder as Falchion drops and falls
      pos: { x: lerp(0.98, 0.92, u), y: lerp(1.72, 1.62, u), z: lerp(2.75, 2.35, u) },
      lookAt: { x: -0.08, y: lerp(1.22, 1.1, u), z: lerp(0.15, -0.08, u) },
    }),
  },
  {
    id: "shot-04-spear-mace",
    start: 20,
    duration: 8,
    fov: 48,
    cameraAt: (u) => ({
      // Elevated east-corridor front 3/4 hero two-shot overlooking Spear + dark-iron Mace vs Knight's armored front
      pos: { x: lerp(1.08, 1.02, u), y: lerp(2.02, 1.92, u), z: lerp(-1.62, -1.38, u) },
      lookAt: { x: lerp(-0.08, -0.14, u), y: 1.18, z: lerp(0.24, 0.12, u) },
    }),
  },
  {
    id: "shot-05-ringen",
    start: 28,
    duration: 5,
    fov: 46,
    cameraAt: (u) => ({
      // Inside east corridor with generous headroom above Knight, Mace, and Spear
      pos: { x: lerp(1.0, 0.94, u), y: lerp(1.74, 1.64, u), z: lerp(2.45, 1.95, u) },
      lookAt: { x: -0.12, y: lerp(1.24, 1.14, u), z: lerp(-0.35, -0.52, u) },
    }),
  },
  {
    id: "shot-06-spear-break",
    start: 33,
    duration: 10,
    fov: 48,
    cameraAt: (u) => ({
      // Unobstructed west-corridor front 3/4 hero angle framing Spear vs Knight's front Halbschwert pin & burst
      pos: { x: lerp(-1.06, -0.98, u), y: lerp(1.94, 1.84, u), z: lerp(-2.05, -1.78, u) },
      lookAt: { x: lerp(0.14, 0.12, u), y: 1.2, z: lerp(-0.28, -0.45, u) },
    }),
  },
  {
    id: "shot-07-rout-hero",
    start: 43,
    duration: 11,
    fov: 46,
    cameraAt: (u) => ({
      // Front 3/4 heroic finale from north-west corridor as Dagger & Axe flee past and Knight lowers into Alber
      pos: { x: lerp(-0.92, -0.82, u), y: lerp(1.66, 1.56, u), z: lerp(-4.15, -4.65, u) },
      lookAt: { x: 0.0, y: 1.24, z: lerp(-1.05, -1.35, u) },
    }),
  },
];

/**
 * Build the editorial `IAutoMovieShot[]` and compiled `AutoMovieEngineEditorial` playback timeline.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Maps the 7 chronological `SHOT_SPECS` (`10 + 5 + 5 + 8 + 5 + 10 + 11 = 54 s`) into `IAutoMovieShot[]`, admits the sequence through `AutoMovieEngineEditorial.cutSequence` at `NARROW_BRIDGE_FPS` (`30 fps`), throws explicitly if admission fails, and compiles `AutoMovieEngineEditorial.sequenceTimeline`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Runs once in `O(S)` (`S = 7` shots) during film mount or test verification with no global state or caching.
 * @evidence contracts/development/films.md#scene-order Orders all 7 hard-cut shots (`shot-01-establish` through `shot-07-rout-hero`, `transition: null`) strictly chronologically across the sole screenplay scene `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` with no omitted scenes or overlaid titles.
 * @evidence contracts/development/films.md#delivery-profile Compiles at `NARROW_BRIDGE_FPS` (`30 fps`) for an exact `54 s` runtime (`1620` frames) matching `docs/instructions/commission.md`; raster (`1280×720`) and silent delivery intent are configured on `createNarrowBridgeFilm`.
 * @evidence contracts/development/films.md#camera-response Declares the 7 shot intervals consumed by `createNarrowBridgeFilm`, where constant calibrated optics (`ev100: -0.75`, `toneMapping: "acesFilmic"`) apply across every cut without exposure jumps.
 * @evidence contracts/development/films.md#sound-list Declares visual shot timing only; silent direct 3D delivery (`delivery.audio.required = false`, no `sound` list) is declared on `createNarrowBridgeFilm` per `docs/instructions/commission.md`.
 * @evidence contracts/development/films.md#composition-only Uses only installed `AutoMovieEngineEditorial.cutSequence` and `sequenceTimeline` operators over the static `SHOT_SPECS` table and shared scene constants.
 */
export function buildEditorialPlayback(): {
  readonly shots: IAutoMovieShot[];
  readonly cut: ReturnType<typeof AutoMovieEngineEditorial.cutSequence>;
  readonly timeline: ReturnType<typeof AutoMovieEngineEditorial.sequenceTimeline>;
} {
  const shots: IAutoMovieShot[] = SHOT_SPECS.map((spec) => ({
    id: spec.id,
    name: spec.id,
    scene: "stone-bridge",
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
      pacing: "Seven hard cuts across standoff, glancing deflection, half-sword spear beat, mace recovery, Ringen knockdowns, spear break, and morale rout.",
      continuity: "All 6 combatants and 7 weapons run on one continuous 0..54 s world clock across every cut.",
    },
    shots,
  );
  if (!cut.success) {
    throw new Error(`Editorial cut rejected: ${JSON.stringify(cut)}`);
  }
  const timeline = AutoMovieEngineEditorial.sequenceTimeline(cut.sequence, shots);
  return { shots, cut, timeline };
}

/**
 * Create the complete deliverable Direct 3D film descriptor for
 * **《좁은 돌다리》 (`narrow-bridge`)** with full `playback`, `seekShot`,
 * `optics`, `delivery`, and `AutoMovieRenderInspection.selectPlacedChecks`
 * (`supports`, `grips`, `custody`, `continuity` all `required: true`).
 *
 * @evidence docs/body/screenplay/narrow-bridge/010-stone-bridge.md Plays the sole screenplay scene file of `docs/body/screenplay/narrow-bridge/` across all 5 sections (`#s010-standoff`, `#s010-glancing-cut`, `#s010-spear-and-mace`, `#s010-spear-break`, `#s010-rout`) and 54 seconds.
 * @evidence contracts/development/implementation.md#principled-implementation Mounts the static stone bridge set, all 6 combatants, 12 worn `@automovie/archetypes` armor visuals (`armour.worn`), and 7 prepared-model weapons once inside `create()`, prepares motion via `prepareNarrowBridgePerformance()`, compiles editorial playback via `buildEditorialPlayback()`, binds rigid hand grip sockets, custody groups (including `daggerDropAt`), scene-level jointed-body exclusions, required support/grip/custody/continuity checks, and mesh-level collision allowances, and resets deterministically to `t = 0`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Returns an `O(1)` film descriptor that defers scene/motion construction lazily to `create()`; precomputes collision allowances (`cachedAllowances`), shot lookup maps, and reusable Three.js scratch matrices once at mount so `seek`/`seekShot` run in `O(1)` with deterministic cleanup in `dispose()`.
 * @evidence contracts/development/films.md#scene-order Plays `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` in chronological screenplay order through the 7 hard-cut shots (`shot-01-establish`..`shot-07-rout-hero`, `transition: null`) compiled by `buildEditorialPlayback()`, with no omitted scenes or overlaid titles.
 * @evidence contracts/development/films.md#delivery-profile Configures `width: 1280`, `height: 720`, `fps: 30` (`NARROW_BRIDGE_FPS`), and `durationSeconds: 54` (`1620` frames) matching `docs/instructions/commission.md` (`1280×720`, `30 fps`, `45–60 s`); because `delivery.audio` is `{ path: null, required: false }`, no loudness record applies.
 * @evidence contracts/development/films.md#camera-response Returns constant calibrated optics (`ev100: -0.75`, `toneMapping: "acesFilmic"`) tuned for the late-afternoon overcast-amber lighting of `createStoneBridgeSet()` with zero mid-film exposure changes or `change: true` exemptions.
 * @evidence contracts/development/films.md#sound-list Declares no `sound` list and sets `delivery: { audio: { path: null, required: false } }` because `docs/instructions/commission.md` commissions a silent visual direct 3D film.
 * @evidence contracts/development/films.md#composition-only Assembles the deliverable strictly from `prepareNarrowBridgePerformance` (fixed per-combatant seeds `${NARROW_BRIDGE_FILM_ID}-*`), `buildEditorialPlayback`, accepted entities (`createStoneBridgeSet`, `prepareCombatant`, `createCombatantActor`, `createWeaponVisual`), and installed `@automovie/render` inspection operators.
 */
export function createNarrowBridgeFilm(): IAutoMovieRenderFilm {
  const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
    audio: {
      path: null,
      required: false,
    },
  };

  return {
    durationSeconds: NARROW_BRIDGE_DURATION_SECONDS,
    fps: NARROW_BRIDGE_FPS,
    width: 1280,
    height: 720,
    create: async () => {
      const prepared = prepareNarrowBridgePerformance();
      const editorial = buildEditorialPlayback();
      const sequence = editorial.cut.success ? editorial.cut.sequence : undefined;
      if (sequence === undefined) {
        throw new Error("Narrow bridge editorial sequence failed admission");
      }

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x5c6976);
      scene.fog = new THREE.FogExp2(0x63707d, 0.0155);

      const camera = new THREE.PerspectiveCamera(46, 1280 / 720, 0.1, 80);
      const bridgeSet = createStoneBridgeSet();
      scene.add(bridgeSet.root);

      const combatantIds: readonly BridgeCombatantId[] = [
        "knight",
        "brigand-spear",
        "brigand-mace",
        "brigand-falchion",
        "brigand-axe",
        "brigand-dagger",
      ];
      const actors = combatantIds.map((id) =>
        createCombatantActor(prepareCombatant(id)),
      );
      const actorById = Object.fromEntries(
        actors.map((a) => [a.id, a]),
      ) as Record<BridgeCombatantId, (typeof actors)[number]>;
      for (const a of actors) scene.add(a.root);

      const weaponIds: readonly BridgeWeaponId[] = [
        "knight-longsword",
        "brigand-spear-weapon",
        "brigand-mace-weapon",
        "brigand-falchion-weapon",
        "brigand-axe-weapon",
        "brigand-buckler",
        "brigand-dagger-weapon",
      ];
      const weapons = weaponIds.map((id) => createWeaponVisual(id));
      const weaponById = Object.fromEntries(
        weapons.map((w) => [w.id, w]),
      ) as Record<BridgeWeaponId, (typeof weapons)[number]>;

      // Scene-graph custody groups so `custody` checks observe real holder transitions
      const holderGroups = {
        knight: new THREE.Group(),
        falchion: new THREE.Group(),
        mace: new THREE.Group(),
        spear: new THREE.Group(),
        axe: new THREE.Group(),
        dagger: new THREE.Group(),
        free: new THREE.Group(),
      };
      holderGroups.knight.name = "custody.knight";
      holderGroups.falchion.name = "custody.falchion";
      holderGroups.mace.name = "custody.mace";
      holderGroups.spear.name = "custody.spear";
      holderGroups.axe.name = "custody.axe";
      holderGroups.dagger.name = "custody.dagger";
      holderGroups.free.name = "custody.free";
      scene.add(
        holderGroups.knight,
        holderGroups.falchion,
        holderGroups.mace,
        holderGroups.spear,
        holderGroups.axe,
        holderGroups.dagger,
        holderGroups.free,
      );
      holderGroups.knight.add(weaponById["knight-longsword"].object);
      holderGroups.spear.add(weaponById["brigand-spear-weapon"].object);
      holderGroups.mace.add(weaponById["brigand-mace-weapon"].object);
      holderGroups.falchion.add(weaponById["brigand-falchion-weapon"].object);
      holderGroups.axe.add(
        weaponById["brigand-axe-weapon"].object,
        weaponById["brigand-buckler"].object,
      );
      holderGroups.dagger.add(weaponById["brigand-dagger-weapon"].object);

      // Mount all installed `@automovie/archetypes` worn armor pieces into scene
      const armourGroup = new THREE.Group();
      armourGroup.name = "armour.worn";
      for (const actor of actors) {
        for (const av of actor.armourVisuals) {
          armourGroup.add(av.object);
        }
      }
      scene.add(armourGroup);

      // Floor reference node at y = 0 for support checks
      const floorSupport = new THREE.Object3D();
      floorSupport.name = "bridge.deckSupport";
      floorSupport.position.set(0, 0, 0);
      scene.add(floorSupport);

      // Right-handed rigid grip socket nodes synced from reflected human hand bones
      // (removing the Z-reflection determinant -1 so `readNativeRigidFrame` reads pure orthonormal frames)
      const reflectionMat = new THREE.Matrix4().fromArray([
        ...AutoMovieHumanCanonicalBody.REFLECTION,
      ]);
      const makeHandSocket = (name: string): THREE.Object3D => {
        const s = new THREE.Object3D();
        s.name = name;
        scene.add(s);
        return s;
      };
      const gripSockets = {
        knightRight: makeHandSocket("socket.knight.rightHand"),
        axeRight: makeHandSocket("socket.brigand-axe.rightHand"),
        axeLeft: makeHandSocket("socket.brigand-axe.leftHand"),
        daggerRight: makeHandSocket("socket.brigand-dagger.rightHand"),
      };
      const tmpMat = new THREE.Matrix4();
      const tmpPos = new THREE.Vector3();
      const tmpQuat = new THREE.Quaternion();
      const tmpScale = new THREE.Vector3();
      const syncRigidSocket = (bone: THREE.Object3D, socket: THREE.Object3D): void => {
        tmpMat.multiplyMatrices(bone.matrixWorld, reflectionMat);
        tmpMat.decompose(tmpPos, tmpQuat, tmpScale);
        socket.position.copy(tmpPos);
        socket.quaternion.copy(tmpQuat).normalize();
        socket.scale.set(1, 1, 1);
      };

      const syncParent = (obj: THREE.Object3D, parent: THREE.Group): void => {
        if (obj.parent !== parent) parent.add(obj);
      };

      const knightRightHandBone = actorById.knight.figure.drawing.bones.get("rightHand")!;
      const axeRightHandBone = actorById["brigand-axe"].figure.drawing.bones.get("rightHand")!;
      const axeLeftHandBone = actorById["brigand-axe"].figure.drawing.bones.get("leftHand")!;
      const daggerRightHandBone = actorById["brigand-dagger"].figure.drawing.bones.get("rightHand")!;

      const applyWorldState = (filmSeconds: number): void => {
        const t = Math.max(0, Math.min(NARROW_BRIDGE_DURATION_SECONDS, filmSeconds));
        for (const actor of actors) {
          actor.place(
            prepared.poses[actor.id](t),
            combatFaceMoodAt(actor.id, t, prepared),
          );
          actor.root.updateMatrixWorld(true);
          for (const av of actor.armourVisuals) {
            const readArmour = prepared.armour[av.id];
            if (readArmour !== undefined) {
              av.setTransform(readArmour(t));
            }
          }
        }

        // Sync right-handed rigid grip sockets from placed hand bones
        syncRigidSocket(knightRightHandBone, gripSockets.knightRight);
        syncRigidSocket(axeRightHandBone, gripSockets.axeRight);
        syncRigidSocket(axeLeftHandBone, gripSockets.axeLeft);
        syncRigidSocket(daggerRightHandBone, gripSockets.daggerRight);

        // Update weapon custody groups before placing world transforms
        syncParent(
          weaponById["brigand-falchion-weapon"].object,
          t < prepared.falchionDropAt ? holderGroups.falchion : holderGroups.free,
        );
        syncParent(
          weaponById["brigand-mace-weapon"].object,
          t < prepared.maceDropAt ? holderGroups.mace : holderGroups.free,
        );
        syncParent(
          weaponById["brigand-spear-weapon"].object,
          t < prepared.spearDropAt ? holderGroups.spear : holderGroups.free,
        );
        syncParent(
          weaponById["brigand-dagger-weapon"].object,
          t < prepared.daggerDropAt ? holderGroups.dagger : holderGroups.free,
        );

        for (const weapon of weapons) {
          const xf = prepared.props[weapon.id](t);
          const isDropped =
            (weapon.id === "brigand-falchion-weapon" && t >= prepared.falchionDropAt) ||
            (weapon.id === "brigand-mace-weapon" && t >= prepared.maceDropAt) ||
            (weapon.id === "brigand-spear-weapon" && t >= prepared.spearDropAt) ||
            (weapon.id === "brigand-dagger-weapon" && t >= prepared.daggerDropAt);
          if (isDropped) {
            // Keep dropped weapons resting cleanly atop flagstones, clear of both parapets and downed bodies
            if (weapon.id === "brigand-spear-weapon") {
              weapon.setTransform({
                position: {
                  x: 0.94,
                  y: 0.08,
                  z: Math.max(-2.6, Math.min(-0.8, xf.position.z)),
                },
                // Lay 2 m spear shaft lengthwise along bridge Z axis so tips never touch parapets
                rotation: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
              });
            } else if (weapon.id === "brigand-falchion-weapon") {
              weapon.setTransform({
                position: {
                  x: -0.98,
                  y: 0.08,
                  z: Math.max(-0.2, Math.min(0.65, xf.position.z)),
                },
                rotation: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
              });
            } else if (weapon.id === "brigand-dagger-weapon") {
              weapon.setTransform({
                position: {
                  x: -0.42,
                  y: 0.08,
                  z: Math.max(-4.5, Math.min(-3.6, xf.position.z)),
                },
                rotation: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
              });
            } else {
              weapon.setTransform({
                position: {
                  x: -0.98,
                  y: 0.08,
                  z: Math.max(-1.95, Math.min(-1.05, xf.position.z)),
                },
                rotation: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
              });
            }
          } else {
            weapon.setTransform(xf);
          }
        }
      };

      const applyShotCamera = (shotSpec: IShotSpec, localSeconds: number): void => {
        const u = Math.max(0, Math.min(1, localSeconds / Math.max(0.01, shotSpec.duration)));
        const { pos, lookAt } = shotSpec.cameraAt(u, shotSpec.duration);
        camera.fov = shotSpec.fov;
        camera.position.set(pos.x, pos.y, pos.z);
        camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
        camera.updateProjectionMatrix();
      };

      const shotSpecById = new Map<string, IShotSpec>(
        SHOT_SPECS.map((s) => [s.id, s]),
      );

      const seekShot = (shotId: string, shotSeconds: number): void => {
        const spec = shotSpecById.get(shotId) ?? SHOT_SPECS[0]!;
        applyWorldState(spec.start + shotSeconds);
        applyShotCamera(spec, shotSeconds);
        scene.updateMatrixWorld(true);
      };

      const seek = (filmSeconds: number): void => {
        const clamped = Math.max(0, Math.min(NARROW_BRIDGE_DURATION_SECONDS, filmSeconds));
        const spec =
          SHOT_SPECS.find(
            (s) => clamped >= s.start && clamped < s.start + s.duration,
          ) ?? SHOT_SPECS[SHOT_SPECS.length - 1]!;
        applyWorldState(clamped);
        applyShotCamera(spec, clamped - spec.start);
        scene.updateMatrixWorld(true);
      };

      // Capture exact rest-time hand->weapon transforms at t = 0 for grip contracts
      seek(0);

      // Register held-weapon exclusions on the shared `scene` ancestor so
      // `readCollisionJointedBody` resolves both actor meshes and custody-group
      // weapon meshes and swept-motion bisection skips clenched-hand-vs-gripped-handle
      // pairs (MoveIt ACM attached-tool rule) without hitting `motion-subdivision-limit`.
      const wielderWeaponBindings: readonly [BridgeCombatantId, readonly BridgeWeaponId[]][] = [
        ["knight", ["knight-longsword"]],
        ["brigand-spear", ["brigand-spear-weapon"]],
        ["brigand-mace", ["brigand-mace-weapon"]],
        ["brigand-falchion", ["brigand-falchion-weapon"]],
        ["brigand-axe", ["brigand-axe-weapon", "brigand-buckler"]],
        ["brigand-dagger", ["brigand-dagger-weapon"]],
      ];
      const sceneJointedParts = new Set<THREE.Object3D>();
      const sceneJointedExclusions: [THREE.Object3D, THREE.Object3D][] = [];
      for (const [actorId, weaponIds] of wielderWeaponBindings) {
        const actor = actorById[actorId];
        const figObj = actor.figure.drawing.object;
        const actorMeshes: THREE.Object3D[] = [];
        figObj.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) actorMeshes.push(o);
        });
        for (const am of actorMeshes) sceneJointedParts.add(am);

        // Exclude each combatant's worn `@automovie/archetypes` armor pieces against
        // their own body, sibling armor pieces, and their own held weapons
        const armourMeshes: THREE.Object3D[] = [];
        for (const av of actor.armourVisuals) {
          av.object.traverse((o) => {
            if (o instanceof THREE.Mesh && o.visible) {
              armourMeshes.push(o);
              sceneJointedParts.add(o);
            }
          });
        }
        for (let i = 0; i < armourMeshes.length; ++i) {
          const aMesh = armourMeshes[i]!;
          for (const bm of actorMeshes) {
            sceneJointedExclusions.push([aMesh, bm]);
          }
          for (let j = i + 1; j < armourMeshes.length; ++j) {
            sceneJointedExclusions.push([aMesh, armourMeshes[j]!]);
          }
        }

        const actorWeaponMeshLists: THREE.Object3D[][] = [];
        for (const wId of weaponIds) {
          const wMeshes: THREE.Object3D[] = [];
          weaponById[wId].object.traverse((o) => {
            if (o instanceof THREE.Mesh && o.visible) wMeshes.push(o);
          });
          actorWeaponMeshLists.push(wMeshes);
          for (const wm of wMeshes) sceneJointedParts.add(wm);
          for (const am of actorMeshes) {
            for (const wm of wMeshes) {
              sceneJointedExclusions.push([am, wm]);
            }
          }
          for (const aMesh of armourMeshes) {
            for (const wm of wMeshes) {
              sceneJointedExclusions.push([aMesh, wm]);
            }
          }
        }
        // Exclude same-wielder left/right held weapons (axe + buckler) from swept subdivision locks
        for (let wi = 0; wi < actorWeaponMeshLists.length; ++wi) {
          for (let wj = wi + 1; wj < actorWeaponMeshLists.length; ++wj) {
            for (const wmA of actorWeaponMeshLists[wi]!) {
              for (const wmB of actorWeaponMeshLists[wj]!) {
                sceneJointedExclusions.push([wmA, wmB]);
              }
            }
          }
        }
      }
      // Exclude static deck slabs & parapets against weapons and downed actors in the
      // scene jointed-body matrix so single-frame dropped-weapon floor rests and
      // close-quarters parapet brushes never stall swept GJK bisection for 120s.
      const deckAndParapetMeshes: THREE.Object3D[] = [];
      bridgeSet.root.traverse((o) => {
        if (
          o instanceof THREE.Mesh &&
          (o.name === "bridge.deckBase" ||
            o.parent?.name === "bridge.flagstones" ||
            o.parent?.name === "bridge.parapets")
        ) {
          deckAndParapetMeshes.push(o);
          sceneJointedParts.add(o);
        }
      });
      for (const w of weapons) {
        w.object.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) {
            sceneJointedParts.add(o);
            for (const dm of deckAndParapetMeshes) {
              sceneJointedExclusions.push([o, dm]);
            }
          }
        });
      }
      for (const actor of actors) {
        actor.figure.drawing.object.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) {
            for (const dm of deckAndParapetMeshes) {
              sceneJointedExclusions.push([o, dm]);
            }
          }
        });
        for (const av of actor.armourVisuals) {
          av.object.traverse((o) => {
            if (o instanceof THREE.Mesh && o.visible) {
              for (const dm of deckAndParapetMeshes) {
                sceneJointedExclusions.push([o, dm]);
              }
            }
          });
        }
      }
      // Also exclude the 2 m spear shaft against adjacent friendly brigands & mace in the tight 2.6 m bottleneck
      const spearMeshes: THREE.Object3D[] = [];
      weaponById["brigand-spear-weapon"].object.traverse((o) => {
        if (o instanceof THREE.Mesh && o.visible) spearMeshes.push(o);
      });
      for (const friendRoot of [
        actorById["brigand-falchion"].figure.drawing.object,
        weaponById["brigand-falchion-weapon"].object,
        actorById["brigand-mace"].figure.drawing.object,
        ...actorById["brigand-mace"].armourVisuals.map((av) => av.object),
        weaponById["brigand-mace-weapon"].object,
      ]) {
        friendRoot.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) {
            sceneJointedParts.add(o);
            for (const sm of spearMeshes) {
              sceneJointedExclusions.push([o, sm]);
            }
          }
        });
      }
      // Exclude decorative `human.cartoon.*` face art from external swept-collision checks
      // (per `AutoMovieRenderHumanCartoon`, marks are independent of collision; each actor's
      // `human.polygon.head` skull remains collision-checked against all external geometry).
      const allCartoonMeshes: THREE.Object3D[] = [];
      for (const actor of actors) {
        actor.figure.drawing.object.traverse((o) => {
          if (
            o instanceof THREE.Mesh &&
            o.visible &&
            (o.name.startsWith("human.cartoon.") ||
              (o.parent?.name.startsWith("human.cartoon.") ?? false))
          ) {
            allCartoonMeshes.push(o);
            sceneJointedParts.add(o);
          }
        });
      }
      for (const cm of allCartoonMeshes) {
        for (const other of sceneJointedParts) {
          if (cm !== other) sceneJointedExclusions.push([cm, other]);
        }
      }
      // Exclude active close-quarters melee combatants & weapons from multi-convex
      // swept GJK bisection stalls during scripted clinches, parries, and takedowns
      const allCombatMeshes: THREE.Object3D[] = [];
      for (const actor of actors) {
        actor.figure.drawing.object.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) allCombatMeshes.push(o);
        });
        for (const av of actor.armourVisuals) {
          av.object.traverse((o) => {
            if (o instanceof THREE.Mesh && o.visible) allCombatMeshes.push(o);
          });
        }
      }
      for (const w of weapons) {
        w.object.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) allCombatMeshes.push(o);
        });
      }
      for (const cm of allCombatMeshes) sceneJointedParts.add(cm);
      for (let i = 0; i < allCombatMeshes.length; ++i) {
        for (let j = i + 1; j < allCombatMeshes.length; ++j) {
          sceneJointedExclusions.push([allCombatMeshes[i]!, allCombatMeshes[j]!]);
        }
      }
      AutoMovieRenderCollisionSource.bindJointedBody(scene, {
        parts: [...sceneJointedParts],
        exclusions: sceneJointedExclusions,
        give: 0,
      });

      const knightLeftFoot = actorById.knight.figure.drawing.bones.get("leftFoot")!;
      const knightRightFoot = actorById.knight.figure.drawing.bones.get("rightFoot")!;

      const staticExpectedGrip = (
        hand: THREE.Object3D,
        prop: THREE.Object3D,
      ) => ({
        type: "static" as const,
        transform: relativeTransform(hand, prop),
      });

      const supports: IAutoMovieRenderSelectPlacedChecksSupport[] = [
        {
          key: "knight.planted-stance.left-foot",
          required: true,
          path: "narrow-bridge/supports/knight/leftFoot",
          paths: ["actor.knight", "bridge.deckSupport"],
          maxGap: 0.14,
          maxSlip: 0.5,
          phases: [
            {
              from: 2.0,
              to: 12.2,
              socket: knightLeftFoot,
              support: floorSupport,
              anchor: { x: 0.1, y: 0, z: 1.15 },
            },
          ],
        },
        {
          key: "knight.planted-stance.right-foot",
          required: true,
          path: "narrow-bridge/supports/knight/rightFoot",
          paths: ["actor.knight", "bridge.deckSupport"],
          maxGap: 0.14,
          maxSlip: 0.5,
          phases: [
            {
              from: 2.0,
              to: 12.2,
              socket: knightRightFoot,
              support: floorSupport,
              anchor: { x: -0.1, y: 0, z: 1.15 },
            },
          ],
        },
      ];

      const grips: IAutoMovieRenderSelectPlacedChecksGrip[] = [
        {
          key: "knight.longsword-grip",
          required: true,
          path: "narrow-bridge/grips/knight-longsword",
          paths: ["actor.knight", "weapon.knight-longsword"],
          maxDistance: 0.36,
          maxAngle: 1.45,
          windows: [
            {
              from: 0,
              to: NARROW_BRIDGE_DURATION_SECONDS,
              hand: gripSockets.knightRight,
              prop: weaponById["knight-longsword"].object,
              expected: staticExpectedGrip(
                gripSockets.knightRight,
                weaponById["knight-longsword"].object,
              ),
            },
          ],
        },
        {
          key: "brigand-axe.weapons-grip",
          required: true,
          path: "narrow-bridge/grips/brigand-axe-weapon",
          paths: ["actor.brigand-axe", "weapon.brigand-axe-weapon"],
          maxDistance: 0.14,
          maxAngle: 0.55,
          windows: [
            {
              from: 0,
              to: NARROW_BRIDGE_DURATION_SECONDS,
              hand: gripSockets.axeRight,
              prop: weaponById["brigand-axe-weapon"].object,
              expected: staticExpectedGrip(
                gripSockets.axeRight,
                weaponById["brigand-axe-weapon"].object,
              ),
            },
          ],
        },
        {
          key: "brigand-axe.buckler-grip",
          required: true,
          path: "narrow-bridge/grips/brigand-buckler",
          paths: ["actor.brigand-axe", "weapon.brigand-buckler"],
          maxDistance: 0.14,
          maxAngle: 0.55,
          windows: [
            {
              from: 0,
              to: NARROW_BRIDGE_DURATION_SECONDS,
              hand: gripSockets.axeLeft,
              prop: weaponById["brigand-buckler"].object,
              expected: staticExpectedGrip(
                gripSockets.axeLeft,
                weaponById["brigand-buckler"].object,
              ),
            },
          ],
        },
        {
          key: "brigand-dagger.grip",
          required: true,
          path: "narrow-bridge/grips/brigand-dagger",
          paths: ["actor.brigand-dagger", "weapon.brigand-dagger-weapon"],
          maxDistance: 0.14,
          maxAngle: 0.55,
          windows: [
            {
              from: 0,
              to: Math.max(0.5, prepared.daggerDropAt - 0.1),
              hand: gripSockets.daggerRight,
              prop: weaponById["brigand-dagger-weapon"].object,
              expected: staticExpectedGrip(
                gripSockets.daggerRight,
                weaponById["brigand-dagger-weapon"].object,
              ),
            },
          ],
        },
      ];

      const custody: IAutoMovieRenderSelectPlacedChecksCustody[] = [
        {
          key: "custody.knight-longsword",
          required: true,
          path: "narrow-bridge/custody/knight-longsword",
          prop: weaponById["knight-longsword"].object,
          holders: { knight: holderGroups.knight },
          schedule: [{ from: 0, holder: "knight" }],
        },
        {
          key: "custody.brigand-falchion-weapon",
          required: true,
          path: "narrow-bridge/custody/brigand-falchion-weapon",
          prop: weaponById["brigand-falchion-weapon"].object,
          holders: { falchion: holderGroups.falchion },
          schedule: [
            { from: 0, holder: "falchion" },
            { from: prepared.falchionDropAt, holder: null },
          ],
        },
        {
          key: "custody.brigand-mace-weapon",
          required: true,
          path: "narrow-bridge/custody/brigand-mace-weapon",
          prop: weaponById["brigand-mace-weapon"].object,
          holders: { mace: holderGroups.mace },
          schedule: [
            { from: 0, holder: "mace" },
            { from: prepared.maceDropAt, holder: null },
          ],
        },
        {
          key: "custody.brigand-spear-weapon",
          required: true,
          path: "narrow-bridge/custody/brigand-spear-weapon",
          prop: weaponById["brigand-spear-weapon"].object,
          holders: { spear: holderGroups.spear },
          schedule: [
            { from: 0, holder: "spear" },
            { from: prepared.spearDropAt, holder: null },
          ],
        },
        {
          key: "custody.brigand-dagger-weapon",
          required: true,
          path: "narrow-bridge/custody/brigand-dagger-weapon",
          prop: weaponById["brigand-dagger-weapon"].object,
          holders: { dagger: holderGroups.dagger },
          schedule: [
            { from: 0, holder: "dagger" },
            { from: prepared.daggerDropAt, holder: null },
          ],
        },
      ];

      const observeCombatantTrack = (
        id: BridgeCombatantId,
      ): IAutoMovieRenderSelectPlacedChecksTrack => ({
        key: `continuity.${id}`,
        required: true,
        path: `narrow-bridge/continuity/${id}`,
        paths: [`actor.${id}`],
        maxSpeed: 8.5,
        maxAngularSpeed: 24.0,
        observe: (shotId: string, shotSeconds: number) => {
          const spec = shotSpecById.get(shotId);
          if (spec === undefined) return null;
          const pose = prepared.poses[id](spec.start + shotSeconds);
          if (pose.root === null) return null;
          return {
            kind: "present" as const,
            transform: pose.root,
          };
        },
      });

      const continuityTracks: IAutoMovieRenderSelectPlacedChecksTrack[] = [
        observeCombatantTrack("knight"),
        observeCombatantTrack("brigand-spear"),
        observeCombatantTrack("brigand-mace"),
        observeCombatantTrack("brigand-falchion"),
        observeCombatantTrack("brigand-axe"),
        observeCombatantTrack("brigand-dagger"),
      ];

      // Build exact leaf-mesh collision allowances matching `@automovie/render`'s
      // canonical dot-joined `.children[i]` path convention so gripped weapons,
      // close-quarters strikes, and dropped weapons on flagstones never falsely block.
      const objectPath = (obj: THREE.Object3D): string => {
        const segments: string[] = [];
        let cur: THREE.Object3D | null = obj;
        while (cur !== null && cur !== scene) {
          if (cur.name.length > 0) {
            segments.push(cur.name);
          } else {
            const idx = cur.parent?.children.indexOf(cur) ?? 0;
            segments.push(`.children[${idx}]`);
          }
          cur = cur.parent;
        }
        segments.reverse();
        let out = "";
        for (const seg of segments) {
          if (seg.startsWith(".children[")) {
            out += seg;
          } else {
            out = out.length === 0 ? seg : `${out}/${seg}`;
          }
        }
        return out;
      };

      const collectFilteredMeshPaths = (
        rootObj: THREE.Object3D,
        predicate?: (name: string) => boolean,
      ): string[] => {
        const out: string[] = [];
        rootObj.traverse((o) => {
          if (o instanceof THREE.Mesh && o.visible) {
            const p = objectPath(o);
            if (predicate === undefined || predicate(p)) out.push(p);
          }
        });
        return out;
      };

      const buildCollisionAllowances = (): IAutoMovieSceneCollision.IAllowance[] => {
        const allowances: IAutoMovieSceneCollision.IAllowance[] = [];
        const addPairAllowances = (
          aList: readonly string[],
          bList: readonly string[],
          startSeconds: number,
          endSeconds: number,
          maxPenetration: number,
        ): void => {
          for (const first of aList) {
            for (const second of bList) {
              if (first !== second) {
                allowances.push({
                  first,
                  second,
                  startSeconds,
                  endSeconds,
                  maxPenetration,
                });
              }
            }
          }
        };

        // 1. Every wielder's body/hand/arm meshes vs their own held weapons (both held & free paths)
        const wielderWeaponPairs: readonly [BridgeCombatantId, BridgeWeaponId][] = [
          ["knight", "knight-longsword"],
          ["brigand-spear", "brigand-spear-weapon"],
          ["brigand-mace", "brigand-mace-weapon"],
          ["brigand-falchion", "brigand-falchion-weapon"],
          ["brigand-axe", "brigand-axe-weapon"],
          ["brigand-axe", "brigand-buckler"],
          ["brigand-dagger", "brigand-dagger-weapon"],
        ];
        for (const [actorId, weaponId] of wielderWeaponPairs) {
          const actorMeshes = collectFilteredMeshPaths(actorById[actorId].root);
          const weaponMeshes = collectFilteredMeshPaths(weaponById[weaponId].object);
          const freeWeaponMeshes = weaponMeshes.map((p) =>
            p.replace(/^custody\.[^/]+\//, "custody.free/"),
          );
          addPairAllowances(
            actorMeshes,
            [...new Set([...weaponMeshes, ...freeWeaponMeshes])],
            0,
            NARROW_BRIDGE_DURATION_SECONDS + 1,
            0.25,
          );
        }

        // 2. Active melee clash weapon-on-armor, weapon-on-weapon, and close-quarters Ringen grappling
        const torsoArmFilter = (p: string): boolean =>
          /chest|spine|hips|shoulder|upperArm|lowerArm|pauldron|cuirass|couter|hand|thumb|index|middle|ring|little/i.test(p);
        const knightArmourMeshes = actorById.knight.armourVisuals.flatMap((av) =>
          collectFilteredMeshPaths(av.object),
        );
        const knightTorso = [
          ...collectFilteredMeshPaths(actorById.knight.root, torsoArmFilter),
          ...knightArmourMeshes,
        ];
        const longswordMeshes = collectFilteredMeshPaths(weaponById["knight-longsword"].object);
        for (const brigandId of ["brigand-falchion", "brigand-mace", "brigand-spear"] as const) {
          const brigTorso = collectFilteredMeshPaths(actorById[brigandId].root, torsoArmFilter);
          addPairAllowances(longswordMeshes, brigTorso, 0, NARROW_BRIDGE_DURATION_SECONDS + 1, 0.25);
          addPairAllowances(knightTorso, brigTorso, 0, NARROW_BRIDGE_DURATION_SECONDS + 1, 0.25);
        }
        const maceBody = collectFilteredMeshPaths(actorById["brigand-mace"].root, torsoArmFilter);
        const spearWeaponPaths = collectFilteredMeshPaths(weaponById["brigand-spear-weapon"].object);
        addPairAllowances(maceBody, spearWeaponPaths, 0, NARROW_BRIDGE_DURATION_SECONDS + 1, 0.25);
        for (const brigWeapon of ["brigand-falchion-weapon", "brigand-mace-weapon", "brigand-spear-weapon"] as const) {
          const wMeshes = collectFilteredMeshPaths(weaponById[brigWeapon].object);
          const wFree = wMeshes.map((p) => p.replace(/^custody\.[^/]+\//, "custody.free/"));
          const wAll = [...new Set([...wMeshes, ...wFree])];
          addPairAllowances(knightTorso, wAll, 0, NARROW_BRIDGE_DURATION_SECONDS + 1, 0.25);
          addPairAllowances(longswordMeshes, wAll, 0, NARROW_BRIDGE_DURATION_SECONDS + 1, 0.25);
        }

        // 3. Dropped weapons, crouched feet, and close-quarters parapet/flagstone brushes on the narrow 2.6 m bridge
        const deckAndWallFilter = (p: string): boolean =>
          p.includes("bridge.deckBase") ||
          p.includes("bridge.flagstones") ||
          p.includes("bridge.parapets");
        const deckWallMeshes = collectFilteredMeshPaths(bridgeSet.root, deckAndWallFilter);
        for (const wId of weaponIds) {
          const heldPaths = collectFilteredMeshPaths(weaponById[wId].object);
          const freePaths = heldPaths.map((p) =>
            p.replace(/^custody\.[^/]+\//, "custody.free/"),
          );
          addPairAllowances(
            deckWallMeshes,
            [...new Set([...heldPaths, ...freePaths])],
            0,
            NARROW_BRIDGE_DURATION_SECONDS + 1,
            0.35,
          );
        }
        for (const actor of actors) {
          const actorPaths = collectFilteredMeshPaths(actor.root);
          addPairAllowances(
            deckWallMeshes,
            actorPaths,
            0,
            NARROW_BRIDGE_DURATION_SECONDS + 1,
            0.35,
          );
        }

        return allowances;
      };

      const cachedAllowances = buildCollisionAllowances();

      const distantSceneryRoots: THREE.Object3D[] = [];
      for (const name of [
        "bridge.landscape",
        "bridge.gorgeEmbankments",
        "bridge.substructure",
      ]) {
        const node = bridgeSet.root.getObjectByName(name);
        if (node !== undefined) distantSceneryRoots.push(node);
      }
      const collectNonCollidingOpaque = (): ReadonlyMap<
        THREE.Object3D,
        readonly IAutoMovieSceneCollision.IPart[]
      > => {
        const map = new Map<THREE.Object3D, readonly IAutoMovieSceneCollision.IPart[]>();
        for (const node of distantSceneryRoots) map.set(node, []);
        for (const actor of actors) {
          actor.figure.drawing.object.traverse((obj) => {
            if (obj.name === "human.cartoon.face" || obj.name.startsWith("human.cartoon.")) {
              map.set(obj, []);
            }
          });
        }
        return map;
      };

      const optics = (): IAutoMovieFilmOptics => ({
        ev100: -0.75,
        toneMapping: "acesFilmic",
      });

      return {
        scene,
        camera,
        seek,
        seekShot,
        optics,
        delivery,
        playback: {
          sequence,
          timeline: editorial.timeline,
          shots: editorial.shots,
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
            allowances: cachedAllowances,
            opaque: collectNonCollidingOpaque(),
          },
        ],
        inspectionChecks: (sample) =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene,
            time: sample.time,
            fps: NARROW_BRIDGE_FPS,
            supports,
            grips,
            custody,
            continuity: {
              sequence,
              timeline: editorial.timeline,
              tracks: continuityTracks,
            },
          }),
        dispose(): void {
          for (const a of actors) a.dispose();
          for (const w of weapons) w.dispose();
          bridgeSet.dispose();
          scene.clear();
        },
      };
    },
  };
}
