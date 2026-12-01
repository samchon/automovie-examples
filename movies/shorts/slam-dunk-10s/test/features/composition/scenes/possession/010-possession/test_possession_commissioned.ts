import { AutoMovieEngineVector3 } from "@automovie/engine";
import type {
  IAutoMovieMotionHumanBallPlay,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanThrowCatch,
  AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import { TestValidator } from "@nestia/e2e";

import { possessionScene } from "../../../../../../src/composition/scenes/possession/010-possession/possessionScene";
import { Ball } from "../../../../../../src/entities/props/ball/Ball";
import { HalfCourt } from "../../../../../../src/entities/sets/half-court/HalfCourt";
import {
  assertHandsTouchBall,
  centre,
  palm,
  speed,
} from "../../../../../helpers/possessionContact";

/**
 * The commissioned possession, as [the screenplay](../../../../../../docs/body/screenplay/possession/010-possession.md)
 * stages it and [the commission](../../../../../../PROJECT.md#commissioned-scope)
 * verifies it, on the displayed poses the film draws.
 *
 * Scenarios:
 *
 * 1. The take plans and covers the film's 10 seconds.
 * 2. Blue 1 bounces the ball off the floor six times before the pass.
 * 3. Custody runs Blue 1, then Blue 2 from his catch until the dunk's
 *    release; no two holds overlap, and nobody holds the ball after the
 *    release.
 * 4. Blue 1 is still moving when he releases the pass, and Blue 2 when he
 *    catches it: each one's hips travel at least 1 m/s.
 * 5. At the catch's contact the ball's centre lies between Blue 2's palms.
 * 6. Through every hold a holding palm touches the ball, and a one-hand hold
 *    keeps it where the hand took it (`assertHandsTouchBall`).
 * 7. The ball passes down through the ring's opening between the dunk's
 *    take-off and its landing.
 * 8. The verdicts at 30 Hz are clean: no tangle, no foot that slips, lifts
 *    or sinks, and no jump in any joint across the motion boundaries.
 */
export async function test_possession_commissioned(): Promise<void> {
  const staged: possessionScene.IStaged = possessionScene("commissioned");
  const take = staged.performance;
  TestValidator.predicate(
    "the performance covers the 10 s film",
    take.duration >= 10,
  );

  const release: number = take.instant({ of: "pass", event: "stroke" });
  const contact: number = take.instant({ of: "catch", event: "contact" });
  const takeoff: number = take.instant({ of: "dunk", event: "takeoff" });
  const dunked: number = take.instant({ of: "dunk", event: "release" });
  const land: number = take.instant({ of: "dunk", event: "land" });

  const play: IAutoMovieMotionHumanBallPlay = take.play(Ball.SUBJECT);
  TestValidator.equals(
    "six floor bounces before the pass",
    play.events.filter(
      (event) =>
        event.kind === "contact" &&
        event.struck.kind === "ground" &&
        event.seconds < release,
    ).length,
    6,
  );

  const holds: IAutoMovieMotionHumanBallPlay.IHold[] = play.events.filter(
    (event): event is IAutoMovieMotionHumanBallPlay.IHold =>
      event.kind === "hold",
  );
  TestValidator.predicate(
    "Blue 1 holds before the pass, Blue 2 from the catch to the dunk's release",
    holds.every((hold) =>
      hold.from < release
        ? hold.subject === "blue1" && hold.to <= release + EPSILON
        : hold.subject === "blue2" &&
          hold.from >= contact - EPSILON &&
          hold.to <= dunked + EPSILON,
    ) && holds.some((hold) => hold.subject === "blue2" && hold.caught),
  );
  TestValidator.predicate(
    "no two holds overlap",
    holds.every(
      (hold, i) => i === 0 || holds[i - 1]!.to <= hold.from + EPSILON,
    ),
  );

  TestValidator.predicate(
    "Blue 1 passes in stride",
    speed(take, "blue1", release) >= 1,
  );
  TestValidator.predicate(
    "Blue 2 catches in stride",
    speed(take, "blue2", contact) >= 1,
  );

  const palms: IAutoMovieVector3 = AutoMovieEngineVector3.lerp(
    palm(take, "blue2", "left", contact),
    palm(take, "blue2", "right", contact),
    0.5,
  );
  TestValidator.predicate(
    "the ball's centre is between Blue 2's palms at the catch",
    AutoMovieEngineVector3.distance(centre(take, contact), palms) < 0.2,
  );

  assertHandsTouchBall(take);

  const opening = HalfCourt.hoop().affordances.find(
    ({ id }) => id === "rimOpening",
  )!;
  const sphere = Ball.model()
    .shapes()
    .find((shape) => shape.kind === "sphere")!;
  const gate = AutoMovieMotionHumanThrowCatch.BallPlay.opening(
    opening,
    take.prop(HalfCourt.HOOP, takeoff),
    Ball.radius(),
  );
  TestValidator.predicate(
    "the ball passes down through the ring during the dunk",
    AutoMovieMotionHumanThrowCatch.BallPlay.crossing(
      take,
      Ball.SUBJECT,
      gate,
      takeoff,
      land,
      sphere.transform.position,
    ) !== undefined,
  );

  const report = AutoMovieMotionHumanVerdicts.read(take, 30);
  if (!report.clean)
    throw new Error(AutoMovieMotionHumanVerdicts.describe(report));
}

/* Event times compare within a millisecond. */
const EPSILON: number = 1e-3;
