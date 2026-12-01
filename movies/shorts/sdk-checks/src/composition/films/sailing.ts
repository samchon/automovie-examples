import { AutoMovieArchetypeDinghy } from "@automovie/archetypes";
import { AutoMovieEngineQuaternion } from "@automovie/engine";
import type {
  IAutoMovieAffordance,
  IAutoMovieModel,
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
 * Sailing and steering: a helm on the tiller extension and a crew tack one
 * stock dinghy gliding along +Z at 1.2 m/s, through the registered `aquatic`
 * law (kind `sailTack`). The helm steers with the rudder through the tiller
 * extension and drives the boom across. The staging is the motions package's
 * own aquatic closeout sail, rebuilt from the package entries.
 *
 * Inspect: the helm's left hand stays on the extension's handle while the
 * rudder turns, the boom crosses without passing through either sailor's
 * head, both sailors cross the boat over the tack with their feet on their
 * decks, and nobody pops at the tack's phase joins.
 */
export const sailing: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 10,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const dinghy = AutoMovieArchetypeDinghy.create({ id: "dinghy" });
      const helm: AverageMan.IPerformer = AverageMan.prepare("helm");
      const crew: AverageMan.IPerformer = AverageMan.prepare("crew");
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-sailing",
          laws: [AutoMovieMotionHumanSwim.aquatic],
          performers: [
            {
              subject: "helm",
              body: helm.motion,
              at: site(dinghy.affordances, "helmDeck"),
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
            {
              subject: "crew",
              body: crew.motion,
              at: site(dinghy.affordances, "crewDeck"),
              yaw: 0,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          props: [
            AutoMovieMotionHumanObject.prop(
              "dinghy",
              dinghy,
              { at: { x: 0, y: 0, z: 0 }, yaw: 0 },
              // The dinghy glides along +Z at 1.2 m/s through the tack.
              (seconds: number): IAutoMovieRigidTransform => ({
                position: { x: 0, y: 0, z: 1.2 * Math.max(0, seconds) },
                rotation: AutoMovieEngineQuaternion.identity(),
              }),
            ),
          ],
          composition: {
            type: "parallel",
            parts: [
              AutoMovieMotionHumanChain.subject("helm").registered(
                "aquatic",
                {
                  kind: "sailTack",
                  role: "helm",
                  support: "dinghy",
                  // The extension's own handle; `tillerEnd` is the joint it
                  // swings on.
                  leftGrip: "tiller",
                  boom: "boom",
                  rudder: "rudder",
                  water: 0,
                },
                "helm/tack",
              ).node,
              AutoMovieMotionHumanChain.subject("crew").registered(
                "aquatic",
                { kind: "sailTack", role: "crew", support: "dinghy", water: 0 },
                "crew/tack",
              ).node,
            ],
          },
        }),
        people: [
          { performer: helm, color: 0x1f4fa8 },
          { performer: crew, color: 0xb03a2e },
        ],
        props: [
          {
            subject: "dinghy",
            model: dinghy,
            articulate: (
              state: Readonly<Record<string, number>>,
            ): IAutoMovieModel =>
              // The performance reports travels by the dinghy's own
              // articulation ids.
              dinghy.articulate(
                state as Parameters<typeof dinghy.articulate>[0],
              ),
          },
        ],
        ground: { kind: "water", y: 0 },
        // Off the quarter and above, riding with the dinghy, so the boom's
        // swing over the heads and the rudder both show.
        camera: {
          position: { x: -5.2, y: 3.2, z: -4.4 },
          target: { x: 0, y: 1.2, z: 0.6 },
          fov: 50,
          follow: "dinghy",
        },
        focus: ["helm", "crew", "dinghy"],
      };
    },
  });

/* A model's named site in its own space: a deck on a hull at the origin. */
function site(
  affordances: readonly IAutoMovieAffordance[],
  id: string,
): IAutoMovieVector3 {
  return affordances.find(
    (affordance: IAutoMovieAffordance): boolean => affordance.id === id,
  )!.frame.translation;
}
