import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieModel,
  IAutoMovieRigidTransform,
  IAutoMovieTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import type {
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import {
  AutoMovieRenderHumanPolygon,
  AutoMovieRenderSceneLayout,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderModelObject,
} from "@automovie/render";
import * as THREE from "three";

import type { AverageMan } from "../../entities/cast/average-man/AverageMan";

/**
 * The film of one check: its stage prepared once per mount, drawn under a
 * fixed camera or one riding with a prop, with every read a pure function of
 * the film second.
 *
 * Not a delivered film itself: each check film in this folder calls it with
 * its own stage. The performers are drawn as the polygon man, the props the
 * performance moves from `performance.prop`, the set pieces where the stage
 * puts them, and anything else through the stage's own `draw`. The shipped
 * motion verdicts read the performance as the film's inspection source.
 *
 * @param props The film's length, rate and stage.
 * @returns The film.
 */
export function checkFilm(
  props: checkFilm.IProps,
): IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> {
  return {
    durationSeconds: props.durationSeconds,
    fps: props.fps,
    create: async (
      progress?: (message: string) => void,
    ): Promise<
      IAutoMovieRenderFilmProduction<AutoMovieMotionHumanVerdicts.ISource>
    > => {
      const started: number = performance.now();
      const stage: checkFilm.IStage = props.stage();
      const take: AutoMovieMotionHumanPerformance = stage.performance;
      progress?.(
        `planned the check in ${(performance.now() - started).toFixed(0)} ms, ${take.duration.toFixed(2)} s of motion`,
      );

      const scene: THREE.Scene = new THREE.Scene();
      scene.background = new THREE.Color(0x2b2f36);
      // A neutral sky-to-ground fill and one key from above and behind the
      // camera, so contacts read in shading on every check alike.
      scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x5b5348, 1.4));
      const key: THREE.DirectionalLight = new THREE.DirectionalLight(
        0xffffff,
        1.5,
      );
      key.position.set(4, 9, 6);
      scene.add(key, key.target);

      for (const piece of stage.sets ?? []) {
        const built: IAutoMovieRenderModelObject =
          AutoMovieRenderSceneLayout.buildModel(piece.model);
        built.object.name = piece.name;
        place(built.object, piece.transform);
        if (piece.scale !== undefined)
          if (typeof piece.scale === "number")
            built.object.scale.setScalar(piece.scale);
          else built.object.scale.set(piece.scale.x, piece.scale.y, piece.scale.z);
        scene.add(built.object);
      }
      if (stage.ground !== undefined) {
        // A wide plane at the ground's height: water as a translucent blue
        // sheet, so what lies below the surface stays visible, a floor as
        // matte grey.
        const plane: THREE.Mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(80, 80),
          stage.ground.kind === "water"
            ? new THREE.MeshStandardMaterial({
                color: 0x2f6f9f,
                transparent: true,
                opacity: 0.45,
                side: THREE.DoubleSide,
                depthWrite: false,
              })
            : new THREE.MeshStandardMaterial({ color: 0x8a8a84 }),
        );
        plane.name = stage.ground.kind;
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = stage.ground.y;
        scene.add(plane);
      }
      const moved: {
        prop: checkFilm.IProp;
        built: IAutoMovieRenderModelObject;
      }[] = (stage.props ?? []).map((prop: checkFilm.IProp) => {
        const built: IAutoMovieRenderModelObject =
          AutoMovieRenderSceneLayout.buildModel(prop.model);
        built.object.name = prop.subject;
        scene.add(built.object);
        return { prop, built };
      });
      const people = stage.people.map((person: checkFilm.IPerson) => {
        const display: IAutoMovieHumanCanonicalBody.IDisplay =
          AutoMovieHumanCanonicalBody.prepareDisplay(person.performer.canonical);
        const drawing: AutoMovieRenderHumanPolygon.IDrawing =
          AutoMovieRenderHumanPolygon.build(
            AutoMovieHumanCanonicalBody.display(person.performer.canonical),
            {
              profile: person.performer.canonical.profile,
              partColors: kit(person.color),
            },
          );
        const root: THREE.Group = new THREE.Group();
        root.name = person.performer.subject;
        root.matrixAutoUpdate = false;
        root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
        root.add(drawing.object);
        scene.add(root);
        return { subject: person.performer.subject, display, drawing, root };
      });
      const extra: checkFilm.IDrawn | undefined = stage.draw?.(scene);

      const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(
        stage.camera.fov,
        16 / 9,
        0.1,
        200,
      );
      camera.position.set(
        stage.camera.position.x,
        stage.camera.position.y,
        stage.camera.position.z,
      );
      camera.lookAt(
        stage.camera.target.x,
        stage.camera.target.y,
        stage.camera.target.z,
      );
      camera.updateProjectionMatrix();

      const end: number = take.duration;
      const named = (path: string): THREE.Object3D | undefined =>
        scene.getObjectByName(path);
      return {
        scene,
        camera,
        humanPerformance: () => ({
          performance: take,
          paths: Object.fromEntries(
            people.map((person) => [person.subject, person.subject]),
          ),
        }),
        // A capture's focused views keep every subject the check is about.
        inspectionCamera: () => ({
          targets: stage.focus.flatMap((path: string) => {
            const target: THREE.Object3D | undefined = named(path);
            return target === undefined ? [] : [{ path, target }];
          }),
        }),
        seek: (seconds: number): void => {
          const t: number = Math.min(Math.max(seconds, 0), end);
          for (const person of people)
            person.drawing.setPose({
              posed: person.display.posed(take.pose(person.subject, t)),
            });
          for (const { prop, built } of moved) {
            place(built.object, take.prop(prop.subject, t));
            // An articulated prop's parts take the travels the performance
            // has moved them by at this second.
            const posed: IAutoMovieModel | undefined = prop.articulate?.(
              take.state(prop.subject, t),
            );
            for (const part of posed?.parts ?? []) {
              const object: THREE.Object3D | undefined = built.parts.get(
                part.id,
              );
              if (object !== undefined && part.transform !== null)
                pose(object, part.transform);
            }
          }
          extra?.seek(t);
          if (stage.camera.follow !== undefined) {
            // The camera rides along with the followed prop, keeping its
            // offset and aim relative to it.
            const at: IAutoMovieVector3 = take.prop(stage.camera.follow, t)
              .position;
            camera.position.set(
              at.x + stage.camera.position.x,
              at.y + stage.camera.position.y,
              at.z + stage.camera.position.z,
            );
            camera.lookAt(
              at.x + stage.camera.target.x,
              at.y + stage.camera.target.y,
              at.z + stage.camera.target.z,
            );
          }
          scene.updateMatrixWorld(true);
        },
        dispose: (): void => {
          for (const person of people) person.drawing.dispose();
          extra?.dispose?.();
          scene.clear();
        },
      };
    },
  };
}

