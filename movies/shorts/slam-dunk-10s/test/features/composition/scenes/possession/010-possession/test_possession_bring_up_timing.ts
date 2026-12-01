import type { IAutoMovieMotionHumanProp } from "@automovie/interface";
import {
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";

import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Players } from "../../../../../../src/entities/cast/players/Players";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * Blue 1's bring-up keeps [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md)'s
 * clock: the moving dribble and the pass after it release the ball inside
 * the pass's 3.5 to 4.8 s window.
 *
 * Scenarios:
 *
 * 1. The film's bring-up (6 m at a jog, six bounces), a 0.3 s stand and the
 *    planted chest pass, planned for Blue 1 alone, release the pass between
 *    3.5 s and 4.8 s. A failure names the run's arrival, each bounce and the
 *    release.
 */
export async function test_possession_bring_up_timing(): Promise<void> {
  const handler: Players.IPlayer = Players.handler();
  const ball: IAutoMovieMotionHumanProp = {
    ...AutoMovieMotionHumanObject.prop(Ball.SUBJECT, Ball.model(), {
      at: B.beside(B.HANDLER_START, B.HANDLER_YAW, handler.stature),
      yaw: 0,
    }),
    held: { subject: handler.subject, side: "right", site: "grip" },
  };
  const take: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed: "possession",
      laws: [P.LAWS.dribble],
      performers: [P.passer()],
      props: [ball],
      composition: P.plantedPass(B.CUT_END).node,
    });
  const release: number = take.instant({ of: "pass", event: "stroke" });
  if (release < 3.5 || release > 4.8) {
    const segments: string = take
      .segments("blue1")
      .map(
        (segment) =>
          `${segment.name}#${segment.index} ${segment.start.toFixed(2)}-${segment.end.toFixed(2)} s`,
      )
      .join(", ");
    const bounces: string = take
      .play(Ball.SUBJECT)
      .events.filter(
        (event) => event.kind === "contact" && event.struck.kind === "ground",
      )
      .map((event) => (event.kind === "contact" ? event.seconds.toFixed(2) : ""))
      .join(", ");
    throw new Error(
      `the pass releases at ${release.toFixed(2)} s, outside 3.5-4.8 s; segments: ${segments}; bounces at ${bounces}`,
    );
  }
}
