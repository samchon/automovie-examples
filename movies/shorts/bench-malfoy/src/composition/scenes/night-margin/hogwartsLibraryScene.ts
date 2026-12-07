import {
  AutoMovieEngineBuiltRoute,
  AutoMovieEngineComposition,
} from "@automovie/engine";
import type {
  IAutoMovieBuiltRoute,
  IAutoMovieComposition,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanEveryday,
  AutoMovieMotionHumanGait,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSecondary,
  AutoMovieMotionHumanTouch,
} from "@automovie/motions";

import { DracoEntity } from "../../../entities/cast/DracoEntity";
import { RowanEntity } from "../../../entities/cast/RowanEntity";
import { ManuscriptBoxEntity } from "../../../entities/props/ManuscriptBoxEntity";
import { HogwartsLibrarySet } from "../../../entities/sets/HogwartsLibrarySet";
import {
  approachBoxBothHands,
  closeBoxLid,
  holdBoxStanding,
  holdSeated,
  inviteTowardBench,
  softenSeatedPosture,
  turnInPlace,
  turnWithBox,
  twoHandPlaceBox,
  walkWithBox,
  withdrawHands,
} from "../../../laws/libraryActions";

/**
 * One camera shot segment mapped onto the film clock with smooth lens drift.
 *
 * @evidence contracts/development/design.md#principled-representation Represents each shot cut by exact film-second bounds, start/end camera positions, start/end look-at targets and vertical FOV in degrees.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Carries only the camera framing data read by the film host during `seek` and `seekShot`.
 */
export interface ICameraShotSpec {
  /** Stable shot identifier matching the beat and editorial timeline. */
  readonly id: string;
  /** Human-readable beat description for inspection logs. */
  readonly label: string;
  /** Inclusive film start second. */
  readonly start: number;
  /** Exclusive film end second (equal to the next shot's start or film end). */
  readonly end: number;
  /** Camera world position at shot start, metres. */
  readonly fromPosition: IAutoMovieVector3;
  /** Camera world position at shot end, metres (gentle drift or subtle push). */
  readonly toPosition: IAutoMovieVector3;
  /** World look-at target at shot start, metres. */
  readonly fromTarget: IAutoMovieVector3;
  /** World look-at target at shot end, metres. */
  readonly toTarget: IAutoMovieVector3;
  /** Vertical field of view in degrees. */
  readonly fov: number;
}

/**
 * Named manuscript box custody phase on the film clock.
 *
 * @evidence contracts/development/design.md#principled-representation Uses a closed holder union (`"desk" | "rowan" | "draco" | "sideTable"`) with exact film-second transitions.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the custody transitions needed for scene-graph parenting and render custody checks.
 */
export interface IBoxCustodyEntry {
  /** Film second this holder takes custody of the manuscript box. */
  readonly from: number;
  /** Named holder node carrying the box in the displayed scene graph. */
  readonly holder: "desk" | "rowan" | "draco" | "sideTable";
}

/**
 * Resolved Hogwarts Library scene bundle prepared once from fixed inputs.
 *
 * @evidence contracts/development/design.md#principled-representation Bundles the prepared entities, deterministic `AutoMovieMotionHumanPerformance`, resolved beat timestamps, custody schedule and camera cuts under readonly fields.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the prepared handles and pure time readers needed by `nightMargin` film assembly and unit tests.
 */
export interface IHogwartsLibraryScene {
  /** Adult female Draco Malfoy cast entity. */
  readonly draco: DracoEntity;
  /** Adult male Rowan Reed cast entity. */
  readonly rowan: RowanEntity;
  /** Archival grey clamshell box and brown leather alchemical manuscript entity. */
  readonly box: ManuscriptBoxEntity;
  /** Hogwarts Library reading-room set entity. */
  readonly library: HogwartsLibrarySet;
  /** Resolved deterministic whole-scene motion performance. */
  readonly performance: AutoMovieMotionHumanPerformance;
  /** Target film duration in seconds (exact whole frames at 30 fps). */
  readonly durationSeconds: number;
  /** Ordered cinematic camera shots covering `#s01-b01` through `#s01-b06`. */
  readonly shots: readonly ICameraShotSpec[];
  /** Exact scene-graph custody schedule for the manuscript box. */
  readonly boxCustody: readonly IBoxCustodyEntry[];
  /** Resolved event timestamps in film seconds for tests and render audits. */
  readonly events: Readonly<{
    dracoAtDesk: number;
    lidCloseStart: number;
    lidClosed: number;
    rowanGripStart: number;
    rowanBoxPlaced: number;
    dracoGripStart: number;
    dracoLifted: number;
    dracoTurnedToExit: number;
    dracoExitPauseStart: number;
    rowanInviteOffer: number;
    dracoTurnedToWindow: number;
    dracoBoxPlacedOnSideTable: number;
    dracoSeated: number;
    dracoPatEmptySeat: number;
    rowanNodStart: number;
    rowanSeated: number;
    dracoWarmNod: number;
  }>;
  /** Sample the archival box clamshell lid angle in degrees at a film second. */
  readonly lidAngleAt: (seconds: number) => number;
  /** Sample the active camera shot and interpolated pose at a film second. */
  readonly cameraAt: (seconds: number) => {
    readonly shot: ICameraShotSpec;
    readonly position: IAutoMovieVector3;
    readonly target: IAutoMovieVector3;
    readonly fov: number;
  };
}

