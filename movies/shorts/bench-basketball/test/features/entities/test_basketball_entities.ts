import { TestValidator } from "@nestia/e2e";

import { Ball } from "../../../src/entities/props/ball/Ball";
import { Scoreboard } from "../../../src/entities/props/scoreboard/Scoreboard";
import { Gym } from "../../../src/entities/sets/gym/Gym";
import { BasketballCourtLayout } from "../../../src/laws/basketball/BasketballCourtLayout";

/**
 * Verify construction, controls, dimensions, clock formatting, and disposal of
 * the `Gym`, `Ball`, and `Scoreboard` entities.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Lists the three tested entities (`Gym`, `Ball`, `Scoreboard`) and the distinct checks: bench mounting and ergonomic seat height (`0.40–0.55 m`), buzzer/net-swish controls, `Ball.place` vertical accuracy, and `Scoreboard.formatClock`/`update` across `>= 10 s`, `< 10 s`, and `0`.
 * @evidence contracts/development/testing.md#behavioral-verification Discovered directly by `@nestia/e2e` (`automovie test`), instantiates `Gym`, `Ball`, and `Scoreboard` in memory without a browser DOM, exercises `setBuzzerLit`, `setNetSwish`, `place`, `formatClock`, and `update`, and verifies clean `dispose()` teardown in `finally`.
 * @evidence contracts/development/testing.md#independent-expectations Grounds expectations independently in anthropometric seating range (`0.40–0.55 m`), `BasketballCourtLayout.BALL_RADIUS` (`0.12 m`), and basketball scoreboard formatting conventions (`"0:38"` at `>= 10 s`, `"6.2"` and `"0.0"` under `10 s`).
 */
export async function test_basketball_entities(): Promise<void> {
  const gym = new Gym();
  const ball = new Ball("prop.ball");
  const scoreboard = new Scoreboard();
  try {
    TestValidator.predicate(
      "Gym contains 4-seat Buksan bench",
      gym.object.getObjectByName("gym.bench.buksan") !== undefined,
    );
    TestValidator.predicate(
      "Bench seat height sits within ergonomic range",
      (gym.benchArchetype.dimensions.seatHeight ?? 0) >= 0.4 &&
        (gym.benchArchetype.dimensions.seatHeight ?? 0) <= 0.55,
    );
    gym.setBuzzerLit(true);
    gym.setNetSwish(0.5, 0);

    ball.place({
      position: { x: 0, y: BasketballCourtLayout.BALL_RADIUS, z: 0 },
      spinX: 0,
      spinY: 0,
      northNetSwish: 0,
      southNetSwish: 0,
    });
    TestValidator.equals("Ball placed at radius height", ball.object.position.y, BasketballCourtLayout.BALL_RADIUS);

    TestValidator.equals("Scoreboard clock formatting >= 10s", Scoreboard.formatClock(38), "0:38");
    TestValidator.equals("Scoreboard clock formatting < 10s", Scoreboard.formatClock(6.2), "6.2");
    TestValidator.equals("Scoreboard clock formatting zero", Scoreboard.formatClock(0), "0.0");
    scoreboard.update({
      quarter: "4쿼터",
      buksanScore: 60,
      opponentScore: 59,
      clockText: "0.0",
      buzzerLit: true,
    });
  } finally {
    gym.dispose();
    ball.dispose();
    scoreboard.dispose();
  }
}
