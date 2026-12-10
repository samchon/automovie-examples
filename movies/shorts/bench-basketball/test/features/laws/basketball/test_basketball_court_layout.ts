import { TestValidator } from "@nestia/e2e";

import { BasketballCourtLayout } from "../../../../src/laws/basketball/BasketballCourtLayout";

/**
 * Verify FIBA court dimensions, opposing rim Z symmetry, sideline bench
 * clearance, and north-wall scoreboard mounting height in `BasketballCourtLayout`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Names each checked `BasketballCourtLayout` invariant: FIBA `28.0 m x 15.0 m` court, `3.05 m` rim height, `+/- 12.425 m` north/south rim Z, sideline bench outside `+HALF_WIDTH`, and scoreboard mounted at `y >= 6.0 m`.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `@nestia/e2e` (`automovie test`), reads `BasketballCourtLayout` constants directly in memory with zero external fixtures or DOM requirements.
 * @evidence contracts/development/testing.md#independent-expectations Derives exact numeric expectations from official FIBA basketball court regulations (`28.0 m` length, `15.0 m` width, `3.05 m` rim height, `14.0 - 1.2 - 0.375 = 12.425 m` rim Z) and physical play-area clearances (bench outside `+X` sideline, scoreboard above the `3.05 m` hoop/backboard).
 */
export async function test_basketball_court_layout(): Promise<void> {
  TestValidator.equals("FIBA court length", BasketballCourtLayout.COURT_LENGTH, 28.0);
  TestValidator.equals("FIBA court width", BasketballCourtLayout.COURT_WIDTH, 15.0);
  TestValidator.equals("FIBA rim height", BasketballCourtLayout.RIM_HEIGHT, 3.05);
  TestValidator.equals("North rim Z", BasketballCourtLayout.NORTH_RIM.z, 12.425);
  TestValidator.equals("South rim Z", BasketballCourtLayout.SOUTH_RIM.z, -12.425);
  TestValidator.predicate(
    "Bench positioned cleanly outside +X sideline",
    BasketballCourtLayout.BUKSAN_BENCH_TRANSFORM.position.x > BasketballCourtLayout.HALF_WIDTH,
  );
  TestValidator.predicate(
    "Scoreboard mounted cleanly above north backboard",
    BasketballCourtLayout.SCOREBOARD_POSITION.y >= 6.0,
  );
}