/**
 * Prepare the complete ~60-second 6-beat Hogwarts Library scene (`〈밤의 여백〉`)
 * once from its fixed cast, prop, set and screenplay staging decisions.
 *
 * @returns Immutable prepared scene with deterministic performance, lid curve,
 *   custody timeline and cinematic camera shots.
 *
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-desk Realizes the conservation desk exchange across `#s01-b01` and `#s01-b02` with clear two-handed box handling under the warm desk lamp.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b01 Draco enters from the lit corridor doorway, walks between tall bookcases to the warm-lit conservation desk and settles her gaze on the open manuscript box as Rowan looks up.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b02 Rowan inspects the open box, closes its hinged lid, grips both side notches, transfers the box horizontally across the desk, sets it flat and visibly withdraws both hands with a composed nod; Draco nods, lifts the box level with both hands and turns cleanly toward the exit aisle.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-window Realizes the exit aisle and moonlit window alcove progression across `#s01-b03` through `#s01-b06` with unobstructed sightlines between desk and bench.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b03 Draco walks measured steps toward the lit open corridor doorway while Rowan stays behind the conservation desk, turns toward the moonlit window bench and offers a restrained open-palm invitation before lowering his hand.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b04 Draco halts mid-stride facing the lit doorway for a clear autonomous pause, pivots toward the moonlit alcove, sets the box flat on the low side table, withdraws both hands, sits composedly on the far end of the backless bench and subtly softens her shoulders while Rowan remains behind the desk.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b05 Framed with the generous moonlit empty seat beside her, Draco looks down at the empty seat, lightly touches it once with an open palm, then turns her head and upper torso back toward Rowan at the desk and holds a steady gaze.
 * @evidence docs/body/screenplay/night-margin/010-hogwarts-library.md#s01-b06 Behind the warm-lit desk Rowan holds a beat of stillness, offers a slow warm nod, steps out from behind the counter, crosses into the moonlit alcove and sits ~one span away from Draco; both turn to face each other, Draco gives a small warm acknowledging nod and head tilt, and the moonlit two-shot lingers for ~5.5–6 seconds.
 * @evidence contracts/development/composition.md#screenplay-realization Traces every beat `#s01-b01`..`#s01-b06` to synced action anchors, built routes, custody handoffs and composed camera cuts; silent 3D delivery carries no dialogue audio track.
 * @evidence contracts/development/composition.md#composition-only Composes `DracoEntity`, `RowanEntity`, `ManuscriptBoxEntity`, `HogwartsLibrarySet`, installed `@automovie/motions` templates (`walk`, `stand`, `look`, `pickUp`, `carryTray`, `sit`, `touch`, `gesture`, `headTilt`, `breath`), `AutoMovieEngineBuiltRoute.plan` and `src/laws/libraryActions.ts`.
 * @evidence contracts/development/composition.md#living-scene Keeps both Draco and Rowan continuously performed with quiet breathing, purposeful holds, gaze tracking and clear off-beat staging across all 60 seconds.
 * @evidence contracts/development/implementation.md#principled-implementation Synchronizes every reaction and camera cut directly to resolved `AutoMovieMotionHumanPerformance` anchor times so no actor overlaps custody or clips furniture.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares entities, built routes and the single `AutoMovieMotionHumanPerformance` once; `lidAngleAt` and `cameraAt` evaluate in O(1) closed form on any seek.
 */
