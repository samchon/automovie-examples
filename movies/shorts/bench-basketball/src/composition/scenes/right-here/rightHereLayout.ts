import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanProp,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanBody,
  AutoMovieMotionHumanObject,
  type AutoMovieMotionHumanPerformance,
} from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import { AutoMovieArchetypeBall } from "@automovie/archetypes";
import * as THREE from "three";

import {
  GAME_BALL_DIAMETER_M,
  GAME_BALL_ID,
  GAME_BALL_RADIUS_M,
} from "../../../entities/basketballBall";
import type { IGymSetVisual } from "../../../entities/gymSet";
import type { BasketballCastId, IBasketballActor } from "../../../entities/players";
import {
  COURT_GEOMETRY,
  COURT_TARGETS,
  ONE_STEP_TIMING,
  type IScoreboardState,
} from "../../../laws/courtLayout";

/** Film identifier for **《여기 있어》 (`right-here`)**. */
export const RIGHT_HERE_FILM_ID = "right-here" as const;

/** Exact film duration in seconds (1980 frames @ 30/1 fps). */
export const RIGHT_HERE_DURATION_SECONDS = 66.0;

/** Exact frame rate (30 fps). */
export const RIGHT_HERE_FPS = 30;

/** Exact total frame count (`66.0 * 30 = 1980`). */
export const RIGHT_HERE_TOTAL_FRAMES = 1980;

/** Standard pre-roll seconds before each act performance so Frame 0 of every cut is mid-action. */
export const RIGHT_HERE_PRE_ROLL_SECONDS = 1.5;

/** Cast union including the native `@automovie/human` referee for Act 2 timeout officiating. */
export type RightHereCastId = BasketballCastId | "referee";

/** Key screenplay milestones across the 66.0 s timeline of **《여기 있어》 (`right-here`)**. */
export const RIGHT_HERE_TIMING = {
  // Act 1: Lost Lead (`0.0–14.0 s`, clock `0:52 -> 0:38`, `56-57 -> 56-59`)
  act1aStart: 0.0,
  act1aEnd: 4.5,
  act1bStart: 4.5,
  act1bEnd: 9.0,
  act1bStealAt: 8.0,
  act1cStart: 9.0,
  act1cEnd: 14.0,
  act1cSwishAt: 13.0,
  act1cScoreFlipAt: 13.2,

  // Act 2: Bench Timeout (`14.0–26.0 s`, clock `0:38` stopped, `56-59`)
  act2Start: 14.0,
  act2BenchCutAt: 17.0,
  act2RiseCutAt: 23.5,
  act2End: 26.0,

  // Act 3a: Offensive Rebound Putback (`26.0–34.0 s`, clock `0:38 -> 0:30`, `56-59 -> 58-59`)
  act3aStart: 26.0,
  act3aSwishAt: 32.7,
  act3aScoreFlipAt: 32.9,
  act3aEnd: 34.0,

  // Act 3b: Box-Out & Defensive Rebound (`34.0–41.0 s`, clock `0:28 -> 0:21`, `58-59`)
  act3bStart: 34.0,
  act3bEnd: 41.0,

  // Act 4a: Unselfish Extra Pass (`41.0–46.0 s`, clock `0:21 -> 0:16`, `58-59`)
  act4aStart: 41.0,
  act4aEnd: 46.0,

  // Act 4b: Pass-Lane Denial & Miyagi Clutch Steal (`46.0–51.0 s`, clock `15.0 -> 10.0`, `58-59`)
  act4bStart: 46.0,
  act4bStealAt: 48.7,
  act4bEnd: 51.0,

  // Act 5: Final Possession & Rim-Under High-Five (`51.0–66.0 s`, clock `10.0 -> 0.0`, `58-59 -> 60-59`)
  act5Start: 51.0,
  act5PassFakeStart: 57.8,
  act5PassFakeEnd: 58.3,
  act5ReleaseAt: 60.7,
  act5BuzzerAt: 61.0,
  act5GlassKissAt: 61.5,
  act5SwishAt: 61.8,
  act5ScoreFlipAt: 62.5,
  act5HighFiveAt: 64.45,
  act5End: 66.0,
} as const;

