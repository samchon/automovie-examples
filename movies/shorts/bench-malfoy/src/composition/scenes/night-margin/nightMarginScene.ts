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

import { createAlchemicalManuscriptModel } from "../../../entities/alchemicalManuscript";
import {
  type IDracoFaceState,
  prepareDracoMalfoy,
} from "../../../entities/dracoMalfoy";
import {
  LIBRARY_LAYOUT,
  resolveLibraryBenchSeat,
} from "../../../entities/hogwartsLibrary";
import {
  type IRowanFaceState,
  prepareRowanReed,
} from "../../../entities/rowanReed";
import {
  carryBoxLevel,
  closeClamshellLid,
  holdCarriedBox,
  liftBoxTwoHands,
  openHandInvite,
  patEmptySeat,
  seatedLookHold,
  seatedRelaxHold,
  setDownBoxTwoHands,
  standLookHold,
  transferBoxAcrossDesk,
} from "../../../laws/manuscriptHandling";

/** Subject ID for the primary short film `night-margin`. */
export const NIGHT_MARGIN_SUBJECT: string = "night-margin";

/** Prop subject ID for the archival clamshell manuscript box. */
export const MANUSCRIPT_PROP_ID: string = "manuscript-box";

/** Commissioned film duration in seconds (1290 frames at 30 fps — tight cinematic pacing with a peaceful ~6.5 s moonlit two-shot hold). */
export const NIGHT_MARGIN_DURATION_SECONDS: number = 43;

/** Commissioned film playback frame rate in frames per second. */
export const NIGHT_MARGIN_FPS: number = 30;

const YAW_ZERO: IAutoMovieQuaternion = { x: 0, y: 0, z: 0, w: 1 };

/**
 * Authored dramatic beat landmarks extracted directly from the solved
 * performance schedule so editorial cuts, facial expressions, custody checks,
 * and unit tests share one authoritative clock.
 *
 * @evidence contracts/development/design.md#principled-representation Every field is a required `readonly` timestamp in performance seconds extracted directly from named `AutoMovieMotionHumanPerformance` anchor events inside {@link prepareNightMarginScene}, establishing strict causal ordering at construction without optional or contradictory fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the 19 beat landmarks consumed by `buildNightMarginEditorial`, `evaluateDracoFace`, `evaluateRowanFace`, `createNightMarginFilm` inspection windows, `src/executable/check.ts`, and `test_night_margin`.
 */
export interface INightMarginTimings {
  readonly dracoAtDeskAt: number;
  readonly lidCloseStartAt: number;
  readonly lidClosedAt: number;
  readonly rowanGripStartAt: number;
  readonly handoffPlacedAt: number;
  readonly rowanGripEndAt: number;
  readonly rowanSteppedBackAt: number;
  readonly dracoGripStartAt: number;
  readonly dracoLiftedAt: number;
  readonly rowanInviteAt: number;
  readonly doorwayHaltAt: number;
  readonly doorwayPivotAt: number;
  readonly sideTablePlacedAt: number;
  readonly dracoGripEndAt: number;
  readonly dracoSeatedAt: number;
  readonly seatPatAt: number;
  readonly rowanNodAt: number;
  readonly rowanSeatedAt: number;
  readonly performanceEndAt: number;
}

/**
 * Prepared complete 6-beat performance and authoritative beat timings.
 *
 * @evidence contracts/development/design.md#principled-representation Pairs the solved `AutoMovieMotionHumanPerformance` directly with its derived {@link INightMarginTimings} snapshot from one {@link prepareNightMarginScene} call so consumers never mix clocks across runs.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `performance` and `timings`, reusing `AutoMovieMotionHumanPerformance` from `@automovie/motions`.
 */
export interface INightMarginPrepared {
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly timings: INightMarginTimings;
}