export function createHogwartsLibraryScene(): IHogwartsLibraryScene {
  const draco: DracoEntity = new DracoEntity();
  const rowan: RowanEntity = new RowanEntity();
  const box: ManuscriptBoxEntity = new ManuscriptBoxEntity();
  const library: HogwartsLibrarySet = new HogwartsLibrarySet();
  const lm = library.landmarks;

  // Verify walking legs through the built set via AutoMovieEngineBuiltRoute.plan.
  const builtEnv = library.buildBuiltEnvironment();
  const dracoEntryRoute: IAutoMovieBuiltRoute.IResult =
    AutoMovieEngineBuiltRoute.plan(builtEnv, {
      from: { space: "reading-room", point: lm.dracoEntry },
      to: { space: "reading-room", point: lm.dracoDeskMark },
      radius: 0.2,
      height: 1.72,
      at: 0,
      tolerance: 0.05,
    });
  if (!dracoEntryRoute.success) {
    throw new Error(
      `Draco entry route refused: ${JSON.stringify(dracoEntryRoute)}`,
    );
  }

  const rowanCrossRoute: IAutoMovieBuiltRoute.IResult =
    AutoMovieEngineBuiltRoute.plan(builtEnv, {
      from: { space: "reading-room", point: lm.rowanDeskMark },
      to: { space: "reading-room", point: lm.rowanBenchStandMark },
      radius: 0.2,
      height: 1.84,
      at: 48,
      tolerance: 0.05,
    });
  if (!rowanCrossRoute.success) {
    throw new Error(
      `Rowan cross route refused: ${JSON.stringify(rowanCrossRoute)}`,
    );
  }
  const rowanWideWaypoints: IAutoMovieVector3[] = [
    { x: 1.1, y: 0, z: -1.45 },
    { x: 2.16, y: 0, z: -0.4 },
  ];

  // --- Composition chains ---
  // Note: Rowan's chain establishes desk handoff timing, Draco syncs to Rowan's
  // hand withdrawal (`rowanWithdraw`), then Rowan syncs his invitation to Draco's
  // departure walk and his crossing to Draco's empty-seat invitation!
  // To avoid circular sync dependencies, we use a clean authored cue track for
  // the major dramatic handoff boundaries that both performers sync cleanly to,
  // while keeping intra-beat timing derived from each performer's own actions.

  const cues = {
    beats: [
      // #s01-b01..b02 Rowan begins inspecting & closing the lid once Draco reaches the desk (~3.0s).
      { name: "b02_inspect", time: 3.0 },
      // #s01-b03 Rowan begins his restrained open-palm invitation as Draco walks down the exit aisle (~16.8s).
      { name: "b03_invite", time: 16.8 },
    ],
  } as const;

  const carryY: number = 0.965;
  const carryForward: number = 0.37;
  const walkToTableDx: number =
    lm.dracoSideTableMark.x - lm.dracoExitPauseMark.x;
  const walkToTableDz: number =
    lm.dracoSideTableMark.z - lm.dracoExitPauseMark.z;
  const walkToTableYawDeg: number =
    (Math.atan2(walkToTableDx, walkToTableDz) * 180) / Math.PI;
  const walkToTableBoxYawDeg: number = walkToTableYawDeg - 180;

  // --- Rowan Reed's 60-second performance ---
  const rowanChain = AutoMovieMotionHumanChain.subject(rowan.subject)
    // #s01-b01 Behind the conservation desk, watching the open box then looking up as Draco arrives.
    .play({
      name: "stand",
      anchor: "rowanOpenWait",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 2.2 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "person", subject: draco.subject, region: "face" },
          recruit: "head",
          duration: 2.0,
        },
      }),
    )
    // #s01-b02 Inspect the open manuscript box (`b02_inspect`), then close its hinged lid.
    .play({
      name: "stand",
      anchor: "rowanInspectBox",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.45 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "prop", subject: box.subject, point: "center" },
          recruit: "head",
          duration: 0.42,
        },
      }),
    )
    .sync({ of: "beats", event: "b02_inspect" })
    .play({
      name: "closeBoxLid",
      anchor: "rowanCloseLid",
      template: closeBoxLid,
      params: {
        // West-hinged lid starts open at 105° on -X and folds cleanly flat onto the box.
        lidStart: {
          x: lm.boxDeskRowanSide.x - 0.24,
          y: lm.deskTopY + 0.28,
          z: lm.boxDeskRowanSide.z,
        },
        lidClosed: {
          x: lm.boxDeskRowanSide.x + 0.04,
          y: lm.deskTopY + box.height + 0.02,
          z: lm.boxDeskRowanSide.z,
        },
        side: "right",
        closeSeconds: 0.75,
        dwellSeconds: 0.15,
      },
    })
    // #s01-b02 Approach both side notches smoothly before taking custody.
    .play({
      name: "rowanGripBox",
      anchor: "rowanGripBox",
      template: approachBoxBothHands,
      params: {
        prop: box.subject,
        leftSite: box.rowanLeftHandleId,
        rightSite: box.rowanRightHandleId,
        reachSeconds: 0.85,
        settleSeconds: 0.1,
      },
    })
    // #s01-b02 Close both grips, lift horizontally across desk, set flat on Draco's side, release both hands.
    .play({
      name: "rowanTransferBox",
      anchor: "rowanTransferBox",
      template: twoHandPlaceBox,
      params: {
        prop: box.subject,
        leftSite: box.rowanLeftHandleId,
        rightSite: box.rowanRightHandleId,
        to: lm.boxDeskDracoSide,
        yaw: 0,
        clearanceLift: 0.065,
        moveSeconds: 0.95,
        releaseSeconds: 0.2,
        release: true,
        acquire: true,
      },
    })
    // #s01-b02 Visibly withdraw both hands clear of the box to his sides with a brief composed nod.
    .play({
      name: "withdrawHands",
      anchor: "rowanWithdrawHands",
      template: withdrawHands,
      params: {
        prop: box.subject,
        leftSite: box.rowanLeftHandleId,
        rightSite: box.rowanRightHandleId,
        clearSeconds: 0.3,
        holdSeconds: 0.3,
      },
    })
    .over((upper) =>
      upper.play({
        name: "gesture",
        template: AutoMovieMotionHumanEveryday.gesture,
        params: {
          kind: "nod",
          count: 1,
          hold: 0.15,
          effort: { time: -0.35, weight: -0.25 },
        },
      }),
    )
    // Watch Draco take the box and turn away while staying quietly behind the desk.
    .play({
      name: "stand",
      anchor: "rowanWatchTake",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 3.5 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "person", subject: draco.subject, region: "face" },
          recruit: "head",
          duration: 3.2,
        },
      }),
    )
    // #s01-b03 Restrained open-palm inviting gesture toward the moonlit window bench.
    .play({
      name: "inviteTowardBench",
      anchor: "rowanInviteBench",
      template: inviteTowardBench,
      params: {
        target: lm.windowBenchTarget,
        side: "left",
        holdSeconds: 1.5,
      },
    })
    .sync({ of: "beats", event: "b03_invite" })
    // #s01-b04..b05 Remain behind the desk, waiting calmly as Draco chooses and sits at the window.
    .play({
      name: "stand",
      anchor: "rowanWaitAtDesk",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 13.0 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "person", subject: draco.subject, region: "face" },
          cue: "seen",
          recruit: "head",
          duration: 12.5,
        },
      }),
    )
    // #s01-b06 Receive Draco's gaze with a brief stillness after her empty-seat pat, then offer an unmistakable slow warm nod.
    .play({
      name: "stand",
      anchor: "rowanReceiveGaze",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.45 },
    })
    .sync({ of: "dracoPatEmptySeat", event: "end" })
    .play({
      name: "stand",
      anchor: "rowanWarmNod",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.95 },
    })
    .over((upper) =>
      upper.play({
        name: "gesture",
        template: AutoMovieMotionHumanEveryday.gesture,
        params: {
          kind: "nod",
          count: 1,
          hold: 0.25,
          effort: { time: -0.5, weight: -0.2 },
        },
      }),
    )
    // #s01-b06 Turn cleanly toward the east end of the desk before stepping out into the reading room.
    .play({
      name: "rowanTurnFromDesk",
      anchor: "rowanTurnFromDesk",
      template: turnInPlace,
      params: { targetYaw: 87 },
    })
    .play({
      name: "stand",
      anchor: "rowanSettleDeskTurn",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.55 },
    })
    // #s01-b06 Walk calmly along a gentle wide curve into the moonlit alcove.
    .play({
      name: "rowanCrossToBench",
      anchor: "rowanCrossToBench",
      template: AutoMovieMotionHumanGait.walk,
      params: {
        to: lm.rowanBenchStandMark,
        via: rowanWideWaypoints,
        pace: "normal",
        manner: { pace: 1.1 },
      },
    })
    .play({
      name: "stand",
      anchor: "rowanSettleBenchArrival",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.55 },
    })
    // #s01-b06 Pivot cleanly in place to face -X before sitting ~one span from Draco.
    .play({
      name: "rowanTurnAtBench",
      anchor: "rowanTurnAtBench",
      template: turnInPlace,
      params: { targetYaw: -90 },
    })
    // #s01-b06 Sit cleanly on the moonlit bench ~one span away from Draco, then turn gently to look at her.
    .play({
      name: "sit",
      anchor: "rowanSitBench",
      template: AutoMovieMotionHumanEveryday.sit,
      params: {
        seat: lm.rowanSeat,
        back: "upright",
        hold: 0.3,
      },
    })
    .play({
      name: "holdSeated",
      anchor: "rowanFinalHold",
      template: holdSeated,
      params: { hold: 11.0 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "person", subject: draco.subject, region: "face" },
          cue: "seen",
          recruit: "auto",
          duration: 10.5,
        },
      }),
    );

  // --- Draco Malfoy's 60-second performance ---
  const dracoChain = AutoMovieMotionHumanChain.subject(draco.subject)
    // #s01-b01 Enter from the lit corridor doorway and walk cleanly between bookcases to the desk.
    .play({
      name: "walk",
      anchor: "dracoEnterWalk",
      template: AutoMovieMotionHumanGait.walk,
      params: {
        to: lm.dracoDeskMark,
        pace: "normal",
        manner: { pace: 0.72 },
        face: 180,
      },
    })
    // #s01-b01..b02 Stop facing Rowan across the counter; gaze settles on the open manuscript box while Rowan closes and transfers it.
    .play({
      name: "stand",
      anchor: "dracoWaitAtDesk",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 4.5 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "prop", subject: box.subject, point: "center" },
          recruit: "head",
          duration: 4.2,
        },
      }),
    )
    // #s01-b02 After Rowan has withdrawn his hands, give a brief composed nod.
    .play({
      name: "stand",
      anchor: "dracoReceiveNod",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.65 },
    })
    .over((upper) =>
      upper.play({
        name: "gesture",
        template: AutoMovieMotionHumanEveryday.gesture,
        params: {
          kind: "nod",
          count: 1,
          hold: 0.1,
          effort: { time: -0.35, weight: -0.3 },
        },
      }),
    )
    .sync({ of: "rowanWithdrawHands", event: "end" })
    // #s01-b02 Approach both side notches smoothly before lifting.
    .play({
      name: "dracoGripBox",
      anchor: "dracoGripBox",
      template: approachBoxBothHands,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        reachSeconds: 0.55,
        settleSeconds: 0.1,
      },
    })
    // #s01-b02 Close both grips and lift the box horizontally into a balanced waist-high carry pose.
    .play({
      name: "dracoLiftBox",
      anchor: "dracoLiftBox",
      template: twoHandPlaceBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        to: {
          x: lm.dracoDeskMark.x,
          y: carryY,
          z: lm.dracoDeskMark.z - carryForward,
        },
        yaw: 0,
        clearanceLift: 0.005,
        moveSeconds: 0.65,
        releaseSeconds: 0.15,
        release: false,
        acquire: true,
      },
    })
    // #s01-b02 Turn cleanly through east (+91°) toward the exit aisle while keeping the box level.
    .play({
      name: "turnWithBox",
      anchor: "dracoTurnToExit",
      template: turnWithBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        targetYaw: 2,
        carryForward,
        carryHeight: carryY,
        seconds: 1.3,
      },
    })
    // #s01-b03 Walk 2–3 measured steps toward the lit open corridor doorway (`dracoExitPauseMark`).
    .play({
      name: "walkWithBox",
      anchor: "dracoWalkExitAisle",
      template: walkWithBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        to: lm.dracoExitPauseMark,
        pace: "slow",
      },
    })
    // #s01-b04 Halt mid-stride facing the lit exit doorway (~1.35 s autonomous pause of choice).
    .play({
      name: "holdBoxStanding",
      anchor: "dracoExitPause",
      template: holdBoxStanding,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        hold: 1.35,
      },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "point", at: lm.corridorDoorwayTarget, frame: "world" },
          recruit: "head",
          duration: 1.2,
        },
      }),
    )
    // #s01-b04 Deliberately pivot toward the moonlit window alcove.
    .play({
      name: "turnWithBox",
      anchor: "dracoPivotToWindow",
      template: turnWithBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        targetYaw: walkToTableYawDeg,
        carryForward,
        carryHeight: carryY,
        seconds: 1.1,
      },
    })
    // #s01-b04 Walk to the low side table beside the far end of the moonlit bench.
    .play({
      name: "walkWithBox",
      anchor: "dracoWalkToSideTable",
      template: walkWithBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        to: lm.dracoSideTableMark,
        pace: "normal",
      },
    })
    // #s01-b04 Set the manuscript box cleanly flat onto the low wooden side table and release both hands.
    .play({
      name: "dracoSetBoxOnTable",
      anchor: "dracoSetBoxOnTable",
      template: twoHandPlaceBox,
      params: {
        prop: box.subject,
        leftSite: box.dracoLeftHandleId,
        rightSite: box.dracoRightHandleId,
        to: lm.boxSideTablePlace,
        yaw: walkToTableBoxYawDeg,
        clearanceLift: 0.025,
        moveSeconds: 0.8,
        releaseSeconds: 0.15,
        release: true,
      },
    })
    // Withdraw both hands cleanly and settle both feet before pivoting to the bench.
    .play({
      name: "stand",
      anchor: "dracoClearTable",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.55 },
    })
    // #s01-b04 Pivot cleanly in place toward the bench before stepping over.
    .play({
      name: "dracoTurnFromTable",
      anchor: "dracoTurnFromTable",
      template: turnInPlace,
      params: { targetYaw: -166 },
    })
    .play({
      name: "stand",
      anchor: "dracoSettleTableTurn",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.55 },
    })
    // #s01-b04 Step cleanly in front of the far end of the backless wooden bench.
    .play({
      name: "dracoStepToBench",
      anchor: "dracoStepToBench",
      template: AutoMovieMotionHumanGait.walk,
      params: {
        to: lm.dracoBenchStandMark,
        pace: "normal",
      },
    })
    .play({
      name: "stand",
      anchor: "dracoSettleBenchArrival",
      template: AutoMovieMotionHumanEveryday.stand,
      params: { hold: 0.55 },
    })
    // #s01-b04 Pivot cleanly in place to face -X before sitting.
    .play({
      name: "dracoTurnAtBench",
      anchor: "dracoTurnAtBench",
      template: turnInPlace,
      params: { targetYaw: -90 },
    })
    // #s01-b04 Sit composedly on the far end of the backless wooden bench.
    .play({
      name: "sit",
      anchor: "dracoSitBench",
      template: AutoMovieMotionHumanEveryday.sit,
      params: {
        seat: lm.dracoSeat,
        back: "upright",
        hold: 0.35,
      },
    })
    // #s01-b04 Visible dignified shoulder/posture softening as her hands settle on her lap.
    .play({
      name: "softenSeatedPosture",
      anchor: "dracoSoftenPosture",
      template: softenSeatedPosture,
      params: {
        settleSeconds: 0.6,
        holdSeconds: 0.25,
      },
    })
    // #s01-b05 Look clearly down at the generous moonlit empty seat beside her.
    .play({
      name: "holdSeated",
      anchor: "dracoLookEmptySeat",
      template: holdSeated,
      params: { hold: 0.7 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "point", at: lm.benchEmptySeatPatPoint, frame: "world" },
          cue: "seen",
          recruit: "head",
          duration: 0.65,
        },
      }),
    )
    // #s01-b05 Lightly touch/pat the empty bench space once with an open right palm.
    .play({
      name: "touch",
      anchor: "dracoPatEmptySeat",
      template: AutoMovieMotionHumanTouch.touch,
      params: {
        target: { kind: "prop", subject: "window-bench", point: "emptySeat" },
        hand: "right",
        kind: "pat",
        count: 1,
        hold: 0.25,
      },
    })
    // #s01-b05..b06 Turn head & upper torso back toward Rowan at the desk and hold an unhurried gaze as he answers and walks over.
    .play({
      name: "holdSeated",
      anchor: "dracoGazeWaitRowan",
      template: holdSeated,
      params: { hold: 7.5 },
    })
    .over((upper) =>
      upper.play({
        name: "look",
        template: AutoMovieMotionHumanEveryday.look,
        params: {
          target: { kind: "person", subject: rowan.subject, region: "face" },
          cue: "seen",
          recruit: "auto",
          duration: 7.2,
        },
      }),
    )
    // #s01-b06 Once Rowan is seated ~one span away, offer a small warm acknowledging nod & gentle head tilt, then hold serene moonlit two-shot.
    .play({
      name: "holdSeated",
      anchor: "dracoWarmResponse",
      template: holdSeated,
      params: { hold: 11.0 },
    })
    .over((upper) =>
      upper
        .play({
          name: "gesture",
          anchor: "dracoFinalNod",
          template: AutoMovieMotionHumanEveryday.gesture,
          params: {
            kind: "nod",
            count: 1,
            hold: 0.25,
            effort: { time: -0.55, weight: -0.25 },
          },
        })
        .play({
          name: "headTilt",
          template: AutoMovieMotionHumanEveryday.headTilt,
          params: {
            degrees: -6.5,
            duration: 1.8,
          },
        })
        .play({
          name: "look",
          template: AutoMovieMotionHumanEveryday.look,
          params: {
            target: { kind: "person", subject: rowan.subject, region: "face" },
            cue: "seen",
            recruit: "auto",
            duration: 4.5,
          },
        }),
    )
    .sync({ of: "rowanSitBench", event: "seated" });

  const composition: IAutoMovieComposition =
    AutoMovieEngineComposition.parallel(rowanChain, dracoChain);

  const performance: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed: "night-margin-hogwarts-library-v1",
      performers: [
        rowan.performer(lm.rowanDeskMark, 0),
        draco.performer(lm.dracoEntry, 180),
      ],
      props: [
        box.toMotionProp(lm.boxDeskRowanSide, 0),
        library.benchMotionProp(),
      ],
      cues,
      composition,
      layers: {
        [draco.subject]: [AutoMovieMotionHumanSecondary.breath({ rate: 13 })],
        [rowan.subject]: [AutoMovieMotionHumanSecondary.breath({ rate: 14 })],
      },
    });

  // Read exact realized event times from the resolved performance.
  const events = {
    dracoAtDesk: performance.time({ of: "dracoEnterWalk", event: "end" }),
    lidCloseStart: performance.time({ of: "rowanCloseLid", event: "lidContact" }),
    lidClosed: performance.time({ of: "rowanCloseLid", event: "lidClosed" }),
    rowanGripStart: performance.time({ of: "rowanTransferBox", event: "start" }),
    rowanBoxPlaced: performance.time({ of: "rowanTransferBox", event: "end" }),
    dracoGripStart: performance.time({ of: "dracoLiftBox", event: "start" }),
    dracoLifted: performance.time({ of: "dracoLiftBox", event: "placed" }),
    dracoTurnedToExit: performance.time({ of: "dracoTurnToExit", event: "end" }),
    dracoExitPauseStart: performance.time({ of: "dracoExitPause", event: "start" }),
    rowanInviteOffer: performance.time({ of: "rowanInviteBench", event: "offer" }),
    dracoTurnedToWindow: performance.time({ of: "dracoPivotToWindow", event: "end" }),
    dracoBoxPlacedOnSideTable: performance.time({
      of: "dracoSetBoxOnTable",
      event: "end",
    }),
    dracoSeated: performance.time({ of: "dracoSitBench", event: "seated" }),
    dracoPatEmptySeat: performance.time({
      of: "dracoPatEmptySeat",
      event: "ready",
    }),
    rowanNodStart: performance.time({ of: "rowanWarmNod", event: "start" }),
    rowanSeated: performance.time({ of: "rowanSitBench", event: "seated" }),
    dracoWarmNod: performance.time({ of: "dracoFinalNod", event: "strokeStart" }),
  } as const;

  const durationSeconds: number = 60;

  // Smooth lid closing curve synchronized strictly to Rowan's `closeBoxLid` events.
  const lidAngleAt = (seconds: number): number => {
    if (seconds <= events.lidCloseStart) return box.openingLidDegrees;
    if (seconds >= events.lidClosed) return 0;
    const u: number =
      (seconds - events.lidCloseStart) /
      Math.max(0.001, events.lidClosed - events.lidCloseStart);
    const smooth: number = u * u * (3 - 2 * u);
    return box.openingLidDegrees * (1 - smooth);
  };

  // Exact scene-graph custody transitions for the archival manuscript box.
  const boxCustody: readonly IBoxCustodyEntry[] = [
    { from: 0, holder: "desk" },
    { from: events.rowanGripStart, holder: "rowan" },
    { from: events.rowanBoxPlaced, holder: "desk" },
    { from: events.dracoGripStart, holder: "draco" },
    { from: events.dracoBoxPlacedOnSideTable, holder: "sideTable" },
  ];

  // Smooth cinematic camera plan preserving a clean 180-degree line across all 6 beats.
  const b02Start: number = Math.max(4.0, events.lidCloseStart - 0.8);
  const b02ReceiveStart: number = Math.max(
    b02Start + 2.0,
    events.rowanBoxPlaced + 0.7,
  );
  const b03Start: number = Math.max(
    b02ReceiveStart + 2.0,
    events.dracoTurnedToExit - 0.2,
  );
  const b04Start: number = Math.max(
    b03Start + 2.0,
    events.dracoExitPauseStart - 0.4,
  );
  const b04SitStart: number = Math.max(
    b04Start + 2.0,
    events.dracoTurnedToWindow + 0.4,
  );
  const b05Start: number = Math.max(
    b04SitStart + 2.0,
    events.dracoPatEmptySeat - 1.6,
  );
  const b06AnswerStart: number = Math.max(
    b05Start + 2.0,
    events.rowanNodStart - 0.9,
  );
  const b06TogetherStart: number = Math.min(
    55.0,
    Math.max(b06AnswerStart + 2.0, events.rowanSeated - 3.5),
  );

  const shots: readonly ICameraShotSpec[] = [
    {
      // #s01-b01 Wide-to-medium establishing shot down the bookcase aisle toward the warm-lit conservation desk.
      id: "s01-b01-enter",
      label: "Draco enters from lit corridor doorway to conservation desk",
      start: 0,
      end: b02Start,
      fromPosition: { x: 2.05, y: 1.58, z: 3.15 },
      toPosition: { x: 1.75, y: 1.50, z: 2.35 },
      fromTarget: { x: -0.35, y: 1.15, z: -0.65 },
      toTarget: { x: -0.35, y: 1.18, z: -1.05 },
      fov: 40,
    },
    {
      // #s01-b02a Medium two-shot across the conservation desk: Rowan closes lid, transfers box, withdraws hands.
      id: "s01-b02a-handoff",
      label: "Rowan closes lid, transfers manuscript box and withdraws hands",
      start: b02Start,
      end: b02ReceiveStart,
      fromPosition: { x: 1.38, y: 1.44, z: -0.58 },
      toPosition: { x: 1.30, y: 1.40, z: -0.78 },
      fromTarget: { x: -0.40, y: 1.16, z: -1.12 },
      toTarget: { x: -0.38, y: 1.12, z: -1.06 },
      fov: 36,
    },
    {
      // #s01-b02b Slightly tighter on Draco nodding, gripping both sides, lifting level and turning toward exit aisle.
      id: "s01-b02b-receive",
      label: "Draco nods, grips box horizontally and turns toward exit",
      start: b02ReceiveStart,
      end: b03Start,
      fromPosition: { x: 1.26, y: 1.46, z: -0.05 },
      toPosition: { x: 1.42, y: 1.48, z: 0.35 },
      fromTarget: { x: -0.35, y: 1.24, z: -0.75 },
      toTarget: { x: -0.35, y: 1.22, z: -0.45 },
      fov: 36,
    },
    {
      // #s01-b03 Deep staging: Draco walking toward lit open doorway while Rowan invites from behind the desk toward the moonlit bench.
      id: "s01-b03-depart-invite",
      label: "Draco walks toward lit doorway; Rowan invites toward moonlit bench",
      start: b03Start,
      end: b04Start,
      fromPosition: { x: -1.45, y: 1.52, z: 2.95 },
      toPosition: { x: -1.30, y: 1.50, z: 2.65 },
      fromTarget: { x: 0.35, y: 1.18, z: -0.45 },
      toTarget: { x: 0.55, y: 1.15, z: -0.35 },
      fov: 44,
    },
    {
      // #s01-b04a Medium shot of Draco halting facing the lit open corridor doorway, then pivoting toward the moonlit window.
      id: "s01-b04a-pause-pivot",
      label: "Draco pauses facing the lit exit doorway, then pivots to the window",
      start: b04Start,
      end: b04SitStart,
      fromPosition: { x: 1.15, y: 1.42, z: 3.15 },
      toPosition: { x: 0.95, y: 1.42, z: 3.05 },
      fromTarget: { x: -0.30, y: 1.22, z: 1.75 },
      toTarget: { x: 0.15, y: 1.20, z: 1.85 },
      fov: 38,
    },
    {
      // #s01-b04b Window alcove medium-wide: Draco sets box flat on low side table, sits on bench and softens posture (Rowan visible back at desk).
      id: "s01-b04b-place-sit",
      label: "Draco sets box on side table, sits on moonlit bench and softens posture",
      start: b04SitStart,
      end: b05Start,
      fromPosition: { x: 0.35, y: 1.44, z: 3.45 },
      toPosition: { x: 0.42, y: 1.36, z: 2.85 },
      fromTarget: { x: 2.25, y: 0.88, z: 2.65 },
      toTarget: { x: 2.38, y: 0.95, z: 2.10 },
      fov: 42,
    },
    {
      // #s01-b05 Strengthened empty-seat invitation: Draco on moonlit bench with generous moonlit empty seat beside her in frame.
      id: "s01-b05-empty-seat",
      label: "Draco looks at and lightly touches empty moonlit bench, then looks to Rowan",
      start: b05Start,
      end: b06AnswerStart,
      fromPosition: { x: 0.55, y: 1.24, z: 1.88 },
      toPosition: { x: 0.62, y: 1.22, z: 1.84 },
      fromTarget: { x: 2.48, y: 0.92, z: 1.88 },
      toTarget: { x: 2.48, y: 0.96, z: 1.92 },
      fov: 38,
    },
    {
      // #s01-b06a Medium shot of Rowan behind warm-lit desk receiving her gaze, offering a warm slow nod and stepping out.
      id: "s01-b06a-rowan-answers",
      label: "Rowan behind warm-lit desk nods warmly and steps out from counter",
      start: b06AnswerStart,
      end: b06TogetherStart,
      fromPosition: { x: 1.05, y: 1.46, z: -0.25 },
      toPosition: { x: 1.28, y: 1.46, z: -0.10 },
      fromTarget: { x: -0.25, y: 1.38, z: -1.72 },
      toTarget: { x: 0.15, y: 1.32, z: -1.42 },
      fov: 35,
    },
    {
      // #s01-b06b Serene moonlit two-shot: Rowan crosses and sits ~one span away; mutual gaze, Draco's poised nod/tilt, ~6s linger.
      id: "s01-b06b-moonlit-two-shot",
      label: "Rowan sits beside Draco in moonlight; quiet mutual gaze and final linger",
      start: b06TogetherStart,
      end: durationSeconds,
      fromPosition: { x: 0.15, y: 1.26, z: 2.35 },
      toPosition: { x: 0.48, y: 1.22, z: 2.15 },
      fromTarget: { x: 2.35, y: 0.96, z: 1.78 },
      toTarget: { x: 2.45, y: 1.02, z: 1.78 },
      fov: 38,
    },
  ];

  const cameraAt = (
    seconds: number,
  ): {
    readonly shot: ICameraShotSpec;
    readonly position: IAutoMovieVector3;
    readonly target: IAutoMovieVector3;
    readonly fov: number;
  } => {
    const clamped: number = Math.max(0, Math.min(durationSeconds, seconds));
    let active: ICameraShotSpec = shots[shots.length - 1]!;
    for (const candidate of shots) {
      if (clamped >= candidate.start && clamped < candidate.end) {
        active = candidate;
        break;
      }
    }
    const span: number = Math.max(0.001, active.end - active.start);
    const rawU: number = Math.max(
      0,
      Math.min(1, (clamped - active.start) / span),
    );
    const u: number = rawU * rawU * (3 - 2 * rawU);
    return {
      shot: active,
      position: {
        x: active.fromPosition.x + (active.toPosition.x - active.fromPosition.x) * u,
        y: active.fromPosition.y + (active.toPosition.y - active.fromPosition.y) * u,
        z: active.fromPosition.z + (active.toPosition.z - active.fromPosition.z) * u,
      },
      target: {
        x: active.fromTarget.x + (active.toTarget.x - active.fromTarget.x) * u,
        y: active.fromTarget.y + (active.toTarget.y - active.fromTarget.y) * u,
        z: active.fromTarget.z + (active.toTarget.z - active.fromTarget.z) * u,
      },
      fov: active.fov,
    };
  };

  return {
    draco,
    rowan,
    box,
    library,
    performance,
    durationSeconds,
    shots,
    boxCustody,
    events,
    lidAngleAt,
    cameraAt,
  };
}