/** Prepared segment for one self-contained act or sub-act on the 66.0 s film timeline. */
export interface IRightHerePreparedAct {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly preRollSeconds: number;
  readonly performance: AutoMovieMotionHumanPerformance;
  readonly errors: readonly IAutoMovieMotionError[];
  readonly warnings: readonly IAutoMovieMotionError[];
  readonly hasReferee: boolean;
  /** World-space transform of the basketball at film second `filmSeconds ∈ [start, end]`. */
  ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform;
  /** Optional gaze target override for a given cast member at `filmSeconds`. */
  gazeWorldAt?(id: RightHereCastId, filmSeconds: number): IAutoMovieVector3 | undefined;
}

/** Yaw in degrees facing from `from` toward `to` in world `(X, Z)` coordinates. */
export function yawToward(from: IAutoMovieVector3, to: IAutoMovieVector3): number {
  return (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;
}

/** Smooth interpolation helper. */
export function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

/** Cubic smoothstep clamped to `[0, 1]`. */
export function smoothstep(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

/**
 * Create a motion-layer basketball prop held initially by any specified cast member (or loose).
 * Uses the exact same `@automovie/archetypes` Size 7 basketball as `one-step`.
 */
export function createRightHereBallProp(
  initialPosition: IAutoMovieVector3,
  heldBy?: {
    readonly subject: BasketballCastId;
    readonly side: "left" | "right";
  },
): IAutoMovieMotionHumanProp {
  const built = AutoMovieArchetypeBall.create({
    id: GAME_BALL_ID,
    kind: "basketball",
    diameter: GAME_BALL_DIAMETER_M,
  });
  if (!built.success) {
    throw new Error(
      `Failed to construct basketball archetype: ${JSON.stringify(built.errors)}`,
    );
  }
  const base = AutoMovieMotionHumanObject.prop(GAME_BALL_ID, built.value, {
    at: initialPosition,
    yaw: 0,
    fixed: false,
  });
  if (heldBy === undefined) return base;
  return {
    ...base,
    held: {
      subject: heldBy.subject,
      side: heldBy.side,
      site: "grip",
    },
  };
}

/** Deterministic parabolic flight between two world points with realistic gravity arc. */
export function evaluateBallisticFlight(
  p0: IAutoMovieVector3,
  p1: IAutoMovieVector3,
  elapsed: number,
  duration: number,
  spinAxis: THREE.Vector3 = new THREE.Vector3(1, 0.1, 0.15),
  spinRate: number = -8.5,
): IAutoMovieRigidTransform {
  const g = 9.81;
  const d = Math.max(0.05, duration);
  const t = Math.max(0, Math.min(d, elapsed));
  const vx = (p1.x - p0.x) / d;
  const vz = (p1.z - p0.z) / d;
  const vy0 = (p1.y - p0.y + 0.5 * g * d * d) / d;
  const x = p0.x + vx * t;
  const y = Math.max(GAME_BALL_RADIUS_M, p0.y + vy0 * t - 0.5 * g * t * t);
  const z = p0.z + vz * t;
  const q = new THREE.Quaternion().setFromAxisAngle(
    spinAxis.clone().normalize(),
    t * spinRate,
  );
  return {
    position: { x, y, z },
    rotation: { x: q.x, y: q.y, z: q.z, w: q.w },
  };
}

/** Deterministic glass-kiss -> rim -> net -> hardwood bounces for any made basket at `kissAt`. */
export function evaluateMadeShotPostKiss(
  filmSeconds: number,
  kissFrame: IAutoMovieRigidTransform,
  kissAt: number,
  rollVx: number = -0.55,
  rollVz: number = -0.35,
): IAutoMovieRigidTransform {
  const dt = Math.max(0, filmSeconds - kissAt);
  const r = GAME_BALL_RADIUS_M;
  const g = 9.81;
  const rimDuration = 0.22;
  const netDuration = 0.16;
  const netEnd = rimDuration + netDuration;
  const p0 = kissFrame.position;
  const pRim = COURT_TARGETS.rimDrop;
  const pNet = COURT_TARGETS.netExit;

  let x: number;
  let y: number;
  let z: number;

  if (dt <= rimDuration) {
    const vx = (pRim.x - p0.x) / rimDuration;
    const vz = (pRim.z - p0.z) / rimDuration;
    const vy0 = (pRim.y - p0.y + 0.5 * g * rimDuration * rimDuration) / rimDuration;
    x = p0.x + vx * dt;
    y = p0.y + vy0 * dt - 0.5 * g * dt * dt;
    z = p0.z + vz * dt;
  } else if (dt <= netEnd) {
    const s = (dt - rimDuration) / netDuration;
    const eased = s * s * (3 - 2 * s);
    x = lerp(pRim.x, pNet.x, eased);
    y = lerp(pRim.y, pNet.y, s);
    z = lerp(pRim.z, pNet.z, eased);
  } else {
    const tFall = dt - netEnd;
    const vyStart = -3.1;
    const a = 0.5 * g;
    const b = -vyStart;
    const c = r - pNet.y;
    const tHit1 = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);

    if (tFall <= tHit1) {
      x = pNet.x + rollVx * tFall;
      y = pNet.y + vyStart * tFall - 0.5 * g * tFall * tFall;
      z = pNet.z + rollVz * tFall;
    } else {
      let elapsed = tFall - tHit1;
      let vBounce = Math.abs(vyStart - g * tHit1) * 0.66;
      const hitX = pNet.x + rollVx * tHit1;
      const hitZ = pNet.z + rollVz * tHit1;
      let yBounce = r;
      for (let i = 0; i < 8; i++) {
        const hopDuration = (2 * vBounce) / g;
        if (elapsed <= hopDuration || vBounce < 0.18) {
          yBounce =
            vBounce < 0.18
              ? r
              : r + vBounce * elapsed - 0.5 * g * elapsed * elapsed;
          break;
        }
        elapsed -= hopDuration;
        vBounce *= 0.66;
      }
      const totalRollTime = Math.min(tFall - tHit1, 3.6);
      const decel = Math.max(0.45, 1 - 0.14 * totalRollTime);
      x = hitX + rollVx * totalRollTime * decel;
      y = Math.max(r, yBounce);
      z = hitZ + rollVz * totalRollTime * decel;
    }
  }

  const spinQ = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0.15, 0.2).normalize(),
    -dt * 9.5,
  );
  const baseQ = new THREE.Quaternion(
    kissFrame.rotation.x,
    kissFrame.rotation.y,
    kissFrame.rotation.z,
    kissFrame.rotation.w,
  );
  baseQ.premultiply(spinQ).normalize();

  return {
    position: { x, y, z },
    rotation: { x: baseQ.x, y: baseQ.y, z: baseQ.z, w: baseQ.w },
  };
}

