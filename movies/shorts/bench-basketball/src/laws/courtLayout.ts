import type { IAutoMovieVector3 } from "@automovie/interface";

/**
 * Film and court layout constants for **《한 발》 (`one-step`)**.
 *
 * Coordinate convention (right-handed world metres, matching `@automovie/motions`):
 * - `+Y` = up from hardwood court surface (`y = 0`).
 * - `+Z` = toward Shohoku's attacking hoop (backboard face at `z = 5.80 m`, baseline at `z = 7.00 m`).
 * - `-X` = Miyagi's RIGHT when facing the hoop (right wing & right drive lane = screen-right from behind).
 * - `+X` = Miyagi's LEFT when facing the hoop (left weak-side block, Shohoku bench & scoreboard wall).
 *
 * Beat timings realize Option ② (Full-Tension `0.0–11.5 s` final possession + `11.5–15.0 s`
 * explosive rim-under payoff) in `docs/body/screenplay/one-step/010-gym.md`.
 */
export const ONE_STEP_FILM_ID = "one-step" as const;

/** Exact film duration in seconds (450 frames @ 30/1 fps). */
export const ONE_STEP_DURATION_SECONDS = 15.0;

/** Exact frame rate numerator (30/1 fps). */
export const ONE_STEP_FPS = 30;

/** Exact total frame count (`15.0 * 30 = 450`). */
export const ONE_STEP_TOTAL_FRAMES = 450;

/**
 * Motion performance pre-roll in seconds before film `t = 0.000 s`.
 *
 * Every performer enters live athletic posture and motion during `0..PRE_ROLL_SECONDS`
 * so Frame 0 (`t = 0.000 s`, performance `t = 1.500 s`) opens mid-dribble and mid-crouch
 * with ZERO upright attention-pose ("차렷자세") on court or bench.
 */
export const ONE_STEP_PRE_ROLL_SECONDS = 1.5;

/** Key screenplay & game-clock milestones in film seconds. */
export const ONE_STEP_TIMING = {
  /** Film start: game clock reads `10.0` (live countdown `10.0 -> 0.0` over `0.0 -> 10.0 s`). */
  clockStartSeconds: 10.0,
  /** `s010-b010` end / `s010-b020` start (`clock 7.8`): Sakuragi surges into right lane. */
  b020Start: 2.2,
  /** `s010-b020` end / `s010-b030` start (`clock 5.8`): #12 steps out, Sakuragi reads & cuts under rim. */
  b030Start: 4.2,
  /** Miyagi flashes unmistakable head-and-shoulder pass-look fake toward Sakuragi (`clock 3.2 -> 2.7`). */
  passFakeStart: 6.8,
  passFakeEnd: 7.3,
  /** `s010-b030` end / `s010-b040` start (`clock 2.4`): Miyagi explodes low past #6 into open right lane. */
  b040Start: 7.6,
  /** Miyagi gathers ball in running stride for Right-Left two-step layup (`clock 0.9 -> 0.6`). */
  layupGatherStart: 9.1,
  /** Ball leaves Miyagi's fingertips (`clock 0.3`). */
  releaseAt: 9.7,
  /** Game clock hits `0.0` while ball is clearly airborne; crimson backboard LED flashes bright red. */
  buzzerAt: 10.0,
  /** Soft glass kiss on the backboard shooter's square. */
  glassKissAt: 10.5,
  /** Ball drops cleanly through rim and whips the net. */
  swishAt: 10.8,
  /** Scoreboard flips `58 -> 60`, court erupts, ball bounces on hardwood (`s010-b050` start). */
  b050Start: 11.5,
  /** Miyagi arrives in close personal range (`~0.85–1.0 m`) facing Sakuragi under the rim. */
  faceOffAt: 12.6,
  /** Decisive palm-to-palm high-five contact window. */
  highFiveMeetAt: 13.45,
  highFiveEndAt: 13.7,
} as const;

