import type {
  IAutoMovieComposition,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanLayer,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanCarrying as Carrying,
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanEveryday as Everyday,
  AutoMovieMotionHumanGait as Gait,
  AutoMovieMotionHumanLocomotion as Locomotion,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSecondary as Secondary,
} from "@automovie/motions";

import { createAlchemicalManuscriptModel } from "../../../entities/alchemicalManuscript";
import {
  DRACO_SUBJECT_ID,
  prepareDracoSubject,
  type IDracoSubject,
} from "../../../entities/dracoMalfoy";
import {
  LIBRARY_LAYOUT,
  resolveLibraryBenchSeat,
} from "../../../entities/hogwartsLibrary";
import {
  prepareRowanSubject,
  ROWAN_SUBJECT_ID,
  type IRowanSubject,
} from "../../../entities/rowanReed";
import {
  closeManuscriptLid,
  inspectManuscript,
  inviteBenchGesture,
  partingGlance,
  patBenchSeat,
  seatedTogetherHold,
  seatedWatchPartner,
  standWatching,
  twoHandLiftManuscript,
  twoHandSetDownManuscript,
  twoHandSlideManuscript,
} from "../../../laws/manuscriptHandling";

/** Registered subject id for the full 52.0 s film. */
export const NIGHT_MARGIN_SUBJECT = "night-margin" as const;

/** Registered prop subject id for the archival clamshell manuscript box. */
export const MANUSCRIPT_PROP_ID = "alchemical-manuscript" as const;

/** Authoritative runtime of 〈밤의 여백〉 in film seconds. */
export const NIGHT_MARGIN_DURATION_SECONDS = 52.0;

/** Authoritative delivery frame rate in fps. */
export const NIGHT_MARGIN_FPS = 30;

/** Pre-roll lead-in seconds before Film Frame 0 so Beat 1 opens in motion. */
export const NIGHT_MARGIN_PRE_ROLL_SECONDS = 1.8;

/** Resolved film-second timestamps of every causal landmark across all 6 beats. */
export interface INightMarginTimings {
  readonly preRollSeconds: number;
  readonly dracoAtDeskAt: number;
  readonly lidCloseStartAt: number;
  readonly lidClosedAt: number;
  readonly rowanGripStartAt: number;
  readonly handoffPlacedAt: number;
  readonly rowanGripEndAt: number;
  readonly dracoGripStartAt: number;
  readonly dracoLiftedAt: number;
  readonly partingGlanceAt: number;
  readonly doorwayHaltAt: number;
  readonly doorwayPivotAt: number;
  readonly sideTablePlacedAt: number;
  readonly dracoGripEndAt: number;
  readonly dracoSeatedAt: number;
  readonly boxGlanceAt: number;
  readonly seatPatAt: number;
  readonly rowanNodAt: number;
  readonly rowanSeatedAt: number;
}

/** Prepared deterministic performance, subjects, timings, and diagnostics for `night-margin`. */
export interface INightMarginPreparedScene {
  readonly durationSeconds: number;
  readonly preRollSeconds: number;
  readonly draco: IDracoSubject;
  readonly rowan: IRowanSubject;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly timings: INightMarginTimings;
  readonly errors: readonly IAutoMovieMotionError[];
  readonly warnings: readonly IAutoMovieMotionError[];
  /** Lid hinge opening in radians (`0` closed, `~1.35` open) at any film second. */
  lidOpenRadiansAt(filmSeconds: number): number;
}

/** Convert film seconds (`0..52`) to performance clock seconds (`preRoll + filmSeconds`). */
export function toPerformanceSeconds(
  filmSeconds: number,
  timings: Pick<INightMarginTimings, "preRollSeconds">,
): number {
  return timings.preRollSeconds + filmSeconds;
}

