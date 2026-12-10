import { TestValidator } from "@nestia/e2e";

import { BasketballBallFlight } from "../../../../src/laws/basketball/BasketballBallFlight";
import { BasketballCourtLayout } from "../../../../src/laws/basketball/BasketballCourtLayout";

/**
 * Verify closed-form parabolic flight endpoints, dribble floor contact, and
 * north-hoop bank-shot net swish isolation in `BasketballBallFlight`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names the three tested `BasketballBallFlight` behaviors (`sampleParabola`, `sampleDribbleHeight`, and `prepareTimeline` for a `"bankShot"` segment) and their exact assertion cases.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `@nestia/e2e` (`automovie test`), exercises `sampleParabola`, `sampleDribbleHeight`, and `prepareTimeline` directly with minimal typed in-memory vectors and a single north-hoop `IBankShotSegment` fixture.
 * @evidence contracts/development/testing.md#independent-expectations Checks closed-form boundary conditions derived from kinematics and court geometry: exact endpoint interpolation (`|y - target| < 1e-6`), floor non-penetration touch (`|y - BALL_RADIUS| < 1e-4` at `phase = 0.5`), positive north-hoop swish (`> 0.1` at `rimTime + 0.13 s`), and strict zero excitation (`0`) on the uninvolved south hoop.
 */
export async function test_basketball_ball_flight(): Promise<void> {
  const from = { x: -1.0, y: 2.2, z: 11.4 };
  const to = { x: -0.18, y: 3.36, z: 12.66 };
  const startPos = BasketballBallFlight.sampleParabola(from, to, 5.9, 6.55, 5.9);
  const endPos = BasketballBallFlight.sampleParabola(from, to, 5.9, 6.55, 6.55);
  TestValidator.predicate("parabola start matches release", Math.abs(startPos.y - from.y) < 1e-6);
  TestValidator.predicate("parabola end matches target", Math.abs(endPos.y - to.y) < 1e-6);

  const floorTouch = BasketballBallFlight.sampleDribbleHeight(0.95, 0.5);
  TestValidator.predicate(
    "dribble touches hardwood floor at phase 0.5",
    Math.abs(floorTouch - BasketballCourtLayout.BALL_RADIUS) < 1e-4,
  );

  const timeline = BasketballBallFlight.prepareTimeline([
    {
      kind: "bankShot",
      hoop: "north",
      releaseTime: 5.9,
      releasePoint: from,
      boardTime: 6.55,
      boardPoint: to,
      rimTime: 6.82,
      rimPoint: BasketballCourtLayout.NORTH_RIM,
      floorTime: 7.42,
      floorPoint: { x: 0.18, y: BasketballCourtLayout.BALL_RADIUS, z: 12.15 },
      end: 15.0,
    },
  ]);

  const atSwish = timeline(6.95);
  TestValidator.predicate("north net swish excites after rim passage", atSwish.northNetSwish > 0.1);
  TestValidator.equals("south net remains quiet on north shot", atSwish.southNetSwish, 0);
}
