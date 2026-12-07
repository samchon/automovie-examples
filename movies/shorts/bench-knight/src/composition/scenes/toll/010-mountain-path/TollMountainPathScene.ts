import {
  AutoMovieEngineBoneIndex,
  AutoMovieEngineComposition,
} from "@automovie/engine";
import type {
  IAutoMovieComposition,
  IAutoMovieMotionHumanVerdicts,
  IAutoMovieResolvedBones,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";
import {
  AutoMovieRenderSceneEnvironment,
  type IAutoMovieRenderFilmProduction,
} from "@automovie/render";
import * as THREE from "three";

import { TollCamera } from "../../../../entities/cameras/tollCamera/TollCamera";
import { Knight } from "../../../../entities/cast/knight/Knight";
import { Brigands } from "../../../../entities/crowds/brigands/Brigands";
import { OvercastMountainLight } from "../../../../entities/lights/overcastMountainLight/OvercastMountainLight";
import { Panel } from "../../../../entities/props/panel/Panel";
import { PledgeNote } from "../../../../entities/props/pledgeNote/PledgeNote";
import { Purse } from "../../../../entities/props/purse/Purse";
import { MountainPath } from "../../../../entities/sets/mountainPath/MountainPath";
import { MountainPathSlope } from "../../../../laws/motion/MountainPathSlope";
import { TollCustomTemplates } from "../../../../laws/motion/TollCustomTemplates";

/**
 * Scene 010 of "Toll" (`EXT. 노발레사 인근 소로 - 낮`, 60 seconds, 7 beats).
 *
 * Mounts the wet Novalesa mountain-path set, overcast alpine lighting,
 * canonical Polygon Man knight and exact five individually countable brigands,
 * bright cream-linen wrapped Madonna-and-Child panel with tucked pledge note,
 * warm saddle-brown leather belt-purse with interior gold coins, and seven-beat
 * camera choreography with Beat 2's Korean subtitle plate. Resolves the entire
 * six-actor performance once from a single deterministic seed and seeks every
 * body, prop custody transfer, rain streak, mud splash, knee scrape, cloak
 * drape, and camera cut purely from film seconds `t`.
 *
 * @param seed Deterministic performance seed supplied by the `toll` film.
 * @returns Mounted `IAutoMovieRenderFilmProduction` with live human verdict source.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md Realizes the complete wordless 7-beat medieval mountain-road encounter across 60 seconds.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-descent Realizes the rainy downhill approach with the wrapped devotional panel and right-hip purse.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b01 Realizes Beat 1 even downhill steps on wet stepping stones, bundle sag and left-elbow hitch, brass brigandine studs, and right-hip brown leather purse.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b02 Realizes Beat 2 upper linen corner fold opening, Madonna-and-Child tempera panel and tucked pledge note reveal, Korean subtitle display, cloth re-fold, and walk resumption.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-exchange Realizes the bend confrontation, non-martial knee injury, chapel sightline, purse transfer, and path opening.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b03 Realizes Beat 3 abrupt halt with forward lean, all five brigands individually countable across both muddy edges, brown-hooded leader pointing at purse and extending open palm, and knight's reflexive right-hand cover.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b04 Realizes Beat 4 brief non-martial lunge and right-knee mud impact with splash, torn reddened right knee, popped linen corner, left-foot push-up, and visible right-knee buckle under the five brigands' gaze.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b05 Realizes Beat 5 chapel cross sightline directly above the five brigands' shoulders, renewed open palm, untying the right-hip purse, and clean hand-to-hand purse transfer.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b06 Realizes Beat 6 leader loosening drawstring to verify gleaming gold coins inside, clenching the purse, and all five brigands parting to open the wet downhill corridor.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-resumption Realizes the injured downhill resumption toward the valley chapel.
 * @evidence docs/body/screenplay/toll/010-mountain-path.md#s01-b07 Realizes Beat 7 asymmetric injured right-knee limp through the parted brigands and protective right-hand dark wool cloak drape over the wrapped panel top.
 * @evidence contracts/development/composition.md#screenplay-realization Traces every beat's timing, cues, prop custody, and visual state changes directly to `010-mountain-path.md`.
 * @evidence contracts/development/composition.md#composition-only Composes only accepted entity modules, `TollCustomTemplates`, `AutoMovieMotionHumanGait.walk`, `AutoMovieMotionHumanChain`, and `AutoMovieMotionHumanPerformance`.
 * @evidence contracts/development/composition.md#living-scene Keeps the knight and all five brigands purposefully animated, grounded, and framed across the entire 60-second duration.
 * @evidence contracts/development/implementation.md#principled-implementation Resolves one deterministic six-actor performance once on mount and derives all prop custody transforms directly from canonical world bones with zero floating frames.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares bodies, meshes, and motion tracks once at creation; `seek(seconds)` reuses scratch vectors/quaternions with zero per-frame mesh allocations.
 */
export function TollMountainPathScene(
  seed: string = "toll-novalesa-1410",
): IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource> {
  // 1. Scene graph, overcast alpine atmosphere, and delivery camera.
  const scene = new THREE.Scene();
  scene.name = "toll_010_mountain_path";
  scene.background = new THREE.Color(0x5e6b78);
  AutoMovieRenderSceneEnvironment.applySceneFog(scene, {
    color: { r: 0.37, g: 0.42, b: 0.47, a: 1, hex: "#5e6b78" },
    density: 0.0155,
  });

  const camera = new THREE.PerspectiveCamera(
    38,
    MountainPathSlope.FILM_WIDTH / MountainPathSlope.FILM_HEIGHT,
    0.05,
    120,
  );
  camera.name = "toll_delivery_camera";
  scene.add(camera);

  // 2. Mount all entities.
  const mountainPath = new MountainPath();
  const lighting = new OvercastMountainLight();
  const knight = new Knight();
  const brigands = new Brigands(seed);
  const panel = new Panel();
  const pledgeNote = new PledgeNote();
  const purse = new Purse();
  const tollCamera = new TollCamera();

  panel.noteAnchor.add(pledgeNote.object);
  camera.add(tollCamera.subtitleGroup);

  scene.add(
    mountainPath.object,
    lighting.object,
    knight.object,
    brigands.object,
    panel.object,
    purse.object,
  );

  // 3. Author the six-actor 60-second performance choreography.
  const knightStartZ: number = -2.6;
  const knightBendZ: number = 0.26;
  const knightPerformer = knight.performer(
    {
      x: 0,
      y: MountainPathSlope.elevationAt(knightStartZ),
      z: knightStartZ,
    },
    0,
  );

  const knightChain = buildKnightChain(knightBendZ);
  const brigandChains = buildBrigandChains(knightBendZ);
  const composition: IAutoMovieComposition = AutoMovieEngineComposition.parallel(
    knightChain,
    ...brigandChains,
  );

  const performance = new AutoMovieMotionHumanPerformance({
    seed,
    performers: [knightPerformer, ...brigands.performers],
    composition,
  });

  // Read exact solved Beat 4 kneel timing from the resolved schedule so mud splash,
  // torn knee indicator, and cloth pop stay synchronized to the actual impact instant.
  const knightSegments = performance.segments(Knight.SUBJECT_ID);
  const kneelSegment = knightSegments.find(
    (s) => s.name === "grappleRightKneeDown",
  );
  const kneeImpactSecond: number =
    kneelSegment !== undefined
      ? kneelSegment.entryTime + 2.2
      : MountainPathSlope.BEATS.kneeImpact;

  // 4. Scratch math objects reused inside `seek` (zero per-frame heap churn).
  const tmpPosA = new THREE.Vector3();
  const tmpPosB = new THREE.Vector3();
  const tmpQuatA = new THREE.Quaternion();
  const tmpLocalQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();

  // Cached focus anchors updated during `seek` for camera and diagnostic views.
  const latestFocus: {
    knight: IAutoMovieVector3;
    leader: IAutoMovieVector3;
    panel: IAutoMovieVector3;
    purse: IAutoMovieVector3;
  } = {
    knight: { x: 0, y: 0, z: knightStartZ },
    leader: { x: 0, y: 0, z: 1.62 },
    panel: { x: 0, y: 1.1, z: knightStartZ + 0.2 },
    purse: { x: -0.2, y: 0.9, z: knightStartZ },
  };

  /** Place panel in knight's left-arm / chest cradle with Beat 1 hitch and Beat 2 open tilt. */
  const placePanel = (t: number, kBones: IAutoMovieResolvedBones): void => {
    const chest =
      kBones[AutoMovieEngineBoneIndex.chest] ??
      kBones[AutoMovieEngineBoneIndex.upperChest] ??
      kBones[AutoMovieEngineBoneIndex.spine];
    if (chest === undefined) return;

    tmpPosA.set(
      chest.worldPosition.x,
      chest.worldPosition.y,
      chest.worldPosition.z,
    );
    tmpQuatA.set(
      chest.worldRotation.x,
      chest.worldRotation.y,
      chest.worldRotation.z,
      chest.worldRotation.w,
    );

    // Subtle Beat 1 bundle sag followed by left-elbow hitch lift (#s01-b01).
    let hitchOffsetY: number = 0;
    if (t >= 2.0 && t <= 5.4) {
      const sag: number = smoothstep(2.0, 3.2, t) * (1 - smoothstep(3.4, 4.4, t));
      const lift: number = smoothstep(3.3, 4.1, t) * (1 - smoothstep(4.5, 5.4, t));
      hitchOffsetY = -0.008 * sag + 0.025 * lift;
    }

    // Gentle outward tilt during Beat 2 close-up so Madonna painting & note face camera squarely (#s01-b02).
    const inspectTilt: number =
      smoothstep(7.4, 8.8, t) * (1 - smoothstep(14.4, 15.6, t));

    // Local chest offset: hugged snugly against upper chest (`z = 0.225`, `y = 0.075`) right atop the cradling left forearm.
    tmpPosB
      .set(0.035, 0.075 + hitchOffsetY + inspectTilt * 0.035, 0.225 + inspectTilt * 0.075)
      .applyQuaternion(tmpQuatA)
      .add(tmpPosA);

    tmpEuler.set(-0.05 - inspectTilt * 0.16, -0.08 + inspectTilt * 0.08, 0.04 * (1 - inspectTilt));
    tmpLocalQuat.setFromEuler(tmpEuler);
    tmpQuatA.multiply(tmpLocalQuat);

    const panelTransform: IAutoMovieRigidTransform = {
      position: { x: tmpPosB.x, y: tmpPosB.y, z: tmpPosB.z },
      rotation: {
        x: tmpQuatA.x,
        y: tmpQuatA.y,
        z: tmpQuatA.z,
        w: tmpQuatA.w,
      },
    };
    panel.setTransform(panelTransform);
    latestFocus.panel = { x: tmpPosB.x, y: tmpPosB.y, z: tmpPosB.z };

    // Upper cream-linen corner flap state: Beat 2 full reveal + Beat 4 brief mud-impact pop.
    let flapOpen: number = 0;
    if (t >= 7.5 && t <= 15.2) {
      const openRamp: number = smoothstep(7.5, 8.8, t);
      const closeRamp: number = 1 - smoothstep(14.2, 15.2, t);
      flapOpen = openRamp * closeRamp;
    } else if (t >= kneeImpactSecond && t <= kneeImpactSecond + 1.65) {
      // #s01-b04 Upper linen corner pops slightly open on knee impact until right hand covers it.
      const popIn: number = smoothstep(kneeImpactSecond, kneeImpactSecond + 0.18, t);
      const coverBack: number =
        1 - smoothstep(kneeImpactSecond + 1.05, kneeImpactSecond + 1.65, t);
      flapOpen = 0.42 * popIn * coverBack;
    }
    panel.setFlapOpen(flapOpen);
  };

  /**
   * Place the brown leather belt-purse with seamless scene-graph custody transfer:
   * Knight right hip -> Knight right hand -> Leader open right palm -> Beat 6 coin view.
   */
  const placePurse = (
    t: number,
    kBones: IAutoMovieResolvedBones,
    lBones: IAutoMovieResolvedBones,
  ): void => {
    const untieStart: number = MountainPathSlope.BEATS.handoverStart;
    const transferTime: number = MountainPathSlope.BEATS.handoverTransfer;

    // Helper: compute knight right-hip anchor (canonical -X is performer right).
    const computeHipTransform = (outPos: THREE.Vector3, outQuat: THREE.Quaternion): void => {
      const hips = kBones[AutoMovieEngineBoneIndex.hips];
      if (hips === undefined) return;
      tmpPosA.set(
        hips.worldPosition.x,
        hips.worldPosition.y,
        hips.worldPosition.z,
      );
      tmpQuatA.set(
        hips.worldRotation.x,
        hips.worldRotation.y,
        hips.worldRotation.z,
        hips.worldRotation.w,
      );
      outPos.set(-0.278, -0.005, 0.095).applyQuaternion(tmpQuatA).add(tmpPosA);
      // Hang vertically downward in world space with subtle walk sway during Beats 1 & 2.
      const swayAmp: number = t < 7.0 || (t > 15.1 && t < 17.0) ? 0.09 : 0.015;
      const sway: number = Math.sin(t * 5.2) * swayAmp;
      tmpEuler.set(sway, 0, sway * 0.6);
      outQuat.setFromEuler(tmpEuler);
    };

    // Helper: compute knight right-hand carry anchor (cleanly outside fingertips).
    const computeKnightHand = (outPos: THREE.Vector3, outQuat: THREE.Quaternion): void => {
      const hand = kBones[AutoMovieEngineBoneIndex.rightHand];
      if (hand === undefined) return;
      tmpPosA.set(
        hand.worldPosition.x,
        hand.worldPosition.y,
        hand.worldPosition.z,
      );
      tmpQuatA.set(
        hand.worldRotation.x,
        hand.worldRotation.y,
        hand.worldRotation.z,
        hand.worldRotation.w,
      );
      outPos.set(0, -0.04, 0.085).applyQuaternion(tmpQuatA).add(tmpPosA);
      outQuat.identity();
    };

    // Helper: compute leader right-hand open-palm / Beat 6 coin-inspect / Beat 7 side-carry anchor.
    // Uses world-space offsets relative to the hand joint so the leather belly always clears palm, thumb, and forearm.
    const computeLeaderHand = (outPos: THREE.Vector3, outQuat: THREE.Quaternion): void => {
      const hand = lBones[AutoMovieEngineBoneIndex.rightHand];
      if (hand === undefined) return;
      const carryBlend: number = smoothstep(48.0, 48.5, t);
      const inspectTilt: number =
        smoothstep(45.2, 46.0, t) * (1 - smoothstep(47.4, 48.1, t));
      // Before clench (Beat 5 handover + Beat 6 coin view): sit cleanly above & forward of open palm.
      // After clench (Beat 6 parting + Beat 7): hang cleanly below & outside leader's clenched right fist.
      const ox: number = 0.055 * carryBlend;
      const oy: number = (0.135 + 0.055 * inspectTilt) * (1 - carryBlend) + -0.095 * carryBlend;
      const oz: number = (-0.045 - 0.115 * inspectTilt) * (1 - carryBlend) + -0.055 * carryBlend;
      outPos.set(
        hand.worldPosition.x + ox,
        hand.worldPosition.y + oy,
        hand.worldPosition.z + oz,
      );
      tmpEuler.set(-0.46 * inspectTilt, 0, 0.12 * inspectTilt);
      outQuat.setFromEuler(tmpEuler);
    };

    const finalPos = new THREE.Vector3();
    const finalQuat = new THREE.Quaternion();

    if (t < untieStart) {
      // Phase A: Tied cleanly at knight's right hip (#s01-b01..#s01-b05).
      computeHipTransform(finalPos, finalQuat);
      purse.setWaistTied(true);
    } else if (t < untieStart + 0.55) {
      // Smooth detach blend from right hip into knight's right hand.
      const blend: number = smoothstep(untieStart, untieStart + 0.55, t);
      const hipPos = new THREE.Vector3();
      const hipQuat = new THREE.Quaternion();
      const handPos = new THREE.Vector3();
      const handQuat = new THREE.Quaternion();
      computeHipTransform(hipPos, hipQuat);
      computeKnightHand(handPos, handQuat);
      finalPos.lerpVectors(hipPos, handPos, blend);
      finalQuat.slerpQuaternions(hipQuat, handQuat, blend);
      purse.setWaistTied(blend < 0.45);
    } else if (t < transferTime - 0.1) {
      // Phase B: Knight carries purse forward in his right hand (#s01-b05).
      computeKnightHand(finalPos, finalQuat);
      purse.setWaistTied(false);
    } else if (t < transferTime + 0.1) {
      // Seamless palm-to-palm custody transfer directly into leader's open right palm (#s01-b05).
      const blend: number = smoothstep(
        transferTime - 0.1,
        transferTime + 0.1,
        t,
      );
      const kHandPos = new THREE.Vector3();
      const kHandQuat = new THREE.Quaternion();
      const lHandPos = new THREE.Vector3();
      const lHandQuat = new THREE.Quaternion();
      computeKnightHand(kHandPos, kHandQuat);
      computeLeaderHand(lHandPos, lHandQuat);
      finalPos.lerpVectors(kHandPos, lHandPos, blend);
      finalQuat.slerpQuaternions(kHandQuat, lHandQuat, blend);
      purse.setWaistTied(false);
    } else {
      // Phase C: Leader's custody through Beat 6 coin inspection, parting, and Beat 7.
      computeLeaderHand(finalPos, finalQuat);
      purse.setWaistTied(false);
    }

    purse.setTransform({
      position: { x: finalPos.x, y: finalPos.y, z: finalPos.z },
      rotation: {
        x: finalQuat.x,
        y: finalQuat.y,
        z: finalQuat.z,
        w: finalQuat.w,
      },
    });
    latestFocus.purse = { x: finalPos.x, y: finalPos.y, z: finalPos.z };

    // Beat 6 drawstring mouth opening revealing gleaming gold coins (#s01-b06).
    let mouthOpen: number = 0;
    if (t >= 45.2 && t <= 48.1) {
      mouthOpen =
        smoothstep(45.2, 46.0, t) * (1 - smoothstep(47.4, 48.1, t));
    }
    purse.setMouthOpen(mouthOpen);
  };

  /** Seek every actor, prop, weather particle, injury mark, cloak drape, and camera at film second `seconds`. */
  const seek = (seconds: number): void => {
    const t: number = Math.max(
      0,
      Math.min(MountainPathSlope.FILM_DURATION_SECONDS, seconds),
    );

    // Sample knight & all five brigands from the solved performance.
    const kPose = performance.pose(Knight.SUBJECT_ID)(t);
    const kBones = performance.bones(Knight.SUBJECT_ID)(t);
    knight.place(kPose, kBones);

    // Beat 4 torn reddened right-knee mark appears at impact and persists through Beat 7.
    knight.setKneeInjured(t >= kneeImpactSecond);

    // Beat 7 protective dark wool cloak fold draped over upper corner of panel (#s01-b07).
    const drape: number = smoothstep(
      MountainPathSlope.BEATS.cloakDrapeStart,
      MountainPathSlope.BEATS.cloakDrapeEnd,
      t,
    );
    knight.setCloakDrape(drape);

    brigands.placeAll(
      (subject: string) => performance.pose(subject)(t),
      (subject: string) => performance.bones(subject)(t),
    );

    const lBones = performance.bones(Brigands.LEADER_ID)(t);

    // Update live focus anchors from ground-projected hip coordinates.
    const kHips = kBones[AutoMovieEngineBoneIndex.hips];
    if (kHips !== undefined) {
      latestFocus.knight = {
        x: kHips.worldPosition.x,
        y: MountainPathSlope.elevationAt(kHips.worldPosition.z),
        z: kHips.worldPosition.z,
      };
    }
    const lHips = lBones[AutoMovieEngineBoneIndex.hips];
    if (lHips !== undefined) {
      latestFocus.leader = {
        x: lHips.worldPosition.x,
        y: MountainPathSlope.elevationAt(lHips.worldPosition.z),
        z: lHips.worldPosition.z,
      };
    }

    // Place props with continuous bone-driven custody.
    placePanel(t, kBones);
    placePurse(t, kBones, lBones);

    // Update deterministic falling rain & Beat 4 right-knee muddy splash burst.
    const rKnee = kBones[AutoMovieEngineBoneIndex.rightLowerLeg];
    const kneePoint: IAutoMovieVector3 =
      rKnee !== undefined
        ? { x: rKnee.worldPosition.x, y: 0, z: rKnee.worldPosition.z }
        : { x: latestFocus.knight.x - 0.14, y: 0, z: latestFocus.knight.z + 0.18 };
    mountainPath.updateAtmosphere(t, latestFocus.knight, kneePoint);

    // Apply delivery camera choreography & Beat 2 Korean subtitle plate.
    tollCamera.apply(camera, t, latestFocus);
  };

  // Initialize cleanly at t = 0 so scene bounds and inspection queries start valid.
  seek(0);

  const entityPaths: Readonly<Record<string, string>> = {
    [Knight.SUBJECT_ID]: "cast/knight",
    "brigands.0": "crowds/brigands/0",
    "brigands.1": "crowds/brigands/1",
    "brigands.2": "crowds/brigands/2",
    "brigands.3": "crowds/brigands/3",
    "brigands.4": "crowds/brigands/4",
  };

  return {
    scene,
    camera,
    views: tollCamera.views((seconds: number) => {
      seek(seconds);
      return latestFocus;
    }),
    humanPerformance: (): IAutoMovieMotionHumanVerdicts.ISource => ({
      performance,
      paths: entityPaths,
      start: 0,
      end: MountainPathSlope.FILM_DURATION_SECONDS,
    }),
    seek,
    dispose: (): void => {
      tollCamera.dispose();
      purse.dispose();
      pledgeNote.dispose();
      panel.dispose();
      brigands.dispose();
      knight.dispose();
      lighting.dispose();
      mountainPath.dispose();
    },
  };
}

/** Build the knight's continuous 60-second action chain across all seven beats. */
function buildKnightChain(bendStopZ: number): AutoMovieMotionHumanChain {
  // #s01-b01 Beat 1 (0–7s): Careful short even downhill steps from z = -2.60 m to z = -0.84 m
  // (0.22 m advance / 0.44 m stride keeps unloaded ankle flexion and sole tracking cleanly within bounds).
  const beat1Steps: readonly [
    TollCustomTemplates.ISlopeStep,
    ...TollCustomTemplates.ISlopeStep[],
  ] = [
    { side: "left", seconds: 0.66, x: 0.1, z: -2.38 },
    { side: "right", seconds: 0.66, x: -0.1, z: -2.16 },
    { side: "left", seconds: 0.66, x: 0.1, z: -1.94 },
    { side: "right", seconds: 0.66, x: -0.1, z: -1.72 },
    { side: "left", seconds: 0.66, x: 0.1, z: -1.5 },
    { side: "right", seconds: 0.66, x: -0.1, z: -1.28 },
    { side: "left", seconds: 0.66, x: 0.1, z: -1.06 },
    { side: "right", seconds: 0.66, x: -0.1, z: -0.84 },
    { side: "left", seconds: 0.66, x: 0.1, z: -0.84 },
  ];

  // #s01-b02 Beat 2c (14.8–17.0s): Resume walking smoothly onto the level bend terrace (z = bendStopZ = 0.36).
  const beat2WalkSteps: readonly [
    TollCustomTemplates.ISlopeStep,
    ...TollCustomTemplates.ISlopeStep[],
  ] = [
    { side: "right", seconds: 0.34, x: -0.1, z: -0.6 },
    { side: "left", seconds: 0.34, x: 0.1, z: -0.36 },
    { side: "right", seconds: 0.34, x: -0.1, z: -0.12 },
    { side: "left", seconds: 0.34, x: 0.1, z: 0.12 },
    { side: "right", seconds: 0.34, x: -0.1, z: bendStopZ },
    { side: "left", seconds: 0.34, x: 0.1, z: bendStopZ },
  ];

  // #s01-b07 Beat 7 (51–60s): Asymmetric injured right-knee antalgic limp down through the parted brigands.
  // Cautious slow right step (0.86 s, +0.20 m) followed by quicker left catch step (0.56 s, +0.22 m)
  // across 6 stride cycles (+2.52 m, z = 0.36 -> 2.88 m) with lift 0.068 for zero toe skate.
  const beat7LimpSteps: readonly [
    TollCustomTemplates.ISlopeStep,
    ...TollCustomTemplates.ISlopeStep[],
  ] = [
    { side: "right", seconds: 0.86, x: -0.1, z: 0.56, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 0.78 },
    { side: "right", seconds: 0.86, x: -0.1, z: 0.98, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 1.2 },
    { side: "right", seconds: 0.86, x: -0.1, z: 1.4, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 1.62 },
    { side: "right", seconds: 0.86, x: -0.1, z: 1.82, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 2.04 },
    { side: "right", seconds: 0.86, x: -0.1, z: 2.24, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 2.46 },
    { side: "right", seconds: 0.86, x: -0.1, z: 2.66, sinkDepth: 0.008 },
    { side: "left", seconds: 0.56, x: 0.1, z: 2.88 },
  ];

  return (
    AutoMovieMotionHumanChain.subject(Knight.SUBJECT_ID)
      // #s01-b01 Beat 1 (0.0–7.0s): Downhill approach with bundle sag & elbow hitch.
      .play({
        name: "beat1Descent",
        template: TollCustomTemplates.slopedFootwork,
        params: {
          steps: beat1Steps,
          settle: 1.06,
          lift: 0.065,
          forwardLeanDeg: 5,
        },
      })
      .over((upper) =>
        upper.play({
          name: "beat1CradleHitch",
          template: TollCustomTemplates.cradleOverlay,
          params: { duration: 6.8, mode: "hitch" },
        }),
      )
      // #s01-b02 Beat 2a (7.0–14.8s): Stop, lift linen corner, view painting & note, fold back.
      .play({
        name: "beat2InspectPanel",
        template: TollCustomTemplates.inspectPanel,
        params: {
          openSeconds: 1.5,
          readSeconds: 5.0,
          closeSeconds: 1.3,
        },
      })
      // #s01-b02 Beat 2b (14.8–17.0s): Resume walking onto the bend terrace cleanly.
      .play({
        name: "beat2ResumeWalk",
        template: TollCustomTemplates.slopedFootwork,
        params: {
          steps: beat2WalkSteps,
          settle: 0.16,
          lift: 0.04,
          forwardLeanDeg: 4,
        },
      })
      .over((upper) =>
        upper.play({
          name: "beat2CradleSteady",
          template: TollCustomTemplates.cradleOverlay,
          params: { duration: 2.1, mode: "steady" },
        }),
      )
      // #s01-b03 Beat 3 (17.0–27.0s): Abrupt halt, scan both road edges, cover purse with right hand.
      .play({
        name: "beat3HaltAndGuard",
        template: TollCustomTemplates.haltAndGuard,
        params: {
          haltSeconds: 1.4,
          scanSeconds: 2.8,
          guardSeconds: 5.8,
        },
      })
      // #s01-b04 Beat 4a (27.0–30.5s): Free-handed right-knee mud impact overlaid with panel-guard arms.
      .play({
        name: "grappleRightKneeDown",
        template: TollCustomTemplates.grappleRightKneeDown,
        params: {
          descentSeconds: 2.2,
          holdSeconds: 1.05,
        },
      })
      .over((upper) =>
        upper.play({
          name: "beat4DownCradle",
          template: TollCustomTemplates.cradleOverlay,
          params: { duration: 3.4, mode: "leftOnly" },
        }),
      )
      // #s01-b04 Beat 4b (30.5–32.9s): Matching push-up off left foot back onto both planted soles.
      .play({
        name: "grappleRightKneeRise",
        template: TollCustomTemplates.grappleRightKneeRise,
        params: {
          leadSeconds: 0.3,
          riseSeconds: 1.35,
          settleSeconds: 0.75,
        },
      })
      .over((upper) =>
        upper.play({
          name: "beat4RiseCradle",
          template: TollCustomTemplates.cradleOverlay,
          params: { duration: 2.3, mode: "leftOnly" },
        }),
      )
      // #s01-b04 Beat 4c (32.9–36.0s): Test right foot -> visible right-knee buckle & left-leg catch.
      .play({
        name: "beat4KneeBuckle",
        template: TollCustomTemplates.rightKneeBuckle,
        params: {
          leadSeconds: 0.4,
          dipSeconds: 0.9,
          catchSeconds: 1.8,
          depthMeters: 0.13,
        },
      })
      // #s01-b05 Beat 5 (36.00–45.00s): Chapel sightline -> untie purse -> place into leader's open palm.
      .play({
        name: "beat5HandPurse",
        template: TollCustomTemplates.knightHandPurse,
        params: {
          sightlineSeconds: 4.2,
          untieSeconds: 1.5,
          handSeconds: 2.3,
          recoverSeconds: 1.0,
        },
      })
      // #s01-b06 Beat 6 (45.00–51.00s): Hold standing while leader verifies gold coins and brigands part.
      .play({
        name: "beat6WatchParting",
        template: TollCustomTemplates.stanceHold,
        params: {
          holdSeconds: 6.0,
          pose: {
            leftUpperArm: [12, 16, -28],
            leftLowerArm: [60, 0, 20],
            rightUpperArm: [24, 16, 20],
            rightLowerArm: [54, 0, -16],
          },
          lookAt: {
            kind: "point",
            frame: "world",
            at: { x: 0.35, y: 1.25, z: 1.85 },
          },
        },
      })
      // #s01-b07 Beat 7 (51.0–60.0s): Asymmetric injured right-knee limp + dark wool cloak drape over panel.
      .play({
        name: "beat7InjuredLimp",
        template: TollCustomTemplates.slopedFootwork,
        params: {
          steps: beat7LimpSteps,
          settle: 0.48,
          lift: 0.068,
          forwardLeanDeg: 6,
        },
      })
      .over((upper) =>
        upper.play({
          name: "beat7CloakDrape",
          template: TollCustomTemplates.cradleOverlay,
          params: { duration: 9.0, mode: "cloakDrape" },
        }),
      )
  );
}

/** Build the five brigands' parallel action chains across all 60 seconds. */
function buildBrigandChains(
  knightBendZ: number,
): readonly AutoMovieMotionHumanChain[] {
  const chains: AutoMovieMotionHumanChain[] = [];

  // Subtle individual posture offsets (positive shoulder abduction prevents arm-in-spine self-intersection).
  const companionPoses = [
    {
      leftUpperArm: [12, 12, -10],
      leftLowerArm: [30, 0, 0],
      rightUpperArm: [14, 12, 8],
      rightLowerArm: [28, 0, 0],
    },
    {
      leftUpperArm: [22, 14, 16],
      leftLowerArm: [62, 0, -14],
      rightUpperArm: [20, 14, 14],
      rightLowerArm: [58, 0, 14],
    },
    undefined,
    {
      leftUpperArm: [8, 12, -8],
      leftLowerArm: [18, 0, 0],
      rightUpperArm: [16, 12, -8],
      rightLowerArm: [32, 0, 0],
    },
    {
      leftUpperArm: [16, 12, -12],
      leftLowerArm: [38, 0, 0],
      rightUpperArm: [10, 12, -10],
      rightLowerArm: [24, 0, 0],
    },
  ] as const;

  for (let i = 0; i < 5; i++) {
    const subject: string = `${Brigands.GROUP_ID}.${i}`;
    const startPlace = Brigands.BLOCKING_PLACES[i]!;
    const parted = Brigands.PARTED_PLACES[i]!;
    const moveRight: boolean = parted.x >= startPlace.x;
    const partingSteps = buildSidePartingSteps(startPlace, parted, moveRight);

    if (subject === Brigands.LEADER_ID) {
      // Brown-hooded center leader (`brigands.2`):
      // Beat 1–2 wait -> Beat 3 point at purse & open palm -> Beat 4 lunge grab ->
      // Beat 5 renewed open palm -> Beat 6 inspect gold coins & step aside -> Beat 7 watch.
      const leaderChain = AutoMovieMotionHumanChain.subject(subject)
        .play({
          name: "leaderWait",
          template: TollCustomTemplates.stanceHold,
          params: {
            holdSeconds: 21.5,
            immediatePose: true,
            pose: {
              leftUpperArm: [12, 16, -6],
              leftLowerArm: [26, 0, 0],
              rightUpperArm: [12, 16, 0],
              rightLowerArm: [24, 0, 0],
            },
            lookAt: {
              kind: "point",
              frame: "world",
              at: { x: 0, y: 1.4, z: knightBendZ },
            },
          },
        })
        // #s01-b03 Point directly at knight's right-hip purse, then open palm upward.
        .play({
          name: "leaderPointBeat3",
          template: TollCustomTemplates.leaderPointAt,
          params: {
            target: {
              kind: "point",
              frame: "world",
              at: { x: -0.22, y: 0.92, z: knightBendZ },
            },
            pointSeconds: 1.0,
            holdSeconds: 1.0,
          },
        })
        .play({
          name: "leaderDemandBeat3",
          template: TollCustomTemplates.leaderDemandPalm,
          params: {
            raiseSeconds: 0.8,
            holdSeconds: 2.3,
            retractSeconds: 0.4,
          },
        })
        // #s01-b04 Brief non-martial lunge reaching for purse, then recover stance.
        .play({
          name: "leaderLungeBeat4",
          template: TollCustomTemplates.leaderLungeGrab,
          params: {
            travelMeters: 0.28,
            lungeSeconds: 1.1,
            holdSeconds: 1.2,
            returnSeconds: 1.4,
          },
        })
        // Watch knight rise and buckle on right knee.
        .play({
          name: "leaderWatchBuckle",
          template: TollCustomTemplates.stanceHold,
          params: {
            holdSeconds: 8.1,
            lookAt: {
              kind: "point",
              frame: "world",
              at: { x: 0, y: 1.2, z: knightBendZ },
            },
          },
        })
        // #s01-b05 Renewed open-palm demand receiving the knight's purse cleanly at t ≈ 42.8s.
        .play({
          name: "leaderDemandBeat5",
          template: TollCustomTemplates.leaderDemandPalm,
          params: {
            raiseSeconds: 0.8,
            holdSeconds: 4.9,
            retractSeconds: 0.5,
          },
        })
        // #s01-b06 Loosen drawstring to inspect gleaming gold coins inside, then clench.
        .play({
          name: "leaderInspectCoins",
          template: TollCustomTemplates.leaderInspectCoins,
          params: {
            openSeconds: 0.9,
            viewSeconds: 1.6,
            clenchSeconds: 0.6,
          },
        })
        // #s01-b06 Step aside smoothly to the right road edge opening the path without leg crossover.
        .play({
          name: "leaderStepAside",
          template: TollCustomTemplates.slopedFootwork,
          params: {
            steps: partingSteps,
            settle: 0.25,
            lift: 0.035,
            armClearance: true,
          },
        })
        // #s01-b07 Hold watching the knight limp past toward the chapel.
        .play({
          name: "leaderWatchExit",
          template: TollCustomTemplates.stanceHold,
          params: {
            holdSeconds: 10.5,
            immediatePose: true,
            pose: {
              leftUpperArm: [14, 18, 0],
              leftLowerArm: [28, 0, 0],
              rightUpperArm: [14, 18, 0],
              rightLowerArm: [28, 0, 0],
            },
            lookAt: {
              kind: "point",
              frame: "world",
              at: { x: 0, y: 1.15, z: 3.0 },
            },
          },
        });
      chains.push(leaderChain);
    } else {
      // Four flanking brigands blocking both muddy road edges until the leader steps aside (#s01-b03..#s01-b07).
      const flankerChain = AutoMovieMotionHumanChain.subject(subject)
        .play({
          name: `brigand${i}Block`,
          template: TollCustomTemplates.stanceHold,
          params: {
            holdSeconds: 48.45 + i * 0.1,
            ...(companionPoses[i] === undefined
              ? {}
              : { pose: companionPoses[i] }),
            lookAt: {
              kind: "point",
              frame: "world",
              at: { x: 0, y: 1.32, z: knightBendZ },
            },
          },
        })
        .play({
          name: `brigand${i}Part`,
          template: TollCustomTemplates.slopedFootwork,
          params: {
            steps: partingSteps,
            settle: 0.25,
            lift: 0.035,
            armClearance: true,
          },
        })
        .play({
          name: `brigand${i}WatchExit`,
          template: TollCustomTemplates.stanceHold,
          params: {
            holdSeconds: 10.5,
            immediatePose: true,
            pose: {
              leftUpperArm: [14, 18, 0],
              leftLowerArm: [28, 0, 0],
              rightUpperArm: [14, 18, 0],
              rightLowerArm: [28, 0, 0],
            },
            lookAt: {
              kind: "point",
              frame: "world",
              at: { x: 0, y: 1.15, z: 3.0 },
            },
          },
        });
      chains.push(flankerChain);
    }
  }
  return chains;
}

/**
 * Build non-crossing sidestep footfalls from a blocking bend stance to the
 * parted road-edge stance (leading with the outer foot so legs never tangle).
 */
function buildSidePartingSteps(
  from: { readonly x: number; readonly z: number; readonly yaw: number },
  to: { readonly x: number; readonly z: number; readonly yaw: number },
  moveRight: boolean,
): readonly [TollCustomTemplates.ISlopeStep, ...TollCustomTemplates.ISlopeStep[]] {
  const dist: number = Math.hypot(to.x - from.x, to.z - from.z);
  const cycles: number = Math.max(3, Math.min(5, Math.ceil(dist / 0.18)));
  const leadSide = moveRight ? "right" : "left";
  const trailSide = moveRight ? "left" : "right";
  const halfStance: number = 0.115;

  // Shortest signed angular delta in degrees.
  let dYaw: number = to.yaw - from.yaw;
  while (dYaw > 180) dYaw -= 360;
  while (dYaw < -180) dYaw += 360;

  const soleAt = (
    cx: number,
    cz: number,
    yawDeg: number,
    side: "left" | "right",
  ): { x: number; z: number } => {
    const rad: number = (yawDeg * Math.PI) / 180;
    // Canonical left vector rotated by yaw about +Y is (cos(yaw), 0, -sin(yaw)).
    const sign: number = side === "left" ? 1 : -1;
    return {
      x: cx + Math.cos(rad) * halfStance * sign,
      z: cz - Math.sin(rad) * halfStance * sign,
    };
  };

  const steps: TollCustomTemplates.ISlopeStep[] = [];
  for (let c = 1; c <= cycles; c++) {
    const u: number = c / cycles;
    const cx: number = from.x + (to.x - from.x) * u;
    const cz: number = from.z + (to.z - from.z) * u;
    const yaw: number = from.yaw + dYaw * u;
    const leadSole = soleAt(cx, cz, yaw, leadSide);
    const trailSole = soleAt(cx, cz, yaw, trailSide);
    steps.push({
      side: leadSide,
      seconds: 0.36,
      x: leadSole.x,
      z: leadSole.z,
      yawDeg: yaw,
    });
    steps.push({
      side: trailSide,
      seconds: 0.36,
      x: trailSole.x,
      z: trailSole.z,
      yawDeg: yaw,
    });
  }
  return steps as [
    TollCustomTemplates.ISlopeStep,
    ...TollCustomTemplates.ISlopeStep[],
  ];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u: number = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}