function yawQuaternion(degrees: number): {
  x: number;
  y: number;
  z: number;
  w: number;
} {
  const half = ((degrees * Math.PI) / 180) * 0.5;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

function smoothstep(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

function carryPoseAhead(
  rootPos: IAutoMovieVector3,
  yawDeg: number,
  forwardDist = 0.28,
  heightY = 1.0,
): IAutoMovieRigidTransform {
  const rad = (yawDeg * Math.PI) / 180;
  return {
    position: {
      x: rootPos.x + Math.sin(rad) * forwardDist,
      y: heightY,
      z: rootPos.z + Math.cos(rad) * forwardDist,
    },
    rotation: yawQuaternion(yawDeg - 180),
  };
}

let cachedScene: INightMarginPreparedScene | null = null;

/**
 * Prepare the complete 6-beat, 52.0 s silent cinema performance of
 * **〈밤의 여백〉 (`night-margin`)** strictly using native `@automovie/human`
 * Polygon Man + `@automovie/motions` templates and authoring operators.
 */
export function prepareNightMarginScene(): INightMarginPreparedScene {
  if (cachedScene !== null) return cachedScene;

  const preRoll = NIGHT_MARGIN_PRE_ROLL_SECONDS;
  const draco = prepareDracoSubject();
  const rowan = prepareRowanSubject();
  const manuscriptModel = createAlchemicalManuscriptModel();

  const trained = { type: "level", level: "trained" } as const;

  // Standing close enough to desk for natural ergonomic two-hand reach (zero stretch)
  const rowanWorkMark: IAutoMovieVector3 = { x: -0.78, y: 0, z: -0.82 };
  const dracoDeskStand: IAutoMovieVector3 = { x: -0.78, y: 0, z: 0.16 };

  // Carry geometry landmarks
  const dracoDeskCarryPos: IAutoMovieVector3 = {
    x: dracoDeskStand.x,
    y: 1.0,
    z: dracoDeskStand.z - 0.28,
  };
  const doorwayCarryYaw = 85.5;
  const doorwayCarryArrival = carryPoseAhead(
    LIBRARY_LAYOUT.doorwayHaltMark,
    doorwayCarryYaw,
    0.28,
    1.0,
  );
  const sideTableApproachYaw = 165;
  const sideTableCarryArrival = carryPoseAhead(
    LIBRARY_LAYOUT.dracoSideTableMark,
    sideTableApproachYaw,
    0.28,
    1.0,
  );

  // World gaze landmarks
  const doorwayLookPoint: IAutoMovieVector3 = {
    x: LIBRARY_LAYOUT.doorwayThreshold.x + 0.8,
    y: 1.48,
    z: LIBRARY_LAYOUT.doorwayThreshold.z,
  };
  const benchCenterPoint: IAutoMovieVector3 = {
    x: LIBRARY_LAYOUT.bench.center.x,
    y: LIBRARY_LAYOUT.bench.seatHeight + 0.35,
    z: LIBRARY_LAYOUT.bench.center.z,
  };
  const boxClosedLookPoint: IAutoMovieVector3 = {
    x: LIBRARY_LAYOUT.boxSideTableMark.x,
    y: LIBRARY_LAYOUT.boxSideTableMark.y + 0.05,
    z: LIBRARY_LAYOUT.boxSideTableMark.z,
  };
  const rowanInvitePalmPoint: IAutoMovieVector3 = {
    x: 0.04,
    y: 1.06,
    z: -0.92,
  };

  const dracoSeat = resolveLibraryBenchSeat("draco");
  const rowanSeat = resolveLibraryBenchSeat("rowan");

  // =========================================================================
  // DRACO MALFOY'S 6-BEAT CHAIN (Pre-roll -1.8 s -> Film 0..52 s)
  // Ordered first in `parallel.parts` so Rowan can sync cleanly to Draco anchors!
  // =========================================================================
  const dracoChain = AutoMovieMotionHumanChain.subject(DRACO_SUBJECT_ID)
    // Beat 1 (-1.8..3.4 s film): Brisk entry -> arrives cleanly facing straight north (-Z, 180 deg) at desk
    .play({
      name: "entryWalk",
      anchor: "draco.entryWalk",
      template: Gait.walk,
      params: {
        to: dracoDeskStand,
        via: [{ x: 0.85, y: 0, z: 0.44 }],
        pace: "fast",
        face: 180,
      },
    })
    // Beat 1 end & Beat 2a: Watches repaired manuscript cover, lid closing, and Rowan's level slide
    .play({
      name: "watchCover",
      anchor: "draco.watchCover",
      template: standWatching,
      params: {
        target: {
          type: "world",
          transform: {
            position: {
              x: LIBRARY_LAYOUT.boxStartMark.x,
              y: LIBRARY_LAYOUT.boxStartMark.y + 0.06,
              z: LIBRARY_LAYOUT.boxStartMark.z,
            },
            rotation: { x: 0, y: 0, z: 0, w: 1 },
          },
        },
        duration: 6.2,
      },
    })
    // Beat 2b: Composed eye-contact nod of thanks after Rowan steps back
    .play({
      name: "thankNod",
      anchor: "draco.thankNod",
      template: Everyday.gesture,
      params: {
        kind: "nod",
        count: 1,
        hold: 0.2,
      },
    })
    // Beat 2c: Level two-hand hook grip & lift to balanced waist carry height
    .play({
      name: "liftBox",
      anchor: "draco.liftBox",
      template: twoHandLiftManuscript,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        from: LIBRARY_LAYOUT.boxHandoffMark,
        to: dracoDeskCarryPos,
        approach: 0.5,
        liftSeconds: 0.8,
      },
    })
    // Beat 2d: Fluid level pivot toward the open golden corridor doorway (~95 deg turn)
    .play({
      name: "pivotToExit",
      anchor: "draco.pivotToExit",
      template: Carrying.turn,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        facing: { type: "yaw", yaw: doorwayCarryYaw },
        seconds: 2.75,
      },
    })
    // Beat 3a: Brisk, unobstructed walk along stone aisle toward open golden doorway
    .play({
      name: "walkToDoorway",
      anchor: "draco.walkToDoorway",
      template: Carrying.carryTray,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: LIBRARY_LAYOUT.doorwayHaltMark,
        arrival: doorwayCarryArrival,
        speed: "normal",
      },
    })
    // Beat 3b–4a: Over-the-shoulder parting glance catching Rowan's eye, then threshold pause (gold doorway -> silver bench)
    .play({
      name: "partingGlance",
      anchor: "draco.partingGlance",
      template: partingGlance,
      params: {
        partnerSubject: ROWAN_SUBJECT_ID,
        doorwayPoint: doorwayLookPoint,
        benchPoint: benchCenterPoint,
        glanceDuration: 2.2,
        doorwayCheckDuration: 1.15,
        benchDecideDuration: 1.05,
      },
    })
    // Beat 4b: Decisive pivot away from exit doorway toward the moonlit bench & side table (~80 deg)
    .play({
      name: "pivotToSideTable",
      anchor: "draco.pivotToSideTable",
      template: Carrying.turn,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        facing: { type: "yaw", yaw: sideTableApproachYaw },
        seconds: 2.55,
      },
    })
    // Beat 4c: Carries manuscript box calmly to the wooden side table
    .play({
      name: "walkToSideTable",
      anchor: "draco.walkToSideTable",
      template: Carrying.carryTray,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: LIBRARY_LAYOUT.dracoSideTableMark,
        arrival: sideTableCarryArrival,
        speed: "normal",
      },
    })
    // Square up straight north (180 deg) so box aligns flat with side table
    .play({
      name: "squareAtSideTable",
      anchor: "draco.squareAtSideTable",
      template: Carrying.turn,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        facing: { type: "yaw", yaw: 180 },
        seconds: 1.5,
      },
    })
    // Beat 4d: Crisp flat box placement on wooden side table & complete clean hand withdrawal
    .play({
      name: "setDownBox",
      anchor: "draco.setDownBox",
      template: twoHandSetDownManuscript,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "receiverLeft",
        rightSite: "receiverRight",
        to: {
          position: LIBRARY_LAYOUT.boxSideTableMark,
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
        lowerSeconds: 0.7,
        releaseSeconds: 0.22,
        recoverSeconds: 0.5,
      },
    })
    // Beat 4e: Steps gracefully to the right side of the moonlit window bench and turns cleanly to face +Z (0 deg)
    .play({
      name: "walkToBench",
      anchor: "draco.walkToBench",
      template: Gait.walk,
      params: {
        to: { x: LIBRARY_LAYOUT.dracoBenchStandMark.x, y: 0, z: -1.1 },
        pace: "normal",
        face: 0,
      },
    })
    // Beat 4f: Smooth unbroken sit + visible exhale settle (layered with Secondary.affect "sigh"!)
    .play({
      name: "sitOnBench",
      anchor: "draco.sitOnBench",
      template: Everyday.sit,
      params: {
        seat: dracoSeat,
        back: "upright",
        hold: 0.85,
      },
    })
    // Beat 5: Box glance -> empty seat -> two clear open-palm pats -> expectant gaze & head tilt
    .play({
      name: "patEmptySeat",
      anchor: "draco.patEmptySeat",
      template: patBenchSeat,
      params: {
        boxPoint: boxClosedLookPoint,
        seatPatPoint: LIBRARY_LAYOUT.emptySeatPatTarget,
        partnerSubject: ROWAN_SUBJECT_ID,
        side: "right",
        boxGlanceSeconds: 0.8,
        gazeHoldSeconds: 1.7,
      },
    })
    // Beat 6a: Warmly watches Rowan smile, nod, and walk across the moonlight
    .play({
      name: "watchRowanApproach",
      anchor: "draco.watchRowanApproach",
      template: seatedWatchPartner,
      params: {
        partnerSubject: ROWAN_SUBJECT_ID,
        duration: 5.5,
        headTiltDegrees: 4.5,
      },
    })
    // Beat 6b: Gently angles upper torso ~17 deg inward right toward Rowan, serene living smile hold
    .play({
      name: "seatedTogether",
      anchor: "draco.seatedTogether",
      template: seatedTogetherHold,
      params: {
        partnerSubject: ROWAN_SUBJECT_ID,
        torsoYawDegrees: -17,
        headTiltDegrees: -4.5,
        duration: 10.0,
      },
    });

  // =========================================================================
  // ROWAN REED'S 6-BEAT CHAIN (Pre-roll -1.8 s -> Film 0..52 s)
  // Ordered second in `parallel.parts` — syncs directly to Draco's anchors!
  // =========================================================================
  const rowanChain = AutoMovieMotionHumanChain.subject(ROWAN_SUBJECT_ID)
    // Beat 1: Already inspecting repaired spine under warm desk lamp -> withdraws & looks up warmly
    .play({
      name: "inspectSpine",
      anchor: "rowan.inspectSpine",
      template: inspectManuscript,
      params: {
        boxCenter: LIBRARY_LAYOUT.boxStartMark,
        lookUpSubject: DRACO_SUBJECT_ID,
        inspectDuration: 4.2,
        lookUpDuration: 1.6,
      },
    })
    // Beat 2a: Smoothly closes cloth-hinged lid revealing Korean paper label
    .play({
      name: "closeLid",
      anchor: "rowan.closeLid",
      template: closeManuscriptLid,
      params: {
        boxCenter: LIBRARY_LAYOUT.boxStartMark,
        side: "right",
        approach: 0.45,
        closeSeconds: 0.85,
        recover: 0.4,
      },
    })
    // Beat 2b: Two-hand level slide across desk, flat placement, and immediate clean hand withdrawal
    .play({
      name: "slideBox",
      anchor: "rowan.slideBox",
      template: twoHandSlideManuscript,
      params: {
        prop: MANUSCRIPT_PROP_ID,
        leftSite: "left",
        rightSite: "right",
        from: LIBRARY_LAYOUT.boxStartMark,
        to: LIBRARY_LAYOUT.boxHandoffMark,
        approach: 0.5,
        moveSeconds: 1.0,
        releaseSeconds: 0.22,
        recoverSeconds: 0.5,
      },
    })
    // Beat 2c: Respectful half-step back behind conservation desk
    .play({
      name: "stepBack",
      anchor: "rowan.stepBack",
      template: Locomotion.travel,
      params: {
        mode: "backpedal",
        path: [LIBRARY_LAYOUT.rowanSteppedBackMark],
        seconds: 1.1,
      },
    })
    // Beat 2d: Warm calm presence watching Draco nod, lift box, and pivot toward exit
    .play({
      name: "watchLift",
      anchor: "rowan.watchLift",
      template: standWatching,
      params: {
        target: { type: "site", entity: DRACO_SUBJECT_ID, site: "face" },
        duration: 4.6,
      },
    })
    // Beat 3a: Shifts smoothly to desk's open east end facing 52 deg toward doorway/window (NEVER blocking aisle!)
    .play({
      name: "shiftToDeskEnd",
      anchor: "rowan.shiftToDeskEnd",
      template: Gait.walk,
      params: {
        to: LIBRARY_LAYOUT.rowanDeskEndMark,
        pace: "slow",
        face: 52,
      },
    })
    // Beat 3b (synced to Draco's over-the-shoulder parting glance): low open-palm invitation to moonlit bench!
    .play({
      name: "inviteBench",
      anchor: "rowan.inviteBench",
      template: inviteBenchGesture,
      params: {
        benchPoint: benchCenterPoint,
        partnerSubject: DRACO_SUBJECT_ID,
        palmTarget: rowanInvitePalmPoint,
        side: "right",
        hold: 1.1,
      },
    })
    .sync({ of: "draco.partingGlance", event: "start", offset: 0.35 })
    // Beat 4–5: Quiet warm presence at desk end (~1.9 m across), slight gentle lean toward window
    .play({
      name: "watchAtBench",
      anchor: "rowan.watchAtBench",
      template: standWatching,
      params: {
        target: { type: "site", entity: DRACO_SUBJECT_ID, site: "face" },
        duration: 18.0,
        leanDegrees: 4,
      },
    })
    // Beat 6a (synced right as Draco finishes double-pat & holds expectant gaze): warm smile & genuine nod!
    .play({
      name: "acceptNod",
      anchor: "rowan.acceptNod",
      template: Everyday.gesture,
      params: {
        kind: "nod",
        count: 1,
        hold: 0.3,
      },
    })
    .sync({ of: "draco.patEmptySeat", event: "end", offset: -0.25 })
    // Beat 6b: Leaves amber desk for the first time, crossing silver moonlit flagstones to patted seat facing +Z (0 deg)
    .play({
      name: "walkToBench",
      anchor: "rowan.walkToBench",
      template: Gait.walk,
      params: {
        to: { x: LIBRARY_LAYOUT.rowanBenchStandMark.x, y: 0, z: -1.1 },
        via: [{ x: 0.14, y: 0, z: -0.98 }],
        pace: "normal",
        face: 0,
      },
    })
    // Beat 6c: Sits smoothly onto exact patted spot (~0.52 m hip spacing -> ~15–18 cm shoulder gap)
    .play({
      name: "sitOnBench",
      anchor: "rowan.sitOnBench",
      template: Everyday.sit,
      params: {
        seat: rowanSeat,
        back: "upright",
        hold: 0.3,
      },
    })
    // Beat 6d: Gently angles upper torso ~17 deg inward left toward Draco, serene living smile hold
    .play({
      name: "seatedTogether",
      anchor: "rowan.seatedTogether",
      template: seatedTogetherHold,
      params: {
        partnerSubject: DRACO_SUBJECT_ID,
        torsoYawDegrees: 17,
        headTiltDegrees: 4.5,
        duration: 10.0,
      },
    });

  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: DRACO_SUBJECT_ID,
      body: draco.body,
      at: LIBRARY_LAYOUT.dracoEntryStart,
      yaw: -90,
      proficiency: trained,
    },
    {
      subject: ROWAN_SUBJECT_ID,
      body: rowan.body,
      at: rowanWorkMark,
      yaw: 0,
      proficiency: trained,
    },
  ];

  const props: IAutoMovieMotionHumanProp[] = [
    AutoMovieMotionHumanObject.prop(MANUSCRIPT_PROP_ID, manuscriptModel, {
      at: LIBRARY_LAYOUT.boxStartMark,
      yaw: 0,
    }),
  ];

  const composition: IAutoMovieComposition = {
    type: "parallel",
    parts: [dracoChain.node, rowanChain.node],
  };

  // Whole-film living breathing layers + Draco's Beat 4 deep anatomical exhale ("sigh")
  const dracoBreath = Secondary.breath({ rate: 14 });
  const rowanBreath = Secondary.breath({ rate: 13 });
  const dracoExhaleSigh = Secondary.affect([
    {
      kind: "sigh",
      time: preRoll + 33.8,
      duration: 3.0,
      amplitude: 1.45,
    },
  ]);

  const dracoLayers: IAutoMovieMotionHumanLayer.IInput[] = [];
  if (dracoBreath.success && dracoBreath.value !== null) {
    dracoLayers.push(dracoBreath.value);
  }
  if (dracoExhaleSigh.success && dracoExhaleSigh.value !== null) {
    dracoLayers.push(dracoExhaleSigh.value);
  }
  const rowanLayers: IAutoMovieMotionHumanLayer.IInput[] = [];
  if (rowanBreath.success && rowanBreath.value !== null) {
    rowanLayers.push(rowanBreath.value);
  }

  const prepared = AutoMovieMotionHumanPerformance.prepare({
    seed: "night-margin-v2-clean-slate",
    performers,
    props,
    composition,
    layers: {
      [DRACO_SUBJECT_ID]: dracoLayers,
      [ROWAN_SUBJECT_ID]: rowanLayers,
    },
  });

  const performance = prepared.value;
  const errors = prepared.success ? [] : prepared.errors;
  const warnings = prepared.warnings ?? [];

  const readEventFilmTime = (
    subject: string,
    segName: string,
    eventName: string | null,
    fallbackFilmSeconds: number,
  ): number => {
    const seg = performance.segments(subject).find((s) => s.name === segName);
    if (seg === undefined) return fallbackFilmSeconds;
    if (eventName === null) return seg.offset - preRoll;
    if (eventName === "$end") return seg.offset + seg.motion.end - preRoll;
    const ev = seg.motion.events.find((e) => e.name === eventName);
    if (ev !== undefined) return seg.offset + ev.time - preRoll;
    return seg.offset - preRoll;
  };

  const timings: INightMarginTimings = {
    preRollSeconds: preRoll,
    dracoAtDeskAt: readEventFilmTime(DRACO_SUBJECT_ID, "entryWalk", "$end", 3.4),
    lidCloseStartAt: readEventFilmTime(ROWAN_SUBJECT_ID, "closeLid", "lidEdge", 5.95),
    lidClosedAt: readEventFilmTime(ROWAN_SUBJECT_ID, "closeLid", "lidClosed", 6.8),
    rowanGripStartAt: readEventFilmTime(ROWAN_SUBJECT_ID, "slideBox", "grip", 7.9),
    handoffPlacedAt: readEventFilmTime(ROWAN_SUBJECT_ID, "slideBox", "placed", 8.95),
    rowanGripEndAt: readEventFilmTime(ROWAN_SUBJECT_ID, "slideBox", "release", 9.2),
    dracoGripStartAt: readEventFilmTime(DRACO_SUBJECT_ID, "liftBox", "grip", 12.45),
    dracoLiftedAt: readEventFilmTime(DRACO_SUBJECT_ID, "liftBox", "lifted", 13.3),
    partingGlanceAt: readEventFilmTime(DRACO_SUBJECT_ID, "partingGlance", null, 19.2),
    doorwayHaltAt: readEventFilmTime(DRACO_SUBJECT_ID, "partingGlance", "doorwayCheck", 21.6),
    doorwayPivotAt: readEventFilmTime(DRACO_SUBJECT_ID, "pivotToSideTable", null, 24.1),
    sideTablePlacedAt: readEventFilmTime(DRACO_SUBJECT_ID, "setDownBox", "placed", 29.95),
    dracoGripEndAt: readEventFilmTime(DRACO_SUBJECT_ID, "setDownBox", "release", 30.2),
    dracoSeatedAt: readEventFilmTime(DRACO_SUBJECT_ID, "sitOnBench", "seated", 35.4),
    boxGlanceAt: readEventFilmTime(DRACO_SUBJECT_ID, "patEmptySeat", null, 36.4),
    seatPatAt: readEventFilmTime(DRACO_SUBJECT_ID, "patEmptySeat", "pat1", 37.9),
    rowanNodAt: readEventFilmTime(ROWAN_SUBJECT_ID, "acceptNod", null, 41.3),
    rowanSeatedAt: readEventFilmTime(ROWAN_SUBJECT_ID, "sitOnBench", "seated", 47.4),
  };

  const lidOpenRadiansAt = (filmSeconds: number): number => {
    const openAngle = 1.35;
    if (filmSeconds <= timings.lidCloseStartAt) return openAngle;
    if (filmSeconds >= timings.lidClosedAt) return 0;
    const u =
      (filmSeconds - timings.lidCloseStartAt) /
      Math.max(0.05, timings.lidClosedAt - timings.lidCloseStartAt);
    return openAngle * (1 - smoothstep(u));
  };

  cachedScene = {
    durationSeconds: NIGHT_MARGIN_DURATION_SECONDS,
    preRollSeconds: preRoll,
    draco,
    rowan,
    performance,
    timings,
    errors,
    warnings,
    lidOpenRadiansAt,
  };
  return cachedScene;
}
