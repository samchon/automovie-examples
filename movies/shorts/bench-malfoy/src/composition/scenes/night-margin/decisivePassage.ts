import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieQuaternion,
  IAutoMovieRigidTransform,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanEveryday,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSeatedTransitions,
  AutoMovieMotionHumanSecondary,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";
import * as THREE from "three";

import {
  createAlchemicalManuscriptModel,
  createAlchemicalManuscriptVisual,
} from "../../../entities/alchemicalManuscript";
import {
  createDracoMalfoyActor,
  prepareDracoMalfoy,
} from "../../../entities/dracoMalfoy";
import {
  createHogwartsLibrarySet,
  LIBRARY_LAYOUT,
  resolveLibraryBenchSeat,
} from "../../../entities/hogwartsLibrary";
import {
  createRowanReedActor,
  prepareRowanReed,
} from "../../../entities/rowanReed";
import {
  carryBoxLevel,
  closeClamshellLid,
  liftBoxTwoHands,
  openHandInvite,
  patEmptySeat,
  seatedRelaxHold,
  setDownBoxTwoHands,
  transferBoxAcrossDesk,
} from "../../../laws/manuscriptHandling";

/** Subject ID for the First Programming Assignment (Decisive Passage). */
export const DECISIVE_PASSAGE_SUBJECT: string = "night-margin-passage";

const FPS: number = 30;
const PROP_ID: string = "manuscript-box";
const YAW_ZERO: IAutoMovieQuaternion = { x: 0, y: 0, z: 0, w: 1 };

function yawQuaternion(radians: number): IAutoMovieQuaternion {
  return { x: 0, y: Math.sin(radians * 0.5), z: 0, w: Math.cos(radians * 0.5) };
}

/**
 * Prepared decisive passage bundle exposing performance and key timings.
 *
 * @evidence contracts/development/design.md#principled-representation Pairs the solved `AutoMovieMotionHumanPerformance` with its seven required causal landmark timestamps and integer `durationSeconds` (`Math.ceil(performance.end)`), all established once inside {@link prepareDecisivePassage}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the performance, landmark seconds, and duration needed by {@link createDecisivePassageFilm} and `test_decisive_passage`.
 */
export interface IDecisivePassagePrepared {
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly lidClosedAt: number;
  readonly handoffPlacedAt: number;
  readonly handoffReleasedAt: number;
  readonly dracoLiftedAt: number;
  readonly sideTablePlacedAt: number;
  readonly dracoSeatedAt: number;
  readonly seatPatAt: number;
  readonly durationSeconds: number;
}

/**
 * Prepare the decisive passage performance: Rowan closes lid -> transfers box
 * across desk -> withdraws & steps back -> Draco nods, lifts box in two hands,
 * walks to side table, sets box down cleanly, sits on bench, relaxes, and pats
 * the empty seat beside her.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Composes the focused diagnostic passage from `LIBRARY_LAYOUT` marks and extracts every landmark (`lidClosedAt`..`seatPatAt`) directly from solved `performance.time` anchor events with `durationSeconds = Math.ceil(performance.end)`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares both bodies, prop model, and one deterministic `AutoMovieMotionHumanPerformance` (seed `"night-margin-passage"`) once up front with no hidden caches or retained resources.
 * @evidence contracts/development/composition.md#screenplay-realization Exercises the decisive core action chain of `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b02` through `#s01-b05` (lid closure, two-hand desk transfer, release and step-back, two-hand lift and level carry, side-table set-down, bench seating, shoulder release, and empty-seat palm pat) as a compact silent visual-debugging passage (`night-margin-passage`); full scene coverage lives in `prepareNightMarginScene`.
 * @evidence contracts/development/composition.md#composition-only Uses only entity factories (`prepareDracoMalfoy`, `prepareRowanReed`, `createAlchemicalManuscriptModel`, `LIBRARY_LAYOUT`, `resolveLibraryBenchSeat`), custom behavior laws (`src/laws/manuscriptHandling.ts`), and installed `@automovie/motions` operators with zero refusals.
 * @evidence contracts/development/composition.md#living-scene Coordinates both performers continuously across the desk handover and parallel bench-approach blocks, including breath layers and Rowan's open-hand invitation plus bench watch hold while Draco moves to the window bay.
 */
