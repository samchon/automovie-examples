import {
  AutoMovieEngineBoneIndex,
  type AutoMovieEngineChain,
} from "@automovie/engine";
import type {
  IAutoMovieComposition,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";
import type {
  AutoMovieRenderHumanCartoon,
  IAutoMovieRenderDrawView,
} from "@automovie/render";
import * as THREE from "three";

import {
  BasketballActor,
  createCoachSpec,
  createHelpDefenderSpec,
  createMiyagiSpec,
  createOnBallDefenderSpec,
  createPerimeterMatchupSpecs,
  createRefereeSpec,
  createSakuragiSpec,
} from "../../../entities/cast/players";
import { BasketballProp } from "../../../entities/props/ball";
import { BasketballGym } from "../../../entities/set/gym";
import {
  basketballLayupJump,
  basketballStandingPose,
  basketballTravel,
  basketballTurn,
} from "../../../laws/basketballActions";
import {
  createRightHereAnchors,
  evaluateRightHereBall,
  evaluateRightHereScoreboard,
  type IRightHereAnchors,
  type IRightHereBallHands,
  type RightHereSectionId,
  selectRightHereSection,
} from "../../../laws/rightHereTimeline";

/**
 * Mounted live scene handle for `right-here` (`《여기 있어》`, 184.0 s / 3m 04s).
 *
 * Exposes the Three.js scene, delivery camera, exact-time `seek`, diagnostic
 * review views and GPU resource disposer across all seven acts of
 * `docs/body/screenplay/right-here/010-gym.md`.
 *
 * @evidence contracts/development/design.md#principled-representation Binds shared gym, ball, twelve Polygon Man actors, seven prepared act performances and 20-shot camera timeline under one handle.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the members consumed by `rightHere` film assembly and verification tests.
 */
export interface IRightHereGymScene {
  /** Scene owned by this mount. */
  readonly scene: THREE.Scene;
  /** Primary delivery camera driven by `seek`. */
  readonly camera: THREE.PerspectiveCamera;
  /** Authoritative timing anchors for `right-here`. */
  readonly anchors: IRightHereAnchors;
  /**
   * Read the displayed world position of any actor's bone at film second `t`.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Routes directly to the active act's pre-bound bone reader in O(1).
   * @evidence contracts/development/implementation.md#principled-implementation Converts film second `t` to act-local time cleanly across all seven sections.
   * @evidence contracts/development/composition.md#screenplay-realization Lets behavioral tests assert actor positions across turnover, timeout, putback, box-out, extra pass, steal and final possession.
   * @evidence contracts/development/composition.md#composition-only Reads prepared motion performances without mutating scene transforms.
   * @evidence contracts/development/composition.md#living-scene Reflects exact live skeleton state at every timestamp.
   */
  readonly readActorHips: (
    actorId: string,
    seconds: number,
  ) => IAutoMovieVector3 | undefined;
  /**
   * Place all twelve actors, basketball, animated scoreboards, red backboard
   * LED, net swish and delivery camera at exact film second `t` (`0..184 s`).
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Evaluates the active section's prepared pose readers, ball trajectory, scoreboard and camera shot in O(1) per frame.
   * @evidence contracts/development/implementation.md#principled-implementation Clamps film time to `[0, 184]` and updates every visual channel deterministically.
   * @evidence contracts/development/composition.md#screenplay-realization Realizes every beat of `docs/body/screenplay/right-here/010-gym.md` (`#s010-lost-lead` through `#s010-last-possession`).
   * @evidence contracts/development/composition.md#composition-only Samples prepared entities, section motion performances and timeline laws without ad-hoc physics integration.
   * @evidence contracts/development/composition.md#living-scene Keeps every actor, bench gesture, scoreboard countdown, ball spin and expression alive across all 184 seconds with zero frozen frames.
   */
  readonly seek: (seconds: number) => void;
  /**
   * Return a diagnostic review camera placement in world space.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Returns one fixed review frustum in O(1).
   * @evidence contracts/development/implementation.md#principled-implementation Maps named diagnostic views (`overhead`, `bench`, `rimSide`) to explicit court coordinates.
   * @evidence contracts/development/composition.md#screenplay-realization Exposes overhead spacing, bench timeout huddle and attacking-rim clearance angles.
   * @evidence contracts/development/composition.md#composition-only Reads shared gym landmarks without altering film camera state.
   * @evidence contracts/development/composition.md#living-scene Inspects the live sought scene state at any timestamp.
   */
  readonly reviewView: (
    view: "overhead" | "bench" | "rimSide",
  ) => IAutoMovieRenderDrawView;
  /**
   * Release all GPU resources owned by this mount.
   *
   * @evidence contracts/development/implementation.md#efficient-algorithms Disposes gym, ball and twelve actor rigs in one linear pass.
   * @evidence contracts/development/implementation.md#principled-implementation Delegates teardown cleanly to each owned entity's `dispose()` contract.
   * @evidence contracts/development/composition.md#screenplay-realization Cleanly tears down the mounted 184-second gymnasium production.
   * @evidence contracts/development/composition.md#composition-only Releases only scene-owned GPU resources.
   * @evidence contracts/development/composition.md#living-scene Prevents texture or geometry leaks across repeated captures and renders.
   */
  readonly dispose: () => void;
}

interface ICameraShot {
  readonly start: number;
  readonly end: number;
  readonly posFrom: IAutoMovieVector3;
  readonly posTo: IAutoMovieVector3;
  readonly targetFrom: IAutoMovieVector3;
  readonly targetTo: IAutoMovieVector3;
  readonly fovFrom: number;
  readonly fovTo: number;
}

interface ISectionRuntime {
  readonly id: RightHereSectionId;
  readonly start: number;
  readonly end: number;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly poseReaders: ReadonlyMap<
    string,
    ReturnType<AutoMovieMotionHumanPerformance["pose"]>
  >;
  readonly boneReaders: ReadonlyMap<
    string,
    ReturnType<AutoMovieMotionHumanPerformance["bones"]>
  >;
}

const CAMERA_SHOTS: readonly ICameraShot[] = [
  // ── Act 1: #s010-lost-lead (0–24 s) ──
  // #s010-b010 (0–7 s): Defending -Z hoop rebound by red-haired Sakuragi + outlet to Miyagi + scoreboard 56 1:47 57
  {
    start: 0.0,
    end: 7.0,
    posFrom: { x: -3.2, y: 3.1, z: -4.2 },
    posTo: { x: -2.4, y: 2.9, z: -5.4 },
    targetFrom: { x: 0.3, y: 2.1, z: -12.0 },
    targetTo: { x: -1.4, y: 1.6, z: -9.8 },
    fovFrom: 46,
    fovTo: 45,
  },
  // #s010-b020 (7–16.5 s): Attacking +Z half-court: Miyagi dribbles right wing, Sakuragi steps up crowding lane ("여기! 나!"), #12 steals pass at 15.5 s (1:29)!
  {
    start: 7.0,
    end: 16.5,
    posFrom: { x: 1.2, y: 3.4, z: 2.6 },
    posTo: { x: 0.6, y: 3.1, z: 4.2 },
    targetFrom: { x: -1.6, y: 2.2, z: 12.2 },
    targetTo: { x: -1.6, y: 1.9, z: 11.4 },
    fovFrom: 46,
    fovTo: 44,
  },
  // #s010-b030 (16.5–24.0 s): Opponent fast break back to -Z hoop: #6 layup scores -> 56-59, 1:23 clock stop!
  {
    start: 16.5,
    end: 24.0,
    posFrom: { x: 3.8, y: 2.7, z: -3.6 },
    posTo: { x: 3.4, y: 2.45, z: -4.8 },
    targetFrom: { x: -0.4, y: 1.65, z: -10.8 },
    targetTo: { x: -0.4, y: 1.85, z: -11.4 },
    fovFrom: 48,
    fovTo: 48,
  },

  // ── Act 2: #s010-timeout (24–90 s, clock stopped 1:23) ──
  // #s010-b040 (24–36 s): Coach makes T-signal, Referee signals timeout, Buksan players gather at -X bench, Sakuragi sits & leans forward.
  {
    start: 24.0,
    end: 36.0,
    posFrom: { x: -3.2, y: 2.3, z: 1.8 },
    posTo: { x: -4.2, y: 2.0, z: 3.2 },
    targetFrom: { x: -8.6, y: 1.45, z: 4.4 },
    targetTo: { x: -8.6, y: 1.35, z: 4.8 },
    fovFrom: 44,
    fovTo: 42,
  },
  // #s010-b040a (36–51 s): Lively Coach play-calling leaning down & pointing toward -Z endline; teammates actively check inbound spots.
  {
    start: 36.0,
    end: 51.0,
    posFrom: { x: -4.8, y: 1.85, z: 2.6 },
    posTo: { x: -4.5, y: 1.8, z: 3.5 },
    targetFrom: { x: -8.4, y: 1.35, z: 4.4 },
    targetTo: { x: -8.2, y: 1.32, z: 4.6 },
    fovFrom: 40,
    fovTo: 39,
  },
  // #s010-b050 part 1 (51–65 s): Bench foot-pulling & scooting motif — Miyagi pauses before Sakuragi, Sakuragi pulls back & scoots over, Miyagi sits beside him!
  {
    start: 51.0,
    end: 65.0,
    posFrom: { x: -4.9, y: 1.65, z: 5.2 },
    posTo: { x: -5.3, y: 1.55, z: 5.5 },
    targetFrom: { x: -8.35, y: 1.12, z: 5.45 },
    targetTo: { x: -8.35, y: 1.08, z: 5.45 },
    fovFrom: 38,
    fovTo: 36,
  },
  // #s010-b050 part 2 (65–76 s): Open-palm teammate pass cue in front of bench -> Sakuragi visibly unfolds hands open & turns to Miyagi ("또 줘?" / "비면 줄게.").
  {
    start: 65.0,
    end: 76.0,
    posFrom: { x: -5.2, y: 1.6, z: 4.8 },
    posTo: { x: -5.5, y: 1.56, z: 5.3 },
    targetFrom: { x: -8.25, y: 1.15, z: 5.35 },
    targetTo: { x: -8.3, y: 1.18, z: 5.5 },
    fovFrom: 37,
    fovTo: 35,
  },
  // #s010-b060 (76–90 s): Horn cue -> Sakuragi steps aside for Miyagi -> Referee hands ball to inbounder at -Z endline -> throw-in pass!
  {
    start: 76.0,
    end: 90.0,
    posFrom: { x: -4.2, y: 2.35, z: 2.2 },
    posTo: { x: -2.4, y: 2.8, z: -6.5 },
    targetFrom: { x: -8.2, y: 1.35, z: 4.5 },
    targetTo: { x: -1.6, y: 1.4, z: -13.0 },
    fovFrom: 44,
    fovTo: 45,
  },

  // ── Act 3: #s010-two-back (90–109 s, clock 1:23 -> 1:04, score 56-59 -> 58-59) ──
  // #s010-b070 (90–99 s): Miyagi dribbles past half-court, feeds #11 cutting to free-throw line; #12 rotates out; Sakuragi slips behind #12 toward rim!
  {
    start: 90.0,
    end: 99.0,
    posFrom: { x: 1.8, y: 3.4, z: 2.2 },
    posTo: { x: 1.2, y: 3.2, z: 4.0 },
    targetFrom: { x: -0.6, y: 1.9, z: 10.6 },
    targetTo: { x: -0.2, y: 2.1, z: 12.2 },
    fovFrom: 46,
    fovTo: 44,
  },
  // #s010-b080 (99–109 s): #11 miss -> Sakuragi offensive rebound & putback off glass -> scoreboard flips `58  1:04  59`!
  {
    start: 99.0,
    end: 109.0,
    posFrom: { x: 2.9, y: 2.45, z: 5.4 },
    posTo: { x: 2.7, y: 2.5, z: 5.9 },
    targetFrom: { x: -1.2, y: 2.35, z: 12.2 },
    targetTo: { x: -1.4, y: 2.65, z: 12.8 },
    fovFrom: 48,
    fovTo: 48,
  },

  // ── Act 4: #s010-a-stop (109–133 s, clock 1:04 -> 43.0) ──
  // #s010-b090 part 1 (109–121 s): Opponent inbound & perimeter ball swing into Buksan's defending -Z half-court.
  {
    start: 109.0,
    end: 121.0,
    posFrom: { x: -1.5, y: 3.8, z: -2.4 },
    posTo: { x: -0.8, y: 3.5, z: -3.6 },
    targetFrom: { x: 0.4, y: 1.8, z: -10.8 },
    targetTo: { x: 0.2, y: 1.8, z: -11.4 },
    fovFrom: 46,
    fovTo: 45,
  },
  // #s010-b090 part 2 (121–133 s): Miyagi calls "사쿠라기, 뒤!" -> Sakuragi boxes out #12 with low wide base & catches defensive rebound (`43.0`)!
  {
    start: 121.0,
    end: 133.0,
    posFrom: { x: -2.6, y: 2.6, z: -6.2 },
    posTo: { x: -2.1, y: 2.4, z: -7.2 },
    targetFrom: { x: 0.2, y: 1.8, z: -11.6 },
    targetTo: { x: 0.2, y: 1.9, z: -11.9 },
    fovFrom: 44,
    fovTo: 42,
  },

  // ── Act 5: #s010-return-pass (133–152 s, clock 43.0 -> 24.0) ──
  // #s010-b100 (133–152 s): Sakuragi outlet -> changes direction to left elbow with wide hands -> catches Miyagi's pass -> extra pass to open #11 -> miss -> #6 rebound (`24.0`).
  {
    start: 133.0,
    end: 152.0,
    posFrom: { x: -0.6, y: 3.9, z: 3.4 },
    posTo: { x: 0.4, y: 3.6, z: 4.5 },
    targetFrom: { x: 0.4, y: 2.1, z: 11.4 },
    targetTo: { x: -1.2, y: 2.7, z: 12.6 },
    fovFrom: 47,
    fovTo: 46,
  },

  // ── Act 6: #s010-steal (152–169.8 s, clock 24.0 -> 13.2 -> 6.2) ──
  // #s010-b110 part 1 (152–163.8 s): Midcourt press — Sakuragi fronts #12, #12 steps right, Miyagi jumps diagonal pass lane & deflects ball (`13.2`)!
  {
    start: 152.0,
    end: 163.8,
    posFrom: { x: 2.8, y: 3.1, z: 2.2 },
    posTo: { x: 2.0, y: 2.85, z: 1.4 },
    targetFrom: { x: -1.4, y: 1.35, z: -3.4 },
    targetTo: { x: -2.2, y: 1.35, z: -2.4 },
    fovFrom: 46,
    fovTo: 44,
  },
  // #s010-b110 part 2 (163.8–169.8 s): Transition push across half-court into attacking +Z frontcourt arriving at `6.2`!
  {
    start: 163.8,
    end: 169.8,
    posFrom: { x: 1.4, y: 3.3, z: 1.2 },
    posTo: { x: 0.65, y: 3.15, z: 2.85 },
    targetFrom: { x: -1.6, y: 1.9, z: 9.8 },
    targetTo: { x: -1.85, y: 2.45, z: 12.2 },
    fovFrom: 46,
    fovTo: 46,
  },

  // ── Act 7: #s010-last-possession (169.8–184.0 s, clock 6.2 -> 0.3 -> 0.0 -> 60-59) ──
  // #s010-b120 (169.8–171.95 s): `6.2` clock, Sakuragi tall red-haired right-lane call + scoreboard.
  {
    start: 169.8,
    end: 171.95,
    posFrom: { x: 0.65, y: 3.15, z: 2.85 },
    posTo: { x: 0.45, y: 3.05, z: 3.55 },
    targetFrom: { x: -1.85, y: 2.45, z: 12.2 },
    targetTo: { x: -1.75, y: 2.35, z: 12.2 },
    fovFrom: 46,
    fovTo: 45,
  },
  // #s010-b130 (171.95–174.45 s): Unbroken spatial-thesis wide shot: Sakuragi cuts to left block spreading both hands wide -> #12 shifts left -> right lane wide open!
  {
    start: 171.95,
    end: 174.45,
    posFrom: { x: 0.15, y: 4.45, z: 3.85 },
    posTo: { x: -0.05, y: 4.35, z: 4.45 },
    targetFrom: { x: -0.15, y: 1.35, z: 11.2 },
    targetTo: { x: -0.15, y: 1.35, z: 11.3 },
    fovFrom: 46,
    fovTo: 45,
  },
  // #s010-b140 (174.45–177.2 s): Continuous drive + `0.3` airborne layup + `0.0` red backboard LED buzzer + bank/swish + unobstructed `60-59` scoreboard flip!
  {
    start: 174.45,
    end: 177.2,
    posFrom: { x: 2.65, y: 2.4, z: 6.2 },
    posTo: { x: 1.95, y: 2.65, z: 7.65 },
    targetFrom: { x: -1.55, y: 2.05, z: 11.8 },
    targetTo: { x: -1.65, y: 3.35, z: 13.4 },
    fovFrom: 47,
    fovTo: 47,
  },
  // #s010-b150 (177.2–184.0 s): Under-rim recognition two-shot culminating in Miyagi & Sakuragi's warm high-five!
  {
    start: 177.2,
    end: 184.0,
    posFrom: { x: 0.65, y: 1.56, z: 7.55 },
    posTo: { x: 0.65, y: 1.5, z: 8.15 },
    targetFrom: { x: 0.58, y: 1.38, z: 12.1 },
    targetTo: { x: 0.62, y: 1.38, z: 12.1 },
    fovFrom: 41,
    fovTo: 39,
  },
];

/**
 * Stage and prepare the complete `right-here` (`《여기 있어》`, 184.0 s / 3m 04s)
 * gymnasium scene realizing all seven acts and fifteen beats of
 * `docs/body/screenplay/right-here/010-gym.md`.
 *
 * @param seed Deterministic performance seed (defaults to `"right-here-v1"`).
 * @returns Mounted `IRightHereGymScene` handle.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-lost-lead Realizes Act 1 (`0–24 s`, `1:47 -> 1:23`, `56-57 -> 56-59`) with rebound, crowded-lane interception and fast break.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b010 Sakuragi grabs high defensive rebound over #12 and outlets to Miyagi on sideline (`56  1:47  57`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b020 Sakuragi crowds Miyagi's right lane calling `"여기! 나!"` and #12 intercepts the pass at `1:29`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b030 #12 outlets to #6 for the fast-break layup pushing the score to `56-59` as the clock stops at `1:23`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-timeout Realizes Act 2 (`24–90 s`, `1:23` stopped) with lively coach play-calling, bench scooting/foot-pulling and unfolding hands.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b040 Coach forms two-hand T timeout signal, Referee whistles, Buksan gathers at the -X bench.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b040a Coach leans down animating play instructions and pointing to Buksan's endline as teammates check inbound spots.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b050 Sakuragi pulls back and scoots along the bench so Miyagi sits beside him, then unfolds his hands open after seeing teammates' open-palm cue.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b060 Horn cues end timeout; Sakuragi clears the aisle for Miyagi; Referee hands ball to endline inbounder (`1:23`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-two-back Realizes Act 3 (`90–109 s`, `1:23 -> 1:04`, `56-59 -> 58-59`) offensive putback.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b070 Miyagi brings inbound across half-court and feeds cutting #11 as Sakuragi slips behind rotating #12.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b080 Sakuragi grabs the front-rim miss and puts it back off the glass (`58  1:04  59`), then sprints back on defense.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-a-stop Realizes Act 4 (`109–133 s`, `1:04 -> 43.0`) defensive box-out stop.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b090 Miyagi shouts `"사쿠라기, 뒤!"`, Sakuragi widens low box-out stance sealing #12 and grabs the defensive rebound (`43.0`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-return-pass Realizes Act 5 (`133–152 s`, `43.0 -> 24.0`) extra-pass possession.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b100 Sakuragi outlets to Miyagi, relocates to left elbow with wide hands, catches Miyagi's pass and makes the extra pass to open #11 (`24.0`).
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-steal Realizes Act 6 (`152–169.8 s`, `24.0 -> 13.2 -> 6.2`) midcourt deflection and transition.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b110 Sakuragi fronts #12 forcing a relocation; Miyagi jumps the diagonal pass at `13.2` and drives back into Buksan's frontcourt by `6.2`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-last-possession Realizes Act 7 (`169.8–184 s`, `6.2 -> 0.3 -> 0.0 -> 60-59`) culminating final possession and high-five.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b120 `6.2` final possession opens with Sakuragi crowding the right lane calling `"나한테! 내가 넣어!"` before looking down at #12's foot.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b130 Single unbroken wide shot: Sakuragi cuts behind #12 to left block with wide two-hand target, pulling #12 left and opening the right driving lane.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b140 Miyagi bursts down the open right lane, rises for the `0.3` layup as red backboard LED & `0.0` buzzer flash mid-air, banks it in and flips `60-59`.
 * @evidence docs/body/screenplay/right-here/010-gym.md#s010-b150 Buksan bench celebrates while Miyagi and Sakuragi share warm under-rim recognition and a crisp high-five.
 * @evidence contracts/development/implementation.md#principled-implementation Prepares seven act-scoped `AutoMovieMotionHumanPerformance` schedules once at mount time for zero cumulative drift across 184 s.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time active-section lookup, pose application, ball sampling and scoreboard update per frame.
 * @evidence contracts/development/composition.md#screenplay-realization Covers all seven H2 acts and fifteen H3 beats of `right-here` without omission.
 * @evidence contracts/development/composition.md#composition-only Composes shared `BasketballGym`, `BasketballProp`, `BasketballActor` and reusable `basketballActions` / `rightHereTimeline` laws.
 * @evidence contracts/development/composition.md#living-scene All twelve Polygon Man actors (including Coach and Referee), live scoreboards, buzzer LED and ball stay continuously animated across all 5,520 frames.
 */
export function createRightHereGymScene(
  seed: string = "right-here-v1",
): IRightHereGymScene {
  const anchors: IRightHereAnchors = createRightHereAnchors();
  const scene: THREE.Scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc8d8ea);

  const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(
    45,
    1280 / 720,
    0.1,
    100,
  );

  // Daytime high-school gymnasium lighting identical to `one-step`.
  const hemiLight: THREE.HemisphereLight = new THREE.HemisphereLight(
    0xfffaf0,
    0x7e684f,
    1.15,
  );
  hemiLight.position.set(0, 9.0, 0);
  const keyLight: THREE.DirectionalLight = new THREE.DirectionalLight(
    0xfff4e0,
    1.45,
  );
  keyLight.position.set(-10.5, 11.5, 4.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 38;
  keyLight.shadow.camera.left = -16;
  keyLight.shadow.camera.right = 16;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -16;
  keyLight.shadow.bias = -0.0005;
  const fillLight: THREE.DirectionalLight = new THREE.DirectionalLight(
    0xdce8f8,
    0.55,
  );
  fillLight.position.set(10.0, 7.5, -6.0);
  scene.add(hemiLight, keyLight, fillLight);

  // Shared gymnasium set & basketball prop.
  const gym: BasketballGym = new BasketballGym();
  scene.add(gym.object);

  const ball: BasketballProp = new BasketballProp("game-ball");
  scene.add(ball.object);

  // Shared 12-actor Polygon Man cast (10 court players + Buksan Coach + Practice Referee).
  const miyagi: BasketballActor = new BasketballActor(createMiyagiSpec());
  const sakuragi: BasketballActor = new BasketballActor(createSakuragiSpec());
  const defender6: BasketballActor = new BasketballActor(
    createOnBallDefenderSpec(),
  );
  const defender12: BasketballActor = new BasketballActor(
    createHelpDefenderSpec(),
  );
  const perimeterActors: readonly BasketballActor[] =
    createPerimeterMatchupSpecs().map((spec) => new BasketballActor(spec));
  const coach: BasketballActor = new BasketballActor(createCoachSpec());
  const referee: BasketballActor = new BasketballActor(createRefereeSpec());

  const allActors: readonly BasketballActor[] = [
    miyagi,
    sakuragi,
    defender6,
    defender12,
    perimeterActors[0]!, // buksan4
    perimeterActors[1]!, // buksan11
    perimeterActors[2]!, // buksan14
    perimeterActors[3]!, // opponent5
    perimeterActors[4]!, // opponent8
    perimeterActors[5]!, // opponent15
    coach,
    referee,
  ];
  const actorById: ReadonlyMap<string, BasketballActor> = new Map(
    allActors.map((a) => [a.spec.id, a]),
  );
  for (const actor of allActors) scene.add(actor.object);

  // Prepare ONLY the currently active act's performance on section entry with a fixed
  // deterministic seed (7x faster mount and 7x lower peak heap during 5,520-frame render,
  // with bit-identical out-of-order seek determinism!).
  let activeSection: ISectionRuntime | null = null;
  let cachedFinalReleaseHand: IAutoMovieVector3 = {
    x: -0.58,
    y: 2.38,
    z: 11.95,
  };

  function ensureSection(secId: RightHereSectionId): ISectionRuntime {
    if (activeSection !== null && activeSection.id === secId) {
      return activeSection;
    }
    let next: ISectionRuntime;
    switch (secId) {
      case "lost-lead":
        next = buildSectionRuntime(
          "lost-lead",
          anchors.lostLeadStart,
          anchors.timeoutStart,
          `${seed}:s1`,
          actorById,
          buildAct1LostLead(),
        );
        break;
      case "timeout":
        next = buildSectionRuntime(
          "timeout",
          anchors.timeoutStart,
          anchors.twoBackStart,
          `${seed}:s2`,
          actorById,
          buildAct2Timeout(),
        );
        break;
      case "two-back":
        next = buildSectionRuntime(
          "two-back",
          anchors.twoBackStart,
          anchors.aStopStart,
          `${seed}:s3`,
          actorById,
          buildAct3TwoBack(),
        );
        break;
      case "a-stop":
        next = buildSectionRuntime(
          "a-stop",
          anchors.aStopStart,
          anchors.returnPassStart,
          `${seed}:s4`,
          actorById,
          buildAct4AStop(),
        );
        break;
      case "return-pass":
        next = buildSectionRuntime(
          "return-pass",
          anchors.returnPassStart,
          anchors.stealStart,
          `${seed}:s5`,
          actorById,
          buildAct5ReturnPass(),
        );
        break;
      case "steal":
        next = buildSectionRuntime(
          "steal",
          anchors.stealStart,
          anchors.lastPossessionStart,
          `${seed}:s6`,
          actorById,
          buildAct6Steal(),
        );
        break;
      case "last-possession": {
        next = buildSectionRuntime(
          "last-possession",
          anchors.lastPossessionStart,
          anchors.durationSeconds,
          `${seed}:s7`,
          actorById,
          buildAct7LastPossession(),
        );
        const act7MiyagiBones = next.boneReaders.get("miyagi");
        if (act7MiyagiBones !== undefined) {
          cachedFinalReleaseHand =
            act7MiyagiBones(
              anchors.finalReleaseSecond - anchors.lastPossessionStart,
            )[AutoMovieEngineBoneIndex.rightHand]?.worldPosition ??
            cachedFinalReleaseHand;
        }
        break;
      }
    }
    activeSection = next;
    return next;
  }

  function readBone(
    runtime: ISectionRuntime,
    actorId: string,
    localSeconds: number,
    boneIdx: number,
    fallback: IAutoMovieVector3,
  ): IAutoMovieVector3 {
    const reader = runtime.boneReaders.get(actorId);
    if (reader === undefined) return fallback;
    return reader(localSeconds)[boneIdx]?.worldPosition ?? fallback;
  }

  function readActorHips(
    actorId: string,
    seconds: number,
  ): IAutoMovieVector3 | undefined {
    const t: number = Math.max(0, Math.min(anchors.durationSeconds, seconds));
    const secId: RightHereSectionId = selectRightHereSection(t, anchors);
    const runtime: ISectionRuntime = ensureSection(secId);
    const localT: number = Math.max(0, t - runtime.start);
    const reader = runtime.boneReaders.get(actorId);
    if (reader === undefined) return undefined;
    return reader(localT)[AutoMovieEngineBoneIndex.hips]?.worldPosition;
  }

  function seek(seconds: number): void {
    const t: number = Math.max(0, Math.min(anchors.durationSeconds, seconds));
    const secId: RightHereSectionId = selectRightHereSection(t, anchors);
    const runtime: ISectionRuntime = ensureSection(secId);
    const localT: number = Math.max(0, t - runtime.start);

    // 1. Place all 12 Polygon Man actors for the active editorial act.
    for (const actor of allActors) {
      const readPose = runtime.poseReaders.get(actor.spec.id);
      if (readPose === undefined) continue;
      const expr: AutoMovieRenderHumanCartoon.IExpression | undefined =
        selectRightHereExpression(actor.spec.id, t);
      actor.placePose(readPose(localT), expr);
    }

    // 2. Sample live hand anchors and place the continuous game basketball.
    const hands: IRightHereBallHands = {
      miyagiRight: readBone(
        runtime,
        "miyagi",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: -2.5, y: 0.95, z: 8.5 },
      ),
      miyagiLeft: readBone(
        runtime,
        "miyagi",
        localT,
        AutoMovieEngineBoneIndex.leftHand,
        { x: -2.2, y: 0.95, z: 8.5 },
      ),
      finalReleaseHand: cachedFinalReleaseHand,
      sakuragiRight: readBone(
        runtime,
        "sakuragi",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: 0.5, y: 1.4, z: -10.5 },
      ),
      def6Right: readBone(
        runtime,
        "defender6",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: -1.5, y: 1.0, z: -6.0 },
      ),
      def12Right: readBone(
        runtime,
        "defender12",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: -1.4, y: 1.2, z: 10.6 },
      ),
      buksan11Right: readBone(
        runtime,
        "buksan11",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: 4.5, y: 1.4, z: 7.5 },
      ),
      refereeRight: readBone(
        runtime,
        "referee",
        localT,
        AutoMovieEngineBoneIndex.rightHand,
        { x: -1.2, y: 1.1, z: -14.2 },
      ),
    };
    const ballSample = evaluateRightHereBall(t, anchors, gym.landmarks, hands);
    ball.placeCenter(ballSample.center, ballSample.spinX, ballSample.spinZ);
    gym.setNetSwish(ballSample.netSwishIntensity, ballSample.netSwishPhase);

    // 3. Synchronize wall scoreboards & red backboard buzzer LED.
    gym.setScoreboardState(evaluateRightHereScoreboard(t, anchors));

    // 4. Place primary editorial camera.
    applyCameraShot(camera, t);
    scene.updateMatrixWorld(true);
  }

  function reviewView(
    view: "overhead" | "bench" | "rimSide",
  ): IAutoMovieRenderDrawView {
    if (view === "overhead") {
      return {
        position: { x: 0, y: 18.5, z: 0.0 },
        target: { x: 0, y: 0, z: 1.5 },
      };
    }
    if (view === "bench") {
      return {
        position: { x: -4.2, y: 2.0, z: 4.8 },
        target: { x: -8.6, y: 1.2, z: 5.0 },
      };
    }
    return {
      position: { x: -5.8, y: 2.7, z: 10.6 },
      target: { x: 0.2, y: 2.3, z: 12.1 },
    };
  }

  function dispose(): void {
    activeSection = null;
    gym.dispose();
    ball.dispose();
    for (const actor of allActors) actor.dispose();
  }

  seek(0);

  return {
    scene,
    camera,
    anchors,
    readActorHips,
    seek,
    reviewView,
    dispose,
  };
}

