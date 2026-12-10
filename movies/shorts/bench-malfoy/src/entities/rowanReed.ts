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
 * Facial state sampled for Rowan Reed at a film second.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Optional cartoon eye gaze (`head`, degrees) and FACS action-unit intensities (`expression`, `[0, 1]`) passed to {@link IRowanReedActor.place}; omitted fields keep neutral cartoon defaults.
 * @evidence contracts/development/design.md#principled-representation Reuses `@automovie/render` cartoon head-pose and expression interfaces directly so gaze angles and FACS intensities stay within admitted renderer bounds without invalid optional combinations.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the two cartoon facial channels consumed by `evaluateRowanFace` and {@link IRowanReedActor.place}, keeping face mesh rebuilds inside `@automovie/render`.
 * @evidence contracts/development/entities.md#settings-realization Carries Rowan's attentive desk focus and late warm answering smile (`docs/body/brief/cast/rowan-reed.md#restraint`) onto the polygon actor's cartoon face.
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly` snapshot contract with no cross-entity imports; scenes evaluate face states by film time.
 * @evidence contracts/development/entities.md#controls-and-source Preserves the installed `AutoMovieRenderHumanCartoon` gaze and FACS control surface consistently across all frames.
 */
export interface IRowanFaceState {
  /** Admitted cartoon eye gaze and jaw pose. */
  readonly head?: AutoMovieRenderHumanCartoon.IHeadPose;
  /** Admitted cartoon FACS action units and lip intensities. */
  readonly expression?: AutoMovieRenderHumanCartoon.IExpression;
}

/**
 * Prepared canonical body and motion profile for adult male Rowan Reed.
 *
 * @evidence docs/body/brief/cast/rowan-reed.md Realizes adult male Rowan Reed (mid-30s, steady broad-shouldered manuscript conservator, 178 cm / 76 kg) using one shared Polygon Man canonical body (`canonical`) and motion profile (`body`).
 * @evidence contracts/development/common.md#meaningful-documentation Bundles Rowan's stable subject id (`"rowan"`), canonical T-pose body, motion-layer body, and reusable display projector produced once by {@link prepareRowanReed} for motion planning and rendering.
 * @evidence contracts/development/design.md#principled-representation Pairs the exact four immutable body/display records from `AutoMovieHumanCanonicalBody` and `AutoMovieMotionHumanBody` with literal id `"rowan"`, enforcing skeleton consistency at creation in {@link prepareRowanReed}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `id`, `canonical`, `body`, and `display` required by scenes and {@link createRowanReedActor}, reusing owner types from `@automovie/interface`.
 * @evidence contracts/development/entities.md#settings-realization Realizes Rowan's mid-30s adult male conservator physique (`docs/body/brief/cast/rowan-reed.md#conservator`, `#appearance`) from `ROWAN_HUMAN_PARAMETERS` (1780 mm stature, 76 kg, ANSUR/FaceBase male norms in `@automovie/human`) and shares that body between polygon rendering and motion planning.
 * @evidence contracts/development/entities.md#object-shape Immutable `readonly` subject record constructed from Rowan's brief facts with zero imports of other production entities.
 * @evidence contracts/development/entities.md#controls-and-source Preserves the canonical skeleton, reach measurements, and display projection deterministically from fixed `ROWAN_HUMAN_PARAMETERS` inputs.
 */
