import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 2 catches the pass in both hands in stride on his backdoor cut, as
 * [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md#pass-and-catch-on-the-move)
 * asks: the staged catch rides the run. The pass is the planted chest pass,
 * which plays today, aimed where he catches in stride.
 *
 * Scenarios:
 *
 * 1. The film's planted pass and Blue 2's cut with the catch over it, timed
 *    to arrive `ARRIVE_AFTER` the release, plan and read clean.
 */
export async function test_possession_capability_moving_catch(): Promise<void> {
  P.attempt(
    "catch in stride",
    [P.passer(), P.receiver()],
    [P.plantedPass(B.STRIDE_CATCH).node, P.strideCatch().node],
  );
}
