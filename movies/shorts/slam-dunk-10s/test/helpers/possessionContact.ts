import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  AutoMovieHumanSide,
  IAutoMovieMotionHumanBallPlay,
  IAutoMovieVector3,
} from "@automovie/interface";
import type { AutoMovieMotionHumanPerformance } from "@automovie/motions";
import { TestValidator } from "@nestia/e2e";

import { Ball } from "../../src/entities/props/ball/Ball";

/*
 * Hand-ball contact on the displayed poses: the commission's first check
 * ([project](../../PROJECT.md#commissioned-scope)).
 */

/**
 * A held contact may slip at most 5 mm while it is shown held, the film
 * tolerance the motion laws verify against.
 */
export const SLIP: number = 0.005;

/**
 * The ball's surface lies within 30 mm of the palm's centre while held: the
 * palm's soft tissue and the hollow of the cupped hand (provisional).
 */
export const TOUCH: number = 0.03;

/** Samples at the delivery's 30 fps. */
export const STEP: number = 1 / 30;

/**
 * Assert that through every hold of the ball the ball's surface touches a
 * holding palm within `TOUCH`, and that a one-hand hold keeps the ball within
 * `SLIP` of where the hand took it, at the delivery's frames.
 *
 * @param take The planned performance.
 */
export function assertHandsTouchBall(take: AutoMovieMotionHumanPerformance): void {
  const radius: number = Ball.radius();
  const holds: IAutoMovieMotionHumanBallPlay.IHold[] = take
    .play(Ball.SUBJECT)
    .events.filter(
      (event): event is IAutoMovieMotionHumanBallPlay.IHold =>
        event.kind === "hold",
    );
  for (const hold of holds) {
    const to: number = Math.min(hold.to, take.duration);
    const side: AutoMovieHumanSide = hold.hands[0]!;
    const first: number = hold.from + STEP / 2;
    const taken: IAutoMovieVector3 = inHand(take, hold.subject, side, first);
    let gap: number = 0;
    let slip: number = 0;
    for (let t: number = first; t < to; t += STEP) {
      const ball: IAutoMovieVector3 = centre(take, t);
      gap = Math.max(
        gap,
        Math.min(
          ...hold.hands.map((hand: AutoMovieHumanSide) =>
            Math.abs(
              AutoMovieEngineVector3.distance(
                ball,
                palm(take, hold.subject, hand, t),
              ) - radius,
            ),
          ),
        ),
      );
      if (hold.hands.length === 1)
        slip = Math.max(
          slip,
          AutoMovieEngineVector3.distance(
            inHand(take, hold.subject, side, t),
            taken,
          ),
        );
    }
    TestValidator.predicate(
      `${hold.subject}'s palm touches the ball from ${hold.from.toFixed(2)} s (gap ${(gap * 1000).toFixed(1)} mm)`,
      gap <= TOUCH,
    );
    TestValidator.predicate(
      `${hold.subject}'s ${side} hand keeps the ball from ${hold.from.toFixed(2)} s (slip ${(slip * 1000).toFixed(1)} mm)`,
      slip <= SLIP,
    );
  }
}

/**
 * The ball's centre at a second.
 *
 * @param take The planned performance.
 * @param t Film seconds.
 * @returns World metres.
 */
export function centre(
  take: AutoMovieMotionHumanPerformance,
  t: number,
): IAutoMovieVector3 {
  const frame = take.prop(Ball.SUBJECT, t);
  const sphere = Ball.model()
    .shapes()
    .find((shape) => shape.kind === "sphere")!;
  return AutoMovieEngineVector3.add(
    frame.position,
    AutoMovieEngineQuaternion.rotateVector(
      frame.rotation,
      sphere.transform.position,
    ),
  );
}

/**
 * The palm's centre: halfway from the wrist to the middle finger's knuckle.
 *
 * @param take The planned performance.
 * @param subject The performer.
 * @param side The hand.
 * @param t Film seconds.
 * @returns World metres.
 */
export function palm(
  take: AutoMovieMotionHumanPerformance,
  subject: string,
  side: AutoMovieHumanSide,
  t: number,
): IAutoMovieVector3 {
  const bones = take.bones(subject, t);
  return AutoMovieEngineVector3.lerp(
    bone(bones, `${side}Hand`).worldPosition,
    bone(bones, `${side}MiddleProximal`).worldPosition,
    0.5,
  );
}

/**
 * A performer's hips' horizontal speed at a second.
 *
 * @param take The planned performance.
 * @param subject The performer.
 * @param t Film seconds.
 * @returns Metres per second.
 */
export function speed(
  take: AutoMovieMotionHumanPerformance,
  subject: string,
  t: number,
): number {
  const h: number = 1 / 60;
  const a: IAutoMovieVector3 = bone(take.bones(subject, t - h), "hips")
    .worldPosition;
  const b: IAutoMovieVector3 = bone(take.bones(subject, t + h), "hips")
    .worldPosition;
  return Math.hypot(b.x - a.x, b.z - a.z) / (2 * h);
}

/* The ball's centre in a hand's frame at a second, metres. */
function inHand(
  take: AutoMovieMotionHumanPerformance,
  subject: string,
  side: AutoMovieHumanSide,
  t: number,
): IAutoMovieVector3 {
  const hand = bone(take.bones(subject, t), `${side}Hand`);
  return AutoMovieEngineQuaternion.rotateVector(
    AutoMovieEngineQuaternion.inverse(hand.worldRotation),
    AutoMovieEngineVector3.subtract(centre(take, t), hand.worldPosition),
  );
}

function bone(
  bones: ReturnType<AutoMovieMotionHumanPerformance["bones"]>,
  name: string,
) {
  const found = bones.get(name as never);
  if (found === undefined) throw new Error(`no ${name} bone in the take`);
  return found;
}