/** Format game clock seconds as `0:SS` when >= 15.5 s or `SS.T` when <= 15.0 s (matching screenplay). */
function formatClockText(clockSeconds: number, tenthsMode: boolean): string {
  const clamped = Math.max(0, clockSeconds);
  if (tenthsMode) {
    return clamped.toFixed(1);
  }
  const whole = Math.ceil(clamped - 0.05);
  return `0:${String(Math.max(0, whole)).padStart(2, "0")}`;
}

/** Deterministic scoreboard readout for **《여기 있어》 (`right-here`, 0.0–66.0 s)**. */
export function readRightHereScoreboardState(filmSeconds: number): IScoreboardState {
  const t = Math.max(0, Math.min(RIGHT_HERE_DURATION_SECONDS, filmSeconds));

  // Act 1: 0:52 -> 0:38 (stops at 13.2 s when opponent fast-break scores 56-59)
  if (t < RIGHT_HERE_TIMING.act1cEnd) {
    const clock = Math.max(38.0, 52.0 - t);
    const oppScored = t >= RIGHT_HERE_TIMING.act1cScoreFlipAt;
    return {
      quarter: 4,
      shohokuScore: 56,
      opponentScore: oppScored ? 59 : 57,
      clockText: formatClockText(clock, false),
      clockSeconds: clock,
      buzzerLit: false,
      scoreHighlighted: false,
    };
  }

  // Act 2: Bench timeout — clock frozen at 0:38, 56-59
  if (t < RIGHT_HERE_TIMING.act2End) {
    return {
      quarter: 4,
      shohokuScore: 56,
      opponentScore: 59,
      clockText: "0:38",
      clockSeconds: 38.0,
      buzzerLit: false,
      scoreHighlighted: false,
    };
  }

  // Act 3a: Offensive rebound putback (`0:38 -> 0:30`, `56-59 -> 58-59`)
  if (t < RIGHT_HERE_TIMING.act3aEnd) {
    const clock = Math.max(30.0, 38.0 - (t - RIGHT_HERE_TIMING.act3aStart));
    const scored = t >= RIGHT_HERE_TIMING.act3aScoreFlipAt;
    return {
      quarter: 4,
      shohokuScore: scored ? 58 : 56,
      opponentScore: 59,
      clockText: formatClockText(clock, false),
      clockSeconds: clock,
      buzzerLit: false,
      scoreHighlighted: scored && t < RIGHT_HERE_TIMING.act3aScoreFlipAt + 1.0,
    };
  }

  // Act 3b: Box-out defensive stop (`0:28 -> 0:21`, `58-59`)
  if (t < RIGHT_HERE_TIMING.act3bEnd) {
    const clock = Math.max(21.0, 28.0 - (t - RIGHT_HERE_TIMING.act3bStart));
    return {
      quarter: 4,
      shohokuScore: 58,
      opponentScore: 59,
      clockText: formatClockText(clock, false),
      clockSeconds: clock,
      buzzerLit: false,
      scoreHighlighted: false,
    };
  }

  // Act 4a: Unselfish extra pass (`0:21 -> 0:16`, `58-59`)
  if (t < RIGHT_HERE_TIMING.act4aEnd) {
    const clock = Math.max(16.0, 21.0 - (t - RIGHT_HERE_TIMING.act4aStart));
    return {
      quarter: 4,
      shohokuScore: 58,
      opponentScore: 59,
      clockText: formatClockText(clock, false),
      clockSeconds: clock,
      buzzerLit: false,
      scoreHighlighted: false,
    };
  }

  // Act 4b: Pass-lane denial & Miyagi clutch steal (`15.0 -> 10.0`, `58-59`)
  if (t < RIGHT_HERE_TIMING.act4bEnd) {
    const clock = Math.max(10.0, 15.0 - (t - RIGHT_HERE_TIMING.act4bStart));
    return {
      quarter: 4,
      shohokuScore: 58,
      opponentScore: 59,
      clockText: formatClockText(clock, true),
      clockSeconds: clock,
      buzzerLit: false,
      scoreHighlighted: false,
    };
  }

  // Act 5: Final possession (`10.0 -> 0.0`, crimson LED at 61.0 s, `60-59` at 62.5 s)
  const local = t - RIGHT_HERE_TIMING.act5Start;
  const clock = Math.max(0.0, 10.0 - local);
  const buzzerLit = t >= RIGHT_HERE_TIMING.act5BuzzerAt;
  const scored = t >= RIGHT_HERE_TIMING.act5ScoreFlipAt;
  return {
    quarter: 4,
    shohokuScore: scored ? 60 : 58,
    opponentScore: 59,
    clockText: formatClockText(clock, true),
    clockSeconds: clock,
    buzzerLit,
    scoreHighlighted: scored,
  };
}

