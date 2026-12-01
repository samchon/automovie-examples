import { AutoMovieArchetypeEnvironment } from "@automovie/archetypes/environments";
import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineSequence,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import type {
  IAutoMovieAffordance,
  IAutoMovieEnvironment,
  IAutoMovieModel,
  IAutoMovieMotionHumanObject,
  IAutoMovieQuaternion,
  IAutoMovieStageSetPiece,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanChain,
  AutoMovieMotionHumanObject,
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanRide,
  type AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { AverageMan } from "../../entities/cast/average-man/AverageMan";
import { checkFilm } from "./checkFilm";

/* The station's floor above the terrain's origin, metres. */
const GRADE: number = 1.3;

/* The hall's width and depth, metres. */
const HALL: number = 6;

/* The door's authored swing: 90 degrees open from 0.65 s to 6.65 s. */
const SWING = { from: 0.65, to: 6.65, degrees: 90 } as const;

/* The entry door's node in the built environment. */
const DOOR: string = "hill/station/ground/entry";

/**
 * The hill door: a station stands on a cut pad in sloped terrain, and its
 * right-hinged entry door swings 90 degrees open on its authored clock while
 * the opener, standing on the graded sill's pull side, takes its `pull` plate
 * and follows it open (`AutoMovieMotionHumanRide.travelLeaf.openDoor`). The
 * staging is the door of the checkout's `hillsideStop` environment example,
 * rebuilt from the package entries.
 *
 * Inspect: the opener's hand reaches the plate before the leaf moves, stays on
 * the plate as it swings, with no lag or pass through the leaf, the body does
 * not pass into the leaf or the frame, the feet stay on the graded floor, and
 * the hand leaves the plate cleanly at the end.
 */
export const hillDoor: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  checkFilm({
    durationSeconds: 8,
    fps: 30,
    stage: (): checkFilm.IStage => {
      const opener: AverageMan.IPerformer = AverageMan.prepare("opener");
      const environment: IAutoMovieEnvironment = hill();
      const door: IAutoMovieModel = environment.runtime.props.find(
        (prop) => prop.node === DOOR,
      )!.model;
      const leaf: IAutoMovieStageSetPiece = environment.stage.set.find(
        (piece: IAutoMovieStageSetPiece): boolean => piece.node === DOOR,
      )!;
      // The leaf turns as the environment's authored clip turns it.
      const doorAt = (time: number): IAutoMovieMotionHumanObject.Placement => {
        const value: readonly number[] | undefined =
          AutoMovieEngineSequence.sampleClipSequence(
            environment.runtime.objectMotions,
            time,
          ).get(`node:${DOOR}:rotation`)?.value;
        const rotation: IAutoMovieQuaternion =
          value === undefined
            ? leaf.rotation!
            : { x: value[0]!, y: value[1]!, z: value[2]!, w: value[3]! };
        return { position: leaf.position, rotation, fixed: true };
      };
      // The opener stands on the pull side, 0.31 m inboard of the plate and
      // 0.38 m back from the leaf, facing it: a right-hinged leaf's frame runs
      // toward the latch, a half turn about +Y from the door's own frame,
      // where +Z is the pull side.
      const pull: IAutoMovieAffordance = door.affordances!.find(
        (affordance: IAutoMovieAffordance): boolean => affordance.id === "pull",
      )!;
      const frame: IAutoMovieQuaternion = AutoMovieEngineQuaternion.multiply(
        leaf.rotation!,
        AutoMovieEngineQuaternion.fromAxisAngle({ x: 0, y: 1, z: 0 }, 180),
      );
      const stand: IAutoMovieVector3 = AutoMovieEngineVector3.add(
        leaf.position,
        AutoMovieEngineQuaternion.rotateVector(frame, {
          x: -pull.frame.translation.x - 0.31,
          y: 0,
          z: 0.38,
        }),
      );
      const forward: IAutoMovieVector3 = AutoMovieEngineQuaternion.rotateVector(
        frame,
        { x: 0, y: 0, z: -1 },
      );
      const models: ReadonlyMap<string, IAutoMovieModel> = new Map(
        environment.runtime.models.map(
          (model: IAutoMovieModel): [string, IAutoMovieModel] => [model.id, model],
        ),
      );
      return {
        performance: new AutoMovieMotionHumanPerformance({
          seed: "sdk-checks-hill-door",
          laws: [AutoMovieMotionHumanRide.travelLeaf.openDoor],
          props: [AutoMovieMotionHumanObject.prop(DOOR, door, doorAt(0), doorAt)],
          performers: [
            {
              subject: "opener",
              body: opener.motion,
              at: { ...stand, y: GRADE },
              yaw: (Math.atan2(forward.x, forward.z) * 180) / Math.PI,
              proficiency: { type: "level", level: "trained" },
            },
          ],
          composition: AutoMovieMotionHumanChain.subject("opener").registered(
            "openDoor",
            { door: DOOR, handle: "pull", duration: SWING.to + 0.2 },
            "open",
          ).node,
        }),
        people: [{ performer: opener, color: 0x1f4fa8 }],
        props: [{ subject: DOOR, model: door }],
        // Every built piece but the door, which the performance moves.
        sets: environment.stage.set
          .filter((piece: IAutoMovieStageSetPiece): boolean => piece.node !== DOOR)
          .flatMap((piece: IAutoMovieStageSetPiece) => {
            const model: IAutoMovieModel | undefined = models.get(piece.model);
            return model === undefined
              ? []
              : [
                  {
                    name: piece.node,
                    model,
                    ...(piece.scale === undefined ? {} : { scale: piece.scale }),
                    transform: {
                      position: piece.position,
                      rotation:
                        piece.rotation ??
                        AutoMovieEngineQuaternion.fromAxisAngle(
                          { x: 0, y: 1, z: 0 },
                          piece.facingDeg ?? 0,
                        ),
                    },
                  },
                ];
          }),
        // From the approach, off the hinge side, so the hand on the plate and
        // the leaf's swing past the body both show.
        camera: {
          position: AutoMovieEngineVector3.add(leaf.position, {
            x: 2.8,
            y: 1.6,
            z: -3.4,
          }),
          target: AutoMovieEngineVector3.add(leaf.position, {
            x: 0,
            y: 1.0,
            z: 0,
          }),
          fov: 45,
        },
        focus: ["opener", DOOR],
      };
    },
  });

/*
 * The hill: a 30 by 24 m terrain rising 0.1 m per metre along +X, with a pad
 * cut for the station and a path up to its entry, and the station's hall on
 * the pad at `GRADE`, its entry a right-hinged door that swings on `SWING`.
 */
function hill(): IAutoMovieEnvironment {
  return AutoMovieArchetypeEnvironment.create({
    id: "hill",
    seed: 1037,
    items: {
      terrain: {
        at: { x: -10, y: 0, z: -10 },
        use: AutoMovieArchetypeEnvironment.terrain({
          size: { width: 30, depth: 24 },
          relief: { kind: "plane", slope: { risePerX: 0.1, risePerZ: 0 } },
          pads: {
            station: {
              at: "station",
              outline: [
                { x: 0, z: 0 },
                { x: HALL, z: 0 },
                { x: HALL, z: HALL },
                { x: 0, z: HALL },
              ],
              cut: true,
              height: { anchor: "station/ground/entry" },
            },
          },
          paths: {
            approach: {
              width: 2.4,
              points: [{ x: 13, z: 7 }, { anchor: "station/ground/entry" }],
            },
          },
        }),
      },
      station: {
        at: { x: 0, y: GRADE, z: 0 },
        use: AutoMovieArchetypeEnvironment.building({
          type: "levels",
          wallThickness: 0.15,
          levels: [
            {
              id: "ground",
              rooms: {
                hall: {
                  type: "rectangle",
                  value: { x: 0, z: 0, width: HALL, depth: HALL },
                },
              },
              openings: [
                {
                  id: "entry",
                  kind: "door",
                  between: { from: "hall", to: null },
                  edge: { from: { x: 0, z: 0 }, to: { x: HALL, z: 0 } },
                  door: { hinge: "right", hardware: "plate" },
                  swing: SWING,
                },
              ],
            },
          ],
        }),
      },
    },
  });
}