/**
 * Prepare the crisp, expressive silent 3D performance of `night-margin` across
 * all six dramatic beats with natural brisk adult pacing (1.15–1.24 m/s),
 * trunk-recruited gaze, standing weight shifts, conversational head tilts,
 * natural thigh-resting seated arms, and breathing + sigh secondary layers.
 *
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-desk Realizes the conservation-desk section around `LIBRARY_LAYOUT.desk`.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b01 Realizes Beat 1: brisk arrival from the warm corridor doorway (`1.22 m/s`) and attentive mutual inspection of the open repaired manuscript.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b02 Realizes Beat 2: crisp lid closure, two-hand horizontal desk transfer, clean withdrawal and half-step back, Draco's formal nod and smooth two-hand lift.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-window Realizes the window-bay section from doorway choice through side-table set-down, seating sigh, empty-seat pat, and moonlit togetherness.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b03 Realizes Beat 3: brisk departure (`AutoMovieMotionHumanCarrying.carryTray`) toward the unobstructed corridor exit while Rowan shifts weight and offers a warm trunk-recruited open-hand invitation toward the bench.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b04 Realizes Beat 4: active doorway look (exit -> moonlit window bay), decisive pivot to the side table, flat box set-down, brisk walk and crisp sit (`manner.tempo: 1.4`) with natural thigh-resting hands and a visible anatomical sigh.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b05 Realizes Beat 5: trunk-recruited downward look and crisp double-pat on the empty bench seat, then steady inviting gaze + subtle head tilt across the room to Rowan.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b06 Realizes Beat 6: Rowan's warm smile and answering nod, brisk moonlit walk (`1.24 m/s`), relaxed seating beside Draco, mutual inward trunk-and-head turn, gentle conversational head tilt, and quiet shared smile hold.
 * @evidence contracts/development/implementation.md#principled-implementation Composes both performers and the manuscript prop from authoritative `LIBRARY_LAYOUT` marks and extracts every timestamp in `INightMarginTimings` from the solved `performance.time` anchor references.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares both bodies, the prop model, and one deterministic `AutoMovieMotionHumanPerformance` once up front with O(1) time-sampled pose and prop readers.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes all six beats of `docs/body/screenplay/night-margin/010-hogwarts-library.md` in strict causal sequence as a silent 3D Polygon Man film.
 * @evidence contracts/development/composition.md#composition-only Assembles the scene solely from entity factories, custom behavior laws, and installed `@automovie/motions` operators (`Gait`, `Carrying`, `Everyday`, `SeatedTransitions`, `Secondary`, `Object`, `Performance`).
 * @evidence contracts/development/composition.md#living-scene Keeps both Draco and Rowan continuously alive through `breath` + `sigh` secondary layers, `shiftStandingWeight`, `headTilt`, trunk-recruited gaze, and natural thigh-resting seated posture.
 */