/** Real FIBA half-court & gym metric dimensions derived from `docs/body/brief/sets/gym.md`. */
export const COURT_GEOMETRY = {
  /** Court playable half-width (`15.0 m` total width => `x ∈ [-7.5, +7.5]`). */
  halfWidth: 7.5,
  /** Attacking baseline Z (`1.20 m` behind backboard face). */
  baselineZ: 7.0,
  /** Half-court center line Z (`14.0 m` from baseline). */
  halfCourtZ: -7.0,
  /** Backboard front face Z (facing `-Z` toward the court). */
  backboardZ: 5.8,
  /** Rim opening center height (FIBA `3.05 m`). */
  rimHeight: 3.05,
  /** Rim opening center Z (`backboardZ - 0.375 m` matching `AutoMovieArchetypeBasketballHoop`). */
  rimZ: 5.425,
  /** Rim inside radius (`0.225 m`). */
  rimRadius: 0.225,
  /** Paint (key) half-width (`4.90 m / 2 = 2.45 m`). */
  paintHalfWidth: 2.45,
  /** Free-throw line Z (`backboardZ - 4.60 m = 1.20 m`). */
  freeThrowZ: 1.2,
  /** Free-throw circle radius (`1.80 m`). */
  freeThrowRadius: 1.8,
  /** 3-point arc radius from rim center (`6.25 m`, classic Japanese high-school court). */
  threePointRadius: 6.25,
  /** Gym wall half-width (`10.2 m`). */
  wallHalfWidth: 10.2,
  /** Gym wall Z behind attacking baseline (`9.6 m`). */
  endWallZ: 9.6,
  /** Gym wall Z behind half-court (`-11.5 m`). */
  backWallZ: -11.5,
  /** Gym ceiling height (`8.2 m`). */
  ceilingHeight: 8.2,
  /** Shohoku bench X along `+X` sideline outside court (`x = 8.45 m`). */
  benchX: 8.45,
  /** Scorer's table X along `+X` sideline (`x = 8.35 m`). */
  scorerTableX: 8.35,
  /** Main scoreboard mounted on `+X` wall above scorer's table & bench (visible behind weak side). */
  scoreboardPos: { x: 9.95, y: 3.95, z: 3.2 } as IAutoMovieVector3,
  /** Secondary synchronized end-wall scoreboard offset cleanly left (`+X = 5.35 m`) so backboard NEVER obscures a single digit! */
  endWallScoreboardPos: { x: 5.35, y: 4.15, z: 9.35 } as IAutoMovieVector3,
} as const;

/** Exact world-space targets on the hoop and court for motion and camera framing. */
export const COURT_TARGETS = {
  /** Rim opening center in world metres. */
  rimCenter: {
    x: 0,
    y: COURT_GEOMETRY.rimHeight,
    z: COURT_GEOMETRY.rimZ,
  } as IAutoMovieVector3,
  /** Backboard shooter's square right-side glass-kiss target (Miyagi's right-hand finger roll). */
  backboardKiss: {
    x: -0.14,
    y: 3.38,
    z: COURT_GEOMETRY.backboardZ - 0.13,
  } as IAutoMovieVector3,
  /** Center of rim plane as ball drops cleanly through the iron. */
  rimDrop: {
    x: 0.0,
    y: COURT_GEOMETRY.rimHeight - 0.04,
    z: COURT_GEOMETRY.rimZ,
  } as IAutoMovieVector3,
  /** Net bottom exit point where the ball whips the white nylon mesh. */
  netExit: {
    x: 0.02,
    y: 2.52,
    z: COURT_GEOMETRY.rimZ - 0.04,
  } as IAutoMovieVector3,
} as const;

