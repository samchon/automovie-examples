import type { IAutoMovieScheduleCue } from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanRide,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { RiddenHorse } from "../../entities/props/ridden-horse/RiddenHorse";
import { checkFilm } from "./checkFilm";

/* Film second the moving horse's course starts, after the rider is seated. */
const START: number = 3;

/**
 * Riding, standing (the website's `ride-out`): a rider sits on a parked stock
 * horse from its near side and rides it for 10 s, looking out, waving three
 * times, pointing ahead and cheering over the ride
 * (`AutoMovieMotionHumanRide.rideVehicle.ride`).
 *
 * Inspect: the pelvis stays on the saddle's seat and each foot on its
 * stirrup, the hands return to the reins between the gestures, and nothing
 * passes into the horse. Fail on more than 5 mm slip or 2 mm penetration.
 */
export const ridingStanding: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 14,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const rider: AverageMan.IPerformer = AverageMan.prepare("rider");
      const horse: RiddenHorse.IHorse = RiddenHorse.prepare("horse");
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-riding-standing",
          laws: [AutoMovieMotionHumanRide.rideVehicle.ride],
          performers: [
            {
              subject: "rider",
              body: rider.motion,
              // On the near side, the horse's left, where a horse is mounted.
              at: { x: 0.6, y: 0, z: -0.2 },
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          props: [horse.prop],
          composition: AutoMovieMotionHumanChain.subject("rider")
            .sit({ seat: horse.seat }, "mount")
            .registered("ride", { on: "horse", duration: 10 }, "ride")
            .over((overlay: AutoMovieMotionHumanChain): AutoMovieMotionHumanChain =>
              overlay
                .look(
                  {
                    target: { kind: "point", frame: "world", at: { x: 3, y: 2, z: 3 } },
                    recruit: "head",
                    duration: 1.5,
                  },
                  "lookOut",
                )
                .gesture({ kind: "wave", count: 3 }, "wave")
                .gesture(
                  {
                    kind: "point",
                    target: { kind: "point", frame: "world", at: { x: -1, y: 1.5, z: 6 } },
                    hold: 0.8,
                  },
                  "pointAhead",
                )
                .gesture({ kind: "cheer" }, "cheer"),
            ).node,
        }),
        people: [{ performer: rider, color: 0x1f4fa8 }],
        draw: horse.draw,
        ground: { kind: "floor", y: 0 },
        // Side on from the horse's near side.
        camera: {
          position: { x: 5.5, y: 1.6, z: 0 },
          target: { x: 0, y: 1.3, z: 0 },
          fov: 40,
        },
        focus: ["rider", "horse"],
      };
    },
  });

/**
 * Riding, moving: after mounting the parked horse, the rider rides it 30 m
 * straight along +Z, walking 1.5 m/s for 6 s, trotting 3.6 m/s and then
 * cantering 6 m/s, feet in the stirrups and hands on the reins, posting the
 * trot on the horse's own left diagonal (`rising`, a cue track of the ride's
 * `leftDiagonalOn` instants within the trot).
 *
 * Inspect every native frame of the gait changes and 2 s windows in each
 * gait: the pelvis on the seat and the feet on the stirrups relative to the
 * moving saddle (fail over 5 mm slip or 2 mm penetration), the hands on the
 * reins, the hooves planted in stance (fail over 5 mm slip or any sinking),
 * and at the canter the hind hooves' swing (fail on a snap up or a stamp down
 * at a swing's start or end).
 */
export const ridingMoving: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 15,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const rider: AverageMan.IPerformer = AverageMan.prepare("rider");
      // Walk 9 m in 6 s, trot 10.8 m in 3 s, canter the last 10.2 m in 1.7 s.
      const horse: RiddenHorse.IHorse = RiddenHorse.prepare(
        "horse",
        [
          { seconds: 0, x: 0, z: 0 },
          { seconds: 6, x: 0, z: 9 },
          { seconds: 9, x: 0, z: 19.8 },
          { seconds: 10.7, x: 0, z: 30 },
        ],
        START,
      );
      const posting: IAutoMovieScheduleCue[] = horse.instants
        .filter(
          (instant: { label: string; seconds: number }): boolean =>
            instant.label === "leftDiagonalOn" &&
            instant.seconds >= START + 6 &&
            instant.seconds <= START + 9,
        )
        .map((instant: { label: string; seconds: number }) => ({
          name: "down",
          seconds: instant.seconds,
        }));
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-riding-moving",
          laws: [AutoMovieMotionHumanRide.rideVehicle.ride],
          performers: [
            {
              subject: "rider",
              body: rider.motion,
              at: { x: 0.6, y: 0, z: -0.2 },
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          props: [horse.prop],
          cues: posting.length === 0 ? {} : { posting },
          composition: AutoMovieMotionHumanChain.subject("rider")
            .sit({ seat: horse.seat }, "mount")
            .registered(
              "ride",
              {
                on: "horse",
                duration: START + horse.duration,
                seat: "seat",
                feet: { left: "leftStirrup", right: "rightStirrup" },
                hands: { left: "leftRein", right: "rightRein" },
                ...(posting.length === 0
                  ? {}
                  : { rising: { type: "cue", cue: "posting" } as const }),
              },
              "ride",
            ).node,
        }),
        people: [{ performer: rider, color: 0x1f4fa8 }],
        draw: horse.draw,
        ground: { kind: "floor", y: 0 },
        // Abeam on the near side, riding along with the horse.
        camera: {
          position: { x: 6, y: 1.7, z: 0 },
          target: { x: 0, y: 1.2, z: 0 },
          fov: 42,
          follow: "horse",
        },
        focus: ["rider", "horse"],
      };
    },
  });