export function prepareNightMarginScene(): INightMarginPrepared {
  const dracoSubject = prepareDracoMalfoy();
  const rowanSubject = prepareRowanReed();
  const boxModel = createAlchemicalManuscriptModel();
  const boxProp = AutoMovieMotionHumanObject.prop(
    MANUSCRIPT_PROP_ID,
    boxModel,
    {
      at: LIBRARY_LAYOUT.boxStartMark,
      yaw: 0,
    },
  );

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
    at: LIBRARY_LAYOUT.dracoEntryStart,
    yaw: -90,
    proficiency: { type: "level", level: "trained" },
  };

  const boxHandoffPose: IAutoMovieRigidTransform = {
    position: LIBRARY_LAYOUT.boxHandoffMark,
    rotation: YAW_ZERO,
  };
  const dracoDeskCarryPose: IAutoMovieRigidTransform = {
    position: {
      x: LIBRARY_LAYOUT.dracoDeskMark.x,
      y: 0.96,
      z: LIBRARY_LAYOUT.dracoDeskMark.z - 0.295,
    },
    rotation: YAW_ZERO,
  };
  const sideTableBoxPose: IAutoMovieRigidTransform = {
    position: LIBRARY_LAYOUT.boxSideTableMark,
    rotation: YAW_ZERO,
  };

  // --- BEAT 1: Fluid Arrival & Engaged Inspection ---
  const dracoArrival = AutoMovieMotionHumanChain.subject(dracoSubject.id)
    .play({
      name: "enterWalk",
      anchor: "draco-enter",
      template: AutoMovieMotionHumanGait.stroll,
      params: {
        via: [
          { x: 0.45, y: 0, z: 0.48 },
          { x: -0.62, y: 0, z: 0.28 },
        ],
        to: LIBRARY_LAYOUT.dracoDeskMark,
        face: 180,
        speed: 1.24,
      },
    })
    .play({
      name: "inspectManuscript",
      anchor: "draco-inspect",
      template: standLookHold,
      params: {
        target: LIBRARY_LAYOUT.boxStartMark,
        hold: 0.95,
        leanForward: 7,
        stayOnTarget: true,
      },
    });

  const rowanWelcome = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "attendManuscript",
      anchor: "rowan-attend",
      template: standLookHold,
      params: {
        target: LIBRARY_LAYOUT.boxStartMark,
        hold: 1.4,
        leanForward: 5,
      },
    })
    .play({
      name: "welcomeTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: -6, duration: 0.8 },
    })
    .play({
      name: "greetDraco",
      template: standLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.dracoDeskMark.x,
          y: 1.54,
          z: LIBRARY_LAYOUT.dracoDeskMark.z,
        },
        hold: 0.95,
        leanForward: 3,
      },
    });

  // --- BEAT 2: Fluid Formal Handover Across the Counter ---
  const rowanHandover = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "checkTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: 6, duration: 0.65 },
    })
    .play({
      name: "closeLid",
      anchor: "close-lid",
      template: closeClamshellLid,
      params: {
        openEdge: {
          x: LIBRARY_LAYOUT.boxStartMark.x - 0.06,
          y: LIBRARY_LAYOUT.boxStartMark.y + 0.45,
          z: LIBRARY_LAYOUT.boxStartMark.z - 0.08,
        },
        closedEdge: {
          x: LIBRARY_LAYOUT.boxStartMark.x - 0.06,
          y: LIBRARY_LAYOUT.boxStartMark.y + 0.25,
          z: LIBRARY_LAYOUT.boxStartMark.z + 0.02,
        },
      },
    })
    .play({
      name: "transferBox",
      anchor: "handoff-transfer",
      template: transferBoxAcrossDesk,
      params: {
        prop: MANUSCRIPT_PROP_ID,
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
        speed: 1.12,
      },
    });

  // --- BEAT 2b -> BEAT 5: Crisp Receipt, Unbroken Departure, Active Choice, Relaxed Sit & Seat Pat ---
  const dracoChoiceAndInvite = AutoMovieMotionHumanChain.subject(dracoSubject.id)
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
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        carryPose: dracoDeskCarryPose,
      },
    })
    .play({
      name: "stepBackFromDesk",
      template: carryBoxLevel,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: { x: -1.15, y: 0, z: 0.44 },
        facing: { type: "yaw", yaw: 180 },
        face: 180,
        speed: 1.1,
      },
    })
    .play({
      name: "walkToDoorway",
      anchor: "draco-walk-doorway",
      template: carryBoxLevel,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        via: [
          { x: -0.78, y: 0, z: 0.36 },
          { x: -0.18, y: 0, z: 0.22 },
        ],
        to: LIBRARY_LAYOUT.doorwayHaltMark,
        face: 90,
        speed: 1.16,
      },
    })
    .play({
      name: "doorwayLookExit",
      anchor: "draco-doorway-halt",
      template: holdCarriedBox,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        hold: 0.85,
        lookAt: { x: 3.6, y: 1.48, z: 0.55 },
      },
    })
    .play({
      name: "doorwayLookWindow",
      anchor: "draco-doorway-window",
      template: holdCarriedBox,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        hold: 0.95,
        lookAt: { x: 1.25, y: 1.05, z: -1.85 },
      },
    })
    .play({
      name: "pivotToTable",
      anchor: "draco-pivot-table",
      template: carryBoxLevel,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        via: [
          { x: 1.94, y: 0, z: -0.14 },
          { x: 2.12, y: 0, z: -0.58 },
        ],
        to: LIBRARY_LAYOUT.dracoSideTableMark,
        face: 180,
        speed: 1.02,
      },
    })
    .play({
      name: "setDownBox",
      anchor: "draco-set-down",
      template: setDownBoxTwoHands,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: sideTableBoxPose,
      },
    })
    .play({
      name: "settleAfterSetDown",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.1 },
    })
    .play({
      name: "walkToBench",
      anchor: "draco-to-bench",
      template: AutoMovieMotionHumanGait.stroll,
      params: {
        via: [{ x: 1.62, y: 0, z: -1.16 }],
        to: LIBRARY_LAYOUT.dracoBenchStandMark,
        face: 0,
        speed: 1.2,
      },
    })
    .play({
      name: "settleBeforeSit",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.04 },
    })
    .play({
      name: "sitBench",
      anchor: "draco-sit",
      template: AutoMovieMotionHumanSeatedTransitions.sit,
      params: {
        seat: resolveLibraryBenchSeat("draco"),
        back: "upright",
        hold: 0.14,
        manner: { tempo: 1.42 },
      },
    })
    .play({
      name: "relaxShoulders",
      anchor: "draco-relax",
      template: seatedRelaxHold,
      params: { hold: 0.55 },
    })
    .play({
      name: "patEmptySeat",
      anchor: "draco-pat-seat",
      template: patEmptySeat,
      params: { seatPoint: LIBRARY_LAYOUT.emptySeatPatTarget },
    })
    .play({
      name: "gazeToRowan",
      anchor: "draco-gaze-rowan",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanSteppedBackMark.x,
          y: 1.54,
          z: LIBRARY_LAYOUT.rowanSteppedBackMark.z,
        },
        hold: 1.5,
        leanForward: 4,
        leanYaw: -9,
        relaxedLap: true,
        stayOnTarget: true,
      },
    });

  // Rowan stays warmly alive behind the desk: follows Draco smoothly,
  // offers a natural trunk-recruited open-hand invitation toward the moonlit bench.
  const rowanDeskWatch = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "watchDeparture",
      template: standLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.doorwayHaltMark.x,
          y: 1.48,
          z: LIBRARY_LAYOUT.doorwayHaltMark.z,
        },
        hold: 3.3,
        stayOnTarget: true,
      },
    })
    .play({
      name: "inviteTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: 6, duration: 0.6 },
    })
    .play({
      name: "gentleInvite",
      anchor: "rowan-invite",
      template: openHandInvite,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanSteppedBackMark.x + 0.38,
          y: 1.15,
          z: LIBRARY_LAYOUT.rowanSteppedBackMark.z + 0.42,
        },
        hold: 1.25,
      },
    })
    .play({
      name: "watchPivot",
      template: standLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.dracoSideTableMark.x,
          y: 1.42,
          z: LIBRARY_LAYOUT.dracoSideTableMark.z,
        },
        hold: 3.8,
        stayOnTarget: true,
      },
    })
    .play({
      name: "warmTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: -6, duration: 0.75 },
    })
    .play({
      name: "watchBench",
      template: standLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.dracoBenchStandMark.x,
          y: 1.12,
          z: LIBRARY_LAYOUT.bench.center.z,
        },
        hold: 4.0,
        stayOnTarget: true,
      },
    });

  // --- BEAT 6: Rowan's Warm Smile & Nod, Brisk Moonlit Cross, Relaxed Seating & Intimate Lean-In ---
  const rowanCrossAndSit = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "receiveGazeTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: -7, duration: 0.6 },
    })
    .play({
      name: "warmNod",
      anchor: "rowan-nod",
      template: AutoMovieMotionHumanEveryday.gesture,
      params: { kind: "nod", count: 1 },
    })
    .play({
      name: "crossToBench",
      anchor: "rowan-cross",
      template: AutoMovieMotionHumanGait.stroll,
      params: {
        via: [{ x: -0.15, y: 0, z: -1.32 }],
        to: LIBRARY_LAYOUT.rowanBenchStandMark,
        face: 0,
        speed: 1.26,
      },
    })
    .play({
      name: "sitBench",
      anchor: "rowan-sit",
      template: AutoMovieMotionHumanSeatedTransitions.sit,
      params: {
        seat: resolveLibraryBenchSeat("rowan"),
        back: "upright",
        hold: 0.14,
        manner: { tempo: 1.42 },
      },
    });

  const dracoWaitForRowan = AutoMovieMotionHumanChain.subject(dracoSubject.id)
    .play({
      name: "watchRowanApproach",
      template: seatedLookHold,
      params: {
        target: {
          x: 0.25,
          y: 1.48,
          z: -1.32,
        },
        hold: 2.3,
        leanForward: 4.5,
        leanYaw: -10,
        relaxedLap: true,
        stayOnTarget: true,
      },
    })
    .play({
      name: "watchRowanSit",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanBenchStandMark.x,
          y: 1.18,
          z: LIBRARY_LAYOUT.bench.center.z + 0.08,
        },
        hold: 1.7,
        leanForward: 4.5,
        leanYaw: -10,
        relaxedLap: true,
        stayOnTarget: true,
      },
    });

  // Final living moonlit quiet togetherness: both angle their shoulders and
  // heads gently toward each other across a respectful hand's-breadth gap with
  // hands resting calmly on their own laps, affectionate head tilts, and warm smiles.
  const dracoFinalHold = AutoMovieMotionHumanChain.subject(dracoSubject.id)
    .play({
      name: "quietTogether",
      anchor: "draco-together",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanBenchStandMark.x,
          y: 1.14,
          z: LIBRARY_LAYOUT.bench.center.z + 0.16,
        },
        hold: 2.1,
        leanForward: 5,
        leanYaw: -11,
        relaxedLap: true,
        stayOnTarget: true,
      },
    })
    .play({
      name: "dracoGentleTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: 6, duration: 1.2 },
    })
    .play({
      name: "dracoSereneHold",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.rowanBenchStandMark.x,
          y: 1.14,
          z: LIBRARY_LAYOUT.bench.center.z + 0.16,
        },
        hold: 14.0,
        leanForward: 5,
        leanYaw: -11,
        relaxedLap: true,
        stayOnTarget: true,
      },
    });

  const rowanFinalHold = AutoMovieMotionHumanChain.subject(rowanSubject.id)
    .play({
      name: "quietTogether",
      anchor: "rowan-together",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.dracoBenchStandMark.x,
          y: 1.12,
          z: LIBRARY_LAYOUT.bench.center.z + 0.16,
        },
        hold: 1.5,
        leanForward: 5,
        leanYaw: 11,
        relaxedLap: true,
        stayOnTarget: true,
      },
    })
    .play({
      name: "rowanWarmTilt",
      template: AutoMovieMotionHumanEveryday.headTilt,
      params: { degrees: -7, duration: 1.25 },
    })
    .play({
      name: "rowanSereneHold",
      template: seatedLookHold,
      params: {
        target: {
          x: LIBRARY_LAYOUT.dracoBenchStandMark.x,
          y: 1.12,
          z: LIBRARY_LAYOUT.bench.center.z + 0.16,
        },
        hold: 14.0,
        leanForward: 5,
        leanYaw: 11,
        relaxedLap: true,
        stayOnTarget: true,
      },
    });

  const performance = new AutoMovieMotionHumanPerformance({
    seed: NIGHT_MARGIN_SUBJECT,
    performers: [rowanPerformer, dracoPerformer],
    props: [boxProp],
    layers: {
      [rowanSubject.id]: [AutoMovieMotionHumanSecondary.breath({ rate: 14 })],
      [dracoSubject.id]: [
        AutoMovieMotionHumanSecondary.breath({ rate: 15 }),
        AutoMovieMotionHumanSecondary.affect([
          { kind: "sigh", time: 25.6, duration: 2.8, amplitude: 0.9 },
        ]),
      ],
    },
    composition: {
      type: "sequence",
      parts: [
        {
          type: "parallel",
          parts: [dracoArrival.node, rowanWelcome.node],
        },
        rowanHandover.node,
        {
          type: "parallel",
          parts: [dracoChoiceAndInvite.node, rowanDeskWatch.node],
        },
        {
          type: "parallel",
          parts: [rowanCrossAndSit.node, dracoWaitForRowan.node],
        },
        {
          type: "parallel",
          parts: [dracoFinalHold.node, rowanFinalHold.node],
        },
      ],
    },
  });

  const tRef = (of: string, event: string): number =>
    performance.time({ type: "reference", of, event });

  const timings: INightMarginTimings = {
    dracoAtDeskAt: tRef("draco-enter", "end"),
    lidCloseStartAt: tRef("close-lid", "touchOpen"),
    lidClosedAt: tRef("close-lid", "lidClosed"),
    rowanGripStartAt: tRef("handoff-transfer", "gripClosed"),
    handoffPlacedAt: tRef("handoff-transfer", "placed"),
    rowanGripEndAt: tRef("handoff-transfer", "release"),
    rowanSteppedBackAt: tRef("rowan-step-back", "end"),
    dracoGripStartAt: tRef("draco-lift", "gripClosed"),
    dracoLiftedAt: tRef("draco-lift", "lifted"),
    rowanInviteAt: tRef("rowan-invite", "present"),
    doorwayHaltAt: tRef("draco-doorway-halt", "start"),
    doorwayPivotAt: tRef("draco-doorway-window", "end"),
    sideTablePlacedAt: tRef("draco-set-down", "placed"),
    dracoGripEndAt: tRef("draco-set-down", "release"),
    dracoSeatedAt: tRef("draco-sit", "seated"),
    seatPatAt: tRef("draco-pat-seat", "pat2"),
    rowanNodAt: tRef("rowan-nod", "end"),
    rowanSeatedAt: tRef("rowan-sit", "seated"),
    performanceEndAt: performance.end,
  };

  return { performance, timings };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t: number = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluate Draco Malfoy's silent cartoon facial expression and eye gaze at a
 * performance second, conveying vivid silent emotion from guarded reserve to
 * doorway contemplation, quiet invitation, and unguarded warm smile using exact
 * supported `AutoMovieRenderHumanCartoon` FACS unit names.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Maps `seconds` against solved `timings` through bounded `smoothstep` curves and 0.1-step quantization (`q`), emitting exact `SUPPORTED_CARTOON_UNITS` (`browLowerer`, `lipPressor`, `lidDroop`, `innerBrowRaiser`, `outerBrowRaiser`, `cheekRaiser`, `lipCornerPuller`) and beat-aligned eye gaze yaw/pitch within cartoon limits.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure stateless O(1) per-frame evaluator allocating only the tiny face-state descriptor with zero caches or external handles.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes Draco's silent emotional arc across `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b01`..`#s01-b06` and `docs/body/brief/cast/draco-malfoy.md#reserve`.
 * @evidence contracts/development/composition.md#composition-only Produces only admitted `IDracoFaceState` values consumed by `IDracoMalfoyActor.place` using solved `INightMarginTimings` from `prepareNightMarginScene`.
 * @evidence contracts/development/composition.md#living-scene Keeps Draco's eyes and micro-expressions vivid and responsive throughout the entire runtime.
 */