/** Paint the crisp Korean gym scoreboard canvas for `right-here`. */
function drawRightHereScoreboardCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: IScoreboardState,
): void {
  ctx.fillStyle = "#121822";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = state.buzzerLit ? "#ff2a2a" : "#445268";
  ctx.lineWidth = state.buzzerLit ? 14 : 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = "#1d2738";
  ctx.fillRect(22, 20, width - 44, 58);
  ctx.fillStyle = "#f2c94c";
  ctx.font = "bold 40px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${state.quarter}쿼터`, width / 2, 50);

  ctx.font = "bold 48px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.fillStyle = "#ff5a4f";
  ctx.fillText("북산", width * 0.2, 128);
  ctx.fillStyle = "#7fb4ff";
  ctx.fillText("상대", width * 0.8, 128);

  ctx.fillStyle = "#080b10";
  ctx.fillRect(46, 164, 240, 152);
  ctx.fillRect(width - 286, 164, 240, 152);
  ctx.fillRect(width / 2 - 150, 120, 300, 196);

  if (state.buzzerLit) {
    ctx.strokeStyle = "#ff2b2b";
    ctx.lineWidth = 8;
    ctx.strokeRect(width / 2 - 150, 120, 300, 196);
  }
  if (state.scoreHighlighted) {
    ctx.strokeStyle = "#ffca3a";
    ctx.lineWidth = 8;
    ctx.strokeRect(46, 164, 240, 152);
  }

  ctx.font = "bold 124px 'Consolas', 'Courier New', monospace";
  ctx.fillStyle = state.scoreHighlighted ? "#ffdd4a" : "#ff4438";
  ctx.fillText(String(state.shohokuScore), 166, 248);

  ctx.fillStyle = "#ff9933";
  ctx.fillText(String(state.opponentScore), width - 166, 248);

  ctx.font = "bold 124px 'Consolas', 'Courier New', monospace";
  ctx.fillStyle = state.buzzerLit ? "#ff2929" : "#ffe169";
  ctx.fillText(state.clockText, width / 2, 226);

  ctx.fillStyle = "#f4efe1";
  ctx.fillRect(width / 2 - 190, height - 86, 380, 68);
  ctx.strokeStyle = "#b8ae96";
  ctx.lineWidth = 3;
  ctx.strokeRect(width / 2 - 190, height - 86, 380, 68);
  ctx.fillStyle = "#ded5bc";
  ctx.fillRect(width / 2 - 180, height - 92, 46, 16);
  ctx.fillRect(width / 2 + 134, height - 92, 46, 16);

  ctx.fillStyle = "#1d222b";
  ctx.font = "bold 40px 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  ctx.fillText("연습 경기", width / 2, height - 50);
}

