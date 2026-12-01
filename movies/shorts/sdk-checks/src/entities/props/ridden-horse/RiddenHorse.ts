import {
  AutoMovieArchetypeCourse,
  AutoMovieArchetypeHorse,
  AutoMovieArchetypeQuadruped,
} from "@automovie/archetypes";
import { AutoMovieEngineQuaternion } from "@automovie/engine";
import type {
  IAutoMovieMotionHumanObject,
  IAutoMovieMotionHumanProp,
  IAutoMovieMotionHumanSeated,
  IAutoMovieRigidTransform,
  IAutoMovieTransform,
} from "@automovie/interface";
import { AutoMovieMotionHumanObject } from "@automovie/motions";
import {
  AutoMovieRenderSceneLayout,
  type IAutoMovieRenderModelObject,
} from "@automovie/render";
import type * as THREE from "three";

import type { checkFilm } from "../../../composition/films/checkFilm";

/**
 * The stock saddled horse (`AutoMovieArchetypeHorse.create({}, 1)`) as a
 * performance prop: parked at the origin facing +Z until its course starts,
 * then moved along it by its own ride
 * (`AutoMovieArchetypeQuadruped.ride`). The performance reads its placement,
 * its contacts (saddle seat, stirrups, reins) and its posed model from the
 * same ride, so a rider's contacts follow the moving tack.
 */
export class RiddenHorse {
  /**
   * The horse, parked or ridden on a timed course.
   *
   * @param subject The prop's subject in the performance.
   * @param course Timed waypoints of the horse's root, seconds from the
   *   course's start and floor metres; parked throughout when absent.
   * @param start Film second the course starts; parked before it.
   * @returns The prepared horse.
   */
  public static prepare(
    subject: string,
    course?: readonly { seconds: number; x: number; z: number }[],
    start: number = 0,
  ): RiddenHorse.IHorse {
    const horse = AutoMovieArchetypeHorse.create({}, 1);
    const ride =
      course === undefined
        ? undefined
        : AutoMovieArchetypeQuadruped.ride(
            horse,
            AutoMovieArchetypeCourse.timed(subject, course),
          );
    const local = (seconds: number): number =>
      Math.max(0, seconds - start);
    const parked: IAutoMovieRigidTransform = {
      position: { x: 0, y: 0, z: 0 },
      rotation: AutoMovieEngineQuaternion.identity(),
    };
    const placement = (seconds: number): IAutoMovieRigidTransform => {
      if (ride === undefined) return parked;
      const at: IAutoMovieTransform = ride.at(local(seconds)).placement;
      return { position: at.translation, rotation: at.rotation };
    };
    const prop: IAutoMovieMotionHumanProp = AutoMovieMotionHumanObject.prop(
      subject,
      horse,
      parked,
      ride === undefined ? undefined : placement,
      ride === undefined
        ? undefined
        : (id: string, seconds: number): IAutoMovieTransform =>
            ride.frame(
              id as Parameters<typeof ride.frame>[0],
              local(seconds),
            ),
      undefined,
      ride === undefined
        ? undefined
        : (seconds: number): IAutoMovieMotionHumanObject.IModel =>
            ride.at(local(seconds)).archetype,
    );
    return {
      subject,
      prop,
      // The saddle's seat, read on the moving horse.
      seat: AutoMovieMotionHumanObject.seat(horse, parked, "seat", subject),
      duration: ride?.duration ?? 0,
      instants: (ride?.instants ?? []).map((instant) => ({
        label: instant.label,
        seconds: start + instant.seconds,
      })),
      draw: (scene: THREE.Scene): checkFilm.IDrawn => {
        const built: IAutoMovieRenderModelObject =
          AutoMovieRenderSceneLayout.buildModel(horse);
        built.object.name = subject;
        scene.add(built.object);
        return {
          seek: (seconds: number): void => {
            const at: IAutoMovieRigidTransform = placement(seconds);
            built.object.position.set(at.position.x, at.position.y, at.position.z);
            built.object.quaternion.set(
              at.rotation.x,
              at.rotation.y,
              at.rotation.z,
              at.rotation.w,
            );
            if (ride === undefined) return;
            // The legs, neck and tail as the ride poses them at this second.
            for (const part of ride.at(local(seconds)).archetype.parts) {
              const object: THREE.Object3D | undefined = built.parts.get(
                part.id,
              );
              if (object === undefined || part.transform === null) continue;
              object.position.set(
                part.transform.translation.x,
                part.transform.translation.y,
                part.transform.translation.z,
              );
              object.quaternion.set(
                part.transform.rotation.x,
                part.transform.rotation.y,
                part.transform.rotation.z,
                part.transform.rotation.w,
              );
            }
          },
        };
      },
    };
  }
}

export declare namespace RiddenHorse {
  /** A prepared horse. */
  export interface IHorse {
    /** The prop's subject in the performance. */
    subject: string;

    /** The prop the performance places and reads. */
    prop: IAutoMovieMotionHumanProp;

    /** The saddle's seat, following the moving horse. */
    seat: IAutoMovieMotionHumanSeated.ISeat;

    /** The course's length, seconds; 0 when parked. */
    duration: number;

    /** The ride's named instants (footfalls, diagonals, gait marks), film seconds. */
    instants: readonly { label: string; seconds: number }[];

    /** Draws the horse and poses it at each film second. */
    draw: (scene: THREE.Scene) => checkFilm.IDrawn;
  }
}
