import { AutoMovieArchetypeDoubleScull } from "@automovie/archetypes";
import { AutoMovieEngineQuaternion } from "@automovie/engine";
import type {
  IAutoMovieAffordance,
  IAutoMovieComposition,
  IAutoMovieModel,
  IAutoMovieMotionHumanAquatic,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanSwim,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/**
 * Sculling: two rowers at the bow and stroke stations of one stock double
 * scull gliding along +Z at 4 m/s, the bow a tenth of a stroke ahead on the
 * same film clock, through the registered `aquatic` law
 * (`AutoMovieMotionHumanSwim.aquatic`, kind `doubleScull`). The staging is the
 * motions package's own aquatic closeout crew, rebuilt from the package
 * entries.
 *
 * Inspect: each pelvis stays on its seat as the shell glides, the hands keep
 * the oar handles through catch, drive and recovery, the left hand crosses
 * over and ahead of the right without the hands or forearms meeting the
 * trunk, and the strokes repeat without popping at their joins.
 */
export const sculling: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 8,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const scull = AutoMovieArchetypeDoubleScull.create({ id: "scull" });
      const stations: readonly IAutoMovieMotionHumanAquatic.Station[] = [
        "bow",
        "stroke",
      ];
      const rowers: AverageMan.IPerformer[] = stations.map(
        (station: IAutoMovieMotionHumanAquatic.Station): AverageMan.IPerformer =>
          AverageMan.prepare(station),
      );
      const composition: IAutoMovieComposition = {
        type: "parallel",
        parts: stations.map(
          (station: IAutoMovieMotionHumanAquatic.Station): IAutoMovieComposition =>
            AutoMovieMotionHumanChain.subject(station).registered(
              "aquatic",
              {
                kind: "doubleScull",
                station,
                support: "scull",
                water: 0,
                // The bow leads the stroke by a tenth of a stroke.
                phase: station === "bow" ? 0.1 : 0,
              },
              `${station}/row`,
            ).node,
        ),
      };
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-sculling",
          laws: [AutoMovieMotionHumanSwim.aquatic],
          performers: rowers.map((rower: AverageMan.IPerformer) => ({
            subject: rower.subject,
            body: rower.motion,
            at: site(scull.affordances, `${rower.subject}Seat`),
            yaw: 0,
            proficiency: { type: "level", level: "trained" } as const,
          })),
          props: [
            AutoMovieMotionHumanObject.prop(
              "scull",
              scull,
              { at: { x: 0, y: 0, z: 0 }, yaw: 0 },
              // The shell glides along +Z at a racing scull's 4 m/s.
              (seconds: number): IAutoMovieRigidTransform => ({
                position: { x: 0, y: 0, z: 4 * Math.max(0, seconds) },
                rotation: AutoMovieEngineQuaternion.identity(),
              }),
            ),
          ],
          composition,
        }),
        people: [
          { performer: rowers[0]!, color: 0x1f4fa8 },
          { performer: rowers[1]!, color: 0xb03a2e },
        ],
        props: [
          {
            subject: "scull",
            model: scull,
            // The oars sweep and the seats slide by the travels the rowers
            // give them.
            articulate: (
              state: Readonly<Record<string, number>>,
            ): IAutoMovieModel =>
              scull.articulate(state as Parameters<typeof scull.articulate>[0]),
          },
        ],
        ground: { kind: "water", y: 0 },
        // Abeam and above on one side, riding with the shell, far enough to
        // keep both oars' blades in frame.
        camera: {
          position: { x: -7, y: 2.6, z: 0 },
          target: { x: 0, y: 0.5, z: 0 },
          fov: 45,
          follow: "scull",
        },
        focus: ["bow", "stroke", "scull"],
      };
    },
  });

/* A model's named site in its own space: a seat on a hull at the origin. */
function site(
  affordances: readonly IAutoMovieAffordance[],
  id: string,
): IAutoMovieVector3 {
  return affordances.find(
    (affordance: IAutoMovieAffordance): boolean => affordance.id === id,
  )!.frame.translation;
}
