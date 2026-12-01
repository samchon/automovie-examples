import {
  AutoMovieArchetypeWaterPoloBall,
  AutoMovieArchetypeWaterPoloGoal,
} from "@automovie/archetypes";
import { AutoMovieEngineVector3 } from "@automovie/engine";
import type {
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieMotionHumanProp,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanHandFrame,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSwim,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/* The water plane, world metres. */
const WATER: number = 0;

/* A regulation men's ball: 0.7 m round, 0.42 kg. */
const CIRCUMFERENCE: number = 0.7;
const RADIUS: number = CIRCUMFERENCE / (2 * Math.PI);

/* Where the passer and the receiver tread. */
const PASSER: IAutoMovieVector3 = { x: -2.6, y: WATER, z: 3.95 };
const RECEIVER: IAutoMovieVector3 = { x: 0, y: WATER, z: 4 };

/* The receiver turned to face the passer, degrees about +Y. */
const FACING: number =
  (Math.atan2(PASSER.x - RECEIVER.x, PASSER.z - RECEIVER.z) * 180) / Math.PI;

/**
 * The water polo catch: a water-supported passer releases the ball it holds
 * from the film's start to a receiver who faces the pass and takes it with the
 * right hand at the pass's published interception, timed so the receiver's
 * raised `block` key falls on the ball's arrival, while a keeper treads in
 * goal. The staging is the motions package's own held-pass test
 * (`test_motions_sport_water_polo_pass`, scenario 1), rebuilt from the package
 * entries: the ball starts seated one radius out along the passer's `palm`
 * normal and the pass aims one radius out along the receiver's `palm`, both
 * read with `AutoMovieMotionHumanHandFrame.at`.
 *
 * Inspect: the ball stays in the passer's hand until the release, flies
 * without jumping, meets the receiver's right palm at the catch with no gap
 * or pass-through, rides that hand after, and every head stays above the
 * water with the hips below it.
 */
export const waterPoloCatch: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 6,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const passer: AverageMan.IPerformer = AverageMan.prepare("passer");
      const shooter: AverageMan.IPerformer = AverageMan.prepare("shooter");
      const keeper: AverageMan.IPerformer = AverageMan.prepare("keeper");
      const target: IAutoMovieVector3 = reached(shooter.motion);
      const people = { passer, shooter, keeper };

      // The ball starts seated in the passer's right palm: its centre one
      // radius out along the palm's normal at 0 s, read on a take without the
      // ball (the owner's staging; the grip point would bury the fingers in
      // a ball larger than the grasp's closure).
      const empty: AutoMovieMotionHumanPerformance = stage(people, [], target);
      const palm = AutoMovieMotionHumanHandFrame.at(
        empty,
        "passer",
        "right",
        "palm",
        0,
      );
      const held: IAutoMovieVector3 = AutoMovieEngineVector3.addScaled(
        palm.point,
        palm.normal,
        RADIUS,
      );
      const ball = AutoMovieArchetypeWaterPoloBall.create(
        { circumference: CIRCUMFERENCE, mass: 0.42 },
        3,
      );
      const goal = AutoMovieArchetypeWaterPoloGoal.create();
      const props: IAutoMovieMotionHumanProp[] = [
        AutoMovieMotionHumanObject.prop("ball", ball, { at: held, yaw: 0 }),
        AutoMovieMotionHumanObject.prop(
          "goal",
          goal,
          { at: { x: 0, y: WATER, z: 9 }, yaw: 180, fixed: true },
        ),
      ];
      // The pass's published interception: seconds from release to the
      // target, read on the take before the receiver is timed to it.
      const pass = stage(people, props, target).flights("ball")[0];
      const intercept: number | undefined = pass?.published.aim?.seconds;
      if (intercept === undefined)
        throw new Error("The held pass publishes no interception time.");

      return {
        performance: stage(people, props, target, intercept),
        people: [
          { performer: passer, color: 0x1f4fa8 },
          { performer: shooter, color: 0xeeeeee },
          { performer: keeper, color: 0xb03a2e },
        ],
        props: [
          { subject: "ball", model: ball },
          { subject: "goal", model: goal },
        ],
        ground: { kind: "water", y: WATER },
        // Behind and above the pass's line, so release, flight and catch
        // share the frame.
        camera: {
          position: { x: -1.3, y: 2.4, z: -0.8 },
          target: { x: -1.3, y: 0.6, z: 4 },
          fov: 50,
        },
        focus: ["passer", "shooter", "ball"],
      };
    },
  });