export interface IRowanReedSubject {
  /** Stable performance subject identifier. */
  readonly id: "rowan";
  /** Canonical T-pose body shared by motion planning and polygon rendering. */
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  /** Motion-layer body with kinematics, surfaces, and reach measures. */
  readonly body: IAutoMovieMotionHumanBody;
  /** Reusable display projection from canonical poses to Human-frame bones. */
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

/**
 * Mounted Three.js polygon-man figure for Rowan Reed with short dark brown
 * hair, slate waistcoat, cuffed shirt sleeves, and matching silver staff badge.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Mounted Three.js actor exposing the reflected canonical world `root`, underlying polygon `figure`, per-frame {@link place}, and teardown {@link dispose}; caller must invoke `dispose()` when unloading the scene.
 * @evidence contracts/development/design.md#principled-representation Encapsulates the reflected root group and polygon figure behind `place` and `dispose`, with reflection matrix and decorative collision-exclusion invariants established inside {@link createRowanReedActor}.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `root`, `figure`, `place`, and `dispose` needed by scene/film mounting and hand-socket inspection, keeping decorative hair/collar/button/badge meshes internal.
 * @evidence contracts/development/entities.md#settings-realization Realizes Rowan's short dark brown hair, dark slate waistcoat with brass buttons, warm-ivory buttoned shirt sleeves, leather shoes, and matching silver Hogwarts staff badge (`docs/body/brief/cast/rowan-reed.md#appearance`) on the commissioned Polygon Man form.
 * @evidence contracts/development/entities.md#object-shape Exposes `readonly` scene handles constructed from {@link IRowanReedSubject} without importing other entities or owning scene outcomes.
 * @evidence contracts/development/entities.md#controls-and-source Preserves canonical bone hierarchy, cartoon face controls, and reflected world placement deterministically via `AutoMovieRenderHumanPolygon.createFigure`.
 */
export interface IRowanReedActor {
  /** Reflected root group placed in canonical world space. */
  readonly root: THREE.Group;
  /** Underlying polygon figure owning the cartoon face and bone groups. */
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  /**
   * Apply a sampled canonical pose and optional facial state.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Projects canonical world `pose` (metres, right-handed) via `subject.display` onto Polygon Man bones, applies optional `face` gaze/FACS state, and preserves decorative collision exclusions.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `subject.display.posed(pose)` with `pose.compression` and optional cartoon `head`/`expression` directly in `figure.place`, re-syncing decorative exclusions if cartoon face updates replace jointed-body metadata.
   * @evidence contracts/development/implementation.md#efficient-algorithms O(bones) pose update per seek with O(1) early return in `syncDecorativeExclusions` when decorative meshes are already bound.
   * @evidence contracts/development/entities.md#settings-realization Updates Rowan's posture and warm answering smile in lockstep across desk handover, open-hand invitation, and bench seating views.
   * @evidence contracts/development/entities.md#object-shape Applies immutable externally sampled pose and face snapshots without mutating entity configuration.
   * @evidence contracts/development/entities.md#controls-and-source Routes all bone, compression, and cartoon face updates through `AutoMovieRenderHumanPolygon.IFigure.place`.
   */
  place(pose: IAutoMoviePose, face?: IRowanFaceState): void;
  /**
   * Release all owned geometries, materials, and face resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes the underlying polygon figure and every decorative geometry and material created by {@link createRowanReedActor}; call once on scene teardown.
   * @evidence contracts/development/implementation.md#principled-implementation Releases `figure` and every tracked handle in `ownedGeometries` and `ownedMaterials` deterministically to prevent GPU leaks.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear O(N) cleanup over the fixed bounded set of 9 decorative geometries and 4 materials allocated once at mount time.
   * @evidence contracts/development/entities.md#settings-realization Disposes Rowan's sculpted hair, collar, waistcoat buttons, and silver staff badge cleanly alongside the Polygon Man figure.
   * @evidence contracts/development/entities.md#object-shape Releases only resources owned by this actor instance without affecting external scene nodes.
   * @evidence contracts/development/entities.md#controls-and-source Completes the acquire/release lifecycle paired with {@link createRowanReedActor}.
   */
  dispose(): void;
}

/**
 * Adult male body and facial measurements for Rowan Reed (mid-30s, steady
 * broad-shouldered manuscript conservator, 178 cm, 76 kg).
 */
export const ROWAN_HUMAN_PARAMETERS: IAutoMovieHumanParameters = {
  body: {
    anatomy: {
      sex: "male",
      stature: 1780,
    },
  },
  head: {
    length: 196,
    cephalicIndex: 79,
    circumference: 572,
    height: 228,
    faceHeight: 120,
    faceWidth: 140,
    mandibularWidth: 105,
    minimumFrontalWidth: 108,
    mouthOpening: 50,
    mandibularLaterotrusion: 10,
    face: {
      eyePair: {
        left: { palpebralFissureLength: 31, palpebralFissureHeight: 10 },
        right: { palpebralFissureLength: 31, palpebralFissureHeight: 10 },
      },
      intercanthalWidth: 33,
      nose: { width: 35, height: 53, protrusion: 21 },
      mouth: { width: 52, upperVermilionHeight: 7.5, lowerVermilionHeight: 9 },
    },
    earPair: {
      left: { length: 66, breadth: 29, protrusion: 16 },
      right: { length: 66, breadth: 29, protrusion: 16 },
    },
  },
};

/** Body mass in kilograms for Rowan Reed's steady adult male frame. */
export const ROWAN_MASS_KG: number = 76;

/**
 * Solid part colors realizing Rowan's dark slate waistcoat, cuffed warm-ivory
 * shirt sleeves, charcoal trousers, leather shoes, and warm skin tone.
 */
const ROWAN_PART_COLORS: Readonly<Record<string, number>> = {
  head: 0xdab89e,
  neck: 0xdab89e,
  upperChest: 0x2d3845,
  chest: 0x2b3643,
  spine: 0x28323e,
  hips: 0x232830,
  leftShoulder: 0x2d3845,
  rightShoulder: 0x2d3845,
  leftUpperArm: 0xd6d0c2,
  rightUpperArm: 0xd6d0c2,
  leftLowerArm: 0xd2cbbd,
  rightLowerArm: 0xd2cbbd,
  leftHand: 0xdab89e,
  rightHand: 0xdab89e,
  leftThumbProximal: 0xdab89e,
  leftThumbIntermediate: 0xdab89e,
  leftThumbDistal: 0xdab89e,
  leftIndexProximal: 0xdab89e,
  leftIndexIntermediate: 0xdab89e,
  leftIndexDistal: 0xdab89e,
  leftMiddleProximal: 0xdab89e,
  leftMiddleIntermediate: 0xdab89e,
  leftMiddleDistal: 0xdab89e,
  leftRingProximal: 0xdab89e,
  leftRingIntermediate: 0xdab89e,
  leftRingDistal: 0xdab89e,
  leftLittleProximal: 0xdab89e,
  leftLittleIntermediate: 0xdab89e,
  leftLittleDistal: 0xdab89e,
  rightThumbProximal: 0xdab89e,
  rightThumbIntermediate: 0xdab89e,
  rightThumbDistal: 0xdab89e,
  rightIndexProximal: 0xdab89e,
  rightIndexIntermediate: 0xdab89e,
  rightIndexDistal: 0xdab89e,
  rightMiddleProximal: 0xdab89e,
  rightMiddleIntermediate: 0xdab89e,
  rightMiddleDistal: 0xdab89e,
  rightRingProximal: 0xdab89e,
  rightRingIntermediate: 0xdab89e,
  rightRingDistal: 0xdab89e,
  rightLittleProximal: 0xdab89e,
  rightLittleIntermediate: 0xdab89e,
  rightLittleDistal: 0xdab89e,
  leftUpperLeg: 0x21262e,
  rightUpperLeg: 0x21262e,
  leftLowerLeg: 0x1f242c,
  rightLowerLeg: 0x1f242c,
  leftFoot: 0x1b1817,
  rightFoot: 0x1b1817,
  leftToes: 0x1b1817,
  rightToes: 0x1b1817,
};

/**
 * Prepare Rowan Reed's canonical Polygon Man body and motion profile once.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Builds Rowan's canonical body (`ROWAN_HUMAN_PARAMETERS`, 1780 mm, `ROWAN_MASS_KG = 76 kg`), motion body, and display projector once with no side effects.
 * @evidence contracts/development/implementation.md#principled-implementation Delegates body synthesis, motion-body construction, and display preparation to `@automovie/human` and `@automovie/motions` using ANSUR/FaceBase male parameters within owner ranges.
 * @evidence contracts/development/implementation.md#efficient-algorithms Pure one-time preparation returning immutable body and display tables before any frame reads, allocating no hidden cache or GPU handles.
 * @evidence contracts/development/entities.md#settings-realization Realizes Rowan's mid-30s broad-shouldered adult male build (`docs/body/brief/cast/rowan-reed.md#conservator`, `#appearance`) in one prepared body shared between polygon rendering and motion planning.
 * @evidence contracts/development/entities.md#object-shape Returns an immutable {@link IRowanReedSubject} constructed from brief measurements with zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Reproduces identical canonical skeleton, reach profile, and display tables deterministically from fixed `ROWAN_HUMAN_PARAMETERS` and `ROWAN_MASS_KG`.
 */
export function prepareRowanReed(): IRowanReedSubject {
  const canonical: IAutoMovieHumanCanonicalBody.IBody =
    AutoMovieHumanCanonicalBody.prepare(ROWAN_HUMAN_PARAMETERS, {
      id: "rowan-body",
      mass: ROWAN_MASS_KG,
    });
  const body: IAutoMovieMotionHumanBody = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
  );
  const display: IAutoMovieHumanCanonicalBody.IDisplay =
    AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  return {
    id: "rowan",
    canonical,
    body,
    display,
  };
}