export namespace checkFilm {
  /** What a check film is made of. */
  export interface IProps {
    /** Running time, seconds; a whole number of frames at `fps`. */
    durationSeconds: number;

    /** Frames per second. */
    fps: number;

    /** Prepares the check's stage, once per mount. */
    stage: () => IStage;
  }

  /** One check's staged performance and what is drawn around it. */
  export interface IStage {
    /** The performance the check plays. */
    performance: AutoMovieMotionHumanPerformance;

    /** The performers, drawn as the polygon man. */
    people: readonly IPerson[];

    /** Rigid props the performance moves, placed by `performance.prop`. */
    props?: readonly IProp[];

    /** Fixed set pieces. */
    sets?: readonly ISet[];

    /** Anything else the check draws and moves itself, such as an entity. */
    draw?: (scene: THREE.Scene) => IDrawn;

    /** A ground plane: still water or a floor at a height, world metres. */
    ground?: { kind: "water" | "floor"; y: number };

    /** The fixed camera. */
    camera: ICamera;

    /**
     * The scene object names a focused capture view keeps in frame: a
     * performer's subject, a prop's subject or a set piece's name.
     */
    focus: readonly string[];
  }

  /** A performer and the colour of their kit. */
  export interface IPerson {
    /** The prepared performer. */
    performer: AverageMan.IPerformer;

    /** Kit colour on the trunk and thighs, 24-bit RGB. */
    color: number;
  }

  /** A rigid prop the performance moves. */
  export interface IProp {
    /** The prop's subject in the performance. */
    subject: string;

    /** Its model. */
    model: IAutoMovieModel;

    /**
     * The model with its articulations at stated travels, for a prop whose
     * parts move (a boom, a rudder); a rigid prop leaves it out.
     */
    articulate?: (state: Readonly<Record<string, number>>) => IAutoMovieModel;
  }

  /** A fixed set piece. */
  export interface ISet {
    /** The scene object name, for focus. */
    name: string;

    /** Its model. */
    model: IAutoMovieModel;

    /** Where it stands, world metres. */
    transform: IAutoMovieRigidTransform;

    /** Its scale, uniform or per axis; 1 when absent. */
    scale?: number | IAutoMovieVector3;
  }

  /** A check's own drawing, moved by the film second. */
  export interface IDrawn {
    /** Pose the drawing at a film second. */
    seek: (seconds: number) => void;

    /** Release what the drawing owns. */
    dispose?: () => void;
  }

  /** A fixed camera, or one riding along with a prop. */
  export interface ICamera {
    /**
     * Where it stands, world metres; offset from the followed prop's
     * position when `follow` is given.
     */
    position: IAutoMovieVector3;

    /**
     * The point it looks at, world metres; offset from the followed prop's
     * position when `follow` is given.
     */
    target: IAutoMovieVector3;

    /** The subject of a moving prop the camera rides along with. */
    follow?: string;

    /** Vertical field of view, degrees. */
    fov: number;
  }
}

/* Kit colour on the trunk and thigh bones, so performers tell apart. */
function kit(color: number): Readonly<Record<string, number>> {
  return Object.fromEntries(
    ["hips", "spine", "chest", "upperChest", "leftUpperLeg", "rightUpperLeg"].map(
      (bone: string): [string, number] => [bone, color],
    ),
  );
}

/* Set a part's local frame from its model transform. */
function pose(object: THREE.Object3D, frame: IAutoMovieTransform): void {
  object.position.set(
    frame.translation.x,
    frame.translation.y,
    frame.translation.z,
  );
  object.quaternion.set(
    frame.rotation.x,
    frame.rotation.y,
    frame.rotation.z,
    frame.rotation.w,
  );
}

/* Set an object's frame from a rigid transform. */
function place(object: THREE.Object3D, frame: IAutoMovieRigidTransform): void {
  object.position.set(frame.position.x, frame.position.y, frame.position.z);
  object.quaternion.set(
    frame.rotation.x,
    frame.rotation.y,
    frame.rotation.z,
    frame.rotation.w,
  );
}
