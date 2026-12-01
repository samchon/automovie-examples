import type {
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanJump,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanThrowCatch,
} from "@automovie/motions";

import { Players } from "../../../../entities/cast/players/Players";
import { Ball } from "../../../../entities/props/ball/Ball";
import { HalfCourt } from "../../../../entities/sets/half-court/HalfCourt";
import { PossessionBlocking as B } from "./PossessionBlocking";

/**
 * The possession of [the screenplay](../../../../../docs/body/screenplay/possession/010-possession.md):
 * Blue 1 dribbles up the left side at a jog; White 1 overplays Blue 2 on the
 * wing, and Blue 2 cuts backdoor to the rim; Blue 1 passes in stride, Blue 2
 * catches in stride, comes to a jump stop and dunks over White 1's late
 * contest, and all three recover. Positions and delays are
 * {@link PossessionBlocking}'s.
 *
 * Blue 1 holds the ball from the film's first frame (the prop's `held`), so
 * the film opens on the dribble and the performance's clock is the film's.
 *
 * @param staging `commissioned`, the screenplay's possession; `interim`, the
 *   nearest possession the installed laws admit while the commissioned one is
 *   refused (see {@link possessionScene.Staging}).
 */
export function possessionScene(
  staging: possessionScene.Staging = "commissioned",
): possessionScene.IStaged {
  const handler: Players.IPlayer = Players.handler();
  const wing: Players.IPlayer = Players.wing();
  const defender: Players.IPlayer = Players.defender();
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
  const performers: IAutoMovieMotionHumanPerformer[] = [
    {
      subject: handler.subject,
      body: handler.motion,
      at: B.HANDLER_START,
      yaw: B.HANDLER_YAW,
      proficiency: { level: "elite" },
    },
    {
      subject: wing.subject,
      body: wing.motion,
      at: B.WING_START,
      yaw: B.heading(B.WING_START, B.HANDLER_START),
      proficiency: { level: "elite" },
    },
    {
      subject: defender.subject,
      body: defender.motion,
      at: B.DEFENDER_START,
      yaw: B.heading(B.DEFENDER_START, B.WING_START),
      proficiency: { level: "elite" },
    },
  ];
  const parts =
    staging === "commissioned" ? commissioned(wing) : interim(wing);

  const performance: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed: "possession",
      laws: [LAWS.dribble, LAWS.dunk, LAWS.verticalContest],
      performers,
      props: [ball, hoop],
      composition: { type: "parallel", parts },
    });
  return {
    performance,
    players: [handler, wing, defender],
    staging,
  };
}

export declare namespace possessionScene {
  /** The staged possession. */
  export interface IStaged {
    /** The planned performance. */
    performance: AutoMovieMotionHumanPerformance;

    /** The players, in the performance's order. */
    players: readonly Players.IPlayer[];

    /** Which staging was planned. */
    staging: Staging;
  }

  /**
   * Which possession is staged.
   *
   * - `commissioned`: the screenplay's. Blue 1 passes in stride off his
   *   moving dribble; Blue 2 catches in stride, comes to a jump stop and dunks
   *   with both hands; White 1 leaps a step late; all three recover.
   * - `interim`: the nearest the installed laws admit today, used only to
   *   stage and judge the rest of the film. Blue 1 stops, then passes; Blue 2
   *   plants, catches standing and keeps the ball; White 1 stops beside him.
   *   The installed SDK refuses a chest pass over a run, and the catch in
   *   stride and the dunk are being built (basketball issue #4276).
   */
  export type Staging = "commissioned" | "interim";
}

/* The screenplay's possession: pass and catch in stride, dunk, recovery. */
function commissioned(wing: Players.IPlayer) {
  const blue1 = bringUp()
    // Still jogging, he pushes a chest pass ahead of Blue 2's cut.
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
          at: B.lead(wing, B.STRIDE_CATCH),
          flightSeconds: B.PASS_FLIGHT,
        },
        "pass",
      ),
    )
    // He slows to a walk at the elbow, watching.
    .walk({
      to: B.HANDLER_END,
      facing: { type: "toward", toward: HalfCourt.ring() },
    })
    .stand({ hold: 6 });

  const blue2 = Chain.subject("blue2")
    // Blue 2 watches the ball, denied on the wing.
    .stand()
    // The backdoor cut behind White 1, catching the pass in stride.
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
    })
    // The jump stop that ends the cut is the dunk's plant.
    .dunk(
      {
        ball: Ball.SUBJECT,
        hoop: HalfCourt.HOOP,
        hands: 2,
        gather: "jump-stop",
      },
      "dunk",
    )
    // He settles and backs away from the basket.
    .walk({
      to: B.WING_END,
      facing: { type: "toward", toward: HalfCourt.ring() },
    })
    .stand({ hold: 4 });

  const white1 = chase()
    .stand()
    // He leaves the floor a step after Blue 2, his hands high.
    .verticalContest({ apex: B.CONTEST_APEX }, "contest")
    .sync({
      of: "dunk",
      event: "takeoff",
      offset: B.CONTEST_LAG,
      align: "takeoff",
    })
    // He lands and turns to the loose ball under the basket.
    .walk({
      to: B.DEFENDER_END,
      facing: { type: "toward", toward: HalfCourt.ring() },
    })
    .stand({ hold: 4 });
  return [blue1.node, blue2.node, white1.node];
}

/*
 * The nearest possession the installed laws admit: the pass and the catch
 * planted, the ball kept after the catch.
 */
function interim(wing: Players.IPlayer) {
  const blue1 = bringUp()
    .stand({ hold: 0.3 })
    .ballSport(
      {
        kind: "chestPass",
        prop: Ball.SUBJECT,
        at: B.lead(wing, B.CUT_END),
        flightSeconds: B.PASS_FLIGHT,
      },
      "pass",
    )
    .stand({ hold: 1.0 })
    .walk({
      to: B.HANDLER_END,
      facing: { type: "toward", toward: HalfCourt.ring() },
    })
    .stand({ hold: 6 });

  const blue2 = Chain.subject("blue2")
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
    .stand({ hold: 6 });

  const white1 = chase().stand({ hold: 6 });
  return [blue1.node, blue2.node, white1.node];
}

/* Blue 1's bring-up: a right-hand dribble at a jog down the left side. */
function bringUp() {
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

/*
 * White 1 overplays the passing lane between Blue 2 and the ball; beaten
 * backdoor, he reacts late to the cut behind him, turns and chases.
 */
function chase() {
  return Chain.subject("white1")
    .stand()
    .run({
      to: B.DEFENDER_HELP,
      pace: "sprint",
      face: B.heading(B.DEFENDER_HELP, HalfCourt.ring()),
    })
    .sync({ of: "backdoor", offset: B.REACTION });
}

const LAWS = {
  dribble: AutoMovieMotionHumanThrowCatch.dribble,
  dunk: AutoMovieMotionHumanThrowCatch.dunk,
  verticalContest: AutoMovieMotionHumanJump.verticalContest,
} as const;
const Chain = AutoMovieMotionHumanChain.extend(LAWS);
