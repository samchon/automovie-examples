import { AutoMovieEngineKinematics } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderHumanCartoon,
  AutoMovieRenderHumanPolygon,
} from "@automovie/render";
import * as THREE from "three";

/** Subject identifier for Draco Malfoy in `night-margin`. */
export const DRACO_SUBJECT_ID = "draco" as const;

/** Prepared canonical body and motion rig for Draco Malfoy. */
export interface IDracoSubject {
  readonly id: typeof DRACO_SUBJECT_ID;
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  readonly body: IAutoMovieMotionHumanBody;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

/** Mounted Polygon Man figure and cartoon face controller for Draco Malfoy. */
export interface IDracoActor {
  readonly id: typeof DRACO_SUBJECT_ID;
  readonly root: THREE.Group;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  place(pose: IAutoMoviePose, filmSeconds: number): void;
  dispose(): void;
}

/** Scene timing landmarks needed by Draco's cartoon facial expression cues. */
export interface IDracoFaceTiming {
  readonly dracoAtDeskAt: number;
  readonly lidClosedAt: number;
  readonly rowanGripEndAt: number;
  readonly dracoLiftedAt: number;
  readonly partingGlanceAt: number;
  readonly doorwayHaltAt: number;
  readonly dracoSeatedAt: number;
  readonly boxGlanceAt: number;
  readonly seatPatAt: number;
  readonly rowanNodAt: number;
  readonly rowanSeatedAt: number;
}

/**
 * Canonical adult female anthropometry for Draco Malfoy (early 30s, slender
 * straight posture, stature 1705 mm, mass 58 kg).
 */
export function createDracoHumanParameters(): IAutoMovieHumanParameters {
  const s = 1705 / 1640;
  return {
    body: {
      anatomy: {
        sex: "female",
        bodyFatPercentage: 21.0,
        stature: 1705,
        chestCircumference: 855 * s,
        bustPointWidth: 186 * s,
        underbustCircumference: 755 * s,
        sideNeckToBustPoint: 248 * s,
        waistCircumference: 685 * s,
        hipCircumference: 935 * s,
        neckBaseCircumference: 342 * s,
        neckCircumference: 318 * s,
        upperArmLength: 315 * s,
        forearmLength: 248 * s,
        elbowCircumference: 238 * s,
        wristCircumference: 152 * s,
        thighCircumference: 545 * s,
        kneeCircumference: 356 * s,
        calfCircumference: 348 * s,
        handCircumference: 186 * s,
        backNeckToWaist: 382 * s,
        acrossBackShoulderWidth: 368 * s,
        highHipCircumference: 838 * s,
        upperArmCircumference: 274 * s,
        forearmCircumference: 232 * s,
        inseam: 765 * s,
      },
    },
    head: {
      length: 186.5,
      cephalicIndex: 77.2,
      circumference: 546.0,
      height: 215.0,
      faceHeight: 118.5,
      faceWidth: 132.0,
      mandibularWidth: 96.5,
      minimumFrontalWidth: 105.0,
      mouthOpening: 50,
      mandibularLaterotrusion: 10,
      face: {
        eyePair: {
          left: { palpebralFissureLength: 28.2, palpebralFissureHeight: 8.6 },
          right: { palpebralFissureLength: 28.2, palpebralFissureHeight: 8.6 },
        },
        intercanthalWidth: 31.2,
        nose: { width: 32.5, height: 52.0, protrusion: 19.5 },
        mouth: {
          width: 48.0,
          upperVermilionHeight: 7.4,
          lowerVermilionHeight: 8.4,
        },
      },
      earPair: {
        left: { length: 60.0, breadth: 28.5, protrusion: 21.5 },
        right: { length: 60.0, breadth: 28.5, protrusion: 21.5 },
      },
    },
    extremities: {
      hands: {
        left: {
          handLength: 179 * s,
          palmLength: 106 * s,
          handBreadth: 80 * s,
          thumbLength: 54 * s,
        },
        right: {
          handLength: 179 * s,
          palmLength: 106 * s,
          handBreadth: 80 * s,
          thumbLength: 54 * s,
        },
      },
      feet: {
        left: {
          footLength: 244 * s,
          footBreadth: 91 * s,
          ankleHeight: 62 * s,
        },
        right: {
          footLength: 244 * s,
          footBreadth: 91 * s,
          ankleHeight: 62 * s,
        },
      },
    },
  };
}

/** Wardrobe color map for Draco's dark charcoal coat, white shirt collar, and bare hands. */
function dracoPartColors(): Readonly<Record<string, number>> {
  const skin = 0xebd3c0;
  const coat = 0x2d333d;
  const coatLapel = 0x353c48;
  const whiteCollar = 0xedf0f5;
  const trousers = 0x20252e;
  const boots = 0x181a20;

  const map: Record<string, number> = {
    head: skin,
    neck: skin,
    spine: coat,
    chest: coat,
    upperChest: whiteCollar,
    hips: coat,
    leftShoulder: coatLapel,
    rightShoulder: coatLapel,
    leftUpperArm: coat,
    rightUpperArm: coat,
    leftLowerArm: coat,
    rightLowerArm: coat,
    leftHand: skin,
    rightHand: skin,
    leftUpperLeg: coat,
    rightUpperLeg: coat,
    leftLowerLeg: trousers,
    rightLowerLeg: trousers,
    leftFoot: boots,
    rightFoot: boots,
    leftToes: boots,
    rightToes: boots,
  };
  for (const side of ["left", "right"] as const) {
    for (const finger of ["Thumb", "Index", "Middle", "Ring", "Little"] as const) {
      for (const seg of ["Metacarpal", "Proximal", "Intermediate", "Distal"] as const) {
        map[`${side}${finger}${seg}`] = skin;
      }
    }
  }
  return map;
}

/** Reflect canonical world coordinates (x, y, z) into Human drawing coordinates (z, y, x). */
function reflectToHumanSpace(v: IAutoMovieVector3): IAutoMovieVector3 {
  return { x: v.z, y: v.y, z: v.x };
}

/** Clamp cartoon face cues so intervals remain strictly ordered and non-overlapping. */
function normalizeFaceCues(
  raw: readonly AutoMovieRenderHumanCartoon.IFaceCue[],
): readonly AutoMovieRenderHumanCartoon.IFaceCue[] {
  const sorted = [...raw].sort((a, b) => a.at - b.at);
  const out: AutoMovieRenderHumanCartoon.IFaceCue[] = [];
  for (const cue of sorted) {
    const prev = out[out.length - 1];
    if (prev !== undefined) {
      const prevEase = prev.ease ?? 0;
      const minStart = prev.at + prevEase + 0.05;
      if (cue.at <= minStart) {
        if (prev.hold !== undefined) prev.hold = 0;
        const shiftedAt = Math.max(cue.at, minStart + 0.05);
        out.push({ ...cue, at: shiftedAt });
        continue;
      }
      if (prev.hold !== undefined && prev.at + prevEase + prev.hold > cue.at - 0.05) {
        prev.hold = Math.max(0, cue.at - prev.at - prevEase - 0.05);
      }
    }
    out.push({ ...cue });
  }
  return out;
}

/** Build Draco's 6-beat FACS expression arc across the 52 s silent film. */
function buildDracoFaceCues(
  t: IDracoFaceTiming,
): readonly AutoMovieRenderHumanCartoon.IFaceCue[] {
  return normalizeFaceCues([
    // Beat 1: brisk, composed professional reserve
    {
      at: 0,
      units: [
        { unit: "browLowerer", intensity: 0.22, side: "both" },
        { unit: "lipPressor", intensity: 0.2, side: "both" },
      ],
    },
    // Beat 1 end: sees repaired gold-tooled leather cover — brief softening
    {
      at: t.dracoAtDeskAt + 0.35,
      ease: 0.45,
      hold: 0.7,
      units: [
        { unit: "lipCornerPuller", intensity: 0.2, side: "both" },
      ],
    },
    // Beat 2: composed courtesy during formal handover & nod
    {
      at: t.rowanGripEndAt + 0.4,
      ease: 0.35,
      hold: 0.8,
      units: [
        { unit: "cheekRaiser", intensity: 0.16, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.26, side: "both" },
        { unit: "lipsPart", intensity: 0.12, side: "both" },
      ],
      jaw: { opening: 3 },
    },
    // Beat 3: brisk aisle walk back to calm poise
    {
      at: t.dracoLiftedAt + 1.1,
      ease: 0.4,
      hold: 0.5,
      units: [
        { unit: "browLowerer", intensity: 0.14, side: "both" },
        { unit: "lipPressor", intensity: 0.12, side: "both" },
      ],
    },
    // Beat 3: over-the-shoulder parting glance — warmth catching Rowan's eye
    {
      at: t.partingGlanceAt,
      ease: 0.35,
      hold: 1.4,
      units: [
        { unit: "innerBrowRaiser", intensity: 0.14, side: "both" },
        { unit: "cheekRaiser", intensity: 0.22, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.3, side: "both" },
      ],
    },
    // Beat 4: threshold quiet resolve between gold doorway and silver moonlight
    {
      at: t.doorwayHaltAt + 0.4,
      ease: 0.4,
      hold: 1.2,
      units: [
        { unit: "lipPressor", intensity: 0.14, side: "both" },
      ],
    },
    // Beat 4: deep anatomical exhale on moonlit bench — jaw/brow visibly soften
    {
      at: t.dracoSeatedAt + 0.1,
      ease: 0.55,
      hold: 1.5,
      units: [
        { unit: "lidDroop", intensity: 0.14, side: "both" },
        { unit: "lipsPart", intensity: 0.18, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.22, side: "both" },
      ],
      jaw: { opening: 4.5 },
    },
    // Beat 5: turns from box to empty bench seat, double-pat, clear expectant gaze
    {
      at: t.seatPatAt + 0.9,
      ease: 0.45,
      hold: 2.0,
      units: [
        { unit: "outerBrowRaiser", intensity: 0.14, side: "both" },
        { unit: "cheekRaiser", intensity: 0.32, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.46, side: "both" },
        { unit: "lipsPart", intensity: 0.14, side: "both" },
      ],
      jaw: { opening: 3.5 },
    },
    // Beat 6: watches Rowan leave desk and cross moonlight — warm glowing smile
    {
      at: t.rowanNodAt + 1.2,
      ease: 0.6,
      hold: 1.8,
      units: [
        { unit: "cheekRaiser", intensity: 0.58, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.72, side: "both" },
      ],
    },
    // Beat 6 finale: serene, radiant shared smile side-by-side
    {
      at: t.rowanSeatedAt + 0.2,
      ease: 0.65,
      units: [
        { unit: "cheekRaiser", intensity: 0.7, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.84, side: "both" },
        { unit: "lipsPart", intensity: 0.14, side: "both" },
      ],
      jaw: { opening: 3 },
    },
  ]);
}

/**
 * Prepare Draco Malfoy's canonical Polygon Man body and motion model once.
 */
export function prepareDracoSubject(): IDracoSubject {
  const params = createDracoHumanParameters();
  const canonical = AutoMovieHumanCanonicalBody.prepare(params, {
    id: DRACO_SUBJECT_ID,
    mass: 58,
  });
  const body = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
    "female",
  );
  const display = AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  return {
    id: DRACO_SUBJECT_ID,
    canonical,
    body,
    display,
  };
}

