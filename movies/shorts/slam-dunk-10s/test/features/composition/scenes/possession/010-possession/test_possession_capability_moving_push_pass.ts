import { AutoMovieMotionHumanThrowCatch } from "@automovie/motions";

import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 1 passes in stride off his moving dribble with a one-hand push pass,
 * the stock throw over the jog, the fallback while the two-hand chest pass in
 * stride is refused.
 *
 * Scenarios:
 *
 * 1. The film's bring-up, then `throwObject` with `PUSH_PASS` over the jog to
 *    the elbow, aimed where Blue 2 catches in stride, plans and reads clean.
 */
export async function test_possession_capability_moving_push_pass(): Promise<void> {
  P.attempt("moving one-hand push pass", [P.passer()], [
    P.dribbleUp()
      .run({
        to: B.PASS_END,
        pace: "jog",
        face: B.heading(B.PASS_END, B.CUT_END),
      })
      .over((u) =>
        u.throwObject(
          {
            ...AutoMovieMotionHumanThrowCatch.PUSH_PASS,
            prop: Ball.SUBJECT,
            target: { kind: "point", at: P.aim(B.STRIDE_CATCH), frame: "world" },
          },
          "pass",
        ),
      ).node,
  ]);
}
