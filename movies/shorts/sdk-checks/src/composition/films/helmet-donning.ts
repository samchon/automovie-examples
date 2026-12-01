import {
  AutoMovieArchetypeCyclingHelmet,
  AutoMovieArchetypeTable,
} from "@automovie/archetypes";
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

/* The rack top's height, where the helmet rests, metres. */
const RACK: number = 0.9;

/**
 * The triathlon helmet's approach and donning: the athlete walks up to a
 * transition rack, takes the stock cycling helmet off its top by its `hold`
 * wall with the left hand (`pickUp`) and puts it on (`dress`, item `hat`).
 * The staging is the transition segment of the motions package's own aquatic
 * closeout triathlon, rebuilt from the package entries: the same rack place,
 * helmet height, approach goal and hands.
 *
 * Inspect: the walk ends facing the rack within the left hand's reach, the
 * left hand closes on the helmet's wall without passing into the shell or the
 * rack top, the helmet leaves the rack only once gripped, the other hand takes
 * the opposite wall for the put-on, the helmet seats on the head without
 * passing through it, and the hands release with the helmet staying worn.
 */
export const helmetDonning: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 10,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const athlete: AverageMan.IPerformer = AverageMan.prepare("athlete");
      // The bicycle's rack place in the closeout; the helmet's rack stands
      // 1.2 m to the athlete's left of it, its top at the helmet's height.
      const place: IAutoMovieVector3 = { x: 0, y: 0, z: 1.5 };
      const rackAt: IAutoMovieVector3 = { x: place.x + 1.2, y: 0, z: place.z - 0.2 };
      const rack = AutoMovieArchetypeTable.create({
        kind: "workbench",
        height: RACK,
      });
      const helmet = AutoMovieArchetypeCyclingHelmet.create({ id: "helmet" });
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-helmet-donning",
          performers: [
            {
              subject: "athlete",
              body: athlete.motion,
              at: { x: 0.6, y: 0, z: -2 },
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          props: [
            AutoMovieMotionHumanObject.prop("rack", rack, {
              at: rackAt,
              yaw: 0,
              fixed: true,
            }),
            AutoMovieMotionHumanObject.prop("helmet", helmet, {
              at: { ...rackAt, y: RACK },
              yaw: 0,
            }),
          ],
          composition: AutoMovieMotionHumanChain.subject("athlete")
            .stand({ hold: 0.5 }, "ready")
            .walk(
              { to: { x: place.x + 0.6, y: 0, z: place.z - 0.2 }, face: 0 },
              "approach",
            )
            .pickUp({ prop: "helmet", handle: "hold", hand: "left" }, "helmetTake")
            .dress({ item: "hat", prop: "helmet", hand: "left" }, "helmetOn")
            .stand({ hold: 1 }, "worn").node,
        }),
        people: [{ performer: athlete, color: 0x1f4fa8 }],
        props: [
          { subject: "rack", model: rack },
          { subject: "helmet", model: helmet },
        ],
        ground: { kind: "floor", y: 0 },
        // Front left of the rack, so the left hand's take and the put-on both
        // face the camera.
        camera: {
          position: { x: 3.2, y: 1.7, z: 3.6 },
          target: { x: 0.9, y: 1.1, z: 1.2 },
          fov: 38,
        },
        focus: ["athlete", "helmet", "rack"],
      };
    },
  });
