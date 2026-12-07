import { AutoMovieEngineEditorial } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieCut,
  IAutoMovieDeliveryContentAudit,
  IAutoMovieFilmOptics,
  IAutoMovieMotionHumanVerdicts,
  IAutoMoviePlaybackTimeline,
  IAutoMovieRigidTransform,
  IAutoMovieShot,
} from "@automovie/interface";
import {
  type IAutoMovieRenderDrawView,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderObservePlacedSceneCheck,
  type IAutoMovieRenderSelectPlacedChecksGrip,
  type IAutoMovieRenderSelectPlacedChecksSupport,
  type IAutoMovieRenderSelectPlacedChecksTrack,
  AutoMovieRenderInspection,
} from "@automovie/render";
import * as THREE from "three";

import {
  type IBoxCustodyEntry,
  type ICameraShotSpec,
  type IHogwartsLibraryScene,
  createHogwartsLibraryScene,
} from "../scenes/night-margin/hogwartsLibraryScene";

const FILM_FPS: number = 30;
const FILM_WIDTH: number = 1280;
const FILM_HEIGHT: number = 720;

/**
 * Assemble the 60-second silent 3D polygon-man film `night-margin` (〈밤의 여백〉)
 * from the prepared Hogwarts Library scene.
 *
 * @returns Registered `IAutoMovieRenderFilm` for Viewer playback, capture and
 *   final MP4 delivery.
 *
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md Plays the complete 6-beat Hogwarts Library screenplay (`#s01-b01` through `#s01-b06`) in order across 9 composed camera shots over 60 seconds at 30 fps.
 * @evidence contracts/development/films.md#scene-order Plays the single screenplay scene `010-hogwarts-library.md` in exact narrative beat order with hard cuts recorded on the admitted `playback` editorial sequence and no unauthorized omissions.
 * @evidence contracts/development/films.md#delivery-profile Sets `width: 1280`, `height: 720`, `fps: 30` and `durationSeconds: 60` (1800 exact frames) for silent 3D delivery (`delivery.audio.required: false`) with an explicit frozen-detector allowance for the calm 6-second closing two-shot linger (`54s..60s`).
 * @evidence contracts/development/films.md#camera-response Applies a single consistent nocturnal ACES Filmic camera response (`ev100: 0.15`, `whiteBalance: 5200`, subtle lens glare `0.035`) with no unmotivated exposure jumps so the warm amber desk pool, cool silver-blue moonlight and corridor light shaft read naturally.
 * @evidence contracts/development/films.md#sound-list Declares no `sound` list because this silent 3D polygon-man short delivers video only (`delivery.audio = { path: null, required: false }`).
 * @evidence contracts/development/films.md#composition-only Composes `createHogwartsLibraryScene()`, canonical polygon displays, `AutoMovieEngineEditorial.cutSequence` / `sequenceTimeline` and `AutoMovieRenderInspection.selectPlacedChecks` with no bespoke physics or geometry logic.
 * @evidence contracts/development/implementation.md#principled-implementation Cancels `AutoMovieHumanCanonicalBody.REFLECTION` on every bone-attached socket and reparents the manuscript box under the active custody holder so scene-graph ancestry and rigid world transforms hold at every instant.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares the scene, polygon drawings, sockets and editorial sequence once per mount and updates transforms in O(1) on arbitrary random `seek` or `seekShot` calls.
 */