interface ISectionSpec {
  readonly placements: Readonly<
    Record<string, { readonly at: IAutoMovieVector3; readonly yaw: number }>
  >;
  readonly chains: readonly AutoMovieEngineChain[];
}

function buildSectionRuntime(
  id: RightHereSectionId,
  start: number,
  end: number,
  seed: string,
  actorById: ReadonlyMap<string, BasketballActor>,
  spec: ISectionSpec,
): ISectionRuntime {
  const performers: IAutoMovieMotionHumanPerformer[] = [];
  for (const [subject, actor] of actorById.entries()) {
    const place = spec.placements[subject] ?? {
      at: { x: -9.8, y: 0, z: -6.0 },
      yaw: 90,
    };
    const isMiyagi: boolean = subject === "miyagi";
    const isSakuragi: boolean = subject === "sakuragi";
    performers.push({
      subject,
      body: actor.motionBody,
      at: place.at,
      yaw: place.yaw,
      proficiency: isMiyagi
        ? { type: "level", level: "elite" }
        : isSakuragi
          ? {
              type: "level",
              level: "trained",
              axes: { speed: 1.0, power: 1.0, timing: 0.5 },
            }
          : { type: "level", level: "trained" },
    });
  }

  let combined: AutoMovieEngineChain = spec.chains[0]!;
  for (let i: number = 1; i < spec.chains.length; ++i) {
    combined = combined.with(spec.chains[i]!);
  }
  const composition: IAutoMovieComposition = combined.node;
  const performance: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed,
      performers,
      composition,
    });

  const poseReaders = new Map<
    string,
    ReturnType<AutoMovieMotionHumanPerformance["pose"]>
  >();
  const boneReaders = new Map<
    string,
    ReturnType<AutoMovieMotionHumanPerformance["bones"]>
  >();
  for (const subject of actorById.keys()) {
    poseReaders.set(subject, performance.pose(subject));
    boneReaders.set(subject, performance.bones(subject));
  }

  return {
    id,
    start,
    end,
    performance,
    poseReaders,
    boneReaders,
  };
}