/**
 * Mount Draco Malfoy as a native `@automovie/human` Polygon Man figure with
 * cartoon facial expressions, pale-blonde low-tied nape hair accessory, and
 * gleaming silver Hogwarts faculty lapel badge.
 */
export function createDracoActor(
  subject: IDracoSubject,
  timing: IDracoFaceTiming,
  gazeWorldAt?: (filmSeconds: number) => IAutoMovieVector3 | undefined,
): IDracoActor {
  const figure = AutoMovieRenderHumanPolygon.createFigure({
    evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
    partColors: dracoPartColors(),
    profile: subject.canonical.profile,
  });

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const accessoryMeshes: THREE.Mesh[] = [];

  for (const mesh of figure.drawing.parts.values()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      mesh.material.roughness = 0.66;
      mesh.material.metalness = 0.04;
    }
  }

  // Pale-blonde hair crown + low-tied nape chignon (head-local: +X forward, +Y up, +Z left)
  const blondeHairMat = new THREE.MeshStandardMaterial({
    color: 0xe6d89e,
    roughness: 0.56,
    metalness: 0.06,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x20242c,
    roughness: 0.72,
    metalness: 0.05,
  });
  const silverBadgeMat = new THREE.MeshStandardMaterial({
    color: 0xdce4ee,
    emissive: 0x252c36,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.88,
  });
  ownedMaterials.push(blondeHairMat, ribbonMat, silverBadgeMat);

  const headBounds = figure.drawing.head;
  const headCenterY = (headBounds.min[1] + headBounds.max[1]) * 0.5;
  const headHalfW = (headBounds.max[2] - headBounds.min[2]) * 0.5;
  const headHalfD = (headBounds.max[0] - headBounds.min[0]) * 0.5;

  const hairCrownGeo = new THREE.SphereGeometry(
    Math.max(headHalfW, headHalfD) * 1.03,
    16,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.62,
  );
  ownedGeometries.push(hairCrownGeo);
  const hairCrown = new THREE.Mesh(hairCrownGeo, blondeHairMat);
  hairCrown.name = "draco.accessory.hairCrown";
  hairCrown.position.set(-0.012, headCenterY + 0.018, 0);
  hairCrown.scale.set(1.02, 0.96, 1.02);
  hairCrown.castShadow = true;
  figure.drawing.head.object.add(hairCrown);
  accessoryMeshes.push(hairCrown);

  // Swept side-parted blonde hair back veil curving neatly toward the nape
  const hairBackGeo = new THREE.SphereGeometry(headHalfW * 0.98, 14, 10);
  ownedGeometries.push(hairBackGeo);
  const hairBack = new THREE.Mesh(hairBackGeo, blondeHairMat);
  hairBack.name = "draco.accessory.hairBack";
  hairBack.position.set(-headHalfD * 0.52, headCenterY - 0.012, 0);
  hairBack.scale.set(0.74, 1.08, 0.94);
  hairBack.castShadow = true;
  figure.drawing.head.object.add(hairBack);
  accessoryMeshes.push(hairBack);

  // Low-tied blonde nape chignon/bun + dark ribbon tie
  const bunGeo = new THREE.SphereGeometry(0.044, 14, 10);
  ownedGeometries.push(bunGeo);
  const bun = new THREE.Mesh(bunGeo, blondeHairMat);
  bun.name = "draco.accessory.napeBun";
  bun.position.set(-headHalfD * 1.06, headBounds.min[1] + 0.036, 0);
  bun.scale.set(0.95, 0.88, 1.08);
  bun.castShadow = true;
  figure.drawing.head.object.add(bun);
  accessoryMeshes.push(bun);

  const tieGeo = new THREE.TorusGeometry(0.028, 0.006, 8, 14);
  ownedGeometries.push(tieGeo);
  const tie = new THREE.Mesh(tieGeo, ribbonMat);
  tie.name = "draco.accessory.napeTie";
  tie.position.set(-headHalfD * 0.86, headBounds.min[1] + 0.04, 0);
  tie.rotation.y = Math.PI * 0.5;
  figure.drawing.head.object.add(tie);
  accessoryMeshes.push(tie);

  // Gleaming silver Hogwarts faculty lapel badge on left upper chest lapel
  const chestGroup =
    figure.drawing.bones.get("upperChest") ?? figure.drawing.bones.get("chest");
  if (chestGroup !== undefined) {
    const badgeGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.005, 12);
    ownedGeometries.push(badgeGeo);
    const badge = new THREE.Mesh(badgeGeo, silverBadgeMat);
    badge.name = "draco.accessory.facultyBadge";
    // Human-space chest: +X forward, +Y up, +Z left
    badge.position.set(0.098, 0.045, 0.068);
    badge.rotation.z = Math.PI * 0.5;
    chestGroup.add(badge);
    accessoryMeshes.push(badge);
  }

  const driverResult = AutoMovieRenderHumanCartoon.prepareDriver({
    seed: "night-margin-face-draco",
    blink: "rest",
    gazeAt:
      gazeWorldAt === undefined
        ? undefined
        : (t: number) => {
            const worldTarget = gazeWorldAt(t);
            return worldTarget === undefined
              ? undefined
              : reflectToHumanSpace(worldTarget);
          },
    cues: buildDracoFaceCues(timing),
  });
  if (!driverResult.success) {
    throw new Error(
      `Failed to prepare Draco face driver: ${JSON.stringify(driverResult.errors)}`,
    );
  }
  const faceDriver = driverResult.value;

  const root = new THREE.Group();
  root.name = `actor.${DRACO_SUBJECT_ID}`;
  root.matrixAutoUpdate = false;
  root.matrix.fromArray([...AutoMovieHumanCanonicalBody.REFLECTION]);
  root.add(figure.object);

  const bindExclusions = (): void => {
    const existingBody = AutoMovieRenderCollisionSource.jointedBody(
      figure.drawing.object,
    );
    if (existingBody === undefined) return;
    const bodyMeshes: THREE.Object3D[] = [];
    const faceAndAccMeshes: THREE.Object3D[] = [...accessoryMeshes];
    figure.drawing.object.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (
          obj.name.startsWith("human.cartoon.") ||
          (obj.parent?.name.startsWith("human.cartoon.") ?? false) ||
          obj.name.startsWith("draco.accessory.")
        ) {
          if (!faceAndAccMeshes.includes(obj)) faceAndAccMeshes.push(obj);
        } else if (obj.visible) {
          bodyMeshes.push(obj);
        }
      }
    });
    const allParts = new Set<THREE.Object3D>([
      ...existingBody.parts,
      ...bodyMeshes,
      ...faceAndAccMeshes,
    ]);
    const exclusions: [THREE.Object3D, THREE.Object3D][] = [
      ...existingBody.exclusions.map(
        ([a, b]): [THREE.Object3D, THREE.Object3D] => [a, b],
      ),
    ];
    for (const fm of faceAndAccMeshes) {
      for (const bm of bodyMeshes) exclusions.push([fm, bm]);
      for (const fm2 of faceAndAccMeshes) {
        if (fm !== fm2) exclusions.push([fm, fm2]);
      }
    }
    AutoMovieRenderCollisionSource.bindJointedBody(figure.drawing.object, {
      parts: [...allParts],
      exclusions,
      give: AutoMovieEngineKinematics.HUMANOID_SKIN_GIVE,
    });
  };

  let exclusionsBound = false;

  return {
    id: DRACO_SUBJECT_ID,
    root,
    figure,
    place(pose: IAutoMoviePose, filmSeconds: number): void {
      const posed = subject.display.posed(pose);
      const headPlaced = posed.find((b) => b.bone === "head");
      const headTransform: IAutoMovieRigidTransform =
        headPlaced !== undefined
          ? {
              position: headPlaced.position,
              rotation: headPlaced.rotation,
            }
          : {
              position: { x: 0, y: 1.56, z: 0 },
              rotation: { x: 0, y: 0, z: 0, w: 1 },
            };
      const faceSample = faceDriver(filmSeconds, headTransform);
      figure.place(
        { posed, compression: pose.compression },
        faceSample.head,
        faceSample.expression,
      );
      if (!exclusionsBound) {
        bindExclusions();
        exclusionsBound = true;
      }
    },
    dispose(): void {
      for (const geo of ownedGeometries) geo.dispose();
      for (const mat of ownedMaterials) mat.dispose();
      figure.dispose();
      root.clear();
    },
  };
}
