import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMoviePose,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import * as THREE from "three";

/**
 * Facial state sampled for Draco Malfoy at a film second.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Optional cartoon eye gaze (`head`, degrees) and FACS action-unit intensities (`expression`, `[0, 1]`) passed to {@link IDracoMalfoyActor.place}; omitted fields keep neutral cartoon defaults.
 * @evidence contracts/development/design.md#principled-representation Reuses `@automovie/render` cartoon head-pose and expression types directly so gaze angles and FACS unit intensities stay within the renderer's admitted ranges; both fields are independent optional channels with no invalid combination.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the two facial channels needed by scene evaluators (`evaluateDracoFace`) and the polygon actor's `place` method, keeping mesh-rebuild mechanics inside `@automovie/render`.
 * @evidence contracts/development/entities.md#settings-realization Carries Draco's guarded reserve (subtle brow tension and directed eye gaze) and late quiet smile from `docs/body/brief/cast/draco-malfoy.md#reserve` onto the polygon actor's cartoon face.
 * @evidence contracts/development/entities.md#object-shape Immutable value interface with `readonly` fields and no cross-entity imports; scenes evaluate snapshots by time and pass them into `place`.
 * @evidence contracts/development/entities.md#controls-and-source Preserves the installed `AutoMovieRenderHumanCartoon` head-pose and expression control surface cleanly across every frame without custom face geometry hooks.
 */
export interface IDracoFaceState {
  /** Admitted cartoon eye gaze and jaw pose. */
  readonly head?: AutoMovieRenderHumanCartoon.IHeadPose;
  /** Admitted cartoon FACS action units and lip intensities. */
  readonly expression?: AutoMovieRenderHumanCartoon.IExpression;
}

/**
 * Prepared canonical body and motion profile for adult female Draco Malfoy.
 *
 * @evidence docs/body/brief/cast/draco-malfoy.md Realizes adult female Draco Malfoy (early 30s, slender upright researcher, 168 cm / 58 kg) using one shared Polygon Man canonical body (`canonical`) and motion profile (`body`).
 * @evidence contracts/development/common.md#meaningful-documentation Bundles Draco's stable subject id (`"draco"`), canonical T-pose body, motion-layer body, and reusable display projection produced once by {@link prepareDracoMalfoy} for both motion planning and Three.js rendering.
 * @evidence contracts/development/design.md#principled-representation Combines the exact four immutable artifacts returned by `AutoMovieHumanCanonicalBody` and `AutoMovieMotionHumanBody` with literal id `"draco"`, ensuring motion planning and polygon rendering never diverge on skeleton or anthropometry; invariants are established at creation by {@link prepareDracoMalfoy}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the id, canonical body, motion body, and display projection consumed by scenes and {@link createDracoMalfoyActor}, reusing owner types from `@automovie/interface`.
 * @evidence contracts/development/entities.md#settings-realization Realizes Draco's early-30s slender adult female body (`docs/body/brief/cast/draco-malfoy.md#adult-researcher`, `#appearance`) from `DRACO_HUMAN_PARAMETERS` (1680 mm stature, 58 kg, ANSUR/FaceBase female norms in `@automovie/human`) and shares that exact prepared body between polygon rendering and motion planning.
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly` subject record constructed once from Draco's brief facts with zero imports of other production entities.
 * @evidence contracts/development/entities.md#controls-and-source Preserves the canonical skeleton, reach profile, and display projection from fixed `DRACO_HUMAN_PARAMETERS` inputs so motion evaluation and rendering stay synchronized.
 */