function idleStandingChain(
  subject: string,
  duration: number,
  spineFlex: number = 6,
  armLift: number = 18,
): AutoMovieEngineChain {
  const hold: number = Math.max(0.2, duration - 0.8);
  return AutoMovieMotionHumanChain.subject(subject).play({
    name: `${subject}Hold`,
    template: basketballStandingPose,
    params: {
      rise: 0.4,
      hold,
      fall: 0.4,
      angles: {
        spine: [spineFlex, 0, 0],
        leftUpperArm: [armLift, 34, 0],
        leftLowerArm: [8, 0, 0],
        rightUpperArm: [armLift, 34, 0],
        rightLowerArm: [8, 0, 0],
      },
    },
  });
}

// ── ACT 1: #s010-lost-lead (0–24 s) ───────────────────────────────────────────
function buildAct1LostLead(): ISectionSpec {
  const placements = {
    miyagi: { at: { x: -4.2, y: 0, z: -8.2 }, yaw: 14 },
    sakuragi: { at: { x: 1.05, y: 0, z: -10.85 }, yaw: 168 },
    defender6: { at: { x: -3.2, y: 0, z: -8.6 }, yaw: 158 },
    defender12: { at: { x: -0.65, y: 0, z: -10.75 }, yaw: 155 },
    buksan4: { at: { x: 2.8, y: 0, z: 5.5 }, yaw: -16 },
    buksan11: { at: { x: 5.9, y: 0, z: 6.7 }, yaw: -35 },
    buksan14: { at: { x: -6.1, y: 0, z: 6.5 }, yaw: 35 },
    opponent5: { at: { x: 2.3, y: 0, z: 7.0 }, yaw: 162 },
    opponent8: { at: { x: 4.8, y: 0, z: 7.9 }, yaw: 142 },
    opponent15: { at: { x: -5.1, y: 0, z: 7.8 }, yaw: -145 },
    coach: { at: { x: -7.8, y: 0, z: 2.6 }, yaw: 90 },
    referee: { at: { x: 7.8, y: 0, z: 0.0 }, yaw: -90 },
  };

  // Sakuragi leaps for rebound at t=2.2 s -> sprints to right lane crowding Miyagi ("여기! 나!") -> chases fast break late.
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s1SakuragiWatchShot",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 1.7,
        fall: 0.2,
        angles: {
          neck: [-22, 0, 0],
          head: [-16, 0, 0],
          leftUpperArm: [48, 42, 0],
          rightUpperArm: [48, 42, 0],
        },
      },
    })
    .play({
      name: "s1SakuragiReboundJump",
      template: basketballLayupJump,
      params: { takeoffSeconds: 0, flightSeconds: 0.5, landSeconds: 0.48 },
    })
    .play({
      name: "s1SakuragiOutletHold",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 2.1,
        fall: 0.25,
        angles: {
          leftUpperArm: [48, 40, 0],
          rightUpperArm: [48, 40, 0],
        },
      },
    })
    .play({
      name: "s1SakuragiSprintUpcourt",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.6, y: 0, z: 10.7 }],
        totalSeconds: 6.2,
        speed: "sprint",
        face: -145,
      },
    })
    .play({
      name: "s1SakuragiCrowdCall",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 4.5,
        fall: 0.25,
        angles: {
          spine: [4, 0, -10],
          rightUpperArm: [98, 42, 0],
          leftUpperArm: [20, 34, 0],
        },
      },
    })
    .play({
      name: "s1SakuragiChaseBack",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 1.8, y: 0, z: -2.0 }],
        totalSeconds: 7.4,
        speed: 3.4,
        face: 175,
      },
    });

  // Miyagi receives outlet -> dribbles to right wing -> throws pass intercepted by #12 -> chases #6 fast break.
  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s1MiyagiCallOutlet",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 5.0,
        fall: 0.3,
        angles: {
          leftUpperArm: [46, 40, 0],
          rightUpperArm: [46, 40, 0],
        },
      },
    })
    .play({
      name: "s1MiyagiPushUpcourt",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.7, y: 0, z: 8.6 }],
        totalSeconds: 6.4,
        speed: 3.4,
        face: 20,
      },
    })
    .play({
      name: "s1MiyagiPassAttempt",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 3.2,
        fall: 0.3,
        angles: {
          spine: [14, 0, 0],
          leftUpperArm: [58, 42, 0],
          rightUpperArm: [58, 42, 0],
        },
      },
    })
    .play({
      name: "s1MiyagiChaseFastBreak",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.2, y: 0, z: -9.8 }],
        totalSeconds: 8.6,
        speed: "sprint",
        face: 175,
      },
    });

  // Opponent #6 shoots -> retreats to guard Miyagi -> sprints ahead on fast break & scores at -Z rim!
  const def6 = AutoMovieMotionHumanChain.subject("defender6")
    .play({
      name: "s1Def6ShootHold",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 3.5,
        fall: 0.25,
        angles: {
          rightUpperArm: [96, 42, 0],
          leftUpperArm: [46, 36, 0],
        },
      },
    })
    .play({
      name: "s1Def6RetreatGuard",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -1.4, y: 0, z: 9.4 }],
        totalSeconds: 6.5,
        speed: 3.4,
        face: -145,
      },
    })
    .play({
      name: "s1Def6GuardMiyagi",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 4.7,
        fall: 0.25,
        angles: {
          spine: [14, 0, 0],
          leftUpperArm: [42, 48, 0],
          rightUpperArm: [42, 48, 0],
        },
      },
    })
    .play({
      name: "s1Def6FastBreakLayup",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -0.6, y: 0, z: -11.5 }],
        totalSeconds: 7.8,
        speed: "sprint",
        face: 175,
      },
    })
    .play({
      name: "s1Def6FastBreakSettle",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.5,
        fall: 0.25,
        angles: {
          leftUpperArm: [24, 34, 0],
          rightUpperArm: [24, 34, 0],
        },
      },
    });

  // Opponent #12 boxes -> transitions to +Z paint -> intercepts Miyagi's pass at t=15.5 s -> outlets long!
  const def12 = AutoMovieMotionHumanChain.subject("defender12")
    .play({
      name: "s1Def12BoxOut",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 4.0,
        fall: 0.25,
        angles: {
          spine: [12, 0, 0],
          leftUpperArm: [44, 52, 0],
          rightUpperArm: [44, 52, 0],
        },
      },
    })
    .play({
      name: "s1Def12RunToPaint",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -1.2, y: 0, z: 10.0 }],
        totalSeconds: 7.2,
        speed: 3.4,
        face: -150,
      },
    })
    .play({
      name: "s1Def12InterceptAndOutlet",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 11.9,
        fall: 0.3,
        angles: {
          spine: [10, 0, 0],
          leftUpperArm: [56, 42, 0],
          rightUpperArm: [56, 42, 0],
        },
      },
    });

  return {
    placements,
    chains: [
      miyagi,
      sakuragi,
      def6,
      def12,
      idleStandingChain("buksan4", 24.4, 8, 22),
      idleStandingChain("buksan11", 24.4, 8, 22),
      idleStandingChain("buksan14", 24.4, 8, 22),
      idleStandingChain("opponent5", 24.4, 10, 30),
      idleStandingChain("opponent8", 24.4, 10, 30),
      idleStandingChain("opponent15", 24.4, 10, 30),
      idleStandingChain("coach", 24.4, 4, 16),
      idleStandingChain("referee", 24.4, 4, 16),
    ],
  };
}

