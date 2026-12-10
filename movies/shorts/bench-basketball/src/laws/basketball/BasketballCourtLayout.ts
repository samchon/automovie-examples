import type { IAutoMovieRigidTransform, IAutoMovieVector3 } from "@automovie/interface";

const COURT_WIDTH: number = 15.0;
const COURT_LENGTH: number = 28.0;
const HALF_WIDTH: number = COURT_WIDTH / 2;
const HALF_LENGTH: number = COURT_LENGTH / 2;
const APRON_X: number = 3.2;
const APRON_Z: number = 2.8;
const CEILING_HEIGHT: number = 8.8;
const KEY_WIDTH: number = 4.9;
const FREE_THROW_DEPTH: number = 5.8;
const THREE_POINT_RADIUS: number = 6.75;
const BACKBOARD_FROM_BASELINE: number = 1.2;
const NORTH_BACKBOARD_Z: number = HALF_LENGTH - BACKBOARD_FROM_BASELINE;
const SOUTH_BACKBOARD_Z: number = -NORTH_BACKBOARD_Z;
const RIM_HEIGHT: number = 3.05;
const RIM_DIAMETER: number = 0.45;
const RIM_PROJECTION: number = 0.375;
const BALL_RADIUS: number = 0.12;

const NORTH_RIM: IAutoMovieVector3 = {
  x: 0,
  y: RIM_HEIGHT,
  z: NORTH_BACKBOARD_Z - RIM_PROJECTION,
};

const SOUTH_RIM: IAutoMovieVector3 = {
  x: 0,
  y: RIM_HEIGHT,
  z: SOUTH_BACKBOARD_Z + RIM_PROJECTION,
};

const NORTH_HOOP_TRANSFORM: IAutoMovieRigidTransform = {
  position: { x: 0, y: 0, z: NORTH_BACKBOARD_Z },
  rotation: { x: 0, y: 1, z: 0, w: 0 },
};

const SOUTH_HOOP_TRANSFORM: IAutoMovieRigidTransform = {
  position: { x: 0, y: 0, z: SOUTH_BACKBOARD_Z },
  rotation: { x: 0, y: 0, z: 0, w: 1 },
};

const BUKSAN_BENCH_TRANSFORM: IAutoMovieRigidTransform = {
  position: { x: HALF_WIDTH + 1.15, y: 0, z: 3.4 },
  rotation: { x: 0, y: -Math.SQRT1_2, z: 0, w: Math.SQRT1_2 },
};

const SCOREBOARD_POSITION: IAutoMovieVector3 = {
  x: 0,
  y: 6.15,
  z: HALF_LENGTH + APRON_Z - 0.12,
};

const NORTH_SPOTS = {
  rightWingStart: { x: -3.15, y: 0, z: 6.85 },
  rightElbowRead: { x: -2.45, y: 0, z: 8.15 },
  rightLaneBurst: { x: -1.65, y: 0, z: 10.15 },
  rightLayupTakeoff: { x: -0.95, y: 0, z: 11.45 },
  rightLayupLanding: { x: -0.45, y: 0, z: 12.65 },
  rightCrowdSpot: { x: -2.05, y: 0, z: 9.75 },
  baselineCutMid: { x: 0.25, y: 0, z: 12.45 },
  leftWeakBlock: { x: 2.35, y: 0, z: 11.15 },
  helpStart: { x: -0.95, y: 0, z: 10.75 },
  helpRightLane: { x: -1.42, y: 0, z: 10.35 },
  helpBiteLeft: { x: 0.55, y: 0, z: 10.75 },
  onBallStart: { x: -2.65, y: 0, z: 7.95 },
  buksanLeftWing: { x: 5.75, y: 0, z: 8.6 },
  navyLeftWing: { x: 4.95, y: 0, z: 9.25 },
  buksanTopKey: { x: 0.55, y: 0, z: 5.15 },
  navyTopKey: { x: 0.45, y: 0, z: 6.15 },
  buksanRightCorner: { x: -6.15, y: 0, z: 10.4 },
  navyRightCorner: { x: -5.2, y: 0, z: 10.65 },
} as const satisfies Record<string, IAutoMovieVector3>;

/**
 * Return the rim centre coordinates for the named court hoop.
 *
 * @param hoop Court end identifier (`"north"` attacking basket or `"south"` defensive basket).
 * @returns Rim centre in world metres (`y = 3.05 m`, `z = +/- 12.425 m`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the `"north" | "south"` selector and world-metre FIBA rim coordinates derived from `HALF_LENGTH (14.0 m) - BACKBOARD_FROM_BASELINE (1.2 m) - RIM_PROJECTION (0.375 m) = 12.425 m` at `RIM_HEIGHT = 3.05 m`.
 * @evidence contracts/development/implementation.md#principled-implementation Returns the single canonical `NORTH_RIM` or `SOUTH_RIM` constant computed from official FIBA court dimensions (`28 m x 15 m`, `3.05 m` rim height) so hoops, nets, and ball trajectories share identical rim coordinates.
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant `O(1)` lookup returning a module-level constant object with zero allocations or mutable state.
 * @evidence contracts/development/behaviors.md#studied-laws Grounds court and rim geometry in FIBA official court dimensions referenced alongside `docs/research/basketball/last-possession.md#choices` and `docs/body/brief/sets/gym.md#gymlayout`.
 * @evidence contracts/development/behaviors.md#relational-goals Pure geometry lookup whose `"north" | "south"` input switches cleanly between the Buksan attacking hoop (`+Z`) and opponent attacking hoop (`-Z`), keeping shot targets and hoop meshes aligned.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure table lookup depending only on `hoop` with zero state or variation.
 */
export function getBasketballRimPosition(
  hoop: "north" | "south",
): IAutoMovieVector3 {
  return hoop === "north" ? NORTH_RIM : SOUTH_RIM;
}

/**
 * Shared FIBA high-school basketball court geometry, fixture placements and
 * named tactical landmarks for Buksan High School's gym.
 */
export const BasketballCourtLayout = {
  COURT_WIDTH,
  COURT_LENGTH,
  HALF_WIDTH,
  HALF_LENGTH,
  APRON_X,
  APRON_Z,
  CEILING_HEIGHT,
  KEY_WIDTH,
  FREE_THROW_DEPTH,
  THREE_POINT_RADIUS,
  BACKBOARD_FROM_BASELINE,
  NORTH_BACKBOARD_Z,
  SOUTH_BACKBOARD_Z,
  RIM_HEIGHT,
  RIM_DIAMETER,
  RIM_PROJECTION,
  NORTH_RIM,
  SOUTH_RIM,
  BALL_RADIUS,
  NORTH_HOOP_TRANSFORM,
  SOUTH_HOOP_TRANSFORM,
  BUKSAN_BENCH_TRANSFORM,
  SCOREBOARD_POSITION,
  SCOREBOARD_WIDTH: 4.6,
  SCOREBOARD_HEIGHT: 1.55,
  NORTH_SPOTS,
} as const;