/* The three performers. */
interface IPeople {
  passer: AverageMan.IPerformer;
  shooter: AverageMan.IPerformer;
  keeper: AverageMan.IPerformer;
}

/*
 * The take: the passer's held pass at the target; without `intercept`, the
 * receiver only treads facing along the pool; with it, the receiver faces the
 * passer, treads, and catches with the right hand as an overlay, its `block`
 * synced to the ball's arrival. The keeper treads in goal.
 */
function stage(
  people: IPeople,
  props: readonly IAutoMovieMotionHumanProp[],
  target: IAutoMovieVector3,
  intercept?: number,
): AutoMovieMotionHumanPerformance {
  const performer = (
    who: AverageMan.IPerformer,
    at: IAutoMovieVector3,
    yaw: number,
  ): IAutoMovieMotionHumanPerformer => ({
    subject: who.subject,
    body: who.motion,
    at,
    yaw,
    proficiency: { type: "level", level: "trained" },
  });
  const defend = {
    kind: "waterPolo",
    role: "defend",
    side: "right",
    water: WATER,
  } as const;
  let receiver: AutoMovieMotionHumanChain =
    AutoMovieMotionHumanChain.subject("shooter");
  if (intercept !== undefined)
    receiver = receiver
      // Treads in the same defender action from the film's start until the
      // timed one cuts it.
      .registered("aquatic", defend, "tread")
      .registered("aquatic", defend)
      .over((overlay: AutoMovieMotionHumanChain): AutoMovieMotionHumanChain =>
        overlay
          .stageCatch(
            {
              partner: "pass",
              ball: "ball",
              hands: "one",
              hand: "right",
              intercept,
            },
            "receive",
          )
          .until({ type: "event", event: "held" }),
      )
      .sync({ of: "pass", event: "release", offset: intercept, align: "block" });
  else receiver = receiver.registered("aquatic", defend);
  const keep = {
    kind: "waterPolo",
    role: "keeper",
    side: "right",
    water: WATER,
  } as const;
  return new AutoMovieMotionHumanPerformance({
    seed: "sdk-checks-water-polo-catch",
    laws: [AutoMovieMotionHumanSwim.aquatic],
    performers: [
      performer(people.passer, PASSER, 90),
      performer(people.shooter, RECEIVER, intercept === undefined ? 0 : FACING),
      performer(people.keeper, { x: 0, y: WATER, z: 8.4 }, 180),
    ],
    props: [...props],
    composition: {
      type: "parallel",
      parts: [
        AutoMovieMotionHumanChain.subject("passer").registered(
          "aquatic",
          {
            kind: "waterPolo",
            role: "attack",
            side: "right",
            water: WATER,
            ...(props.length === 0 ? {} : { prop: "ball", at: target }),
          },
          "pass",
        ).node,
        receiver.node,
        AutoMovieMotionHumanChain.subject("keeper")
          .registered("aquatic", keep)
          .registered("aquatic", keep).node,
      ],
    },
  });
}

/*
 * The pass point: the right palm of the defender standing where the receiver
 * treads and facing the passer, at its raised `block` key, the ball's centre
 * one radius out along the palm's outward normal.
 */
function reached(body: IAutoMovieMotionHumanBody): IAutoMovieVector3 {
  const probe: AutoMovieMotionHumanPerformance =
    new AutoMovieMotionHumanPerformance({
      seed: "sdk-checks-water-polo-catch",
      laws: [AutoMovieMotionHumanSwim.aquatic],
      performers: [
        {
          subject: "shooter",
          body,
          at: RECEIVER,
          yaw: FACING,
          proficiency: { type: "level", level: "trained" },
        },
      ],
      composition: AutoMovieMotionHumanChain.subject("shooter").registered(
        "aquatic",
        { kind: "waterPolo", role: "defend", side: "right", water: WATER },
        "defend",
      ).node,
    });
  const palm = AutoMovieMotionHumanHandFrame.at(
    probe,
    "shooter",
    "right",
    "palm",
    probe.instant({ of: "defend", event: "block" }),
  );
  return AutoMovieEngineVector3.addScaled(palm.point, palm.normal, RADIUS);
}