export function prepareDecisivePassage(): IDecisivePassagePrepared {
  const dracoSubject = prepareDracoMalfoy();
  const rowanSubject = prepareRowanReed();
  const boxModel = createAlchemicalManuscriptModel();
  const boxProp = AutoMovieMotionHumanObject.prop(PROP_ID, boxModel, {
    at: LIBRARY_LAYOUT.boxStartMark,
    yaw: 0,
  });

  const rowanPerformer: IAutoMovieMotionHumanPerformer = {
    subject: rowanSubject.id,
    body: rowanSubject.body,
    at: LIBRARY_LAYOUT.rowanDeskMark,
    yaw: 0,
    proficiency: { type: "level", level: "trained" },
  };

  const dracoPerformer: IAutoMovieMotionHumanPerformer = {
    subject: dracoSubject.id,
    body: dracoSubject.body,
    at: LIBRARY_LAYOUT.dracoDeskMark,
    yaw: 180,
    proficiency: { type: "level", level: "trained" },
  };

  // Box world poses for ergonomic two-handed carry along straight legs
  const boxHandoffPose: IAutoMovieRigidTransform = {
    position: LIBRARY_LAYOUT.boxHandoffMark,
    rotation: YAW_ZERO,
  };
  const dracoDeskCarryPose: IAutoMovieRigidTransform = {
    position: {
      x: LIBRARY_LAYOUT.dracoDeskMark.x,
      y: 1.01,
      z: LIBRARY_LAYOUT.dracoDeskMark.z - 0.3,
    },
    rotation: YAW_ZERO,
  };
  const sideTableYawRad = Math.atan2(
    LIBRARY_LAYOUT.boxSideTableMark.x - LIBRARY_LAYOUT.dracoSideTableMark.x,
    LIBRARY_LAYOUT.boxSideTableMark.z - LIBRARY_LAYOUT.dracoSideTableMark.z,
  );
  const sideTableYawDeg = (sideTableYawRad * 180) / Math.PI;
  const sideTableBoxPose: IAutoMovieRigidTransform = {
    position: LIBRARY_LAYOUT.boxSideTableMark,
    rotation: yawQuaternion(sideTableYawRad + Math.PI),
  };

  // 1. Rowan: close lid -> transfer box across desk -> step half-step back
  const rowanDeskAct = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "stand",
      anchor: "rowan-opening",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.5 },
    })
    .play({
      name: "closeLid",
      anchor: "close-lid",
      template: closeClamshellLid,
      params: {
        openEdge: {
          x: LIBRARY_LAYOUT.boxStartMark.x,
          y: LIBRARY_LAYOUT.boxStartMark.y + 0.34,
          z: LIBRARY_LAYOUT.boxStartMark.z - 0.08,
        },
        closedEdge: {
          x: LIBRARY_LAYOUT.boxStartMark.x,
          y: LIBRARY_LAYOUT.boxStartMark.y + 0.165,
          z: LIBRARY_LAYOUT.boxStartMark.z + 0.06,
        },
      },
    })
    .play({
      name: "transferBox",
      anchor: "handoff-transfer",
      template: transferBoxAcrossDesk,
      params: {
        prop: PROP_ID,
        leftSite: "left",
        rightSite: "right",
        to: boxHandoffPose,
      },
    })
    .play({
      name: "stepBack",
      anchor: "rowan-step-back",
      template: AutoMovieMotionHumanGait.stroll,
      params: {
        to: LIBRARY_LAYOUT.rowanSteppedBackMark,
        facing: { type: "yaw", yaw: 0 },
        face: 0,
      },
    });

  // 2. Draco waits cleanly while Rowan completes transfer, then nods, lifts,
  // carries to side table, sets down, steps to bench, sits, relaxes, pats seat.
  const dracoAct = AutoMovieMotionHumanChain.subject(dracoSubject.id)
    .play({
      name: "nod",
      anchor: "draco-nod",
      template: AutoMovieMotionHumanEveryday.gesture,
      params: { kind: "nod", count: 1 },
    })
    .play({
      name: "liftBox",
      anchor: "draco-lift",
      template: liftBoxTwoHands,
      params: {
        prop: PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        carryPose: dracoDeskCarryPose,
      },
    })
    .play({
      name: "carryToTable",
      anchor: "draco-carry",
      template: carryBoxLevel,
      params: {
        prop: PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        via: [
          { x: -0.65, y: 0, z: 0.52 },
          { x: 1.05, y: 0, z: 0.28 },
        ],
        to: LIBRARY_LAYOUT.dracoSideTableMark,
        face: sideTableYawDeg,
        speed: 0.95,
      },
    })
    .play({
      name: "setDownBox",
      anchor: "draco-set-down",
      template: setDownBoxTwoHands,
      params: {
        prop: PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: sideTableBoxPose,
      },
    })
    .play({
      name: "walkToBench",
      anchor: "draco-to-bench",
      template: AutoMovieMotionHumanGait.stroll,
      params: {
        to: LIBRARY_LAYOUT.dracoBenchStandMark,
        face: 0,
      },
    })
    .play({
      name: "sitBench",
      anchor: "draco-sit",
      template: AutoMovieMotionHumanSeatedTransitions.sit,
      params: {
        seat: resolveLibraryBenchSeat("draco"),
        back: "upright",
        hold: 0.4,
      },
    })
    .play({
      name: "relax",
      anchor: "draco-relax",
      template: seatedRelaxHold,
      params: { hold: 1.4 },
    })
    .play({
      name: "patSeat",
      anchor: "draco-pat-seat",
      template: patEmptySeat,
      params: { seatPoint: LIBRARY_LAYOUT.emptySeatPatTarget },
    });

  // Rowan's open-hand invite plays while Draco is carrying/choosing
  const rowanInvite = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "waitBeforeInvite",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 1.6 },
    })
    .play({
      name: "invite",
      anchor: "rowan-invite",
      template: openHandInvite,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanSteppedBackMark.x + 0.36,
          y: 1.12,
          z: LIBRARY_LAYOUT.rowanSteppedBackMark.z + 0.44,
        },
        hold: 1.3,
      },
    })
    .play({
      name: "watchBench",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 8.0 },
    });

  const performance = new AutoMovieMotionHumanPerformance({
    seed: DECISIVE_PASSAGE_SUBJECT,
    performers: [rowanPerformer, dracoPerformer],
    props: [boxProp],
    layers: {
      [rowanSubject.id]: [AutoMovieMotionHumanSecondary.breath({ rate: 13 })],
      [dracoSubject.id]: [AutoMovieMotionHumanSecondary.breath({ rate: 14 })],
    },
    composition: {
      type: "sequence",
      parts: [
        rowanDeskAct.node,
        {
          type: "parallel",
          parts: [dracoAct.node, rowanInvite.node],
        },
      ],
    },
  });

  const lidClosedAt = performance.time({
    type: "reference",
    of: "close-lid",
    event: "lidClosed",
  });
  const handoffPlacedAt = performance.time({
    type: "reference",
    of: "handoff-transfer",
    event: "placed",
  });
  const handoffReleasedAt = performance.time({
    type: "reference",
    of: "handoff-transfer",
    event: "release",
  });
  const dracoLiftedAt = performance.time({
    type: "reference",
    of: "draco-lift",
    event: "lifted",
  });
  const sideTablePlacedAt = performance.time({
    type: "reference",
    of: "draco-set-down",
    event: "placed",
  });
  const dracoSeatedAt = performance.time({
    type: "reference",
    of: "draco-sit",
    event: "seated",
  });
  const seatPatAt = performance.time({
    type: "reference",
    of: "draco-pat-seat",
    event: "pat2",
  });

  return {
    performance,
    lidClosedAt,
    handoffPlacedAt,
    handoffReleasedAt,
    dracoLiftedAt,
    sideTablePlacedAt,
    dracoSeatedAt,
    seatPatAt,
    durationSeconds: Math.ceil(performance.end),
  };
}

