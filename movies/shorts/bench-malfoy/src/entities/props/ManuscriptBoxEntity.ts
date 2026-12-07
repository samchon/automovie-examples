import { AutoMovieArchetypeFrame } from "@automovie/archetypes";
import { AutoMovieEngineQuaternion, AutoMovieEngineVector3 } from "@automovie/engine";
import type {
  IAutoMovieAffordance,
  IAutoMovieMotionHumanProp,
  IAutoMoviePhysicalShape,
  IAutoMovieVector3,
} from "@automovie/interface";
import * as THREE from "three";

/**
 * Owned Three.js handle for the articulated archival manuscript box display.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Exposes the root `THREE.Group`, degree-valued lid angle setter (`[0, 120]`) and GPU resource disposer.
 * @evidence contracts/development/design.md#principled-representation Encapsulates lid pivot mutation behind `setLidOpenDegrees` and ties resource ownership to `dispose`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the root group, lid control and disposer required by film rendering.
 * @evidence contracts/development/entities.md#settings-realization Supports the open-to-closed lid transition of `docs/body/brief/props/alchemical-manuscript.md#handoff`.
 * @evidence contracts/development/entities.md#object-shape Keeps the group reference readonly while isolating Three.js display state from the immutable entity.
 * @evidence contracts/development/entities.md#controls-and-source Preserves the hinge pivot and disposal contract across all shots.
 */
export interface IManuscriptBoxDisplay {
  /** Root group placed in scene space or reparented under a holder socket. */
  readonly group: THREE.Group;

  /**
   * Set the clamshell lid opening angle in degrees (`0` closed flat, `105`
   * resting open toward `-X`).
   */
  setLidOpenDegrees(degrees: number): void;

  /** Dispose all geometries and materials owned by this display mount. */
  dispose(): void;
}

/**
 * Custom grey cloth-covered archival clamshell box holding Draco Malfoy's
 * repaired brown leather alchemical manuscript.
 *
 * No installed archetype combines a flat archival manuscript clamshell box
 * with a hinged lid and side finger-grip notches, so this entity builds a
 * coarse model with exact grasp affordances, rigid colliders and a hinged lid
 * for both `@automovie/motions` and Three.js display.
 *
 * @evidence docs/body/brief/props/alchemical-manuscript.md Realizes Draco's worn brown leather alchemical manuscript with repaired spine and circular-triangular emblem lying horizontally inside a grey cloth archival box with side finger-grip notches, paper top label and hinged lid.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the box dimensions in metres, mass in kilograms, side-grip affordance ids (`eastHandle`, `westHandle`), lid hinge degrees and caller disposal.
 * @evidence contracts/development/design.md#principled-representation Keeps dimensions, mass, affordances and colliders immutable on the entity and isolates Three.js display allocation to `createDisplay`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the motion-prop factory, handle affordance names and articulated display handle required by the library scene and film.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/props/alchemical-manuscript.md#condition` and `#handoff`: flat single-volume archival box (`0.34 x 0.072 x 0.26 m`, `1.6 kg`), grey cloth exterior, side grip notches, hinged lid open at start, and worn brown leather manuscript inside.
 * @evidence contracts/development/entities.md#object-shape Immutable entity constructed from the prop brief with readonly geometry constants and no imports from cast or set entities.
 * @evidence contracts/development/entities.md#controls-and-source Shares identical box dimensions, handle offsets and hinge axis across motion colliders, affordances and the Three.js display mesh.
 */
export class ManuscriptBoxEntity {
  /** Stable scene and performance subject identifier. */
  public readonly subject: string = "manuscript-box";

  /** Outer width along local X in metres (fits one person's two-handed carry). */
  public readonly width: number = 0.34;

  /** Outer closed height along local Y in metres. */
  public readonly height: number = 0.072;

  /** Outer depth along local Z in metres. */
  public readonly depth: number = 0.26;

  /** Combined box and leather manuscript mass in kilograms. */
  public readonly mass: number = 1.6;

  /** Two-hand side grip on `+X` facing `+Z` (Rowan's left hand). */
  public readonly rowanLeftHandleId: string = "rowanLeftHandle";

  /** Two-hand side grip on `-X` facing `+Z` (Rowan's right hand). */
  public readonly rowanRightHandleId: string = "rowanRightHandle";

  /** Two-hand side grip on `-X` facing `-Z` (Draco's left hand). */
  public readonly dracoLeftHandleId: string = "dracoLeftHandle";