/**
 * Attach a non-invasive `right-here` scoreboard & net/LED driver onto the reused `IGymSetVisual`
 * WITHOUT modifying `src/entities/gymSet.ts`.
 */
export interface IRightHereGymDriver {
  updateAt(filmSeconds: number): void;
  dispose(): void;
}

export function attachRightHereGymDriver(gymSet: IGymSetVisual): IRightHereGymDriver {
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let tex: THREE.CanvasTexture | null = null;
  let scoreMat: THREE.MeshStandardMaterial | null = null;

  if (typeof document !== "undefined") {
    canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 440;
    ctx = canvas.getContext("2d");
    if (ctx !== null) {
      drawRightHereScoreboardCanvas(ctx, 1024, 440, readRightHereScoreboardState(0));
    }
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    scoreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });

    // Replace ONLY the scoreboard display plane material on both wall scoreboards
    for (const boardName of ["gym.scoreboard.sideline", "gym.scoreboard.endWall"]) {
      const board = gymSet.root.getObjectByName(boardName);
      if (board === undefined) continue;
      board.traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh && child.geometry instanceof THREE.PlaneGeometry) {
          child.material = scoreMat!;
        }
      });
    }
  }

  const nylonNet = gymSet.root.getObjectByName("hoop.nylonNet");
  let lastScoreKey = "";

  const updateAt = (filmSeconds: number): void => {
    const state = readRightHereScoreboardState(filmSeconds);
    // Drive the gymSet's crimson backboard LED strictly for Act 5 (`t >= 51.0 s`)!
    // For Acts 1–4 (`t < 51.0 s`), pass `0.0` so the crimson LED stays OFF.
    if (filmSeconds >= RIGHT_HERE_TIMING.act5Start) {
      gymSet.updateAt(filmSeconds - RIGHT_HERE_TIMING.act5Start);
    } else {
      gymSet.updateAt(0);
    }

    // Re-apply our dynamic net whip on Act 1c (`13.0 s`) and Act 3a (`32.7 s`) made baskets too!
    if (nylonNet !== undefined && filmSeconds < RIGHT_HERE_TIMING.act5Start) {
      const swishTimes = [
        RIGHT_HERE_TIMING.act1cSwishAt,
        RIGHT_HERE_TIMING.act3aSwishAt,
      ];
      let whipped = false;
      for (const swishAt of swishTimes) {
        const elapsed = filmSeconds - (swishAt - 0.06);
        if (elapsed > 0 && elapsed < 0.85) {
          const env = Math.exp(-elapsed * 4.5);
          const wave = Math.sin(elapsed * 22);
          nylonNet.scale.set(
            1 + 0.24 * env * Math.abs(wave),
            1 - 0.18 * env * Math.max(0, wave),
            1 + 0.24 * env * Math.abs(wave),
          );
          nylonNet.rotation.z = 0.16 * env * wave;
          nylonNet.rotation.x = -0.12 * env * Math.cos(elapsed * 18);
          whipped = true;
          break;
        }
      }
      if (!whipped) {
        nylonNet.scale.set(1, 1, 1);
        nylonNet.rotation.set(0, 0, 0);
      }
    }

    const key = `${state.shohokuScore}-${state.opponentScore}-${state.clockText}-${state.buzzerLit ? 1 : 0}-${state.scoreHighlighted ? 1 : 0}`;
    if (key !== lastScoreKey && ctx !== null && tex !== null) {
      lastScoreKey = key;
      drawRightHereScoreboardCanvas(ctx, 1024, 440, state);
      tex.needsUpdate = true;
    }
  };

  updateAt(0);

  return {
    updateAt,
    dispose(): void {
      tex?.dispose();
      scoreMat?.dispose();
    },
  };
}