export function createNightMarginFilm(): IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> {
  return {
    durationSeconds: 60,
    fps: FILM_FPS,
    width: FILM_WIDTH,
    height: FILM_HEIGHT,
    create: async (
      progress?: (message: string) => void,
    ): Promise<
      IAutoMovieRenderFilmProduction<IAutoMovieMotionHumanVerdicts.ISource>
    > => {
      progress?.("Preparing Hogwarts Library scene and motion performance...");
      const prepared: IHogwartsLibraryScene = createHogwartsLibraryScene();
      const { draco, rowan, box, library, performance, shots, boxCustody, events } =
        prepared;

      progress?.("Mounting Hogwarts Library set and polygon cast...");
      const scene: THREE.Scene = new THREE.Scene();
      scene.name = "night-margin";
      scene.background = new THREE.Color(0x0c1119);

      const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(
        40,
        FILM_WIDTH / FILM_HEIGHT,
        0.08,
        40,
      );
      camera.name = "main-camera";

      const libraryMount = library.mount();
      scene.add(libraryMount.group);

      // Reflection matrix moving Human display axes (+X forward, +Z left) into
      // canonical scene axes (+Z forward, +X left).
      const reflectionMatrix: THREE.Matrix4 = new THREE.Matrix4().fromArray([
        ...AutoMovieHumanCanonicalBody.REFLECTION,
      ]);

      const actorsGroup: THREE.Group = new THREE.Group();
      actorsGroup.name = "actors";
      scene.add(actorsGroup);

      const dracoRoot: THREE.Group = new THREE.Group();
      dracoRoot.name = draco.subject;
      actorsGroup.add(dracoRoot);

      const dracoReflect: THREE.Group = new THREE.Group();
      dracoReflect.name = "draco-reflection";
      dracoReflect.matrixAutoUpdate = false;
      dracoReflect.matrix.copy(reflectionMatrix);
      dracoRoot.add(dracoReflect);

      const dracoDrawing = draco.createDrawing();
      dracoReflect.add(dracoDrawing.object);

      const rowanRoot: THREE.Group = new THREE.Group();
      rowanRoot.name = rowan.subject;
      actorsGroup.add(rowanRoot);

      const rowanReflect: THREE.Group = new THREE.Group();
      rowanReflect.name = "rowan-reflection";
      rowanReflect.matrixAutoUpdate = false;
      rowanReflect.matrix.copy(reflectionMatrix);
      rowanRoot.add(rowanReflect);

      const rowanDrawing = rowan.createDrawing();
      rowanReflect.add(rowanDrawing.object);

      // Attach rigid, right-handed sockets (cancelling REFLECTION) onto actor
      // bones for support, grip and scene-graph custody verification.
      const dracoLeftFootSocket: THREE.Group = attachBoneSocket(
        dracoDrawing.bones.get("leftFoot"),
        reflectionMatrix,
        "draco-left-foot-sole",
        -findRestJointY(draco.canonical.joints, "leftFoot"),
      );
      const dracoRightFootSocket: THREE.Group = attachBoneSocket(
        dracoDrawing.bones.get("rightFoot"),
        reflectionMatrix,
        "draco-right-foot-sole",
        -findRestJointY(draco.canonical.joints, "rightFoot"),
      );
      const rowanLeftFootSocket: THREE.Group = attachBoneSocket(
        rowanDrawing.bones.get("leftFoot"),
        reflectionMatrix,
        "rowan-left-foot-sole",
        -findRestJointY(rowan.canonical.joints, "leftFoot"),
      );
      const rowanRightFootSocket: THREE.Group = attachBoneSocket(
        rowanDrawing.bones.get("rightFoot"),
        reflectionMatrix,
        "rowan-right-foot-sole",
        -findRestJointY(rowan.canonical.joints, "rightFoot"),
      );

      const rowanBoxHolder: THREE.Group = attachBoneSocket(
        rowanDrawing.bones.get("rightHand"),
        reflectionMatrix,
        "rowan-right-hand-holder",
        0,
      );
      const dracoBoxHolder: THREE.Group = attachBoneSocket(
        dracoDrawing.bones.get("rightHand"),
        reflectionMatrix,
        "draco-right-hand-holder",
        0,
      );

      const boxDisplay = box.createDisplay();
      const holders: Readonly<Record<IBoxCustodyEntry["holder"], THREE.Group>> = {
        desk: libraryMount.deskBoxHolder,
        rowan: rowanBoxHolder,
        draco: dracoBoxHolder,
        sideTable: libraryMount.sideTableBoxHolder,
      };
      holders.desk.add(boxDisplay.group);

      // Reusable scratch math objects so `seek` does zero per-frame allocations.
      const boxWorldMatrix: THREE.Matrix4 = new THREE.Matrix4();
      const holderInverseMatrix: THREE.Matrix4 = new THREE.Matrix4();
      const boxLocalMatrix: THREE.Matrix4 = new THREE.Matrix4();
      const boxWorldPos: THREE.Vector3 = new THREE.Vector3();
      const boxWorldQuat: THREE.Quaternion = new THREE.Quaternion();
      const unitScale: THREE.Vector3 = new THREE.Vector3(1, 1, 1);

      const readDracoPose = performance.pose(draco.subject);
      const readRowanPose = performance.pose(rowan.subject);
      const readBoxFrame = performance.prop(box.subject);

      const activeHolderAt = (seconds: number): IBoxCustodyEntry["holder"] => {
        let active: IBoxCustodyEntry["holder"] = boxCustody[0]!.holder;
        for (const entry of boxCustody) {
          if (seconds >= entry.from) {
            active = entry.holder;
          }
        }
        return active;
      };

      const seek = (seconds: number): void => {
        const t: number = Math.max(0, Math.min(prepared.durationSeconds, seconds));

        // 1. Evaluate deterministic poses and apply to canonical polygon mannequins.
        const dracoPose = readDracoPose(t);
        dracoDrawing.setPose({
          posed: draco.display.posed(dracoPose),
          ...(dracoPose.compression !== undefined
            ? { compression: dracoPose.compression }
            : {}),
        });

        const rowanPose = readRowanPose(t);
        rowanDrawing.setPose({
          posed: rowan.display.posed(rowanPose),
          ...(rowanPose.compression !== undefined
            ? { compression: rowanPose.compression }
            : {}),
        });

        // Ensure actor bone & socket world matrices are current before reparenting the box.
        scene.updateMatrixWorld(true);

        // 2. Reparent manuscript box under its active custody holder and place
        //    its local transform so its world transform equals `readBoxFrame(t)`.
        const holderKey: IBoxCustodyEntry["holder"] = activeHolderAt(t);
        const holder: THREE.Group = holders[holderKey];
        if (boxDisplay.group.parent !== holder) {
          holder.add(boxDisplay.group);
        }

        const boxFrame = readBoxFrame(t);
        boxWorldPos.set(
          boxFrame.position.x,
          boxFrame.position.y,
          boxFrame.position.z,
        );
        boxWorldQuat.set(
          boxFrame.rotation.x,
          boxFrame.rotation.y,
          boxFrame.rotation.z,
          boxFrame.rotation.w,
        );
        boxWorldMatrix.compose(boxWorldPos, boxWorldQuat, unitScale);
        holderInverseMatrix.copy(holder.matrixWorld).invert();
        boxLocalMatrix.multiplyMatrices(holderInverseMatrix, boxWorldMatrix);
        boxLocalMatrix.decompose(
          boxDisplay.group.position,
          boxDisplay.group.quaternion,
          boxDisplay.group.scale,
        );
        boxDisplay.setLidOpenDegrees(prepared.lidAngleAt(t));

        // 3. Place the delivery camera smoothly along the active beat shot.
        const cam = prepared.cameraAt(t);
        if (camera.fov !== cam.fov) {
          camera.fov = cam.fov;
          camera.updateProjectionMatrix();
        }
        camera.position.set(cam.position.x, cam.position.y, cam.position.z);
        camera.lookAt(cam.target.x, cam.target.y, cam.target.z);

        scene.updateMatrixWorld(true);
      };

      // Build admitted editorial sequence over our 9 camera cuts for playback & continuity.
      const shotLookup: Map<string, ICameraShotSpec> = new Map(
        shots.map((shot) => [shot.id, shot]),
      );
      const editorialShots: IAutoMovieShot[] = shots.map((shot) => ({
        id: shot.id,
        name: shot.label,
        scene: "hogwarts-library",
        camera: "main-camera",
        cameraMotion: null,
        performances: [],
        objectMotions: [],
        duration: shot.end - shot.start,
      }));
      const cutResult: IAutoMovieCut = AutoMovieEngineEditorial.cutSequence(
        {
          sequence: { id: "night-margin", name: "Night Margin" },
          fps: FILM_FPS,
          entries: editorialShots.map((shot) => ({
            shot: shot.id,
            trim: null,
            transition: null,
          })),
          pacing: "Six contemplative silent beats over 60 seconds.",
          continuity: "Continuous Hogwarts Library space and cast across all 9 cuts.",
        },
        editorialShots,
      );
      if (!cutResult.success) {
        throw new Error(
          `night-margin editorial sequence invalid: ${JSON.stringify(cutResult.violations)}`,
        );
      }
      const timeline: IAutoMoviePlaybackTimeline =
        AutoMovieEngineEditorial.sequenceTimeline(
          cutResult.sequence,
          editorialShots,
        );

      const seekShot = (
        shotId: string,
        shotSeconds: number,
        filmSeconds: number,
      ): void => {
        const spec: ICameraShotSpec | undefined = shotLookup.get(shotId);
        if (spec === undefined) {
          seek(filmSeconds);
          return;
        }
        const span: number = Math.max(0, spec.end - spec.start);
        const clampedLocal: number = Math.max(0, Math.min(span, shotSeconds));
        seek(spec.start + clampedLocal);
      };

      // Compute expected hand-relative box transform at any film second from the
      // settled performance so grip checks audit the displayed scene graph.
      const sampleExpectedGrip = (
        holderSocket: THREE.Object3D,
        filmSeconds: number,
      ): IAutoMovieRigidTransform => {
        const target = readBoxFrame(filmSeconds);
        const worldMat = new THREE.Matrix4().compose(
          new THREE.Vector3(target.position.x, target.position.y, target.position.z),
          new THREE.Quaternion(
            target.rotation.x,
            target.rotation.y,
            target.rotation.z,
            target.rotation.w,
          ),
          unitScale,
        );
        const relMat = new THREE.Matrix4().multiplyMatrices(
          new THREE.Matrix4().copy(holderSocket.matrixWorld).invert(),
          worldMat,
        );
        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        relMat.decompose(pos, quat, scl);
        return {
          position: { x: pos.x, y: pos.y, z: pos.z },
          rotation: { x: quat.x, y: quat.y, z: quat.z, w: quat.w },
        };
      };

      // Sample anchor points for standing support windows once from the solved scene.
      const sampleWorldPoint = (socket: THREE.Object3D, atSeconds: number) => {
        seek(atSeconds);
        const v: THREE.Vector3 = new THREE.Vector3();
        socket.getWorldPosition(v);
        return { x: v.x, y: 0, z: v.z };
      };

      const dracoDeskLeftAnchor = sampleWorldPoint(
        dracoLeftFootSocket,
        events.dracoAtDesk + 0.4,
      );
      const dracoDeskRightAnchor = sampleWorldPoint(
        dracoRightFootSocket,
        events.dracoAtDesk + 0.4,
      );
      const rowanDeskLeftAnchor = sampleWorldPoint(rowanLeftFootSocket, 0.5);
      const rowanDeskRightAnchor = sampleWorldPoint(rowanRightFootSocket, 0.5);

      const supportRules: readonly IAutoMovieRenderSelectPlacedChecksSupport[] = [
        {
          key: "draco-desk-left-foot",
          required: true,
          path: "night-margin/supports/draco-left-foot",
          paths: ["actors/draco"],
          maxGap: 0.04,
          maxSlip: 0.08,
          phases: [
            {
              from: events.dracoAtDesk + 0.3,
              to: Math.max(events.dracoAtDesk + 0.5, events.dracoLifted),
              socket: dracoLeftFootSocket,
              support: libraryMount.floorSupport,
              anchor: dracoDeskLeftAnchor,
            },
          ],
        },
        {
          key: "draco-desk-right-foot",
          required: true,
          path: "night-margin/supports/draco-right-foot",
          paths: ["actors/draco"],
          maxGap: 0.04,
          maxSlip: 0.08,
          phases: [
            {
              from: events.dracoAtDesk + 0.3,
              to: Math.max(events.dracoAtDesk + 0.5, events.dracoLifted),
              socket: dracoRightFootSocket,
              support: libraryMount.floorSupport,
              anchor: dracoDeskRightAnchor,
            },
          ],
        },
        {
          key: "rowan-desk-left-foot",
          required: true,
          path: "night-margin/supports/rowan-left-foot",
          paths: ["actors/rowan"],
          maxGap: 0.04,
          maxSlip: 0.08,
          phases: [
            {
              from: 0.1,
              to: Math.max(0.5, events.rowanNodStart + 0.85),
              socket: rowanLeftFootSocket,
              support: libraryMount.floorSupport,
              anchor: rowanDeskLeftAnchor,
            },
          ],
        },
        {
          key: "rowan-desk-right-foot",
          required: true,
          path: "night-margin/supports/rowan-right-foot",
          paths: ["actors/rowan"],
          maxGap: 0.04,
          maxSlip: 0.08,
          phases: [
            {
              from: 0.1,
              to: Math.max(0.5, events.rowanNodStart + 0.85),
              socket: rowanRightFootSocket,
              support: libraryMount.floorSupport,
              anchor: rowanDeskRightAnchor,
            },
          ],
        },
      ];

      const gripRules: readonly IAutoMovieRenderSelectPlacedChecksGrip[] = [
        {
          key: "rowan-box-grip",
          required: true,
          path: "night-margin/grips/rowan-box",
          paths: ["actors/rowan", "props/manuscript-box"],
          maxDistance: 0.02,
          maxAngle: 0.12,
          windows: [
            {
              from: events.rowanGripStart + 0.05,
              to: Math.max(events.rowanGripStart + 0.1, events.rowanBoxPlaced - 0.05),
              hand: rowanBoxHolder,
              prop: boxDisplay.group,
              expected: {
                type: "sampled",
                sample: (t) => sampleExpectedGrip(rowanBoxHolder, t),
              },
            },
          ],
        },
        {
          key: "draco-box-grip",
          required: true,
          path: "night-margin/grips/draco-box",
          paths: ["actors/draco", "props/manuscript-box"],
          maxDistance: 0.02,
          maxAngle: 0.12,
          windows: [
            {
              from: events.dracoGripStart + 0.05,
              to: Math.max(
                events.dracoGripStart + 0.1,
                events.dracoBoxPlacedOnSideTable - 0.05,
              ),
              hand: dracoBoxHolder,
              prop: boxDisplay.group,
              expected: {
                type: "sampled",
                sample: (t) => sampleExpectedGrip(dracoBoxHolder, t),
              },
            },
          ],
        },
      ];

      const observeRoot = (
        reader: (seconds: number) => {
          readonly root: {
            readonly translation: { x: number; y: number; z: number };
            readonly rotation: { x: number; y: number; z: number; w: number };
          } | null;
        },
      ): IAutoMovieRenderSelectPlacedChecksTrack["observe"] => {
        return (shotId: string, shotSeconds: number) => {
          const spec: ICameraShotSpec | undefined = shotLookup.get(shotId);
          if (spec === undefined) return undefined;
          const t: number = Math.max(
            0,
            Math.min(prepared.durationSeconds, spec.start + shotSeconds),
          );
          const root = reader(t).root;
          if (root === null) return undefined;
          return {
            kind: "present",
            transform: {
              position: { ...root.translation },
              rotation: { ...root.rotation },
            },
          };
        };
      };

      const continuityTracks: readonly IAutoMovieRenderSelectPlacedChecksTrack[] = [
        {
          key: "draco-continuity",
          required: true,
          path: "night-margin/continuity/draco",
          paths: ["actors/draco"],
          maxSpeed: 3.0,
          maxAngularSpeed: Math.PI * 3,
          tolerance: { distance: 0.05, angle: 0.15 },
          observe: observeRoot(readDracoPose),
        },
        {
          key: "rowan-continuity",
          required: true,
          path: "night-margin/continuity/rowan",
          paths: ["actors/rowan"],
          maxSpeed: 3.0,
          maxAngularSpeed: Math.PI * 3,
          tolerance: { distance: 0.05, angle: 0.15 },
          observe: observeRoot(readRowanPose),
        },
        {
          key: "box-continuity",
          required: true,
          path: "night-margin/continuity/manuscript-box",
          paths: ["props/manuscript-box"],
          maxSpeed: 3.5,
          maxAngularSpeed: Math.PI * 4,
          tolerance: { distance: 0.05, angle: 0.15 },
          observe: (shotId: string, shotSeconds: number) => {
            const spec: ICameraShotSpec | undefined = shotLookup.get(shotId);
            if (spec === undefined) return undefined;
            const t: number = Math.max(
              0,
              Math.min(prepared.durationSeconds, spec.start + shotSeconds),
            );
            const frame = readBoxFrame(t);
            return {
              kind: "present",
              transform: {
                position: { ...frame.position },
                rotation: { ...frame.rotation },
              },
            };
          },
        },
      ];

      // Start cleanly placed at second 0.
      seek(0);

      const optics = (_seconds: number): IAutoMovieFilmOptics => ({
        // Calibrated for the nocturnal library: warm amber desk pool + cool moonlight stay legible without clipping.
        ev100: 0.15,
        toneMapping: "acesFilmic",
        whiteBalance: 5200,
        glare: { strength: 0.035 },
      });

      const delivery: IAutoMovieDeliveryContentAudit.IIntent = {
        audio: { path: null, required: false },
        allowances: [
          {
            // Intentional quiet moonlit two-shot linger at the end of #s01-b06.
            detector: "frozen",
            start: { ticks: 54 * FILM_FPS, timeBase: [1, FILM_FPS] },
            end: { ticks: 60 * FILM_FPS, timeBase: [1, FILM_FPS] },
          },
        ],
      };

      const views: Readonly<
        Record<string, (seconds: number) => IAutoMovieRenderDrawView>
      > = {
        overview: () => ({
          position: { x: -2.1, y: 2.75, z: 3.85 },
          target: { x: 0.85, y: 0.95, z: 0.35 },
        }),
        desk: () => ({
          position: { x: 1.45, y: 1.48, z: -0.65 },
          target: { x: -0.35, y: 1.12, z: -1.10 },
        }),
        window: () => ({
          position: { x: 0.25, y: 1.32, z: 2.05 },
          target: { x: 2.48, y: 0.92, z: 1.85 },
        }),
        aisle: () => ({
          position: { x: -0.35, y: 1.55, z: 3.65 },
          target: { x: 0.10, y: 1.15, z: -0.85 },
        }),
      };

      return {
        scene,
        camera,
        seek,
        seekShot,
        optics,
        delivery,
        views,
        playback: {
          sequence: cutResult.sequence,
          timeline,
          shots: editorialShots,
        },
        inspectionChecks: (
          sample,
        ): readonly IAutoMovieRenderObservePlacedSceneCheck[] =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene,
            time: sample.time,
            fps: FILM_FPS,
            supports: supportRules,
            grips: gripRules,
            custody: [
              {
                key: "manuscript-box-custody",
                required: true,
                path: "night-margin/custody/manuscript-box",
                paths: ["props/manuscript-box"],
                prop: boxDisplay.group,
                holders,
                schedule: boxCustody,
              },
            ],
            continuity: {
              sequence: cutResult.sequence,
              timeline,
              tracks: continuityTracks,
            },
          }),
        humanPerformance: () => ({
          performance,
          paths: {
            [draco.subject]: "actors/draco",
            [rowan.subject]: "actors/rowan",
          },
          start: 0,
          end: prepared.durationSeconds,
        }),
        dispose: (): void => {
          boxDisplay.dispose();
          dracoDrawing.dispose();
          rowanDrawing.dispose();
          libraryMount.dispose();
        },
      };
    },
  };
}