export interface IDracoMalfoySubject {
  /** Stable performance subject identifier. */
  readonly id: "draco";
  /** Canonical T-pose body shared by motion planning and polygon rendering. */
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  /** Motion-layer body with kinematics, surfaces, and reach measures. */
  readonly body: IAutoMovieMotionHumanBody;
  /** Reusable display projection from canonical poses to Human-frame bones. */
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

/**
 * Mounted Three.js polygon-man figure for Draco Malfoy with sculpted hair,
 * tailored coat palette, silver staff badge, and collision-excluded details.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Mounted Three.js actor exposing the reflected canonical world `root`, underlying polygon `figure`, per-frame {@link place}, and cleanup {@link dispose}; callers must call `dispose()` when tearing down the scene.
 * @evidence contracts/development/design.md#principled-representation Encapsulates the reflected root group and owned polygon figure behind two explicit lifecycle operations (`place` and `dispose`), with reflection matrix and collision-exclusion invariants established inside {@link createDracoMalfoyActor}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `root`, `figure`, `place`, and `dispose` required by scene/film mounting and hand-socket inspection, keeping decorative hair/collar/badge meshes private.
 * @evidence contracts/development/entities.md#settings-realization Realizes Draco's low-tied pale blonde hair, buttoned dark charcoal coat, peeking white shirt collar, bare wrist-cleared hands, and silver Hogwarts staff badge (`docs/body/brief/cast/draco-malfoy.md#appearance`) on the commissioned Polygon Man form.
 * @evidence contracts/development/entities.md#object-shape Exposes `readonly` scene handles constructed from {@link IDracoMalfoySubject} without importing other entities or embedding scene outcomes.
 * @evidence contracts/development/entities.md#controls-and-source Preserves canonical bone groups, cartoon face controls, and reflected world placement deterministically across seeks via `AutoMovieRenderHumanPolygon.createFigure`.
 */
export interface IDracoMalfoyActor {
  /** Reflected root group placed in canonical world space. */
  readonly root: THREE.Group;
  /** Underlying polygon figure owning the cartoon face and bone groups. */
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  /**
   * Apply a sampled canonical pose and optional facial state.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Projects canonical world `pose` (metres, right-handed) through `subject.display` onto the Polygon Man bones, applies optional `face` gaze/FACS state, and keeps decorative hair/badge collision exclusions synchronized.
   * @evidence contracts/development/implementation.md#principled-implementation Uses the prepared `subject.display.posed(pose)` projection and passes `pose.compression`, `face?.head`, and `face?.expression` directly to `figure.place`, then re-syncs decorative exclusions whenever cartoon face rebuilds overwrite jointed-body metadata.
   * @evidence contracts/development/implementation.md#efficient-algorithms Performs O(bones) pose projection per seek and short-circuits decorative exclusion syncing in O(1) once `decorativeMeshes[0]` is already registered in the jointed body.
   * @evidence contracts/development/entities.md#settings-realization Updates both body posture and cartoon facial expression in lockstep so Draco stays on-model and readable across desk, doorway, and moonlit bench views.
   * @evidence contracts/development/entities.md#object-shape Consumes immutable pose and face snapshots produced externally by the motion performance and scene evaluator without mutating entity facts.
   * @evidence contracts/development/entities.md#controls-and-source Routes all bone, compression, and cartoon face updates through the installed `AutoMovieRenderHumanPolygon.IFigure.place` control path.
   */
  place(pose: IAutoMoviePose, face?: IDracoFaceState): void;
  /**
   * Release all owned geometries, materials, and face resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Releases the underlying polygon figure and every decorative Three.js geometry and material allocated by {@link createDracoMalfoyActor}; call once during scene teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes `figure` plus every tracked entry in `ownedGeometries` and `ownedMaterials` deterministically so no GPU buffers leak across captures or renders.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear O(N) teardown over the bounded fixed set of decorative geometries (11) and materials (4) allocated once at actor creation.
   * @evidence contracts/development/entities.md#settings-realization Tears down all sculpted hair, collar, and silver badge visual parts together with the base Polygon Man figure.
   * @evidence contracts/development/entities.md#object-shape Owns cleanup solely for resources allocated by this entity instance without touching external scene objects.
   * @evidence contracts/development/entities.md#controls-and-source Pairs with {@link createDracoMalfoyActor} to guarantee complete resource release on actor disposal.
   */
  dispose(): void;
}

/**
 * Adult female body and facial measurements for Draco Malfoy (early 30s,
 * slender upright researcher, 168 cm, 58 kg).
 *
 * Omitted trunk/limb measures derive from ANSUR female survey regressions in
 * `@automovie/human`. Head and facial norms follow FaceBase/ANSUR female means.
 */
export const DRACO_HUMAN_PARAMETERS: IAutoMovieHumanParameters = {
  body: {
    anatomy: {
      sex: "female",
      stature: 1680,
    },
  },
  head: {
    length: 184,
    cephalicIndex: 78,
    circumference: 545,
    height: 215,
    faceHeight: 112,
    faceWidth: 130,
    mandibularWidth: 94,
    minimumFrontalWidth: 102,
    mouthOpening: 45,
    mandibularLaterotrusion: 9.5,
    face: {
      eyePair: {
        left: { palpebralFissureLength: 30, palpebralFissureHeight: 10 },
        right: { palpebralFissureLength: 30, palpebralFissureHeight: 10 },
      },
      intercanthalWidth: 31,
      nose: { width: 31, height: 49, protrusion: 19 },
      mouth: { width: 48, upperVermilionHeight: 7.5, lowerVermilionHeight: 8.5 },
    },
    earPair: {
      left: { length: 62, breadth: 27, protrusion: 15 },
      right: { length: 62, breadth: 27, protrusion: 15 },
    },
  },
};

/** Body mass in kilograms for Draco Malfoy's slender adult female frame. */
export const DRACO_MASS_KG: number = 58;

/**
 * Solid part colors realizing Draco's buttoned dark charcoal coat, white shirt
 * collar hint, pale porcelain skin, dark trousers, and leather boots.
 */
const DRACO_PART_COLORS: Readonly<Record<string, number>> = {
  head: 0xe6ccb8,
  neck: 0xe6ccb8,
  upperChest: 0x2b3038,
  chest: 0x292e36,
  spine: 0x272c34,
  hips: 0x252a32,
  leftShoulder: 0x2b3038,
  rightShoulder: 0x2b3038,
  leftUpperArm: 0x2a2f37,
  rightUpperArm: 0x2a2f37,
  leftLowerArm: 0x282d35,
  rightLowerArm: 0x282d35,
  leftHand: 0xe6ccb8,
  rightHand: 0xe6ccb8,
  leftThumbProximal: 0xe6ccb8,
  leftThumbIntermediate: 0xe6ccb8,
  leftThumbDistal: 0xe6ccb8,
  leftIndexProximal: 0xe6ccb8,
  leftIndexIntermediate: 0xe6ccb8,
  leftIndexDistal: 0xe6ccb8,
  leftMiddleProximal: 0xe6ccb8,
  leftMiddleIntermediate: 0xe6ccb8,
  leftMiddleDistal: 0xe6ccb8,
  leftRingProximal: 0xe6ccb8,
  leftRingIntermediate: 0xe6ccb8,
  leftRingDistal: 0xe6ccb8,
  leftLittleProximal: 0xe6ccb8,
  leftLittleIntermediate: 0xe6ccb8,
  leftLittleDistal: 0xe6ccb8,
  rightThumbProximal: 0xe6ccb8,
  rightThumbIntermediate: 0xe6ccb8,
  rightThumbDistal: 0xe6ccb8,
  rightIndexProximal: 0xe6ccb8,
  rightIndexIntermediate: 0xe6ccb8,
  rightIndexDistal: 0xe6ccb8,
  rightMiddleProximal: 0xe6ccb8,
  rightMiddleIntermediate: 0xe6ccb8,
  rightMiddleDistal: 0xe6ccb8,
  rightRingProximal: 0xe6ccb8,
  rightRingIntermediate: 0xe6ccb8,
  rightRingDistal: 0xe6ccb8,
  rightLittleProximal: 0xe6ccb8,
  rightLittleIntermediate: 0xe6ccb8,
  rightLittleDistal: 0xe6ccb8,
  leftUpperLeg: 0x1e2228,
  rightUpperLeg: 0x1e2228,
  leftLowerLeg: 0x1c2026,
  rightLowerLeg: 0x1c2026,
  leftFoot: 0x16181d,
  rightFoot: 0x16181d,
  leftToes: 0x16181d,
  rightToes: 0x16181d,
};

/**
 * Prepare Draco Malfoy's canonical Polygon Man body and motion profile once.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Builds Draco's canonical body (`DRACO_HUMAN_PARAMETERS`, 1680 mm, `DRACO_MASS_KG = 58 kg`), motion body, and display projector once with no side effects or external preconditions.
 * @evidence contracts/development/implementation.md#principled-implementation Delegates body synthesis, motion-body construction, and display preparation directly to `@automovie/human` and `@automovie/motions` using ANSUR/FaceBase female survey parameters within owner bounds.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure one-time preparation call creating immutable body and display tables before any frame evaluation, with no hidden cache or retained GPU handles.
 * @evidence contracts/development/entities.md#settings-realization Realizes Draco's slender early-30s female proportions (`docs/body/brief/cast/draco-malfoy.md#adult-researcher`, `#appearance`) in the single prepared body shared across polygon rendering and motion planning.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable {@link IDracoMalfoySubject} record from fixed brief measurements with no cross-entity dependencies.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical canonical skeleton, reach profile, and display transform tables deterministically from fixed `DRACO_HUMAN_PARAMETERS` and `DRACO_MASS_KG`.
 */
export function prepareDracoMalfoy(): IDracoMalfoySubject {
  const canonical: IAutoMovieHumanCanonicalBody.IBody =
    AutoMovieHumanCanonicalBody.prepare(DRACO_HUMAN_PARAMETERS, {
      id: "draco-body",
      mass: DRACO_MASS_KG,
    });
  const body: IAutoMovieMotionHumanBody = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display: IAutoMovieHumanCanonicalBody.IDisplay =
    AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  return {
    id: "draco",
    canonical,
    body,
    display,
  };
}

/**
 * Build Draco Malfoy's rendered Polygon Man actor with contoured low-tied pale
 * blonde hair, white shirt collar detail, and silver Hogwarts staff badge.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Mounts a Three.js Polygon Man figure from a prepared {@link IDracoMalfoySubject}, attaches sculpted hair, white collar, and silver staff badge, applies the canonical reflection matrix, and binds decorative collision exclusions; caller owns {@link IDracoMalfoyActor.dispose}.
 * @evidence contracts/development/implementation.md#principled-implementation Derives every hair mesh offset from `figure.drawing.head` bounds and attaches collar and lapel badge in `upperChest` local metres (`+X` forward, `+Y` up, `+Z` left), re-syncing `AutoMovieRenderCollisionSource.bindJointedBody` so decorative meshes never trigger false self-collisions while keeping true skin/prop collision checks active.
 * @evidence contracts/development/implementation.md#efficient-algorithms Allocates a fixed small set of 11 decorative geometries and 4 shared materials once at mount time, tracking every handle for O(N) disposal and avoiding per-frame allocations inside `place`.
 * @evidence contracts/development/entities.md#settings-realization Realizes Draco's low-tied pale blonde hair with dark ribbon, buttoned dark charcoal coat, white shirt collar, bare wrist-ended hands, dark boots, and silver Hogwarts staff badge (`docs/body/brief/cast/draco-malfoy.md#appearance`) on the commissioned Polygon Man form.
 * @evidence contracts/development/entities.md#object-shape Builds an immutable handle around the prepared subject without importing other entities or embedding scene staging logic.
 * @evidence contracts/development/entities.md#controls-and-source Traces `AutoMovieRenderHumanPolygon.createFigure` bone groups, `AutoMovieHumanCanonicalBody.REFLECTION` root framing, and cartoon face controls deterministically from fixed inputs with complete disposal.
 */
export function createDracoMalfoyActor(
  subject: IDracoMalfoySubject,
): IDracoMalfoyActor {
  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
      partColors: DRACO_PART_COLORS,
      profile: subject.canonical.profile,
    });

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const decorativeMeshes: THREE.Mesh[] = [];

  const trackMesh = (mesh: THREE.Mesh): THREE.Mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ownedGeometries.push(mesh.geometry);
    decorativeMeshes.push(mesh);
    return mesh;
  };

  // Sculpted low-tied pale blonde hair attached in head-local metres
  // (+X forward, +Y up, +Z left).
  const headBounds = figure.drawing.head;
  const cx: number = (headBounds.min[0] + headBounds.max[0]) * 0.5;
  const cy: number = (headBounds.min[1] + headBounds.max[1]) * 0.5;
  const cz: number = (headBounds.min[2] + headBounds.max[2]) * 0.5;
  const rx: number = (headBounds.max[0] - headBounds.min[0]) * 0.5;
  const ry: number = (headBounds.max[1] - headBounds.min[1]) * 0.5;
  const rz: number = (headBounds.max[2] - headBounds.min[2]) * 0.5;

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xe6d6a6,
    roughness: 0.52,
    metalness: 0.04,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    roughness: 0.65,
    metalness: 0.05,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xeeece4,
    roughness: 0.72,
    metalness: 0.0,
  });
  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xd4dee8,
    roughness: 0.24,
    metalness: 0.82,
  });
  ownedMaterials.push(hairMat, ribbonMat, collarMat, badgeMat);

  const hairGroup = new THREE.Group();
  hairGroup.name = "draco.hair";

  // Smooth cranial crown dome shifted slightly rearward/up so the face front (+X)
  // and cartoon eyes stay completely open and unobstructed.
  const crownGeo = new THREE.SphereGeometry(1, 20, 14);
  crownGeo.scale(rx * 1.0, ry * 0.84, rz * 1.05);
  const crownMesh = trackMesh(new THREE.Mesh(crownGeo, hairMat));
  crownMesh.name = "draco.hair.crown";
  crownMesh.position.set(cx - rx * 0.2, cy + ry * 0.24, cz);
  hairGroup.add(crownMesh);

  // Back hair sweep draping cleanly down toward the nape.
  const backSweepGeo = new THREE.SphereGeometry(1, 18, 12);
  backSweepGeo.scale(rx * 0.82, ry * 0.84, rz * 0.96);
  const backSweepMesh = trackMesh(new THREE.Mesh(backSweepGeo, hairMat));
  backSweepMesh.name = "draco.hair.backSweep";
  backSweepMesh.position.set(cx - rx * 0.34, cy - ry * 0.12, cz);
  hairGroup.add(backSweepMesh);

  // Sculpted side sweeps framing the temples without covering eyes or brows.
  for (const sideSign of [-1, 1] as const) {
    const sweepGeo = new THREE.CapsuleGeometry(rz * 0.28, ry * 0.68, 8, 14);
    const sweepMesh = trackMesh(new THREE.Mesh(sweepGeo, hairMat));
    sweepMesh.name = sideSign > 0 ? "draco.hair.leftSweep" : "draco.hair.rightSweep";
    sweepMesh.position.set(cx - rx * 0.04, cy - ry * 0.02, cz + sideSign * rz * 0.84);
    sweepMesh.rotation.set(0, 0, -0.32);
    hairGroup.add(sweepMesh);
  }

  // Low-tied chignon / bun at the nape, tied with a dark charcoal ribbon band.
  const ribbonGeo = new THREE.TorusGeometry(rz * 0.28, rz * 0.055, 8, 18);
  const ribbonMesh = trackMesh(new THREE.Mesh(ribbonGeo, ribbonMat));
  ribbonMesh.name = "draco.hair.ribbon";
  ribbonMesh.position.set(cx - rx * 0.92, cy - ry * 0.56, cz);
  ribbonMesh.rotation.y = Math.PI * 0.5;
  hairGroup.add(ribbonMesh);

  const chignonGeo = new THREE.SphereGeometry(1, 16, 12);
  chignonGeo.scale(rx * 0.36, ry * 0.34, rz * 0.42);
  const chignonMesh = trackMesh(new THREE.Mesh(chignonGeo, hairMat));
  chignonMesh.name = "draco.hair.chignon";
  chignonMesh.position.set(cx - rx * 1.08, cy - ry * 0.62, cz);
  hairGroup.add(chignonMesh);

  // Subtle low tail tucked beneath the chignon.
  const tailGeo = new THREE.ConeGeometry(rz * 0.24, ry * 0.52, 12);
  const tailMesh = trackMesh(new THREE.Mesh(tailGeo, hairMat));
  tailMesh.name = "draco.hair.napeTail";
  tailMesh.position.set(cx - rx * 1.12, cy - ry * 0.92, cz);
  tailMesh.rotation.z = Math.PI - 0.14;
  hairGroup.add(tailMesh);

  // Subtle parted forehead hair sweep high above the brows so Draco's front
  // silhouette reads cleanly without obscuring eyes or brows.
  for (const sideSign of [-1, 1] as const) {
    const fringeGeo = new THREE.SphereGeometry(1, 14, 10);
    fringeGeo.scale(rx * 0.42, ry * 0.22, rz * 0.48);
    const fringeMesh = trackMesh(new THREE.Mesh(fringeGeo, hairMat));
    fringeMesh.name = sideSign > 0 ? "draco.hair.leftFringe" : "draco.hair.rightFringe";
    fringeMesh.position.set(
      cx + rx * 0.24,
      cy + ry * 0.66,
      cz + sideSign * rz * 0.42,
    );
    fringeMesh.rotation.set(0, sideSign * 0.25, -0.18);
    hairGroup.add(fringeMesh);
  }

  headBounds.object.add(hairGroup);

  // Ensure every emitted foot/toe/subtalar/midfoot bone receives the dark boot
  // palette so heels and ankles match Draco's dark leather boots cleanly.
  const fullColors: Record<string, number> = { ...DRACO_PART_COLORS };
  for (const partName of figure.drawing.parts.keys()) {
    if (/foot|toe|subtalar|midfoot|heel|hallux|ankle/i.test(partName)) {
      fullColors[partName] = 0x16181d;
    }
  }
  figure.drawing.setPartColors(fullColors);

  // Crisp white shirt collar peeking above the buttoned coat + silver staff badge
  // on the left coat lapel (Human axes: +X forward, +Y up, +Z left).
  const upperChestBone = figure.drawing.bones.get("upperChest");
  if (upperChestBone !== undefined) {
    const collarGeo = new THREE.CylinderGeometry(0.062, 0.072, 0.036, 16);
    const collarMesh = trackMesh(new THREE.Mesh(collarGeo, collarMat));
    collarMesh.name = "draco.collar";
    collarMesh.position.set(0.004, 0.145, 0);
    upperChestBone.add(collarMesh);

    const badgeGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.004, 6);
    badgeGeo.rotateZ(Math.PI * 0.5);
    const badgeMesh = trackMesh(new THREE.Mesh(badgeGeo, badgeMat));
    badgeMesh.name = "draco.staffBadge";
    badgeMesh.position.set(0.105, 0.055, 0.068);
    upperChestBone.add(badgeMesh);
  }

  // Re-apply decorative exclusions whenever createFigure rebuilds its cartoon
  // face (which overwrites bindJointedBody on figure.drawing.object).
  const decorativeSet: ReadonlySet<THREE.Object3D> = new Set(decorativeMeshes);
  const syncDecorativeExclusions = (): void => {
    const existingBody = AutoMovieRenderCollisionSource.jointedBody(
      figure.drawing.object,
    );
    if (existingBody === undefined) return;
    if (
      decorativeMeshes.length > 0 &&
      existingBody.parts.includes(decorativeMeshes[0]!)
    ) {
      return;
    }
    const baseParts: readonly THREE.Object3D[] = existingBody.parts.filter(
      (part) => !decorativeSet.has(part),
    );
    const allParts: THREE.Object3D[] = [...baseParts, ...decorativeMeshes];
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existingBody.exclusions.map(
        ([a, b]): [THREE.Object3D, THREE.Object3D] => [a, b],
      ),
    ];
    for (let i = 0; i < decorativeMeshes.length; ++i) {
      const dec: THREE.Mesh = decorativeMeshes[i]!;
      for (const basePart of baseParts) {
        exclusions.push([dec, basePart]);
      }
      for (let j = i + 1; j < decorativeMeshes.length; ++j) {
        exclusions.push([dec, decorativeMeshes[j]!]);
      }
    }
    AutoMovieRenderCollisionSource.bindJointedBody(figure.drawing.object, {
      parts: allParts,
      exclusions,
      give: existingBody.give || AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE,
    });
  };
  syncDecorativeExclusions();

  const root = new THREE.Group();
  root.name = subject.id;
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  return {
    root,
    figure,
    place(pose: IAutoMoviePose, face?: IDracoFaceState): void {
      figure.place(
        {
          posed: subject.display.posed(pose),
          compression: pose.compression,
        },
        face?.head,
        face?.expression,
      );
      syncDecorativeExclusions();
    },
    dispose(): void {
      figure.dispose();
      for (const geo of ownedGeometries) geo.dispose();
      for (const mat of ownedMaterials) mat.dispose();
    },
  };
}
