import { AutoMovieArchetypeBar } from "@automovie/archetypes";
import type { IAutoMovieVector3 } from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/* The rail's place: fixed across +Z, 2.35 m ahead of the start. */
const RAIL: IAutoMovieVector3 = { x: 0, y: 0, z: 2.35 };

/**
 * Railing approach and contact: the performer walks up to a fixed stock rail
 * (`AutoMovieArchetypeBar`, kind `rail`), stops 0.35 m before it, closes the
 * right hand on its `bar` (`touch`, kind `hold`) for 1.2 s, lets go and stands.
 * The hold is the checkout's `test_motions_touch_hold_rail` hold, reached by a
 * walk instead of from a standing start.
 *
 * Inspect: the walk's last step leaves the hand within reach without a lunge,
 * the fingers close around the bar rather than resting flat or passing into
 * it, the rail does not move, the hand opens and leaves without snagging, and
 * the stand after settles without popping.
 */
export const railing: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 7,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const walker: AverageMan.IPerformer = AverageMan.prepare("walker");
      const rail = AutoMovieArchetypeBar.create({ kind: "rail" });
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-railing",
          performers: [
            {
              subject: "walker",
              body: walker.motion,
              at: { x: 0, y: 0, z: 0 },
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          props: [
            AutoMovieMotionHumanObject.prop("rail", rail, {
              at: RAIL,
              yaw: 0,
              fixed: true,
            }),
          ],
          composition: AutoMovieMotionHumanChain.subject("walker")
            .stand({ hold: 0.4 }, "ready")
            .walk({ to: { x: 0, y: 0, z: RAIL.z - 0.35 }, face: 0 }, "approach")
            .touch(
              {
                target: { kind: "prop", subject: "rail", point: "bar" },
                kind: "hold",
                hand: "right",
                hold: 1.2,
              },
              "hold",
            )
            .stand({ hold: 0.8 }, "after").node,
        }),
        people: [{ performer: walker, color: 0x1f4fa8 }],
        props: [{ subject: "rail", model: rail }],
        ground: { kind: "floor", y: 0 },
        // From the walker's right front, so the right hand's close on the bar
        // faces the camera.
        camera: {
          position: { x: -3.2, y: 1.6, z: 4.4 },
          target: { x: 0, y: 0.8, z: 1.6 },
          fov: 45,
        },
        focus: ["walker", "rail"],
      };
    },
  });