/**
 * Film descriptor for visually inspecting the decisive passage via `pnpm run capture`.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Prepares the decisive passage once, binds actors, manuscript visual, and library set inside `create()`, maps lid closure linearly across `[closeLidStart, lidClosedAt]` clamped to `[0, 1]`, switches cleanly across three diagnostic 3/4 camera setups, and disposes every owned entity in `dispose()`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares motion once outside `create()`, caches pose/prop readers once inside `create()`, performs O(1) seek updates per frame, and releases all scene GPU resources deterministically on `dispose()`.
 * @evidence contracts/development/composition.md#screenplay-realization Renders the silent diagnostic excerpt covering `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b02`..`#s01-b05` for `pnpm run capture` inspection of two-hand custody, side-table placement, seating, and the bench pat gesture (`media/capture/night-margin-passage/`).
 * @evidence contracts/development/composition.md#composition-only Mounts only accepted entity builders (`createHogwartsLibrarySet`, `createDracoMalfoyActor`, `createRowanReedActor`, `createAlchemicalManuscriptVisual`) driven directly by {@link prepareDecisivePassage} readers.
 * @evidence contracts/development/composition.md#living-scene Frames both performers and the manuscript box across desk handover, aisle carry, and window-bench pat so contacts, grips, and holds remain continuously inspectable.
 */
