import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanThrowCatch,
  AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";

import { PossessionBlocking as B } from "../../src/composition/scenes/possession/010-possession/PossessionBlocking";
import { Players } from "../../src/entities/cast/players/Players";
import { Ball } from "../../src/entities/props/ball/Ball";
import { HalfCourt } from "../../src/entities/sets/half-court/HalfCourt";

/*
 * One motion [the commission](../../PROJECT.md#commissioned-scope) needs,
 * composed alone from the installed laws on the possession's own bodies,
 * ball, hoop and blocking (`PossessionBlocking`), so a refusal or a verdict
 * names the capability that blocks the film. Each
 * `test_possession_capability_*` case composes one; select it with
 * `pnpm test --include <its file name>`.
 */

/** The laws the chains extend the vocabulary with. */
export const LAWS = {
  dribble: AutoMovieMotionHumanThrowCatch.dribble,
  dunk: AutoMovieMotionHumanThrowCatch.dunk,
} as const;

/** The chain builder over the possession's laws. */
export const Chain = AutoMovieMotionHumanChain.extend(LAWS);

/** Blue 1 at his start, holding the ball in his right hand. */
export function passer(): IAutoMovieMotionHumanPerformer {
  const handler: Players.IPlayer = Players.handler();
  return {
    subject: handler.subject,
    body: handler.motion,
    at: B.HANDLER_START,
    yaw: B.HANDLER_YAW,
    proficiency: { level: "elite" },
  };
}

/** Blue 2 on the wing, facing the ball. */
export function receiver(): IAutoMovieMotionHumanPerformer {
  const wing: Players.IPlayer = Players.wing();
  return {
    subject: wing.subject,
    body: wing.motion,
    at: B.WING_START,
    yaw: B.heading(B.WING_START, B.HANDLER_START),
    proficiency: { level: "elite" },
  };
}

/** The pass's aim before Blue 2's chest at a floor point. */
export function aim(at: IAutoMovieVector3): IAutoMovieVector3 {
  return B.lead(Players.wing(), at);
}

/** Blue 1's bring-up: the film's right-hand dribble at a jog. */
export function dribbleUp() {
  return Chain.subject("blue1")
    .run({ to: B.DRIBBLE_END, pace: "jog" })
    .over((u) =>
      u.dribble({
        ball: Ball.SUBJECT,
        hand: "right",
        count: B.BRING_UP_BOUNCES,
      }),
    );
}

/**
 * The film's interim planted chest pass, named `pass`, aimed before Blue 2's
 * chest at `at`.
 */
export function plantedPass(at: IAutoMovieVector3) {
  return dribbleUp()
    .stand({ hold: 0.3 })
    .ballSport(
      {
        kind: "chestPass",
        prop: Ball.SUBJECT,
        at: aim(at),
        flightSeconds: B.PASS_FLIGHT,
      },
      "pass",
    )
    .stand({ hold: 1.5 });
}

/** Blue 2's backdoor cut catching the pass in stride, as the film stages it. */
export function strideCatch() {
  return Chain.subject("blue2")
    .stand()
    .run(
      { to: B.CUT_END, via: [B.CUT_VIA], pace: "run", face: B.CUT_FACE },
      "backdoor",
    )
    .over((u) =>
      u.stageCatch(
        {
          partner: "pass",
          ball: Ball.SUBJECT,
          hands: "two",
          intercept: B.PASS_FLIGHT,
        },
        "catch",
      ),
    )
    .sync({
      of: "pass",
      event: "stroke",
      align: "arrive",
      offset: B.ARRIVE_AFTER,
    });
}

/**
 * Plan the composition, read its verdicts at 30 Hz and throw naming the
 * refusal or every verdict finding.
 *
 * @param name The capability, for the message.
 * @param performers The performers the parts move.
 * @param parts The chains' nodes.
 */
export function attempt(
  name: string,
  performers: IAutoMovieMotionHumanPerformer[],
  parts: unknown[],
): void {
  const handler: Players.IPlayer = Players.handler();
  const ball: IAutoMovieMotionHumanProp = {
    ...AutoMovieMotionHumanObject.prop(Ball.SUBJECT, Ball.model(), {
      at: B.beside(B.HANDLER_START, B.HANDLER_YAW, handler.stature),
      yaw: 0,
    }),
    held: { subject: handler.subject, side: "right", site: "grip" },
  };
  const hoop: IAutoMovieMotionHumanProp = AutoMovieMotionHumanObject.prop(
    HalfCourt.HOOP,
    HalfCourt.hoop(),
    { at: HalfCourt.HOOP_AT, yaw: 0, fixed: true },
  );
  const started: number = performance.now();
  let take: AutoMovieMotionHumanPerformance;
  try {
    take = new AutoMovieMotionHumanPerformance({
      seed: "possession",
      laws: [LAWS.dribble, LAWS.dunk],
      performers,
      props: [ball, hoop],
      composition: { type: "parallel", parts: parts as never },
    });
  } catch (error) {
    throw new Error(
      `${name}: refused after ${seconds(started)} s: ${String(error)}`,
    );
  }
  const planned: string = seconds(started);
  const reading: number = performance.now();
  const report = AutoMovieMotionHumanVerdicts.read(take, 30);
  console.log(
    `  ${name}: planned in ${planned} s for a ${take.duration.toFixed(2)} s take; verdicts read in ${seconds(reading)} s`,
  );
  if (!report.clean)
    throw new Error(
      `${name}: ${AutoMovieMotionHumanVerdicts.describe(report)}`,
    );
}

function seconds(since: number): string {
  return ((performance.now() - since) / 1000).toFixed(1);
}