/** Native `@automovie/human` Polygon Man referee subject (`docs/body/brief/cast/referee.md`). */
export interface IRefereeSubject {
  readonly id: "referee";
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  readonly body: IAutoMovieMotionHumanBody;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

let cachedReferee: IRefereeSubject | null = null;

function refereeParameters(): IAutoMovieHumanParameters {
  const s = 1780 / 1755.81;
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage: 15.0,
        stature: 1780,
        chestCircumference: 985.0 * s,
        bustPointWidth: 215.73 * s,
        underbustCircumference: 915.0 * s,
        sideNeckToBustPoint: 272.28 * s,
        waistCircumference: 830.0 * s,
        hipCircumference: 975.0 * s,
        neckBaseCircumference: 404.0 * s,
        neckCircumference: 375.0 * s,
        upperArmLength: 340.79 * s,
        forearmLength: 269.84 * s,
        elbowCircumference: 274.0 * s,
        wristCircumference: 172.0 * s,
        thighCircumference: 590.0 * s,
        kneeCircumference: 384.0 * s,
        calfCircumference: 376.0 * s,
        handCircumference: 213.74 * s,
        backNeckToWaist: 402.79 * s,
        acrossBackShoulderWidth: 420.0 * s,
        highHipCircumference: 872.0 * s,
        upperArmCircumference: 334.0 * s,
        forearmCircumference: 276.0 * s,
        inseam: 745.0 * s,
      },
    },
    head: {
      length: 197.09,
      cephalicIndex: 76.95,
      circumference: 567.58,
      height: 227.18,
      faceHeight: 127.19,
      faceWidth: 140.44,
      mandibularWidth: 104.48,
      minimumFrontalWidth: 111.37,
      mouthOpening: 54,
      mandibularLaterotrusion: 11,
      face: {
        eyePair: {
          left: { palpebralFissureLength: 28.79, palpebralFissureHeight: 8.32 },
          right: { palpebralFissureLength: 28.79, palpebralFissureHeight: 8.32 },
        },
        intercanthalWidth: 32.69,
        nose: { width: 36.09, height: 56.59, protrusion: 21.0 },
        mouth: {
          width: 50.89,
          upperVermilionHeight: 7.5,
          lowerVermilionHeight: 8.7,
        },
      },
      earPair: {
        left: { length: 64.66, breadth: 30.82, protrusion: 24.2 },
        right: { length: 64.66, breadth: 30.82, protrusion: 24.2 },
      },
    },
    extremities: {
      hands: {
        left: {
          handLength: 193.76 * s,
          palmLength: 116.78 * s,
          handBreadth: 90.41 * s,
          thumbLength: 58.66 * s,
        },
        right: {
          handLength: 193.76 * s,
          palmLength: 116.78 * s,
          handBreadth: 90.41 * s,
          thumbLength: 58.66 * s,
        },
      },
      feet: {
        left: {
          footLength: 269.65 * s,
          footBreadth: 100.59 * s,
          ankleHeight: 67.06 * s,
        },
        right: {
          footLength: 269.65 * s,
          footBreadth: 100.59 * s,
          ankleHeight: 67.06 * s,
        },
      },
    },
  };
}

