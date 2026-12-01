import { HalfCourt } from "../../../../../../src/entities/sets/half-court/HalfCourt";
import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 2 plants at the end of his cut, catches the planted chest pass in both
 * hands standing, as the interim film does, and dunks with both hands off a
 * jump stop.
 *
 * Scenarios:
 *
 * 1. The interim film's pass and catch, then the two-hand jump-stop dunk,
 *    plan and read clean.
 */
export async function test_possession_capability_standing_catch_dunk(): Promise<void> {
  P.attempt("two-hand dunk from a standing catch", [P.passer(), P.receiver()], [
    P.plantedPass(B.CUT_END).node,
    P.Chain.subject("blue2")
      .stand()
      .run(
        { to: B.CUT_END, via: [B.CUT_VIA], pace: "run", face: B.CUT_FACE },
        "backdoor",
      )
      .sync({ of: "pass", event: "stroke", align: "arrive", offset: -0.05 })
      .stand()
      .stageCatch(
        {
          partner: "pass",
          ball: Ball.SUBJECT,
          hands: "two",
          intercept: B.PASS_FLIGHT,
        },
        "catch",
      )
      .sync({ of: "pass", event: "stroke" })
      .dunk(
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
