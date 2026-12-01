import { AutoMovieArchetypeDrinkware } from "@automovie/archetypes";
import type {
  IAutoMovieComposition,
  IAutoMovieMotionHumanHandover,
  IAutoMovieMotionHumanPerformer,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanHandover,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/**
 * Prop handoff and withdrawal: the giver picks a mug up off its rest and
 * offers it three times through the shipped "Hand over a mug" recipe,
 * `AutoMovieMotionHumanChain.pair(giver, receiver).handOver`: withdrawn
 * (`outcome: "withdraw"`), declined (`"decline"`), and handed over
 * (`"transfer"`). The receiver waits with a chin rest and stands holding the
 * mug at the end.
 *
 * Inspect at the giver's `offered`, `offerEnd` and `release` (transfer only),
 * the receiver's `gripClosed` and `taken` (transfer only) and `stopped`
 * (withdraw only), and each action's first and last frame. Fail on a mug step
 * over 5 mm beyond its own motion, the mug over 5 mm off a holding hand's grip,
 * a digit or hand over 2 mm inside the mug (a closing pad may sink 1.83 mm),
 * any part over 10 mm inside its own body or the partner, a grip or release by
 * the wrong partner in a withdrawn or declined offer, or a moment the mug has
 * no holding hand in the transfer (`AutoMovieEngineFilmTolerance`).
 */
export const propHandoff: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 16,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const giver: AverageMan.IPerformer = AverageMan.prepare("giver");
      const receiver: AverageMan.IPerformer = AverageMan.prepare("receiver");
      // Face to face at the shipped handshake spacing: the comfortable gap
      // between two bodies plus each one's sternum depth.
      const spacing: number =
        AutoMovieMotionHumanHandover.handshake.gap(giver.motion, receiver.motion) +
        2 * AutoMovieMotionHumanHandover.handshake.stance(giver.motion).sternum;
      const shoulder: IAutoMovieVector3 =
        giver.motion.rest.get("rightUpperArm")!;
      const performers: IAutoMovieMotionHumanPerformer[] = [
        {
          subject: "giver",
          body: giver.motion,
          at: { x: 0, y: 0, z: 0 },
          yaw: 0,
          proficiency: { type: "level", level: "trained" },
        },
        {
          subject: "receiver",
          body: receiver.motion,
          at: { x: 0.16, y: 0, z: spacing },
          yaw: 165,
          proficiency: { type: "level", level: "trained" },
        },
      ];
      const mug = AutoMovieArchetypeDrinkware.create({ id: "mug", kind: "mug" });
      const offer = (
        outcome: IAutoMovieMotionHumanHandover.Outcome,
      ): IAutoMovieComposition =>
        AutoMovieMotionHumanChain.pair(
          AutoMovieMotionHumanChain.subject("giver"),
          AutoMovieMotionHumanChain.subject("receiver"),
        ).handOver({
          prop: "mug",
          handle: "handle",
          hand: "right",
          receiverHand: "right",
          outcome,
        }).node;
      const composition: IAutoMovieComposition = {
        type: "sequence",
        parts: [
          AutoMovieMotionHumanChain.subject("giver")
            .stand({ hold: 0.3 }, "ready")
            .act("pickUp", { prop: "mug", handle: "body", hand: "right" }, "take")
            .with(
              AutoMovieMotionHumanChain.subject("receiver").rest(
                { right: "chinRest", hold: 0.9 },
                "wait",
              ),
            ).node,
          offer("withdraw"),
          offer("decline"),
          offer("transfer"),
          AutoMovieMotionHumanChain.subject("receiver").stand(
            { hold: 0.8 },
            "after",
          ).node,
        ],
      };
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-prop-handoff",
          performers,
          props: [
            // The mug rests at the giver's right hip, a hand's reach ahead.
            AutoMovieMotionHumanObject.prop("mug", mug, {
              at: {
                x: shoulder.x,
                y: giver.motion.measure.hipHeight + 0.12,
                z: 0.36,
              },
              yaw: 0,
            }),
          ],
          composition,
        }),
        people: [
          { performer: giver, color: 0x1f4fa8 },
          { performer: receiver, color: 0xb03a2e },
        ],
        props: [{ subject: "mug", model: mug }],
        ground: { kind: "floor", y: 0 },
        // Side on to the exchange, far enough back to keep both bodies whole.
        camera: {
          position: { x: 4.6, y: 1.2, z: spacing / 2 },
          target: { x: 0, y: 0.95, z: spacing / 2 },
          fov: 34,
        },
        focus: ["giver", "receiver", "mug"],
      };
    },
  });