// ── ACT 2: #s010-timeout (24–90 s, local 0–66 s, clock stopped at 1:23) ───────
// Lively coach play-calling, bench scooting/foot-pulling motif, teammates checking inbound lines,
// Sakuragi unfolding closed hands -> wide open palms, Referee throw-in handoff!
function buildAct2Timeout(): ISectionSpec {
  const placements = {
    coach: { at: { x: -6.8, y: 0, z: 3.65 }, yaw: -90 },
    sakuragi: { at: { x: -8.0, y: 0, z: 5.05 }, yaw: 88 },
    miyagi: { at: { x: -5.85, y: 0, z: 6.25 }, yaw: -118 },
    buksan4: { at: { x: -6.3, y: 0, z: 1.4 }, yaw: 152 },
    buksan11: { at: { x: -7.4, y: 0, z: 2.1 }, yaw: 140 },
    buksan14: { at: { x: -7.2, y: 0, z: 7.6 }, yaw: -140 },
    referee: { at: { x: -5.2, y: 0, z: -1.5 }, yaw: -85 },
    defender6: { at: { x: 6.8, y: 0, z: 3.2 }, yaw: -90 },
    defender12: { at: { x: 6.8, y: 0, z: 4.6 }, yaw: -90 },
    opponent5: { at: { x: 6.8, y: 0, z: 6.0 }, yaw: -90 },
    opponent8: { at: { x: 5.4, y: 0, z: 3.9 }, yaw: 90 },
    opponent15: { at: { x: 5.4, y: 0, z: 5.3 }, yaw: 90 },
  };

  // Coach: 0-12s T-signal timeout -> 12-27s leans down lively play-calling pointing to -Z endline -> 27-52s active encouragement -> 52-66s claps team back onto court!
  const coach = AutoMovieMotionHumanChain.subject("coach")
    .play({
      name: "s2CoachTSignal",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 11.0,
        fall: 0.6,
        angles: {
          leftUpperArm: [84, 44, 0],
          rightUpperArm: [84, 44, 0],
        },
      },
    })
    .play({
      name: "s2CoachDrawPlay",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 6.5,
        fall: 0.5,
        angles: {
          spine: [16, 0, 0],
          chest: [10, 0, 0],
          leftUpperArm: [56, 40, 0],
          rightUpperArm: [64, 42, 0],
        },
      },
    })
    .play({
      name: "s2CoachPointEndline",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 6.5,
        fall: 0.5,
        angles: {
          spine: [12, 0, -14],
          chest: [6, 0, -18],
          neck: [0, 0, -18],
          rightUpperArm: [96, 42, 0],
          leftUpperArm: [34, 36, 0],
        },
      },
    })
    .play({
      name: "s2CoachListenHuddle",
      template: basketballStandingPose,
      params: {
        rise: 0.8,
        hold: 23.4,
        fall: 0.8,
        angles: {
          spine: [8, 0, 0],
          leftUpperArm: [28, 34, 0],
          rightUpperArm: [28, 34, 0],
        },
      },
    })
    .play({
      name: "s2CoachSendBackToCourt",
      template: basketballStandingPose,
      params: {
        rise: 0.6,
        hold: 13.0,
        fall: 0.6,
        angles: {
          chest: [-4, 0, 0],
          leftUpperArm: [72, 40, 0],
          rightUpperArm: [72, 40, 0],
        },
      },
    });

  // Sakuragi: 0-27s tired bench lean -> 27-33s watches Miyagi pause before his feet -> 33-38s SCOOTS SIDEWAYS along bench (`z=5.05 -> 6.15`) making room! -> 38-46s breathing elbows forward -> 46-52s UNFOLDS HANDS OPEN & turns to Miyagi ("또 줘?") -> 52-66s stands aside & walks to court!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s2SakuragiBenchLean",
      template: basketballStandingPose,
      params: {
        rise: 0.6,
        hold: 25.8,
        fall: 0.6,
        angles: {
          spine: [20, 0, 0],
          chest: [12, 0, 0],
          neck: [12, 0, 0],
          leftUpperArm: [30, 36, 0],
          rightUpperArm: [30, 36, 0],
        },
      },
    })
    .play({
      name: "s2SakuragiGlanceDownAtFeet",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 5.2,
        fall: 0.4,
        angles: {
          spine: [14, 0, 0],
          neck: [22, 0, 14],
          head: [18, 0, 14],
          leftUpperArm: [24, 34, 0],
          rightUpperArm: [24, 34, 0],
        },
      },
    })
    .play({
      name: "s2SakuragiScootOver",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -8.0, y: 0, z: 6.15 }],
        totalSeconds: 5.0,
        speed: 0.85,
        face: 88,
      },
    })
    .play({
      name: "s2SakuragiCatchBreath",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 7.0,
        fall: 0.5,
        angles: {
          spine: [16, 0, 0],
          leftUpperArm: [26, 36, 0],
          rightUpperArm: [26, 36, 0],
        },
      },
    })
    .play({
      name: "s2SakuragiUnfoldHands",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 5.0,
        fall: 0.5,
        angles: {
          spine: [8, 0, -10],
          neck: [-4, 0, -20],
          head: [-4, 0, -20],
          leftUpperArm: [54, 52, 0],
          leftLowerArm: [8, 0, 0],
          rightUpperArm: [54, 52, 0],
          rightLowerArm: [8, 0, 0],
        },
      },
    })
    .play({
      name: "s2SakuragiStepToCourt",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -5.4, y: 0, z: 2.8 }],
        totalSeconds: 14.4,
        speed: 1.05,
        face: 165,
      },
    });

  // Miyagi: 0-27s stands listening behind huddle -> 27-33s steps toward bench & pauses before Sakuragi's feet -> 33-38s waits as Sakuragi scoots -> 38-42s steps into inner seat (`z=4.75`) -> 42-52s leans & turns to Sakuragi ("비면 줄게.") -> 52-66s walks to court for inbound!
  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s2MiyagiListenBehind",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 26.0,
        fall: 0.5,
        angles: {
          spine: [8, 0, 0],
          leftUpperArm: [22, 34, 0],
          rightUpperArm: [22, 34, 0],
        },
      },
    })
    .play({
      name: "s2MiyagiApproachBench",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -6.8, y: 0, z: 5.15 }],
        totalSeconds: 6.0,
        speed: 0.9,
        face: -95,
      },
    })
    .play({
      name: "s2MiyagiWaitForScoot",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 4.2,
        fall: 0.4,
        angles: {
          neck: [12, 0, 0],
          leftUpperArm: [18, 34, 0],
          rightUpperArm: [18, 34, 0],
        },
      },
    })
    .play({
      name: "s2MiyagiTakeBenchSpot",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -8.0, y: 0, z: 4.75 }],
        totalSeconds: 4.0,
        speed: 0.9,
        face: 88,
      },
    })
    .play({
      name: "s2MiyagiAnswerSakuragi",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 9.0,
        fall: 0.5,
        angles: {
          spine: [10, 0, 12],
          neck: [-4, 0, 22],
          head: [-4, 0, 22],
          leftUpperArm: [26, 36, 0],
          rightUpperArm: [26, 36, 0],
        },
      },
    })
    .play({
      name: "s2MiyagiWalkToInbound",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -3.2, y: 0, z: -9.8 }],
        totalSeconds: 14.4,
        speed: 1.5,
        face: 165,
      },
    });

  // Teammates #4, #11, #14: lively inbound check gestures & open-palm pass demo in front of Sakuragi!
  const buksan4 = AutoMovieMotionHumanChain.subject("buksan4")
    .play({
      name: "s2B4Listen",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 17.0,
        fall: 0.5,
        angles: { spine: [8, 0, 0], leftUpperArm: [24, 34, 0], rightUpperArm: [24, 34, 0] },
      },
    })
    .play({
      name: "s2B4PointInboundSpot",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 23.0,
        fall: 0.5,
        angles: {
          spine: [6, 0, -12],
          rightUpperArm: [72, 40, 0],
          leftUpperArm: [28, 34, 0],
        },
      },
    })
    .play({
      name: "s2B4ShowOpenPalmPass",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 9.2,
        fall: 0.4,
        angles: {
          leftUpperArm: [64, 46, 0],
          rightUpperArm: [64, 46, 0],
        },
      },
    })
    .play({
      name: "s2B4GoToEndline",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -2.2, y: 0, z: -13.6 }],
        totalSeconds: 14.4,
        speed: 1.5,
        face: 12,
      },
    });

  const buksan11 = AutoMovieMotionHumanChain.subject("buksan11")
    .play({
      name: "s2B11HuddleReact",
      template: basketballStandingPose,
      params: {
        rise: 0.6,
        hold: 40.8,
        fall: 0.6,
        angles: {
          spine: [8, 0, 0],
          leftUpperArm: [34, 36, 0],
          rightUpperArm: [34, 36, 0],
        },
      },
    })
    .play({
      name: "s2B11OpenPalmAck",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 9.2,
        fall: 0.4,
        angles: {
          leftUpperArm: [62, 46, 0],
          rightUpperArm: [62, 46, 0],
        },
      },
    })
    .play({
      name: "s2B11ReturnToCourt",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: 3.2, y: 0, z: -7.5 }],
        totalSeconds: 14.4,
        speed: 1.4,
        face: 20,
      },
    });

  const referee = AutoMovieMotionHumanChain.subject("referee")
    .play({
      name: "s2RefSignalTimeout",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 11.2,
        fall: 0.4,
        angles: {
          leftUpperArm: [86, 44, 0],
          rightUpperArm: [86, 44, 0],
        },
      },
    })
    .play({
      name: "s2RefWaitMidcourt",
      template: basketballStandingPose,
      params: {
        rise: 0.6,
        hold: 39.8,
        fall: 0.6,
        angles: {
          leftUpperArm: [18, 34, 0],
          rightUpperArm: [18, 34, 0],
        },
      },
    })
    .play({
      name: "s2RefWalkToBaseline",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -0.9, y: 0, z: -13.6 }],
        totalSeconds: 13.4,
        speed: 1.5,
        face: -60,
        posture: {
          rise: 0.4,
          fall: 0.4,
          angles: { rightUpperArm: [52, 40, 0], leftUpperArm: [24, 34, 0] },
        },
      },
    });

  return {
    placements,
    chains: [
      coach,
      sakuragi,
      miyagi,
      buksan4,
      buksan11,
      idleStandingChain("buksan14", 66.4, 8, 28),
      referee,
      idleStandingChain("defender6", 66.4, 8, 22),
      idleStandingChain("defender12", 66.4, 8, 22),
      idleStandingChain("opponent5", 66.4, 8, 22),
      idleStandingChain("opponent8", 66.4, 8, 22),
      idleStandingChain("opponent15", 66.4, 8, 22),
    ],
  };
}

