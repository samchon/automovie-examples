import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  IAutoMovieMotionHumanBallPlay,
  IAutoMovieVector3,
} from "@automovie/interface";
import { TestValidator } from "@nestia/e2e";

import { possessionScene } from "../../../../../../src/composition/scenes/possession/010-possession/possessionScene";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import { assertHandsTouchBall } from "../../../../../helpers/possessionContact";

/**
 * The possession's ball custody, as [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md)
 * passes it, in the interim staging the film plays while the commissioned one
 * is refused (basketball issue #4276).
 *
 * Scenarios:
 *
 * 1. Blue 1 dribbles six times off the floor before the pass.
 * 2. Custody runs Blue 1, the chest pass's launch, then Blue 2's two-hand
 *    hold, which lasts to the end.
 * 3. At the catch's contact the ball's centre lies between Blue 2's palms.
 * 4. The performance covers the film's 10 seconds.
 * 5. Through every hold a holding palm touches the ball, and a one-hand hold
 *    keeps it where the hand took it (`assertHandsTouchBall`).
 */
export async function test_possession_scene(): Promise<void> {
  const staged: possessionScene.IStaged = possessionScene("interim");
  const take = staged.performance;
  const play: IAutoMovieMotionHumanBallPlay = take.play(Ball.SUBJECT);
  const pass = play.events.find(
    (event) => event.kind === "launch" && event.action === "ballSport",
  );
  if (pass === undefined || pass.kind !== "launch")
    throw new Error("the chest pass publishes no launch");

  TestValidator.equals(
    "six floor bounces before the pass",
    play.events.filter(
      (event) =>
        event.kind === "contact" &&
        event.struck.kind === "ground" &&
        event.seconds < pass.seconds,
    ).length,
    6,
  );

  const holds = play.events.filter((event) => event.kind === "hold");
  const last = holds.at(-1)!;
  TestValidator.predicate(
    "Blue 1 holds the ball before the pass and Blue 2 from the catch on",
    holds.every(
      (hold) =>
        hold.kind === "hold" &&
        (hold.from < pass.seconds
          ? hold.subject === "blue1"
          : hold.subject === "blue2"),
    ) &&
      last.kind === "hold" &&
      last.subject === "blue2" &&
      last.caught === true &&
      // An open possession runs to the end of the film.
      last.to === Infinity &&
      last.hands.length === 2,
  );

  const catchSegment = take
    .segments("blue2")
    .find((segment) => segment.id === "catch")!;
  const contact: number =
    catchSegment.start +
    catchSegment.plan.events.find((event) => event.name === "contact")!.share *
      catchSegment.plan.duration;
  const shape = Ball.model()
    .shapes()
    .find((each) => each.kind === "sphere")!;
  const frame = take.prop(Ball.SUBJECT, contact);
  const centre: IAutoMovieVector3 = AutoMovieEngineVector3.add(
    frame.position,
    AutoMovieEngineQuaternion.rotateVector(
      frame.rotation,
      shape.transform.position,
    ),
  );
  const bones = take.bones("blue2", contact);
  const palms: IAutoMovieVector3 = AutoMovieEngineVector3.lerp(
    bones.get("leftHand")!.worldPosition,
    bones.get("rightHand")!.worldPosition,
    0.5,
  );
  TestValidator.predicate(
    "the ball's centre is between Blue 2's hands at the catch",
    AutoMovieEngineVector3.distance(centre, palms) < 0.2,
  );

  TestValidator.predicate(
    "the performance covers the 10 s film",
    take.duration >= 10,
  );

  assertHandsTouchBall(take);
}