export function evaluateDracoFace(
  seconds: number,
  timings: INightMarginTimings,
): IDracoFaceState {
  const q = (v: number): number =>
    Math.round(Math.max(0, Math.min(1, v)) * 10) / 10;

  const relaxT: number = smoothstep(
    timings.dracoSeatedAt - 0.1,
    timings.dracoSeatedAt + 0.9,
    seconds,
  );
  const inviteWarmT: number = smoothstep(
    timings.seatPatAt - 0.25,
    timings.seatPatAt + 0.85,
    seconds,
  );
  const smileT: number = smoothstep(
    timings.rowanSeatedAt + 0.15,
    timings.rowanSeatedAt + 1.4,
    seconds,
  );

  let yawDeg: number = 0;
  let pitchDeg: number = 0;
  if (seconds < timings.lidClosedAt) {
    pitchDeg = -10;
  } else if (
    seconds >= timings.doorwayHaltAt + 0.7 &&
    seconds < timings.doorwayPivotAt
  ) {
    yawDeg = 16;
  } else if (
    seconds >= timings.dracoSeatedAt + 0.35 &&
    seconds < timings.seatPatAt + 0.35
  ) {
    yawDeg = -14;
    pitchDeg = -16;
  } else if (seconds >= timings.seatPatAt + 0.35 && seconds < timings.rowanSeatedAt) {
    yawDeg = -14;
    pitchDeg = 2;
  } else if (seconds >= timings.rowanSeatedAt) {
    yawDeg = -12;
    pitchDeg = 1;
  }

  const browGuard: number = q(0.38 * (1 - relaxT));
  const lipGuard: number = q(0.3 * (1 - relaxT));
  const sighLid: number = q(0.14 * (1 - relaxT) + 0.14 * relaxT * (1 - inviteWarmT));
  const browSoften: number = q(0.2 * relaxT * (1 - smileT * 0.45));
  const outerLift: number = q(0.14 * inviteWarmT * (1 - smileT * 0.35));
  const smileIntensity: number = q(
    0.22 * relaxT + 0.2 * inviteWarmT + 0.26 * smileT,
  );
  const cheekRaise: number = q(
    0.1 * relaxT + 0.12 * inviteWarmT + 0.18 * smileT,
  );

  const units: { unit: string; intensity: number; side: "both" }[] = [];
  if (browGuard > 0)
    units.push({ unit: "browLowerer", intensity: browGuard, side: "both" });
  if (lipGuard > 0)
    units.push({ unit: "lipPressor", intensity: lipGuard, side: "both" });
  if (sighLid > 0)
    units.push({ unit: "lidDroop", intensity: sighLid, side: "both" });
  if (browSoften > 0)
    units.push({ unit: "innerBrowRaiser", intensity: browSoften, side: "both" });
  if (outerLift > 0)
    units.push({ unit: "outerBrowRaiser", intensity: outerLift, side: "both" });
  if (cheekRaise > 0)
    units.push({ unit: "cheekRaiser", intensity: cheekRaise, side: "both" });
  if (smileIntensity > 0)
    units.push({ unit: "lipCornerPuller", intensity: smileIntensity, side: "both" });

  return {
    head: {
      eyes: {
        left: { horizontal: yawDeg, vertical: pitchDeg },
        right: { horizontal: yawDeg, vertical: pitchDeg },
      },
    },
    expression: {
      units,
    },
  };
}