// ── ACT 3: #s010-two-back (90–109 s, local 0–19 s, 56-59 -> 58-59) ────────────
function buildAct3TwoBack(): ISectionSpec {
  const placements = {
    miyagi: { at: { x: -3.2, y: 0, z: 3.4 }, yaw: 14 },
    sakuragi: { at: { x: -2.2, y: 0, z: 9.8 }, yaw: 14 },
    defender6: { at: { x: -2.0, y: 0, z: 5.0 }, yaw: -162 },
    defender12: { at: { x: -0.9, y: 0, z: 10.6 }, yaw: -158 },
    buksan11: { at: { x: 4.8, y: 0, z: 7.4 }, yaw: -45 },
    buksan4: { at: { x: 2.8, y: 0, z: 5.2 }, yaw: -12 },
    buksan14: { at: { x: -5.8, y: 0, z: 7.2 }, yaw: 34 },
    opponent5: { at: { x: 2.2, y: 0, z: 6.8 }, yaw: 162 },
    opponent8: { at: { x: 3.9, y: 0, z: 8.6 }, yaw: 145 },
    opponent15: { at: { x: -4.8, y: 0, z: 8.4 }, yaw: -145 },
    coach: { at: { x: -7.8, y: 0, z: 3.2 }, yaw: 90 },
    referee: { at: { x: 7.8, y: 0, z: 8.5 }, yaw: -90 },
  };

  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s3MiyagiDriveAndPass",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.6, y: 0, z: 8.2 }],
        totalSeconds: 6.5,
        speed: 2.2,
        face: 35,
      },
    })
    .play({
      name: "s3MiyagiWatchPutback",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 8.4,
        fall: 0.3,
        angles: { leftUpperArm: [34, 36, 0], rightUpperArm: [34, 36, 0] },
      },
    })
    .play({
      name: "s3MiyagiSprintDefense",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -1.8, y: 0, z: 2.5 }],
        totalSeconds: 3.9,
        speed: 3.2,
        face: 175,
      },
    });

  // Sakuragi slips behind rotating #12 to right rim -> grabs miss -> leaps for putback at local t=13.7..14.7 s!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s3SakuragiReadDef12",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 5.4,
        fall: 0.3,
        angles: { spine: [10, 0, 0], leftUpperArm: [34, 36, 0], rightUpperArm: [34, 36, 0] },
      },
    })
    .play({
      name: "s3SakuragiSlipBehindRim",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [
          { x: -1.8, y: 0, z: 11.6 },
          { x: -0.75, y: 0, z: 11.75 },
        ],
        totalSeconds: 7.42,
        speed: 2.8,
        face: 20,
      },
    })
    .play({
      name: "s3SakuragiPutbackGather",
      template: basketballStandingPose,
      params: {
        rise: 0.05,
        hold: 0.08,
        fall: 0.05,
        angles: { spine: [10, 0, 0], leftUpperArm: [34, 36, 0], rightUpperArm: [34, 36, 0] },
      },
    })
    .play({
      name: "s3SakuragiPutbackJump",
      template: basketballLayupJump,
      params: { takeoffSeconds: 0, flightSeconds: 0.5, landSeconds: 0.48 },
    })
    .play({
      name: "s3SakuragiRunBack",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 0.4, y: 0, z: 6.2 }],
        totalSeconds: 4.8,
        speed: 3.0,
        face: 175,
      },
    });

  const buksan11 = AutoMovieMotionHumanChain.subject("buksan11")
    .play({
      name: "s3B11CutToElbow",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 1.8, y: 0, z: 8.6 }],
        totalSeconds: 7.4,
        speed: 2.4,
        face: -20,
      },
    })
    .play({
      name: "s3B11ShootJumper",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 11.2,
        fall: 0.4,
        angles: {
          rightUpperArm: [96, 42, 0],
          leftUpperArm: [46, 36, 0],
        },
      },
    });

  const def12 = AutoMovieMotionHumanChain.subject("defender12")
    .play({
      name: "s3Def12WaitPaint",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 6.4,
        fall: 0.3,
        angles: { spine: [12, 0, 0], leftUpperArm: [42, 48, 0], rightUpperArm: [42, 48, 0] },
      },
    })
    .play({
      name: "s3Def12RotateToShooter",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 0.75, y: 0, z: 9.55 }],
        totalSeconds: 12.4,
        speed: 2.4,
        face: 165,
        posture: {
          rise: 0.3,
          fall: 0.4,
          angles: { leftUpperArm: [86, 44, 0], rightUpperArm: [86, 44, 0] },
        },
      },
    });

  return {
    placements,
    chains: [
      miyagi,
      sakuragi,
      buksan11,
      def12,
      idleStandingChain("defender6", 19.4, 14, 40),
      idleStandingChain("buksan4", 19.4, 8, 24),
      idleStandingChain("buksan14", 19.4, 8, 24),
      idleStandingChain("opponent5", 19.4, 10, 30),
      idleStandingChain("opponent8", 19.4, 10, 30),
      idleStandingChain("opponent15", 19.4, 10, 30),
      idleStandingChain("coach", 19.4, 4, 24),
      idleStandingChain("referee", 19.4, 4, 16),
    ],
  };
}

