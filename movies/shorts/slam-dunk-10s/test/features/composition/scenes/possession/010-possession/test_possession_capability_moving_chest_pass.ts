import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 1 passes in stride off his moving dribble with a two-hand chest pass,
 * as [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md#pass-and-catch-on-the-move)
 * asks: the pass rides the jog that follows the dribble.
 *
 * Scenarios:
 *
 * 1. The film's bring-up, then the chest pass over the jog to the elbow, aimed
 *    before Blue 2's chest where he catches in stride, plans and reads clean.
 */
export async function test_possession_capability_moving_chest_pass(): Promise<void> {
  P.attempt("moving chest pass", [P.passer()], [
    P.dribbleUp()
      .run({
        to: B.PASS_END,
        pace: "jog",
        face: B.heading(B.PASS_END, B.CUT_END),
      })
      .over((u) =>
        u.ballSport(
          {
            kind: "chestPass",
            prop: Ball.SUBJECT,
            at: P.aim(B.STRIDE_CATCH),
            flightSeconds: B.PASS_FLIGHT,
          },
          "pass",
        ),
      ).node,
  ]);
}