/** Named court marks for the four core participants (Miyagi, Sakuragi, #6, #12). */
export const COURT_MARKS = {
  /** Miyagi pre-roll start (`P = 0.0 s`, `1.5 s` before Frame 0) so Frame 0 is already mid-dribble attack! */
  miyagiPreRoll: { x: -4.62, y: 0, z: -1.65 } as IAutoMovieVector3,
  /** Miyagi opens mid-attack on the right wing (`-X`), outside the 3-pt line (`F ≈ 0.0 s`). */
  miyagiOpen: { x: -3.72, y: 0, z: -0.45 } as IAutoMovieVector3,
  /** Miyagi sharp crossover / change-of-pace shift (`F ≈ 2.1 s`). */
  miyagiCrossover: { x: -2.88, y: 0, z: 0.85 } as IAutoMovieVector3,
  /** Miyagi tight low protect/hesitation mark while Sakuragi crowds right lane (`F ≈ 4.1 s`). */
  miyagiHesitate: { x: -3.28, y: 0, z: 1.52 } as IAutoMovieVector3,
  /** Miyagi live probe/hesitation step during Sakuragi's under-rim sprint (`F ≈ 6.5 s`). */
  miyagiProbe: { x: -2.68, y: 0, z: 1.88 } as IAutoMovieVector3,
  /** Miyagi pass-fake active probe step (`F ≈ 6.6 -> 7.6 s`, layered dribble + trunk pass-look!). */
  miyagiPassFakeStep: { x: -2.28, y: 0, z: 2.25 } as IAutoMovieVector3,
  /** Miyagi finishes push-dribble sprint and gathers the ball for Right-Left layup footwork (`F ≈ 8.3 s`). */
  miyagiGather: { x: -1.65, y: 0, z: 3.3 } as IAutoMovieVector3,
  /** Miyagi slices tight past #6's inside hip into the open right lane (`F ≈ 7.6 -> 8.5 s`). */
  miyagiSlice: { x: -1.32, y: 0, z: 3.45 } as IAutoMovieVector3,
  /** Miyagi straight-line gather-stride target (`3.44 m` fast walk cut at `share: 0.40` on Miyagi's flat left single-stance!). */
  miyagiDriveEnd: { x: 0.14, y: 0, z: 6.24 } as IAutoMovieVector3,
  /** Miyagi layup takeoff zone in right low paint (`F ≈ 9.2 s`). */
  miyagiTakeoff: { x: -0.82, y: 0, z: 4.55 } as IAutoMovieVector3,
  /** Miyagi layup landing spot (compact drift right under right rim, `F ≈ 10.1 s`). */
  miyagiLand: { x: -0.58, y: 0, z: 4.98 } as IAutoMovieVector3,
  /** Miyagi elastic baseline deceleration arc cleanly behind the rim (`z = 5.95`, clear of the falling ball!). */
  miyagiDecel: { x: 0.08, y: 0, z: 5.95 } as IAutoMovieVector3,
  /** Miyagi brisk rim-under turn into close chest-to-chest range (`~0.88 m` from Sakuragi, `F ≈ 12.0 s`). */
  miyagiCelebrate: { x: 0.94, y: 0, z: 5.04 } as IAutoMovieVector3,

  /** Sakuragi starts coiled on the right mid-post edge, poised to surge into Miyagi's drive lane. */
  sakuragiOpen: { x: -1.92, y: 0, z: 3.82 } as IAutoMovieVector3,
  /** Sakuragi surges into Miyagi's right drive lane (`~1.5 m` ahead of Miyagi, crowding the drive!). */
  sakuragiCrowd: { x: -1.96, y: 0, z: 3.24 } as IAutoMovieVector3,
  /** Sakuragi's crisp under-rim sprint waypoints cleanly BEHIND #12 (`z = 3.52`). */
  sakuragiBehind12: { x: -1.05, y: 0, z: 4.88 } as IAutoMovieVector3,
  sakuragiUnderRim: { x: 0.35, y: 0, z: 5.52 } as IAutoMovieVector3,
  /** Sakuragi's crisp two-foot jump-stop on the left weak-side block (`+X`, `F ≈ 6.5 s`, BEFORE Miyagi's fake!). */
  sakuragiLeftBlock: { x: 1.82, y: 0, z: 4.78 } as IAutoMovieVector3,
  /** Sakuragi half-beat step in for decisive palm-to-palm high-five (`~0.88 m` gap from Miyagi). */
  sakuragiCelebrate: { x: 1.78, y: 0, z: 4.86 } as IAutoMovieVector3,

  /** #6 opens locked tight (`~0.94 m` hip-to-hip gap, shaded +0.32 m inside) between Miyagi pre-roll and the hoop. */
  def6Open: { x: -3.84, y: 0, z: -1.04 } as IAutoMovieVector3,
  /** #6 outside-left recovery waypoint clear of Miyagi's explosive right-lane drive (`7.6..8.4 s`). */
  def6ChaseVia: { x: -2.95, y: 0, z: 2.75 } as IAutoMovieVector3,
  /** #6 chases Miyagi's trailing outside shoulder toward the right low paint. */
  def6Chase: { x: -2.38, y: 0, z: 4.35 } as IAutoMovieVector3,

  /** #12 opens coiled in the right paint protecting the rim & reading Sakuragi. */
  def12Open: { x: -0.58, y: 0, z: 3.92 } as IAutoMovieVector3,
  /** #12 plants a hard help-step walling off the right drive lane (`F ≈ 4.1 s`). */
  def12HelpWall: { x: -1.16, y: 0, z: 3.52 } as IAutoMovieVector3,
  /** #12 bites hard on Miyagi's pass fake, lunging toward the diagonal left-block lane (`F ≈ 6.7–8.1 s`). */
  def12PassLunge: { x: 0.86, y: 0, z: 3.92 } as IAutoMovieVector3,
  /** #12 recovers half a beat late back toward right-paint edge (cleanly frames Shot 4 right without blocking Miyagi!). */
  def12LateContest: { x: -0.68, y: 0, z: 3.72 } as IAutoMovieVector3,
} as const;

/** Scoreboard display state sampled deterministically at any film second. */
export interface IScoreboardState {
  readonly quarter: number;
  readonly shohokuScore: number;
  readonly opponentScore: number;
  readonly clockText: string;
  readonly clockSeconds: number;
  readonly buzzerLit: boolean;
  readonly scoreHighlighted: boolean;
}

/** Compute deterministic scoreboard readout and crimson backboard LED state at film second `t`. */
export function readScoreboardState(filmSeconds: number): IScoreboardState {
  const clamped = Math.max(0, Math.min(ONE_STEP_DURATION_SECONDS, filmSeconds));
  const remaining = Math.max(0, ONE_STEP_TIMING.buzzerAt - clamped);
  const buzzerLit = clamped >= ONE_STEP_TIMING.buzzerAt;
  const scored = clamped >= ONE_STEP_TIMING.b050Start;
  return {
    quarter: 4,
    shohokuScore: scored ? 60 : 58,
    opponentScore: 59,
    clockText: remaining.toFixed(1),
    clockSeconds: remaining,
    buzzerLit,
    scoreHighlighted: scored,
  };
}
