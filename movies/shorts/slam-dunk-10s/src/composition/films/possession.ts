import {
  AutoMovieEngineQuaternion,
  AutoMovieEngineVector3,
} from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  AutoMovieHumanSide,
  IAutoMovieHumanCanonicalBody,
  IAutoMovieMotionHumanBallPlay,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import type {
  AutoMovieMotionHumanPerformance,
  AutoMovieMotionHumanVerdicts,
} from "@automovie/motions";
import {
  AutoMovieRenderHumanPolygon,
  AutoMovieRenderInspection,
  AutoMovieRenderSceneLayout,
  type IAutoMovieRenderFilm,
  type IAutoMovieRenderFilmProduction,
  type IAutoMovieRenderModelObject,
  type IAutoMovieRenderSelectPlacedChecksCustody,
  type IAutoMovieRenderSelectPlacedChecksGrip,
} from "@automovie/render";
import * as THREE from "three";

import { BroadcastCamera } from "../../entities/cameras/broadcast/BroadcastCamera";
import type { Players } from "../../entities/cast/players/Players";
import { Ball } from "../../entities/props/ball/Ball";
import { HalfCourt } from "../../entities/sets/half-court/HalfCourt";
import { possessionScene } from "../scenes/possession/010-possession/possessionScene";

/* The delivery profile: 10 s at 30 fps. */
const DURATION: number = 10;
const FPS: number = 30;

/*
 * The staging the film plays. The commission's is `commissioned`; the film
 * plays `interim` only while the installed SDK refuses the chest pass in
 * stride, the catch in stride or the dunk (basketball issue #4276), so the
 * rest of the film can be staged and judged.
 */
const STAGING: possessionScene.Staging = "interim";

/**
 * The 10-second film of [the possession](../../../docs/body/screenplay/possession/010-possession.md)
 * under the broadcast camera, at the delivery profile's 1280 x 720 and 30 fps
 * ([project](../../../PROJECT.md#the-delivery-profile)).
 *
 * The performance and every drawing are prepared once per mount; `seek` reads
 * each player's pose, the ball's frame and the solved camera at the film
 * second, the performance's own clock, so seeks in any order draw the same
 * frame.
 */