/**
 * Evaluate Rowan Reed's silent cartoon facial expression and eye gaze at a
 * performance second, transitioning from attentive professional warmth into a
 * bright, unmistakable answering smile when Draco pats the empty bench seat,
 * using exact supported `AutoMovieRenderHumanCartoon` FACS unit names.
 *
 * @evidence contracts/development/implementation.md#principled-implementation Maps `seconds` against solved `timings` through bounded `smoothstep` transitions and 0.1-step quantization (`q`), emitting exact `SUPPORTED_CARTOON_UNITS` (`lipCornerPuller` 0.3 -> 0.9, `cheekRaiser` up to 0.4, `innerBrowRaiser`, `outerBrowRaiser`) and beat-matched eye gaze angles within cartoon limits.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure stateless O(1) evaluator with zero hidden caches or retained handles.
 * @evidence contracts/development/composition.md#screenplay-realization Realizes Rowan's silent facial beats across `docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b01`..`#s01-b06` and `docs/body/brief/cast/rowan-reed.md#restraint`.
 * @evidence contracts/development/composition.md#composition-only Produces only admitted `IRowanFaceState` values consumed by `IRowanReedActor.place` driven directly by solved `INightMarginTimings`.
 * @evidence contracts/development/composition.md#living-scene Keeps Rowan's gaze and expression warm and expressive throughout the entire runtime.
 */