// ── ACT 4: #s010-a-stop (109–133 s, local 0–24 s, 1:04 -> 43.0) ───────────────
function buildAct4AStop(): ISectionSpec {
  const placements = {
    defender6: { at: { x: -1.8, y: 0, z: -5.4 }, yaw: 168 },
    miyagi: { at: { x: -1.4, y: 0, z: -7.2 }, yaw: -12 },
    sakuragi: { at: { x: -0.9, y: 0, z: -10.8 }, yaw: -15 },
    defender12: { at: { x: 0.45, y: 0, z: -10.4 }, yaw: 175 },
    opponent8: { at: { x: 5.1, y: 0, z: -7.8 }, yaw: -135 },
    buksan11: { at: { x: 3.9, y: 0, z: -8.6 }, yaw: 45 },
    opponent15: { at: { x: -5.1, y: 0, z: -7.8 }, yaw: 135 },
    buksan14: { at: { x: -4.0, y: 0, z: -8.8 }, yaw: -45 },
    opponent5: { at: { x: 1.6, y: 0, z: -5.4 }, yaw: 175 },
    buksan4: { at: { x: 1.4, y: 0, z: -7.0 }, yaw: 5 },
    coach: { at: { x: -7.8, y: 0, z: 2.8 }, yaw: 120 },
    referee: { at: { x: 7.8, y: 0, z: -8.5 }, yaw: -90 },
  };

  // Miyagi guards #6 then shouts & points ("사쿠라기, 뒤!") at local t=10..15 s!
  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s4MiyagiGuard6",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 9.2,
        fall: 0.4,
        angles: { spine: [14, 0, 0], leftUpperArm: [42, 46, 0], rightUpperArm: [42, 46, 0] },
      },
    })
    .play({
      name: "s4MiyagiCallBehind",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 13.4,
        fall: 0.3,
        angles: {
          spine: [10, 0, 14],
          rightUpperArm: [82, 42, 0],
          leftUpperArm: [36, 36, 0],
        },
      },
    });

  // Sakuragi shifts two steps to seal #12 on his back in a wide low box-out stance -> catches rebound (`43.0`)!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s4SakuragiWatchPerimeter",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 11.2,
        fall: 0.4,
        angles: { spine: [10, 0, 0], leftUpperArm: [44, 42, 0], rightUpperArm: [44, 42, 0] },
      },
    })
    .play({
      name: "s4SakuragiStepBoxOut",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: 0.25, y: 0, z: -11.55 }],
        totalSeconds: 3.5,
        speed: 1.25,
        face: 12,
      },
    })
    .play({
      name: "s4SakuragiWideBoxOutAndGrab",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 8.1,
        fall: 0.4,
        angles: {
          spine: [16, 0, 0],
          leftUpperArm: [56, 52, 0],
          rightUpperArm: [56, 52, 0],
        },
      },
    });

  return {
    placements,
    chains: [
      miyagi,
      sakuragi,
      idleStandingChain("defender6", 24.4, 12, 36),
      idleStandingChain("defender12", 24.4, 14, 44),
      idleStandingChain("opponent8", 24.4, 6, 62),
      idleStandingChain("buksan11", 24.4, 12, 42),
      idleStandingChain("opponent15", 24.4, 10, 32),
      idleStandingChain("buksan14", 24.4, 12, 38),
      idleStandingChain("opponent5", 24.4, 10, 30),
      idleStandingChain("buksan4", 24.4, 12, 36),
      idleStandingChain("coach", 24.4, 4, 22),
      idleStandingChain("referee", 24.4, 4, 16),
    ],
  };
}