/**
 * Build Rowan Reed's rendered Polygon Man actor with neatly sculpted short
 * dark brown hair, shirt collar, waistcoat buttons, and matching silver staff badge.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Mounts Rowan's Three.js Polygon Man figure from a prepared {@link IRowanReedSubject}, adds sculpted hair, shirt collar, waistcoat buttons, and matching silver staff badge, applies the canonical reflection matrix, and binds decorative collision exclusions; caller owns {@link IRowanReedActor.dispose}.
 * @evidence contracts/development/implementation.md#principled-implementation Computes hair geometry directly from `figure.drawing.head` bounds and attaches collar, lapel badge, and three waistcoat buttons in `upperChest`/`chest` local metres (`+X` forward, `+Y` up, `+Z` left), syncing `AutoMovieRenderCollisionSource.bindJointedBody` so decorative overlays never raise spurious self-collisions.
 * @evidence contracts/development/implementation.md#efficient-algorithms Allocates a bounded fixed set of 9 decorative geometries and 4 materials once at creation, tracks all handles for O(N) disposal, and performs zero allocations in `place`.
 * @evidence contracts/development/entities.md#settings-realization Realizes Rowan's short dark brown hair, dark slate waistcoat, warm-ivory cuffed shirt sleeves, dark shoes, and matching silver Hogwarts staff badge (`docs/body/brief/cast/rowan-reed.md#appearance`) on the commissioned Polygon Man form.
 * @evidence contracts/development/entities.md#object-shape Constructs an immutable actor handle from {@link IRowanReedSubject} without importing other entities or embedding scene outcomes.
 * @evidence contracts/development/entities.md#controls-and-source Traces `AutoMovieRenderHumanPolygon.createFigure` bone hierarchy, `AutoMovieHumanCanonicalBody.REFLECTION` world framing, and cartoon face controls deterministically from fixed inputs with complete resource cleanup.
 */