export function createDecisivePassageFilm(): IAutoMovieRenderFilm {
  const prepared = prepareDecisivePassage();
  return {
    durationSeconds: prepared.durationSeconds,
    fps: FPS,
    create: async () => {
      const dracoSubject = prepareDracoMalfoy();
      const rowanSubject = prepareRowanReed();
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x11151d);

      const camera = new THREE.PerspectiveCamera(40, 1280 / 720, 0.1, 40);
      const library = createHogwartsLibrarySet();
      scene.add(library.root);

      const draco = createDracoMalfoyActor(dracoSubject);
      const rowan = createRowanReedActor(rowanSubject);
      const box = createAlchemicalManuscriptVisual();
      scene.add(draco.root, rowan.root, box.object);

      const dracoPose = prepared.performance.pose("draco");
      const rowanPose = prepared.performance.pose("rowan");
      const boxPose = prepared.performance.prop(PROP_ID);

      const closeLidStart = prepared.performance.time({
        type: "reference",
        of: "close-lid",
        event: "touchOpen",
      });

      const seek = (seconds: number): void => {
        draco.place(dracoPose(seconds));
        rowan.place(rowanPose(seconds));
        box.setTransform(boxPose(seconds));
        const lidProgress =
          seconds <= closeLidStart
            ? 0
            : seconds >= prepared.lidClosedAt
              ? 1
              : (seconds - closeLidStart) /
                Math.max(0.01, prepared.lidClosedAt - closeLidStart);
        box.setLidOpenRadians((1 - lidProgress) * 1.42);

        // Clean 3/4 side diagnostic framing across desk -> aisle -> window bench
        if (seconds < prepared.dracoLiftedAt + 0.6) {
          camera.position.set(0.35, 1.54, 0.72);
          camera.lookAt(-1.15, 1.08, -0.52);
        } else if (seconds < prepared.sideTablePlacedAt + 0.6) {
          camera.position.set(0.35, 1.75, 2.35);
          camera.lookAt(0.55, 1.0, -0.75);
        } else {
          camera.position.set(0.95, 1.38, 0.72);
          camera.lookAt(1.12, 0.92, -1.78);
        }
        scene.updateMatrixWorld(true);
      };

      seek(0);

      return {
        scene,
        camera,
        seek,
        dispose(): void {
          draco.dispose();
          rowan.dispose();
          box.dispose();
          library.dispose();
          scene.clear();
        },
      };
    },
  };
}
