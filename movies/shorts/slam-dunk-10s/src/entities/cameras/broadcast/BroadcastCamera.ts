import type { IAutoMovieVector3 } from "@automovie/interface";

/**
 * A broadcast camera on a fixed mount that pans, tilts and zooms to keep the
 * play in frame.
 *
 * The mount stands high off the right sideline, level with the free-throw
 * line extended, as a broadcast's main camera does: the possession moves left
 * to right toward the basket at the right of the frame, a pass across the
 * floor crosses the frame, and the dunk plays in profile.
 *
 * `solve` takes, for each film frame, the world points the frame must hold
 * (the ball and the players the beat names) and the point it centres. The aim
 * and the lens are solved per frame to hold every point with a margin, then
 * smoothed forward and backward with the same first-order filter, so the
 * operator neither lags the ball nor jumps with it. `at` reads the solved
 * frames by film second.
 */
export class BroadcastCamera {
  /** The camera's mount, world metres: 6.5 m up, 5 m off the right sideline, 6.5 m from the board. */
  public static readonly MOUNT: IAutoMovieVector3 = { x: 12.5, y: 6.5, z: 6.5 };

  /** The delivery aspect, width over height. */
  public static readonly ASPECT: number = 1280 / 720;

  /** Vertical field of view limits, degrees: about a 30 mm to a 200 mm full-frame lens. */
  public static readonly WIDEST: number = 43;
  public static readonly TIGHTEST: number = 7;

  /**
   * Solve the aim and lens for every frame.
   *
   * @param fps Frames per second of the requirements.
   * @param requirements One requirement per frame, from the film's first.
   * @param smoothing The filter's time constant, seconds.
   * @returns The solved camera.
   */
  public static solve(
    fps: number,
    requirements: readonly BroadcastCamera.IRequirement[],
    smoothing: number = 0.35,
  ): BroadcastCamera.ISolved {
    const raw: BroadcastCamera.IFrame[] = requirements.map(frame);
    const alpha: number = 1 - Math.exp(-1 / (fps * smoothing));
    const forward: BroadcastCamera.IFrame[] = filter(raw, alpha);
    const both: BroadcastCamera.IFrame[] = filter(forward.slice().reverse(), alpha).reverse();
    return {
      at: (seconds: number): BroadcastCamera.IFrame => {
        const x: number = Math.min(Math.max(seconds * fps, 0), both.length - 1);
        const i: number = Math.min(Math.floor(x), both.length - 2);
        const u: number = Math.max(0, x - i);
        const a: BroadcastCamera.IFrame = both[Math.max(i, 0)]!;
        const b: BroadcastCamera.IFrame = both[Math.min(i + 1, both.length - 1)]!;
        return {
          target: lerp(a.target, b.target, u),
          fov: a.fov + (b.fov - a.fov) * u,
        };
      },
    };
  }

}

export declare namespace BroadcastCamera {
  /** One frame's requirement. */
  export interface IRequirement {
    /** The point the frame centres, world metres. */
    centre: IAutoMovieVector3;

    /** The points the frame must hold, world metres. */
    hold: readonly IAutoMovieVector3[];
  }

  /** One solved frame. */
  export interface IFrame {
    /** The look-at point, world metres. */
    target: IAutoMovieVector3;

    /** Vertical field of view, degrees. */
    fov: number;
  }

  /** The solved camera over a film. */
  export interface ISolved {
    /** The camera at a film second. */
    at(seconds: number): IFrame;
  }
}
/* The lens that holds every point around the centre, with a 25 % margin. */
function frame(requirement: BroadcastCamera.IRequirement): BroadcastCamera.IFrame {
  const forward: IAutoMovieVector3 = normalize(
    subtract(requirement.centre, BroadcastCamera.MOUNT),
  );
  const right: IAutoMovieVector3 = normalize(cross(forward, UP));
  const up: IAutoMovieVector3 = cross(right, forward);
  let tangent: number = 0;
  for (const point of requirement.hold) {
    const d: IAutoMovieVector3 = subtract(point, BroadcastCamera.MOUNT);
    const depth: number = dot(d, forward);
    if (depth <= 0.5) continue;
    tangent = Math.max(
      tangent,
      Math.abs(dot(d, up)) / depth,
      Math.abs(dot(d, right)) / depth / BroadcastCamera.ASPECT,
    );
  }
  const fov: number =
    (2 * Math.atan(tangent * MARGIN) * 180) / Math.PI;
  return {
    target: requirement.centre,
    fov: Math.min(
      Math.max(fov, BroadcastCamera.TIGHTEST),
      BroadcastCamera.WIDEST,
    ),
  };
}

/* A first-order low-pass over the frames in order. */
function filter(frames: readonly BroadcastCamera.IFrame[], alpha: number): BroadcastCamera.IFrame[] {
  const out: BroadcastCamera.IFrame[] = [];
  let last: BroadcastCamera.IFrame | undefined;
  for (const each of frames) {
    last =
      last === undefined
        ? each
        : {
            target: lerp(last.target, each.target, alpha),
            fov: last.fov + (each.fov - last.fov) * alpha,
          };
    out.push(last);
  }
  return out;
}

/* Frame edge margin: the held points stay inside 80 % of the half-frame. */
const MARGIN: number = 1.25;

const UP: IAutoMovieVector3 = { x: 0, y: 1, z: 0 };

function subtract(a: IAutoMovieVector3, b: IAutoMovieVector3): IAutoMovieVector3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}
function dot(a: IAutoMovieVector3, b: IAutoMovieVector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}
function cross(a: IAutoMovieVector3, b: IAutoMovieVector3): IAutoMovieVector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}
function normalize(a: IAutoMovieVector3): IAutoMovieVector3 {
  const n: number = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / n, y: a.y / n, z: a.z / n };
}
function lerp(
  a: IAutoMovieVector3,
  b: IAutoMovieVector3,
  u: number,
): IAutoMovieVector3 {
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    z: a.z + (b.z - a.z) * u,
  };
}