/** Registered film instance for `bench-malfoy`. */
export const nightMargin: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  createNightMarginFilm();

/**
 * Attach a rigid right-handed socket child onto a reflected polygon bone by
 * cancelling `AutoMovieHumanCanonicalBody.REFLECTION` and applying a vertical
 * local offset in metres (e.g. from ankle to foot sole).
 */
function attachBoneSocket(
  boneGroup: THREE.Group | undefined,
  reflectionMatrix: THREE.Matrix4,
  name: string,
  yOffsetMetres: number,
): THREE.Group {
  const socket: THREE.Group = new THREE.Group();
  socket.name = name;
  if (boneGroup !== undefined) {
    // Cancel the parent reflection so `socket.matrixWorld` has determinant +1.
    const unreflect: THREE.Group = new THREE.Group();
    unreflect.name = `${name}-unreflect`;
    unreflect.matrixAutoUpdate = false;
    unreflect.matrix.copy(reflectionMatrix);
    boneGroup.add(unreflect);
    socket.position.set(0, yOffsetMetres, 0);
    unreflect.add(socket);
  }
  return socket;
}

/** Find a canonical rest joint's vertical height above the floor in metres. */
function findRestJointY(
  joints: readonly { readonly bone: string; readonly position: readonly [number, number, number] }[],
  boneName: string,
): number {
  const match = joints.find((joint) => joint.bone === boneName);
  return match !== undefined ? match.position[1] : 0;
}