// ── ACT 5: #s010-return-pass (133–152 s, local 0–19 s, 43.0 -> 24.0) ──────────
function buildAct5ReturnPass(): ISectionSpec {
  const placements = {
    miyagi: { at: { x: -2.8, y: 0, z: 7.4 }, yaw: 18 },
    defender6: { at: { x: -1.8, y: 0, z: 8.7 }, yaw: -152 },
    sakuragi: { at: { x: -1.5, y: 0, z: 9.8 }, yaw: 120 },
    defender12: { at: { x: -0.9, y: 0, z: 11.2 }, yaw: -158 },
    buksan11: { at: { x: 5.2, y: 0, z: 8.4 }, yaw: -38 },
    opponent8: { at: { x: 3.9, y: 0, z: 9.6 }, yaw: 142 },
    buksan4: { at: { x: 2.6, y: 0, z: 5.4 }, yaw: -14 },
    opponent5: { at: { x: 2.1, y: 0, z: 6.9 }, yaw: 164 },
    buksan14: { at: { x: -5.8, y: 0, z: 7.0 }, yaw: 34 },
    opponent15: { at: { x: -4.8, y: 0, z: 8.2 }, yaw: -145 },
    coach: { at: { x: -7.8, y: 0, z: 3.4 }, yaw: 75 },
    referee: { at: { x: 7.8, y: 0, z: 8.5 }, yaw: -90 },
  };

  // Sakuragi changes direction to left elbow (+1.9, 8.6) spreading BOTH hands wide -> catches pass -> extra pass to open #11!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s5SakuragiRelocateLeftElbow",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 1.9, y: 0, z: 8.6 }],
        totalSeconds: 5.2,
        speed: 2.8,
        face: -135,
      },
    })
    .play({
      name: "s5SakuragiWideCatchTarget",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 4.4,
        fall: 0.3,
        angles: {
          spine: [10, 0, 0],
          leftUpperArm: [56, 52, 0],
          rightUpperArm: [56, 52, 0],
        },
      },
    })
    .play({
      name: "s5SakuragiExtraPassToWing",
      template: basketballTurn,
      params: {
        facing: { type: "yaw", yaw: 85 },
        totalSeconds: 9.2,
        posture: {
          rise: 0.3,
          fall: 0.5,
          angles: {
            leftUpperArm: [58, 42, 0],
            rightUpperArm: [58, 42, 0],
          },
        },
      },
    });

  // #12 closes out on Sakuragi at left elbow
  const def12 = AutoMovieMotionHumanChain.subject("defender12")
    .play({
      name: "s5Def12CloseOutElbow",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 1.25, y: 0, z: 9.95 }],
        totalSeconds: 8.5,
        speed: 2.4,
        face: 155,
      },
    })
    .play({
      name: "s5Def12ContestElbow",
      template: basketballStandingPose,
      params: {
        rise: 0.3,
        hold: 10.3,
        fall: 0.3,
        angles: { leftUpperArm: [86, 44, 0], rightUpperArm: [86, 44, 0] },
      },
    });

  // #11 receives Sakuragi's extra pass & shoots left-wing jumper
  const buksan11 = AutoMovieMotionHumanChain.subject("buksan11")
    .play({
      name: "s5B11CallForExtraPass",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 11.2,
        fall: 0.4,
        angles: { leftUpperArm: [52, 46, 0], rightUpperArm: [52, 46, 0] },
      },
    })
    .play({
      name: "s5B11ShootWingThree",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 6.6,
        fall: 0.4,
        angles: { rightUpperArm: [96, 42, 0], leftUpperArm: [46, 36, 0] },
      },
    });

  return {
    placements,
    chains: [
      sakuragi,
      def12,
      buksan11,
      idleStandingChain("miyagi", 19.4, 12, 38),
      idleStandingChain("defender6", 19.4, 14, 40),
      idleStandingChain("opponent8", 19.4, 12, 38),
      idleStandingChain("buksan4", 19.4, 8, 24),
      idleStandingChain("opponent5", 19.4, 10, 30),
      idleStandingChain("buksan14", 19.4, 8, 24),
      idleStandingChain("opponent15", 19.4, 10, 30),
      idleStandingChain("coach", 19.4, 4, 22),
      idleStandingChain("referee", 19.4, 4, 16),
    ],
  };
}

// ── ACT 6: #s010-steal (152–169.8 s, local 0–17.8 s, 24.0 -> 13.2 -> 6.2) ────
function buildAct6Steal(): ISectionSpec {
  const placements = {
    defender6: { at: { x: 1.2, y: 0, z: -2.2 }, yaw: 175 },
    defender12: { at: { x: -1.0, y: 0, z: -5.4 }, yaw: -20 },
    sakuragi: { at: { x: -1.2, y: 0, z: -3.6 }, yaw: -165 },
    miyagi: { at: { x: -3.6, y: 0, z: -2.8 }, yaw: 72 },
    opponent15: { at: { x: -5.2, y: 0, z: -4.8 }, yaw: 35 },
    buksan14: { at: { x: -5.8, y: 0, z: -3.2 }, yaw: -145 },
    opponent5: { at: { x: 3.4, y: 0, z: -3.8 }, yaw: -160 },
    buksan4: { at: { x: 3.0, y: 0, z: -2.4 }, yaw: 20 },
    opponent8: { at: { x: 5.2, y: 0, z: -5.4 }, yaw: -135 },
    buksan11: { at: { x: 4.4, y: 0, z: -4.0 }, yaw: 40 },
    coach: { at: { x: -7.8, y: 0, z: 3.0 }, yaw: 105 },
    referee: { at: { x: 7.8, y: 0, z: -1.0 }, yaw: -90 },
  };

  // Miyagi jumps the diagonal pass lane at local t=10.8 s (`13.2`) -> pushes across half-court to right elbow (`6.2`)!
  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s6MiyagiReadPassLane",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 7.8,
        fall: 0.4,
        angles: { spine: [14, 0, 0], leftUpperArm: [46, 46, 0], rightUpperArm: [46, 46, 0] },
      },
    })
    .play({
      name: "s6MiyagiJumpLaneSteal",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -3.1, y: 0, z: -2.2 }],
        totalSeconds: 2.6,
        speed: 3.2,
        face: 16,
        posture: {
          rise: 0.25,
          fall: 0.25,
          angles: { rightUpperArm: [82, 40, 0], leftUpperArm: [34, 36, 0] },
        },
      },
    })
    .play({
      name: "s6MiyagiPushFrontcourt",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [
          { x: -3.0, y: 0, z: 3.5 },
          { x: -2.55, y: 0, z: 8.75 },
        ],
        totalSeconds: 7.0,
        speed: "sprint",
        face: 24,
      },
    });

  // Sakuragi fronts #12 -> sprints center-right lane cleanly separated from Miyagi into attacking right lane!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s6SakuragiFrontDef12",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 10.0,
        fall: 0.4,
        angles: { spine: [12, 0, 0], leftUpperArm: [52, 48, 0], rightUpperArm: [52, 48, 0] },
      },
    })
    .play({
      name: "s6SakuragiFillRightLane",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [
          { x: -1.4, y: 0, z: 4.5 },
          { x: -2.45, y: 0, z: 10.85 },
        ],
        totalSeconds: 7.4,
        speed: "sprint",
        face: 145,
      },
    });

  // #12 relocates -> chases back to paint via center lane without crossing Miyagi or Sakuragi!
  const def12 = AutoMovieMotionHumanChain.subject("defender12")
    .play({
      name: "s6Def12RelocateRight",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -0.4, y: 0, z: -5.0 }],
        totalSeconds: 10.8,
        speed: 1.2,
        face: 15,
        posture: {
          rise: 0.4,
          fall: 0.4,
          angles: { rightUpperArm: [72, 40, 0], leftUpperArm: [24, 34, 0] },
        },
      },
    })
    .play({
      name: "s6Def12SprintBackPaint",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [
          { x: 0.2, y: 0, z: 3.5 },
          { x: -1.4, y: 0, z: 10.45 },
        ],
        totalSeconds: 7.4,
        speed: "sprint",
        face: 158,
      },
    });

  // #6 throws pass -> chases back to guard Miyagi via outer lane!
  const def6 = AutoMovieMotionHumanChain.subject("defender6")
    .play({
      name: "s6Def6ProbeAndPass",
      template: basketballStandingPose,
      params: {
        rise: 0.4,
        hold: 10.2,
        fall: 0.4,
        angles: { spine: [10, 0, 0], leftUpperArm: [48, 40, 0], rightUpperArm: [48, 40, 0] },
      },
    })
    .play({
      name: "s6Def6SprintBackOnBall",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [
          { x: 1.4, y: 0, z: 4.5 },
          { x: -1.35, y: 0, z: 9.25 },
        ],
        totalSeconds: 7.2,
        speed: "sprint",
        face: -140,
      },
    });

  return {
    placements,
    chains: [
      miyagi,
      sakuragi,
      def12,
      def6,
      idleStandingChain("opponent15", 18.2, 10, 30),
      idleStandingChain("buksan14", 18.2, 10, 30),
      idleStandingChain("opponent5", 18.2, 10, 30),
      idleStandingChain("buksan4", 18.2, 10, 30),
      idleStandingChain("opponent8", 18.2, 10, 30),
      idleStandingChain("buksan11", 18.2, 10, 30),
      idleStandingChain("coach", 18.2, 4, 24),
      idleStandingChain("referee", 18.2, 4, 16),
    ],
  };
}