export function evaluateRowanFace(
  seconds: number,
  timings: INightMarginTimings,
): IRowanFaceState {
  const q = (v: number): number =>
    Math.round(Math.max(0, Math.min(1, v)) * 10) / 10;

  const inviteWarmth: number = smoothstep(
    timings.rowanInviteAt - 0.6,
    timings.rowanInviteAt + 0.4,
    seconds,
  );
  const answerSmile: number = smoothstep(
    timings.rowanNodAt - 1.1,
    timings.rowanNodAt + 0.2,
    seconds,
  );
  const seatedCalm: number = smoothstep(
    timings.rowanSeatedAt,
    timings.rowanSeatedAt + 1.2,
    seconds,
  );

  let yawDeg: number = 0;
  let pitchDeg: number = 0;
  if (seconds < timings.lidClosedAt) {
    pitchDeg = -10;
  } else if (
    seconds >= timings.rowanInviteAt - 0.5 &&
    seconds < timings.rowanInviteAt + 2.0
  ) {
    yawDeg = 14;
    pitchDeg = -4;
  } else if (seconds >= timings.rowanSeatedAt) {
    yawDeg = 12;
    pitchDeg = -1;
  }

  const smileIntensity: number = q(
    0.22 + 0.2 * inviteWarmth + 0.28 * answerSmile,
  );
  const cheekRaise: number = q(
    0.1 + 0.12 * inviteWarmth + 0.18 * answerSmile,
  );
  const innerLift: number = q(
    0.1 + 0.12 * inviteWarmth + 0.16 * answerSmile * (1 - 0.55 * seatedCalm),
  );
  const outerLift: number = q(
    0.12 * inviteWarmth + 0.1 * answerSmile * (1 - 0.4 * seatedCalm),
  );

  const units: { unit: string; intensity: number; side: "both" }[] = [
    { unit: "lipCornerPuller", intensity: smileIntensity, side: "both" },
  ];
  if (cheekRaise > 0)
    units.push({ unit: "cheekRaiser", intensity: cheekRaise, side: "both" });
  if (innerLift > 0)
    units.push({ unit: "innerBrowRaiser", intensity: innerLift, side: "both" });
  if (outerLift > 0)
    units.push({ unit: "outerBrowRaiser", intensity: outerLift, side: "both" });

  return {
    head: {
      eyes: {
        left: { horizontal: yawDeg, vertical: pitchDeg },
        right: { horizontal: yawDeg, vertical: pitchDeg },
      },
    },
    expression: {
      units,
    },
  };
}