  /** Two-hand side grip on `+X` facing `-Z` (Draco's right hand). */
  public readonly dracoRightHandleId: string = "dracoRightHandle";

  /** Opening lid angle in degrees at film start (`#s01-b01`). */
  public readonly openingLidDegrees: number = 105;

  /**
   * Build the motion-engine prop record at its initial world resting placement.
   *
   * @param at World position of the box bottom centre in metres.
   * @param yaw World heading about +Y in degrees (`0` aligns local +X to world +X).
   * @returns Immutable `IAutoMovieMotionHumanProp` with side handles and colliders.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Places the prop origin at the bottom centre (`y = 0` in local space) and returns exact affordances and colliders for `@automovie/motions`.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieArchetypeFrame.facing` with outward handle normals (`+X` / `-X`) and `+Z` wrapped bar axes matching `AutoMovieArchetypeBox`'s grip convention.
   * @evidence contracts/development/implementation.md#efficient-algorithms Builds four small static records in O(1) with no dynamic allocation per frame.
   * @evidence contracts/development/entities.md#settings-realization Places side grip notches midway up the box sides so both conservator and owner can lift the box horizontally with two hands (`docs/body/brief/props/alchemical-manuscript.md#handoff`).
   * @evidence contracts/development/entities.md#object-shape Returns pure data with no scene mutation.
   * @evidence contracts/development/entities.md#controls-and-source Uses the same width, height and depth constants as `createDisplay`.
   */
  public toMotionProp(
    at: IAutoMovieVector3,
    yaw: number = 0,
  ): IAutoMovieMotionHumanProp {
    const halfW: number = this.width / 2;
    const halfD: number = this.depth / 2;
    const midY: number = this.height / 2;

    const affordances: IAutoMovieAffordance[] = [
      {
        id: this.rowanLeftHandleId,
        kind: "handle",
        symmetry: "none",
        grip: "two-hand",
        aperture: 0.024,
        length: this.depth,
        extent: null,
        frame: AutoMovieArchetypeFrame.facing(
          AutoMovieEngineVector3.create(halfW, midY, 0),
          AutoMovieEngineVector3.create(1, 0, 0),
          AutoMovieEngineVector3.create(0, 0, 1),
        ),
      },
      {
        id: this.rowanRightHandleId,
        kind: "handle",
        symmetry: "none",
        grip: "two-hand",
        aperture: 0.024,
        length: this.depth,
        extent: null,
        frame: AutoMovieArchetypeFrame.facing(
          AutoMovieEngineVector3.create(-halfW, midY, 0),
          AutoMovieEngineVector3.create(-1, 0, 0),
          AutoMovieEngineVector3.create(0, 0, 1),
        ),
      },
      {
        id: this.dracoLeftHandleId,
        kind: "handle",
        symmetry: "none",
        grip: "two-hand",
        aperture: 0.024,
        length: this.depth,
        extent: null,
        frame: AutoMovieArchetypeFrame.facing(
          AutoMovieEngineVector3.create(-halfW, midY, 0),
          AutoMovieEngineVector3.create(-1, 0, 0),
          AutoMovieEngineVector3.create(0, 0, -1),
        ),
      },
      {
        id: this.dracoRightHandleId,
        kind: "handle",
        symmetry: "none",
        grip: "two-hand",
        aperture: 0.024,
        length: this.depth,
        extent: null,
        frame: AutoMovieArchetypeFrame.facing(
          AutoMovieEngineVector3.create(halfW, midY, 0),
          AutoMovieEngineVector3.create(1, 0, 0),
          AutoMovieEngineVector3.create(0, 0, -1),
        ),
      },
      {
        id: "top",
        kind: "stack-top",
        extent: [
          AutoMovieEngineVector3.create(-halfW, 0, -halfD),
          AutoMovieEngineVector3.create(halfW, 0, -halfD),
          AutoMovieEngineVector3.create(halfW, 0, halfD),
          AutoMovieEngineVector3.create(-halfW, 0, halfD),
        ],
        frame: AutoMovieArchetypeFrame.upright(
          AutoMovieEngineVector3.create(0, this.height, 0),
        ),
      },
    ];

    const shapes: IAutoMoviePhysicalShape[] = [
      {
        id: "archival-box-body",
        kind: "box",
        material: "paper",
        halfExtents: { x: halfW, y: midY, z: halfD },
        transform: {
          position: { x: 0, y: midY, z: 0 },
          rotation: AutoMovieEngineQuaternion.identity(),
        },
      },
    ];

    return {
      subject: this.subject,
      frame: {
        position: { ...at },
        rotation: AutoMovieEngineQuaternion.prepareAxisAngle({
          x: 0,
          y: 1,
          z: 0,
        })(yaw),
      },
      points: {
        center: {
          point: { x: 0, y: midY, z: 0 },
          normal: { x: 0, y: 1, z: 0 },
        },
        lidEdge: {
          point: { x: -halfW - 0.16, y: this.height + 0.08, z: 0 },
          normal: { x: 0, y: 1, z: 0 },
        },
      },
      affordances,
      shapes,
      body: {
        mass: this.mass,
        centerOfMass: { x: 0, y: midY, z: 0 },
        friction: 0.55,
        restitution: 0.05,
      },
    };
  }