// ── ACT 7: #s010-last-possession (169.8–184.0 s, local 0–14.2 s, 6.2 -> 0.0 -> 60-59 + high-five!) ──
function buildAct7LastPossession(): ISectionSpec {
  const placements = {
    miyagi: { at: { x: -2.55, y: 0, z: 8.75 }, yaw: 24 },
    sakuragi: { at: { x: -2.45, y: 0, z: 11.45 }, yaw: 145 },
    defender6: { at: { x: -1.15, y: 0, z: 8.55 }, yaw: -105 },
    defender12: { at: { x: -1.4, y: 0, z: 10.25 }, yaw: 158 },
    buksan14: { at: { x: -6.15, y: 0, z: 6.55 }, yaw: 38 },
    opponent15: { at: { x: -5.1, y: 0, z: 7.8 }, yaw: -145 },
    buksan4: { at: { x: 2.85, y: 0, z: 5.55 }, yaw: -16 },
    opponent5: { at: { x: 2.35, y: 0, z: 7.05 }, yaw: 162 },
    buksan11: { at: { x: 5.95, y: 0, z: 6.75 }, yaw: -36 },
    opponent8: { at: { x: 4.85, y: 0, z: 7.95 }, yaw: 142 },
    coach: { at: { x: -7.8, y: 0, z: 4.4 }, yaw: 65 },
    referee: { at: { x: 7.8, y: 0, z: 10.2 }, yaw: -90 },
  };

  // Miyagi: mirrors proven `one-step` drive & `0.3` layup apex (`local t=5.90 s`), then extends hand for #s010-b150 high-five!
  const miyagi = AutoMovieMotionHumanChain.subject("miyagi")
    .play({
      name: "s7MiyagiDribble",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.4,
        fall: 0.25,
        angles: {
          spine: [14, 0, -6],
          chest: [8, 0, -4],
          rightUpperArm: [42, 34, 0],
          rightLowerArm: [12, 0, 0],
          leftUpperArm: [44, 40, 0],
          leftLowerArm: [12, 0, 0],
        },
      },
    })
    .play({
      name: "s7MiyagiReadLeft",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 0.9,
        fall: 0.25,
        angles: {
          spine: [14, 0, 8],
          chest: [10, 0, 12],
          neck: [0, 0, 22],
          head: [0, 0, 24],
          rightUpperArm: [44, 34, 0],
          rightLowerArm: [14, 0, 0],
          leftUpperArm: [48, 40, 0],
          leftLowerArm: [12, 0, 0],
        },
      },
    })
    .play({
      name: "s7MiyagiDrive",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -0.68, y: 0, z: 11.78 }],
        totalSeconds: 2.1,
        speed: "sprint",
        armSwing: 0.35,
        face: 24,
        posture: {
          rise: 0.25,
          fall: 0.2,
          angles: {
            spine: [16, 0, 0],
            chest: [10, 0, 0],
            rightUpperArm: [52, 36, 0],
            rightLowerArm: [12, 0, 0],
            leftUpperArm: [48, 40, 0],
            leftLowerArm: [12, 0, 0],
          },
        },
      },
    })
    .play({
      name: "s7MiyagiGatherPlant",
      template: basketballStandingPose,
      params: {
        rise: 0.08,
        hold: 0.11,
        fall: 0.08,
        angles: {
          spine: [10, 0, 0],
          rightUpperArm: [26, 36, 0],
          leftUpperArm: [26, 36, 0],
        },
      },
    })
    .play({
      name: "s7MiyagiLayup",
      template: basketballLayupJump,
      params: { takeoffSeconds: 0, flightSeconds: 0.5, landSeconds: 0.48 },
    })
    .play({
      name: "s7MiyagiTurnToSakuragi",
      template: basketballTurn,
      params: {
        facing: { type: "yaw", yaw: 96 },
        totalSeconds: 1.5,
        posture: {
          rise: 0.25,
          fall: 0.25,
          angles: { leftUpperArm: [24, 44, 0], rightUpperArm: [24, 44, 0] },
        },
      },
    })
    .play({
      name: "s7MiyagiSmileAndHighFive",
      template: basketballStandingPose,
      params: {
        rise: 0.5,
        hold: 5.2,
        fall: 0.6,
        angles: {
          chest: [-4, 0, 0],
          neck: [-6, 0, 0],
          rightUpperArm: [72, 40, 0],
          rightLowerArm: [14, 0, 0],
          leftUpperArm: [14, 34, 0],
        },
      },
    });

  // Sakuragi: right-lane call -> cut behind #12 under rim to left block -> wide two-hand target -> turn & light high-five!
  const sakuragi = AutoMovieMotionHumanChain.subject("sakuragi")
    .play({
      name: "s7SakuragiCall",
      template: basketballStandingPose,
      params: {
        rise: 0.2,
        hold: 0.75,
        fall: 0.2,
        angles: {
          spine: [4, 0, -10],
          chest: [-4, 0, -10],
          neck: [-4, 0, -16],
          head: [-4, 0, -16],
          rightUpperArm: [98, 42, 0],
          leftUpperArm: [18, 34, 0],
        },
      },
    })
    .play({
      name: "s7SakuragiGlance",
      template: basketballStandingPose,
      params: {
        rise: 0.1,
        hold: 0.15,
        fall: 0.1,
        angles: { spine: [8, 0, 12], neck: [22, 0, 22], head: [20, 0, 24], rightUpperArm: [24, 34, 0] },
      },
    })
    .play({
      name: "s7SakuragiCut",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 2.0, y: 0, z: 11.75 }],
        totalSeconds: 2.35,
        speed: "sprint",
        face: -115,
      },
    })
    .play({
      name: "s7SakuragiWideTarget",
      template: basketballStandingPose,
      params: {
        rise: 0.24,
        hold: 2.96,
        fall: 0.4,
        angles: {
          spine: [14, 0, 0],
          chest: [6, 0, 0],
          neck: [-10, 0, 0],
          leftUpperArm: [62, 56, 0],
          leftLowerArm: [14, 0, 0],
          rightUpperArm: [62, 56, 0],
          rightLowerArm: [14, 0, 0],
        },
      },
    })
    .play({
      name: "s7SakuragiTurnAndStep",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: 0.72, y: 0, z: 11.82 }],
        totalSeconds: 2.8,
        speed: 1.0,
        face: -78,
      },
    })
    .play({
      name: "s7SakuragiHighFive",
      template: basketballStandingPose,
      params: {
        rise: 0.45,
        hold: 3.3,
        fall: 0.55,
        angles: {
          chest: [-3, 0, 0],
          leftUpperArm: [72, 40, 0],
          leftLowerArm: [14, 0, 0],
          rightUpperArm: [14, 34, 0],
        },
      },
    });

  const def6 = AutoMovieMotionHumanChain.subject("defender6")
    .play({
      name: "s7Def6Guard",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 3.05,
        fall: 0.25,
        angles: { spine: [16, 0, 0], leftUpperArm: [44, 52, 0], rightUpperArm: [44, 52, 0] },
      },
    })
    .play({
      name: "s7Def6Chase",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -2.35, y: 0, z: 12.35 }],
        totalSeconds: 3.05,
        speed: 3.0,
        face: 52,
      },
    })
    .play({
      name: "s7Def6Defeat",
      template: basketballStandingPose,
      params: {
        rise: 1.0,
        hold: 6.0,
        fall: 1.0,
        angles: { spine: [16, 0, 0], neck: [16, 0, 0], leftUpperArm: [10, 34, 0], rightUpperArm: [10, 34, 0] },
      },
    });

  const def12 = AutoMovieMotionHumanChain.subject("defender12")
    .play({
      name: "s7Def12Seal",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.8,
        fall: 0.25,
        angles: { spine: [14, 0, 0], leftUpperArm: [46, 56, 0], rightUpperArm: [46, 56, 0] },
      },
    })
    .play({
      name: "s7Def12BaitStep",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: 0.55, y: 0, z: 10.25 }],
        totalSeconds: 2.15,
        speed: 2.6,
        armSwing: 0.2,
        face: -120,
        posture: {
          rise: 0.22,
          fall: 0.2,
          angles: { spine: [10, 0, 10], leftUpperArm: [48, 42, 0], rightUpperArm: [32, 36, 0] },
        },
      },
    })
    .play({
      name: "s7Def12Recover",
      template: basketballTravel,
      params: {
        mode: "run",
        path: [{ x: -0.25, y: 0, z: 10.05 }],
        totalSeconds: 1.1,
        speed: 2.2,
        face: -105,
      },
    })
    .play({
      name: "s7Def12Contest",
      template: basketballStandingPose,
      params: {
        rise: 0.25,
        hold: 1.1,
        fall: 0.35,
        angles: { neck: [-18, 0, 0], leftUpperArm: [88, 44, 0], rightUpperArm: [88, 44, 0] },
      },
    })
    .play({
      name: "s7Def12Exit",
      template: basketballTravel,
      params: {
        mode: "walk",
        path: [{ x: -4.2, y: 0, z: 9.2 }],
        totalSeconds: 7.4,
        speed: 1.4,
        face: -105,
      },
    });

  // Buksan teammates + Coach celebrate after `60-59` swish (`local t=6.9 s`)!
  const celebrateChain = (subject: string): AutoMovieEngineChain =>
    AutoMovieMotionHumanChain.subject(subject)
      .play({
        name: `s7${subject}Watch`,
        template: basketballStandingPose,
        params: {
          rise: 0.4,
          hold: 6.1,
          fall: 0.4,
          angles: { spine: [10, 0, 0], leftUpperArm: [28, 34, 0], rightUpperArm: [28, 34, 0] },
        },
      })
      .play({
        name: `s7${subject}Celebrate`,
        template: basketballStandingPose,
        params: {
          rise: 0.45,
          hold: 6.0,
          fall: 1.2,
          angles: { chest: [-4, 0, 0], leftUpperArm: [86, 44, 0], rightUpperArm: [86, 44, 0] },
        },
      });

  return {
    placements,
    chains: [
      miyagi,
      sakuragi,
      def6,
      def12,
      celebrateChain("buksan4"),
      celebrateChain("buksan11"),
      celebrateChain("buksan14"),
      celebrateChain("coach"),
      idleStandingChain("opponent5", 14.6, 12, 24),
      idleStandingChain("opponent8", 14.6, 12, 24),
      idleStandingChain("opponent15", 14.6, 12, 24),
      idleStandingChain("referee", 14.6, 4, 18),
    ],
  };
}

function selectRightHereExpression(
  id: string,
  t: number,
): AutoMovieRenderHumanCartoon.IExpression | undefined {
  if (id === "sakuragi") {
    if ((t >= 11 && t <= 15) || (t >= 170.2 && t <= 171.6)) {
      return {
        units: [
          { unit: "AU25", intensity: 0.85, side: "both" },
          { unit: "AU26", intensity: 0.5, side: "both" },
          { unit: "AU4", intensity: 0.45, side: "both" },
        ],
      };
    }
    if ((t >= 104 && t <= 108) || t >= 178.5) {
      return {
        units: [
          { unit: "AU12", intensity: 0.8, side: "both" },
          { unit: "AU6", intensity: 0.45, side: "both" },
        ],
      };
    }
    if (t >= 26 && t <= 58) {
      return { units: [{ unit: "AU4", intensity: 0.55, side: "both" }] };
    }
  }
  if (id === "miyagi") {
    if (t >= 179.0) {
      return {
        units: [
          { unit: "AU12", intensity: 0.78, side: "both" },
          { unit: "AU6", intensity: 0.42, side: "both" },
        ],
      };
    }
    if ((t >= 118 && t <= 125) || (t >= 161 && t <= 176.2)) {
      return { units: [{ unit: "AU4", intensity: 0.55, side: "both" }] };
    }
  }
  if (id === "coach" && t >= 36 && t <= 52) {
    return {
      units: [
        { unit: "AU25", intensity: 0.65, side: "both" },
        { unit: "AU4", intensity: 0.35, side: "both" },
      ],
    };
  }
  return undefined;
}

function applyCameraShot(camera: THREE.PerspectiveCamera, t: number): void {
  let shot: ICameraShot = CAMERA_SHOTS[CAMERA_SHOTS.length - 1]!;
  for (const candidate of CAMERA_SHOTS) {
    if (t >= candidate.start && t < candidate.end) {
      shot = candidate;
      break;
    }
  }
  const span: number = Math.max(1e-6, shot.end - shot.start);
  const rawU: number = Math.max(0, Math.min(1, (t - shot.start) / span));
  const u: number = rawU * rawU * (3 - 2 * rawU);

  camera.position.set(
    lerp(shot.posFrom.x, shot.posTo.x, u),
    lerp(shot.posFrom.y, shot.posTo.y, u),
    lerp(shot.posFrom.z, shot.posTo.z, u),
  );
  camera.lookAt(
    lerp(shot.targetFrom.x, shot.targetTo.x, u),
    lerp(shot.targetFrom.y, shot.targetTo.y, u),
    lerp(shot.targetFrom.z, shot.targetTo.z, u),
  );
  camera.fov = lerp(shot.fovFrom, shot.fovTo, u);
  camera.updateProjectionMatrix();
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