export function prepareRefereeSubject(): IRefereeSubject {
  if (cachedReferee !== null) return cachedReferee;
  const canonical = AutoMovieHumanCanonicalBody.prepare(refereeParameters(), {
    id: "referee-body",
    mass: 74,
  });
  const body = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display = AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  cachedReferee = { id: "referee", canonical, body, display };
  return cachedReferee;
}

export interface IRefereeActor {
  readonly id: "referee";
  readonly root: THREE.Group;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  place(pose: IAutoMoviePose, filmSeconds: number): void;
  setVisible(visible: boolean): void;
  dispose(): void;
}

export function createRefereeActor(
  subject: IRefereeSubject,
  gazeWorldAt?: (filmSeconds: number) => IAutoMovieVector3 | undefined,
): IRefereeActor {
  const skin = 0xe0b796;
  const greyShirt = 0x8d95a0;
  const blackPants = 0x1e2228;
  const partColors: Record<string, number> = {
    head: skin,
    neck: skin,
    spine: greyShirt,
    chest: greyShirt,
    upperChest: 0x6f7782,
    hips: blackPants,
    leftShoulder: greyShirt,
    rightShoulder: greyShirt,
    leftUpperArm: greyShirt,
    rightUpperArm: greyShirt,
    leftLowerArm: skin,
    rightLowerArm: skin,
    leftHand: skin,
    rightHand: skin,
    leftUpperLeg: blackPants,
    rightUpperLeg: blackPants,
    leftLowerLeg: blackPants,
    rightLowerLeg: blackPants,
    leftFoot: 0x16181c,
    rightFoot: 0x16181c,
    leftToes: 0x16181c,
    rightToes: 0x16181c,
  };
  for (const side of ["left", "right"] as const) {
    for (const finger of ["Thumb", "Index", "Middle", "Ring", "Little"] as const) {
      for (const seg of ["Metacarpal", "Proximal", "Intermediate", "Distal"] as const) {
        partColors[`${side}${finger}${seg}`] = skin;
      }
    }
  }

  const figure = AutoMovieRenderHumanPolygon.createFigure({
    evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
    partColors,
    profile: subject.canonical.profile,
  });
  for (const mesh of figure.drawing.parts.values()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      mesh.material.roughness = 0.68;
      mesh.material.metalness = 0.04;
    }
  }

  const driverResult = AutoMovieRenderHumanCartoon.prepareDriver({
    seed: "right-here-face-referee",
    blink: "focused",
    gazeAt:
      gazeWorldAt === undefined
        ? undefined
        : (t: number) => {
            const p = gazeWorldAt(t);
            return p === undefined ? undefined : { x: p.z, y: p.y, z: p.x };
          },
    cues: [
      {
        at: 0,
        units: [{ unit: "browLowerer", intensity: 0.45, side: "both" }],
      },
    ],
  });
  if (!driverResult.success) {
    throw new Error(`Failed to prepare referee face driver: ${JSON.stringify(driverResult.errors)}`);
  }
  const faceDriver = driverResult.value;

  const root = new THREE.Group();
  root.name = "actor.referee";
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  let exclusionsBound = false;
  const bindExclusions = (): void => {
    const existingBody = AutoMovieRenderCollisionSource.jointedBody(figure.drawing.object);
    if (existingBody === undefined) return;
    const bodyMeshes: THREE.Object3D[] = [];
    const faceMeshes: THREE.Object3D[] = [];
    figure.drawing.object.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (
          obj.name.startsWith("human.cartoon.") ||
          (obj.parent?.name.startsWith("human.cartoon.") ?? false)
        ) {
          faceMeshes.push(obj);
        } else if (obj.visible) {
          bodyMeshes.push(obj);
        }
      }
    });
    const allParts = new Set<THREE.Object3D>([
      ...existingBody.parts,
      ...bodyMeshes,
      ...faceMeshes,
    ]);
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existingBody.exclusions.map(([a, b]): [THREE.Object3D, THREE.Object3D] => [a, b]),
    ];
    for (const fm of faceMeshes) {
      for (const bm of bodyMeshes) exclusions.push([fm, bm]);
      for (const fm2 of faceMeshes) {
        if (fm !== fm2) exclusions.push([fm, fm2]);
      }
    }
    AutoMovieRenderCollisionSource.bindJointedBody(figure.drawing.object, {
      parts: [...allParts],
      exclusions,
      give: AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE,
    });
  };

  return {
    id: "referee",
    root,
    figure,
    place(pose: IAutoMoviePose, filmSeconds: number): void {
      const posed = subject.display.posed(pose);
      const headPlaced = posed.find((b) => b.bone === "head");
      const headTransform: IAutoMovieRigidTransform =
        headPlaced !== undefined
          ? { position: headPlaced.position, rotation: headPlaced.rotation }
          : { position: { x: 0, y: 1.6, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } };
      const faceSample = faceDriver(filmSeconds, headTransform);
      figure.place(
        { posed, compression: pose.compression },
        faceSample.head,
        faceSample.expression,
      );
      if (!exclusionsBound) {
        bindExclusions();
        exclusionsBound = true;
      }
    },
    setVisible(visible: boolean): void {
      root.visible = visible;
    },
    dispose(): void {
      figure.dispose();
      root.clear();
    },
  };
}

