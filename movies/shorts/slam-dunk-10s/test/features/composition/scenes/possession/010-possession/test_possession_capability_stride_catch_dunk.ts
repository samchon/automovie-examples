import { HalfCourt } from "../../../../../../src/entities/sets/half-court/HalfCourt";
import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 2 catches the pass in stride on his cut and dunks with both hands off
 * the jump stop that ends it, as
 * [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md#dunk-48-68-s)
 * asks.
 *
 * Scenarios:
 *
 * 1. The film's planted pass, Blue 2's catch in stride and the two-hand
 *    jump-stop dunk at the end of his cut plan and read clean.
 */
export async function test_possession_capability_stride_catch_dunk(): Promise<void> {
  P.attempt("two-hand dunk off a catch in stride", [P.passer(), P.receiver()], [
    P.plantedPass(B.STRIDE_CATCH).node,
    P.strideCatch().dunk(
      {
        ball: Ball.SUBJECT,
        hoop: HalfCourt.HOOP,
        hands: 2,
        gather: "jump-stop",
      },
      "dunk",
    ).node,
  ]);
}