export function createRowanReedActor(
  subject: IRowanReedSubject,
): IRowanReedActor {
  const figure: AutoMovieRenderHumanPolygon.IFigure =
    AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
      partColors: ROWAN_PART_COLORS,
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

  // Sculpted short dark brown hair fitted cleanly to head bounds.
  const headBounds = figure.drawing.head;
  const cx: number = (headBounds.min[0] + headBounds.max[0]) * 0.5;
  const cy: number = (headBounds.min[1] + headBounds.max[1]) * 0.5;
  const cz: number = (headBounds.min[2] + headBounds.max[2]) * 0.5;
  const rx: number = (headBounds.max[0] - headBounds.min[0]) * 0.5;
  const ry: number = (headBounds.max[1] - headBounds.min[1]) * 0.5;
  const rz: number = (headBounds.max[2] - headBounds.min[2]) * 0.5;

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a20,
    roughness: 0.62,
    metalness: 0.02,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d6,
    roughness: 0.72,
    metalness: 0.0,
  });
  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xd4dee8,
    roughness: 0.24,
    metalness: 0.82,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0x9b8456,
    roughness: 0.35,
    metalness: 0.6,
  });
  const waistcoatCapMat = new THREE.MeshStandardMaterial({
    color: 0x2d3845,
    roughness: 0.85,
    metalness: 0.02,
    flatShading: true,
  });
  ownedMaterials.push(hairMat, collarMat, badgeMat, buttonMat, waistcoatCapMat);

  const hairGroup = new THREE.Group();
  hairGroup.name = "rowan.hair";

  // Clean fitted short-hair crown cap hugging the skull closely (no protruding side bulges).
  const capGeo = new THREE.SphereGeometry(1, 20, 14);
  capGeo.scale(rx * 0.96, ry * 0.68, rz * 1.0);
  const capMesh = trackMesh(new THREE.Mesh(capGeo, hairMat));
  capMesh.name = "rowan.hair.cap";
  capMesh.position.set(cx - rx * 0.15, cy + ry * 0.35, cz);
  hairGroup.add(capMesh);

  // Neatly tapered back/occipital hair volume hugging the nape.
  const backGeo = new THREE.SphereGeometry(1, 16, 12);
  backGeo.scale(rx * 0.8, ry * 0.64, rz * 0.94);
  const backMesh = trackMesh(new THREE.Mesh(backGeo, hairMat));
  backMesh.name = "rowan.hair.back";
  backMesh.position.set(cx - rx * 0.28, cy + ry * 0.04, cz);
  hairGroup.add(backMesh);

  // Subtle combed short hairline ridge across the top forehead, strictly within skull width.
  const frontGeo = new THREE.SphereGeometry(1, 16, 10);
  frontGeo.scale(rx * 0.54, ry * 0.21, rz * 0.8);
  const frontMesh = trackMesh(new THREE.Mesh(frontGeo, hairMat));
  frontMesh.name = "rowan.hair.front";
  frontMesh.position.set(cx + rx * 0.18, cy + ry * 0.72, cz);
  frontMesh.rotation.z = -0.14;
  hairGroup.add(frontMesh);

  headBounds.object.add(hairGroup);

  // Ensure every emitted foot/toe/subtalar/midfoot bone receives the dark shoe
  // palette so Rowan's leather shoes render uniformly from every angle.
  const fullColors: Record<string, number> = { ...ROWAN_PART_COLORS };
  for (const partName of figure.drawing.parts.keys()) {
    if (/foot|toe|subtalar|midfoot|heel|hallux|ankle/i.test(partName)) {
      fullColors[partName] = 0x1b1817;
    }
  }
  figure.drawing.setPartColors(fullColors);

  // Shirt collar + matching silver Hogwarts staff badge + waistcoat buttons.
  const upperChestBone = figure.drawing.bones.get("upperChest");
  if (upperChestBone !== undefined) {
    const collarGeo = new THREE.CylinderGeometry(0.068, 0.078, 0.036, 16);
    const collarMesh = trackMesh(new THREE.Mesh(collarGeo, collarMat));
    collarMesh.name = "rowan.collar";
    collarMesh.position.set(0.004, 0.155, 0);
    upperChestBone.add(collarMesh);

    const badgeGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.004, 6);
    badgeGeo.rotateZ(Math.PI * 0.5);
    const badgeMesh = trackMesh(new THREE.Mesh(badgeGeo, badgeMat));
    badgeMesh.name = "rowan.staffBadge";
    badgeMesh.position.set(0.118, 0.058, 0.074);
    upperChestBone.add(badgeMesh);
  }

  // Tailored dark-slate waistcoat shoulder/armhole caps mounted at the top of
  // each upper arm bone so the high-contrast sleeve-to-waistcoat junction reads
  // cleanly with zero jagged white polygon triangles from any camera angle.
  for (const [boneName, sideSign] of [
    ["leftUpperArm", 1],
    ["rightUpperArm", -1],
  ] as const) {
    const armBone = figure.drawing.bones.get(boneName);
    if (armBone !== undefined) {
      const capGeo = new THREE.SphereGeometry(1, 12, 10);
      capGeo.scale(0.056, 0.055, 0.044);
      const shoulderCap = trackMesh(new THREE.Mesh(capGeo, waistcoatCapMat));
      shoulderCap.name = `rowan.waistcoatCap.${boneName}`;
      shoulderCap.position.set(0, 0.002, sideSign * 0.006);
      armBone.add(shoulderCap);
    }
  }

  const chestBone = figure.drawing.bones.get("chest");
  if (chestBone !== undefined) {
    for (let i = 0; i < 3; ++i) {
      const btnGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.004, 10);
      btnGeo.rotateZ(Math.PI * 0.5);
      const btnMesh = trackMesh(new THREE.Mesh(btnGeo, buttonMat));
      btnMesh.name = `rowan.waistcoatButton.${i}`;
      btnMesh.position.set(0.114, 0.07 - i * 0.055, 0);
      chestBone.add(btnMesh);
    }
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
    place(pose: IAutoMoviePose, face?: IRowanFaceState): void {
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