/** Map a `right-here` film second into `players.ts`'s `0..15.0 s` FACS face expression clock. */
export function mapRightHereFaceTime(id: BasketballCastId, filmSeconds: number): number {
  // Act 5 (`51.0–66.0 s`) maps 1:1 to `one-step` (`0.0–15.0 s`)!
  if (filmSeconds >= RIGHT_HERE_TIMING.act5Start) {
    return filmSeconds - RIGHT_HERE_TIMING.act5Start;
  }
  // Sakuragi calling loudly for the ball in Act 1b (`5.5–8.0 s`) -> shout cue (`2.5–3.8 s`)
  if (id === "sakuragi" && filmSeconds >= 5.3 && filmSeconds <= 8.0) {
    return 2.8;
  }
  // Celebratory putback grin (`32.7–34.0 s`)
  if (
    (id === "sakuragi" || id === "miyagi" || id.startsWith("shohoku-") || id.startsWith("bench-")) &&
    filmSeconds >= 32.7 &&
    filmSeconds < 34.0
  ) {
    return 12.2;
  }
  // Act 2 bench nod & mutual agreement (`21.5–25.0 s`)
  if ((id === "miyagi" || id === "sakuragi") && filmSeconds >= 21.5 && filmSeconds <= 25.0) {
    return 8.0;
  }
  // Default intense basketball focus
  return 0.8;
}

void ONE_STEP_TIMING;
void COURT_GEOMETRY;
export type { IBasketballActor };
