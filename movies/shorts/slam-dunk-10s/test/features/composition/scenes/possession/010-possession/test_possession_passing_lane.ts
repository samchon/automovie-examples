import type { IAutoMovieMotionHumanProp } from "@automovie/interface";
import {
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
} from "@automovie/motions";

import { PossessionBlocking as B } from "../../../../../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Players } from "../../../../../../src/entities/cast/players/Players";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import { HalfCourt } from "../../../../../../src/entities/sets/half-court/HalfCourt";
import * as P from "../../../../../helpers/possessionCapability";

/**
 * The passing lane is open: the film's chest pass reaches Blue 2 untouched.
 * The players move as the interim film stages them, except that Blue 2
 * stands at the end of his cut instead of catching, so the pass flies on.
 *
 * Scenarios:
 *
 * 1. After the pass's release, nothing touches the ball before its flight
 *    reaches its aim: no player's body and not the floor. A failure lists
 *    every ball event after the release.
 */
export async function test_possession_passing_lane(): Promise<void> {
  const handler: Players.IPlayer = Players.handler();
  const defender: Players.IPlayer = Players.defender();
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
      performers: [
        P.passer(),
        P.receiver(),
        {
          subject: defender.subject,
          body: defender.motion,
          at: B.DEFENDER_START,
          yaw: B.heading(B.DEFENDER_START, B.WING_START),
          proficiency: { level: "elite" },
        },
      ],
      props: [ball],
      composition: {
        type: "parallel",
        parts: [
          P.plantedPass(B.CUT_END).node,
          P.Chain.subject("blue2")
            .stand()
            .run(
              { to: B.CUT_END, via: [B.CUT_VIA], pace: "run", face: B.CUT_FACE },
              "backdoor",
            )
            .sync({ of: "pass", event: "stroke", align: "arrive", offset: -0.05 })
            .stand({ hold: 6 }).node,
          P.Chain.subject("white1")
            .stand()
            .run({
              to: B.DEFENDER_HELP,
              pace: "sprint",
              face: B.heading(B.DEFENDER_HELP, HalfCourt.ring()),
            })
            .sync({ of: "backdoor", offset: B.REACTION })
            .stand({ hold: 6 }).node,
        ],
      },
    });
  const release: number = take.instant({ of: "pass", event: "stroke" });
  const arrives: number = release + B.PASS_FLIGHT;
  const events = take
    .play(Ball.SUBJECT)
    .events.filter((event) =>
      event.kind === "hold"
        ? event.from >= release - 1e-3
        : event.seconds >= release - 1e-3,
    );
  const early = events.filter(
    (event) => event.kind === "contact" && event.seconds < arrives,
  );
  if (early.length !== 0) {
    const bones = take.bones("blue2", arrives);
    const at = (name: string): string => {
      const p = bones.get(name as never)!.worldPosition;
      return `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
    };
    throw new Error(
      `the pass released at ${release.toFixed(2)} s is touched before it reaches its aim at ${arrives.toFixed(2)} s, where Blue 2's hips are at ${at("hips")} and his head at ${at("head")} for his mark at (${B.CUT_END.x}, 0, ${B.CUT_END.z}); events after the release: ${JSON.stringify(events)}`,
    );
  }
}