  /**
   * Build the coarse Three.js display mesh for the grey archival box, its
   * hinged clamshell lid, paper label plate and nested brown leather manuscript.
   *
   * @returns Caller-owned display handle with lid angle control and disposal.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Creates a Three.js group with bottom centre at local origin `(0, 0, 0)`, lid hinge on `-X`, and explicit disposal of all allocated geometries and materials.
   * @evidence contracts/development/implementation.md#principled-implementation Uses exact box dimensions and pivots the lid around the `-X` spine edge so opening to 105 degrees exposes the brown leather manuscript to both cast members and the camera.
   * @evidence contracts/development/implementation.md#efficient-algorithms Allocates a fixed small set of primitive meshes once per mount and mutates only the lid pivot rotation on each frame.
   * @evidence contracts/development/entities.md#settings-realization Shows the grey conservation cloth exterior, recessed side finger-grip trims, cream paper label plate on the lid and worn brown leather manuscript with repaired spine and gold circle-triangle emblem inside (`docs/body/brief/props/alchemical-manuscript.md#condition`).
   * @evidence contracts/development/entities.md#object-shape Returns an independent display handle without storing mutable scene state on the entity.
   * @evidence contracts/development/entities.md#controls-and-source Derives every mesh coordinate from `width`, `height` and `depth`.
   */
  public createDisplay(): IManuscriptBoxDisplay {
    const group: THREE.Group = new THREE.Group();
    group.name = this.subject;

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <G extends THREE.BufferGeometry>(g: G): G => {
      geometries.push(g);
      return g;
    };
    const trackMat = <M extends THREE.Material>(m: M): M => {
      materials.push(m);
      return m;
    };

    const clothMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f9498,
        roughness: 0.85,
        metalness: 0.04,
      }),
    );
    const liningMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd6cfc2,
        roughness: 0.9,
        metalness: 0.02,
      }),
    );
    const notchMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c6166,
        roughness: 0.78,
        metalness: 0.08,
      }),
    );
    const leatherMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x67422a,
        roughness: 0.76,
        metalness: 0.06,
      }),
    );
    const repairSpineMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b2f1d,
        roughness: 0.7,
        metalness: 0.05,
      }),
    );
    const pageEdgeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe3d7bc,
        roughness: 0.88,
        metalness: 0.02,
      }),
    );
    const goldMarkMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9a861,
        roughness: 0.45,
        metalness: 0.35,
      }),
    );
    const labelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6dfd0,
        roughness: 0.9,
        metalness: 0.02,
      }),
    );

    const w: number = this.width;
    const h: number = this.height;
    const d: number = this.depth;
    const wallT: number = 0.012;
    const trayH: number = h - 0.012;

    // Archival box lower tray: floor + four walls so the interior is recessed.
    const addMesh = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: readonly [number, number, number],
      name: string,
    ): THREE.Mesh => {
      const mesh: THREE.Mesh = new THREE.Mesh(geo, mat);
      mesh.name = name;
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(w, 0.012, d)),
      clothMat,
      [0, 0.006, 0],
      "tray-bottom",
    );
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(w - wallT * 2, 0.004, d - wallT * 2)),
      liningMat,
      [0, 0.014, 0],
      "tray-lining",
    );
    // North/South walls
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(w, trayH, wallT)),
      clothMat,
      [0, trayH / 2, d / 2 - wallT / 2],
      "tray-front-wall",
    );
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(w, trayH, wallT)),
      clothMat,
      [0, trayH / 2, -d / 2 + wallT / 2],
      "tray-back-wall",
    );
    // East/West walls
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(wallT, trayH, d - wallT * 2)),
      clothMat,
      [w / 2 - wallT / 2, trayH / 2, 0],
      "tray-east-wall",
    );
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(wallT, trayH, d - wallT * 2)),
      clothMat,
      [-w / 2 + wallT / 2, trayH / 2, 0],
      "tray-west-wall",
    );

    // Side finger-grip notch trims on east (+X) and west (-X) exterior faces.
    for (const [label, sign] of [
      ["east-grip-trim", 1],
      ["west-grip-trim", -1],
    ] as const) {
      addMesh(
        group,
        trackGeo(new THREE.BoxGeometry(0.01, 0.022, 0.12)),
        notchMat,
        [sign * (w / 2 + 0.004), h / 2, 0],
        label,
      );
    }

    // Worn brown leather alchemical manuscript lying flat inside the tray.
    const bookW: number = 0.22;
    const bookH: number = 0.036;
    const bookD: number = 0.175;
    const bookBaseY: number = 0.016;

    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(bookW - 0.014, bookH - 0.008, bookD - 0.012)),
      pageEdgeMat,
      [0.004, bookBaseY + bookH / 2, 0],
      "manuscript-pages",
    );
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(bookW, 0.006, bookD)),
      leatherMat,
      [0, bookBaseY + bookH - 0.003, 0],
      "manuscript-top-cover",
    );
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(bookW, 0.006, bookD)),
      leatherMat,
      [0, bookBaseY + 0.003, 0],
      "manuscript-bottom-cover",
    );
    // Reinforced leather spine band (repair trace).
    addMesh(
      group,
      trackGeo(new THREE.BoxGeometry(0.026, bookH + 0.002, bookD + 0.002)),
      repairSpineMat,
      [-bookW / 2 + 0.012, bookBaseY + bookH / 2, 0],
      "manuscript-repaired-spine",
    );
    // Faint gilded alchemical circle-and-triangle mark on the manuscript cover.
    const ringGeo = trackGeo(new THREE.RingGeometry(0.032, 0.037, 24));
    const ringMesh = new THREE.Mesh(ringGeo, goldMarkMat);
    ringMesh.name = "manuscript-alchemical-circle";
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(0.015, bookBaseY + bookH + 0.001, 0);
    group.add(ringMesh);

    const triGeo = trackGeo(new THREE.RingGeometry(0.022, 0.027, 3));
    const triMesh = new THREE.Mesh(triGeo, goldMarkMat);
    triMesh.name = "manuscript-alchemical-triangle";
    triMesh.rotation.x = -Math.PI / 2;
    triMesh.position.set(0.015, bookBaseY + bookH + 0.0012, 0);
    group.add(triMesh);

    // Hinged clamshell lid pivoting on the west (-X) edge so opening to 105°
    // leaves the manuscript clearly visible from desk and east 3/4 cameras.
    const lidPivot: THREE.Group = new THREE.Group();
    lidPivot.name = "lid-hinge-pivot";
    lidPivot.position.set(-w / 2, trayH, 0);
    group.add(lidPivot);

    addMesh(
      lidPivot,
      trackGeo(new THREE.BoxGeometry(w + 0.006, 0.012, d + 0.006)),
      clothMat,
      [w / 2, 0.006, 0],
      "lid-panel",
    );
    addMesh(
      lidPivot,
      trackGeo(new THREE.BoxGeometry(w - 0.016, 0.003, d - 0.016)),
      liningMat,
      [w / 2, 0.0005, 0],
      "lid-inner-lining",
    );
    // Conservation paper label on top of the lid.
    addMesh(
      lidPivot,
      trackGeo(new THREE.BoxGeometry(0.11, 0.002, 0.06)),
      labelMat,
      [w / 2 + 0.04, 0.013, 0.02],
      "lid-paper-label",
    );

    const setLidOpenDegrees = (degrees: number): void => {
      const clamped: number = Math.max(0, Math.min(120, degrees));
      // Positive rotation about +Z swings the +X lid upward and over to -X.
      lidPivot.rotation.z = THREE.MathUtils.degToRad(clamped);
    };

    setLidOpenDegrees(this.openingLidDegrees);

    return {
      group,
      setLidOpenDegrees,
      dispose: (): void => {
        for (const geometry of geometries) geometry.dispose();
        for (const material of materials) material.dispose();
      },
    };
  }
}