export const possession: IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource> =
  {
    durationSeconds: DURATION,
    fps: FPS,
    create: async (
      progress?: (message: string) => void,
    ): Promise<
      IAutoMovieRenderFilmProduction<AutoMovieMotionHumanVerdicts.ISource>
    > => {
      const started: number = performance.now();
      const staged: possessionScene.IStaged = possessionScene(STAGING);
      const take: AutoMovieMotionHumanPerformance = staged.performance;
      progress?.(
        `planned the possession in ${(performance.now() - started).toFixed(0)} ms`,
      );

      const three: THREE.Scene = new THREE.Scene();
      three.background = new THREE.Color(0x2b2f36);
      // Even overhead gym light: a sky-to-floor fill and a key from above
      // the basket end.
      three.add(new THREE.HemisphereLight(0xf4f1ea, 0x6b4f33, 1.5));
      const key: THREE.DirectionalLight = new THREE.DirectionalLight(
        0xffffff,
        1.6,
      );
      key.position.set(-3, 12, 6);
      three.add(key, key.target);
      three.add(HalfCourt.draw());

      const hoop: IAutoMovieRenderModelObject =
        AutoMovieRenderSceneLayout.buildModel(HalfCourt.hoop());
      three.add(hoop.object);
      const ball: IAutoMovieRenderModelObject =
        AutoMovieRenderSceneLayout.buildModel(Ball.model());
      three.add(ball.object);

      const people = staged.players.map((player: Players.IPlayer) => {
        const display: IAutoMovieHumanCanonicalBody.IDisplay =
          AutoMovieHumanCanonicalBody.prepareDisplay(player.canonical);
        const drawing: AutoMovieRenderHumanPolygon.IDrawing =
          AutoMovieRenderHumanPolygon.build(
            AutoMovieHumanCanonicalBody.display(player.canonical),
            {
              profile: player.canonical.profile,
              partColors: uniform(
                player.subject.startsWith("blue") ? BLUE : WHITE,
              ),
            },
          );
        const root: THREE.Group = new THREE.Group();
        root.name = player.subject;
        root.matrixAutoUpdate = false;
        root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
        root.add(drawing.object);
        three.add(root);
        return { subject: player.subject, display, drawing, root };
      });

      // A grip socket on each drawn hand. The drawing hangs under the
      // Human-to-scene mirror, so a hand's own world matrix is reflected and
      // the render audit cannot read it as a rigid frame; the socket undoes
      // the mirror locally and moves rigidly with the drawn hand.
      const sockets: Map<string, THREE.Object3D> = new Map();
      for (const person of people)
        for (const side of SIDES) {
          const hand: THREE.Object3D | undefined = person.drawing.bones.get(
            `${side}Hand`,
          );
          if (hand === undefined)
            throw new Error(`${person.subject} has no drawn ${side}Hand`);
          const socket: THREE.Object3D = new THREE.Object3D();
          socket.name = `${person.subject}.${side}Grip`;
          socket.matrixAutoUpdate = false;
          socket.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
          hand.add(socket);
          sockets.set(`${person.subject}.${side}`, socket);
        }

      // The ball's holds, film-ordered: while one lasts the drawn ball rides
      // its holder's first hand, so the scene graph shows who has it.
      const holds: IAutoMovieMotionHumanBallPlay.IHold[] = take
        .play(Ball.SUBJECT)
        .events.filter(
          (event): event is IAutoMovieMotionHumanBallPlay.IHold =>
            event.kind === "hold",
        );
      const end: number = take.duration;
      const pose = (seconds: number): void => {
        const t: number = Math.min(Math.max(seconds, 0), end);
        for (const person of people)
          person.drawing.setPose({
            posed: person.display.posed(take.pose(person.subject, t)),
          });
        place(hoop.object, take.prop(HalfCourt.HOOP, t));
        three.updateMatrixWorld(true);
        const hold: IAutoMovieMotionHumanBallPlay.IHold | undefined =
          holds.find((each) => each.from <= t && t < each.to);
        attach(
          ball.object,
          hold === undefined
            ? three
            : sockets.get(`${hold.subject}.${hold.hands[0]!}`)!,
          take.prop(Ball.SUBJECT, t),
        );
      };
      const checks: IChecks = declareChecks(
        holds,
        people,
        sockets,
        ball.object,
        pose,
      );

      const beat: IBeats = beats(staged);
      const solved: BroadcastCamera.ISolved = solveCamera(staged, beat);
      const shown = (subject: string): THREE.Object3D =>
        people.find((person) => person.subject === subject)!.root;
      const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(
        BroadcastCamera.WIDEST,
        BroadcastCamera.ASPECT,
        0.1,
        120,
      );
      const mount: IAutoMovieVector3 = BroadcastCamera.MOUNT;
      camera.position.set(mount.x, mount.y, mount.z);

      return {
        scene: three,
        camera,
        humanPerformance: () => ({
          performance: take,
          paths: Object.fromEntries(
            staged.players.map((player) => [player.subject, player.subject]),
          ),
        }),
        // The delivery camera must show the passer, the ball and the
        // receiver from just before the release to just after the catch,
        // and the dunker, the ball and the hoop from the take-off to the
        // landing.
        inspectionCamera: (sample) => {
          const t: number = sample.time.filmSeconds;
          const targets: { path: string; target: THREE.Object3D }[] = [];
          if (t >= beat.release - 0.2 && t <= beat.caught + 0.3)
            targets.push(
              { path: "blue1", target: shown("blue1") },
              { path: "ball", target: ball.object },
              { path: "blue2", target: shown("blue2") },
            );
          if (
            beat.land !== undefined &&
            t >= beat.takeoff &&
            t <= beat.land + 0.3
          )
            targets.push(
              { path: "blue2", target: shown("blue2") },
              { path: "ball", target: ball.object },
              { path: "hoop", target: hoop.object },
            );
          return { targets };
        },
        // The ball's custody on every frame and each one-hand hold's grip,
        // as the render audit's required checks.
        inspectionChecks: (sample) =>
          AutoMovieRenderInspection.selectPlacedChecks({
            scene: three,
            time: sample.time,
            fps: FPS,
            custody: [checks.custody],
            grips: checks.grips,
          }),
        seek: (seconds: number): void => {
          pose(seconds);
          const view: BroadcastCamera.IFrame = solved.at(seconds);
          camera.fov = view.fov;
          camera.updateProjectionMatrix();
          camera.lookAt(view.target.x, view.target.y, view.target.z);
          three.updateMatrixWorld(true);
        },
        dispose: (): void => {
          for (const person of people) person.drawing.dispose();
          three.clear();
        },
      };
    },
  };

/* Jersey and shorts colours by team, on the trunk and thigh bones. */
const BLUE: number = 0x1f4fa8;
const WHITE: number = 0xeeeeee;
const KIT: readonly string[] = [
  "hips",
  "spine",
  "chest",
  "upperChest",
  "leftUpperLeg",
  "rightUpperLeg",
];
function uniform(color: number): Readonly<Record<string, number>> {
  return Object.fromEntries(KIT.map((bone: string) => [bone, color]));
}

