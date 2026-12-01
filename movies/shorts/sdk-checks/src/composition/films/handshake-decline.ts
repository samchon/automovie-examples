import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanHandover,
  AutoMovieMotionHumanPerformance,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/**
 * A declined handshake: two people face each other at the shipped handshake
 * spacing; `a` offers the right hand, holds it open at the meeting point and
 * takes it back unclasped, while `b` refuses without reaching
 * (`AutoMovieMotionHumanChain.pair(a, b).handshake({ outcome: "offer" })`).
 *
 * Inspect at `ready` and `relax` and the frames around them. Fail on any
 * `clasp`, `gripClosed` or `release` shown, or a hand more than 10 mm inside
 * the other person.
 */
export const handshakeDecline: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 5,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const a: AverageMan.IPerformer = AverageMan.prepare("a");
      const b: AverageMan.IPerformer = AverageMan.prepare("b");
      const spacing: number =
        AutoMovieMotionHumanHandover.handshake.gap(a.motion, b.motion) +
        2 * AutoMovieMotionHumanHandover.handshake.stance(a.motion).sternum;
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-handshake-decline",
          performers: [
            {
              subject: "a",
              body: a.motion,
              at: { x: 0, y: 0, z: 0 },
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
            {
              subject: "b",
              body: b.motion,
              at: { x: 0, y: 0, z: spacing },
              yaw: 180,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          composition: AutoMovieMotionHumanChain.pair(
            AutoMovieMotionHumanChain.subject("a").stand({ hold: 0.4 }),
            AutoMovieMotionHumanChain.subject("b").stand({ hold: 0.4 }),
          ).handshake({ outcome: "offer" }).node,
        }),
        people: [
          { performer: a, color: 0x1f4fa8 },
          { performer: b, color: 0xb03a2e },
        ],
        ground: { kind: "floor", y: 0 },
        camera: {
          position: { x: 4.2, y: 1.2, z: spacing / 2 },
          target: { x: 0, y: 0.95, z: spacing / 2 },
          fov: 34,
        },
        focus: ["a", "b"],
      };
    },
  });