/* The hands a grip socket is made for. */
const SIDES: readonly AutoMovieHumanSide[] = ["left", "right"];

/*
 * A held contact may slip at most 5 mm while it is shown held, the film
 * tolerance the motion laws verify against; it may turn at most 2 degrees
 * (provisional).
 */
const GRIP_SLIP: number = 0.005;
const GRIP_TURN: number = (2 * Math.PI) / 180;

/* The render audit's declared checks. */
interface IChecks {
  custody: IAutoMovieRenderSelectPlacedChecksCustody;
  grips: IAutoMovieRenderSelectPlacedChecksGrip[];
}

/*
 * Declare the ball's custody on every frame, from its played holds, and a
 * grip for each one-hand hold: the dribble's takes. A grip's expected frame
 * is the ball in the hand's socket where the hand took it, read from the
 * drawn scene posed at the hold's first instant, so the audit sees any slip
 * after the take. Two-hand holds keep custody; the public play does not say
 * when each hand of a two-hand hold closes.
 */
function declareChecks(
  holds: readonly IAutoMovieMotionHumanBallPlay.IHold[],
  people: readonly { subject: string; root: THREE.Object3D }[],
  sockets: ReadonlyMap<string, THREE.Object3D>,
  ball: THREE.Object3D,
  pose: (seconds: number) => void,
): IChecks {
  const schedule: IAutoMovieRenderSelectPlacedChecksCustody.IHolderChange[] =
    [];
  for (const hold of holds) {
    const last = schedule.at(-1);
    if (last === undefined && hold.from > 0)
      schedule.push({ from: 0, holder: null });
    if (last !== undefined && last.holder === null && last.from >= hold.from)
      schedule.pop();
    schedule.push({ from: hold.from, holder: hold.subject });
    if (Number.isFinite(hold.to)) schedule.push({ from: hold.to, holder: null });
  }
  const grips: IAutoMovieRenderSelectPlacedChecksGrip[] = holds
    .filter((hold) => hold.hands.length === 1)
    .map((hold, i) => {
      const side: AutoMovieHumanSide = hold.hands[0]!;
      const hand: THREE.Object3D = sockets.get(`${hold.subject}.${side}`)!;
      pose(hold.from + 1 / (2 * FPS));
      return {
        key: `grip-${i}`,
        required: true,
        path: `possession/${hold.subject}/${side}Grip/${i}`,
        paths: [hold.subject, "ball"],
        maxDistance: GRIP_SLIP,
        maxAngle: GRIP_TURN,
        windows: [
          {
            from: hold.from,
            to: Math.min(hold.to, DURATION),
            hand,
            prop: ball,
            expected: { type: "static", transform: local(hand, ball) },
          },
        ],
      };
    });
  return {
    custody: {
      key: "ball-custody",
      required: true,
      path: "possession/ball",
      paths: ["ball"],
      prop: ball,
      holders: Object.fromEntries(
        people.map((person) => [person.subject, person.root]),
      ),
      schedule,
    },
    grips,
  };
}

/* Put `object` under `parent` at a world frame; matrices are settled. */
function attach(
  object: THREE.Object3D,
  parent: THREE.Object3D,
  frame: IAutoMovieRigidTransform,
): void {
  if (object.parent !== parent) parent.add(object);
  const world: THREE.Matrix4 = new THREE.Matrix4().compose(
    new THREE.Vector3(frame.position.x, frame.position.y, frame.position.z),
    new THREE.Quaternion(
      frame.rotation.x,
      frame.rotation.y,
      frame.rotation.z,
      frame.rotation.w,
    ),
    new THREE.Vector3(1, 1, 1),
  );
  new THREE.Matrix4()
    .copy(parent.matrixWorld)
    .invert()
    .multiply(world)
    .decompose(object.position, object.quaternion, object.scale);
  object.updateMatrixWorld(true);
}

/* A drawn object's frame in another's, from their settled world matrices. */
function local(
  frame: THREE.Object3D,
  object: THREE.Object3D,
): IAutoMovieRigidTransform {
  const position: THREE.Vector3 = new THREE.Vector3();
  const rotation: THREE.Quaternion = new THREE.Quaternion();
  new THREE.Matrix4()
    .copy(frame.matrixWorld)
    .invert()
    .multiply(object.matrixWorld)
    .decompose(position, rotation, new THREE.Vector3());
  return {
    position: { x: position.x, y: position.y, z: position.z },
    rotation: { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w },
  };
}

function place(object: THREE.Object3D, frame: IAutoMovieRigidTransform): void {
  object.position.set(frame.position.x, frame.position.y, frame.position.z);
  object.quaternion.set(
    frame.rotation.x,
    frame.rotation.y,
    frame.rotation.z,
    frame.rotation.w,
  );
}

/*
 * The camera's requirement for each film frame, from the solved events:
 * until just before the pass it holds the three players and the ball; from
 * then to just after the catch, the passer, the ball and the receiver; then
 * the drive, the defender and the ring; and from the take-off on, the ring,
 * the dunker, the defender and the ball through the landing and the bounce.
 */
function solveCamera(
  staged: possessionScene.IStaged,
  beat: IBeats,
): BroadcastCamera.ISolved {
  const take: AutoMovieMotionHumanPerformance = staged.performance;
  const [handler, wing, defender] = staged.players.map(
    (player: Players.IPlayer) => player,
  ) as [Players.IPlayer, Players.IPlayer, Players.IPlayer];
  const { release, caught, takeoff } = beat;
  const ring: IAutoMovieVector3 = HalfCourt.ring();
  const shape = Ball.model()
    .shapes()
    .find((each) => each.kind === "sphere")!;
  function ballAt(t: number): IAutoMovieVector3 {
    const frame: IAutoMovieRigidTransform = take.prop(Ball.SUBJECT, t);
    return AutoMovieEngineVector3.add(
      frame.position,
      AutoMovieEngineQuaternion.rotateVector(
        frame.rotation,
        shape.transform.position,
      ),
    );
  }
  // A body is held by its head, raised 0.15 m for the crown, and both feet.
  function body(player: Players.IPlayer, t: number): IAutoMovieVector3[] {
    const bones = take.bones(player.subject, t);
    const head: IAutoMovieVector3 = bones.get("head")!.worldPosition;
    return [
      { ...head, y: head.y + 0.15 },
      bones.get("leftFoot")!.worldPosition,
      bones.get("rightFoot")!.worldPosition,
    ];
  }
  const fps: number = FPS;
  const frames: BroadcastCamera.IRequirement[] = [];
  for (let i: number = 0; i <= DURATION * fps; ++i) {
    const t: number = i / fps;
    const b: IAutoMovieVector3 = ballAt(t);
    if (t < release - 0.4)
      frames.push({
        centre: mid(b, root(wing, t)),
        hold: [b, ...body(handler, t), ...body(wing, t), ...body(defender, t)],
      });
    else if (t < caught + 0.4)
      frames.push({
        centre: mid(root(handler, t), root(wing, t)),
        hold: [b, ...body(handler, t), ...body(wing, t)],
      });
    else if (t < takeoff)
      frames.push({
        centre: mid(b, mid(root(wing, t), { ...ring, y: 1.2 })),
        hold: [b, ring, ...body(wing, t), ...body(defender, t)],
      });
    else
      frames.push({
        centre: mid({ ...ring, y: 2.0 }, b),
        hold: [b, ring, ...body(wing, t), ...body(defender, t)],
      });
  }
  return BroadcastCamera.solve(fps, frames);

  // A player's place on the floor, at chest height for the aim.
  function root(player: Players.IPlayer, t: number): IAutoMovieVector3 {
    const hips: IAutoMovieVector3 = take
      .bones(player.subject, t)
      .get("hips")!.worldPosition;
    return { x: hips.x, y: 1.1, z: hips.z };
  }
}

/* The possession's solved beats, performance seconds. */
interface IBeats {
  /** The chest pass's release. */
  release: number;

  /** The catch's contact. */
  caught: number;

  /** The dunk's take-off, or a second after the catch in the interim staging. */
  takeoff: number;

  /** The dunk's landing; absent in the interim staging. */
  land?: number;
}

/*
 * Read the beats from the played events: the pass releases at its `stroke`
 * and the catch closes at its `contact`.
 */
function beats(staged: possessionScene.IStaged): IBeats {
  const take: AutoMovieMotionHumanPerformance = staged.performance;
  const release: number = take.instant({ of: "pass", event: "stroke" });
  const caught: number = take.instant({ of: "catch", event: "contact" });
  if (staged.staging === "interim")
    return { release, caught, takeoff: caught + 1.0 };
  return {
    release,
    caught,
    takeoff: take.instant({ of: "dunk", event: "takeoff" }),
    land: take.instant({ of: "dunk", event: "land" }),
  };
}

function mid(a: IAutoMovieVector3, b: IAutoMovieVector3): IAutoMovieVector3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}
