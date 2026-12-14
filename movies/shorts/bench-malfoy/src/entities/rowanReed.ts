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

/** Subject identifier for Rowan Reed in `night-margin`. */
export const ROWAN_SUBJECT_ID = "rowan" as const;

/** Prepared canonical body and motion rig for Rowan Reed. */
export interface IRowanSubject {
  readonly id: typeof ROWAN_SUBJECT_ID;
  readonly canonical: IAutoMovieHumanCanonicalBody.IBody;
  readonly body: IAutoMovieMotionHumanBody;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
}

/** Mounted Polygon Man figure and cartoon face controller for Rowan Reed. */
export interface IRowanActor {
  readonly id: typeof ROWAN_SUBJECT_ID;
  readonly root: THREE.Group;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  place(pose: IAutoMoviePose, filmSeconds: number): void;
  dispose(): void;
}

/** Scene timing landmarks needed by Rowan's cartoon facial expression cues. */
export interface IRowanFaceTiming {
  readonly dracoAtDeskAt: number;
  readonly lidCloseStartAt: number;
  readonly rowanGripEndAt: number;
  readonly dracoLiftedAt: number;
  readonly partingGlanceAt: number;
  readonly dracoSeatedAt: number;
  readonly seatPatAt: number;
  readonly rowanNodAt: number;
  readonly rowanSeatedAt: number;
}

/**
 * Canonical adult male anthropometry for Rowan Reed (mid-30s, steady build with
 * broad shoulders, stature 1790 mm, mass 76 kg).
 */
export function createRowanHumanParameters(): IAutoMovieHumanParameters {
  const s = 1790 / 1755.81;
  const shoulderScale = 1.05;
  return {
    body: {
      anatomy: {
        sex: "male",
        bodyFatPercentage: 15.5,
        stature: 1790,
        chestCircumference: 995.0 * s * (0.5 + 0.5 * shoulderScale),
        bustPointWidth: 218.0 * s * shoulderScale,
        underbustCircumference: 920.0 * s,
        sideNeckToBustPoint: 274.0 * s,
        waistCircumference: 830.0 * s,
        hipCircumference: 970.0 * s,
        neckBaseCircumference: 406.0 * s,
        neckCircumference: 378.0 * s,
        upperArmLength: 342.0 * s,
        forearmLength: 271.0 * s,
        elbowCircumference: 276.0 * s,
        wristCircumference: 174.0 * s,
        thighCircumference: 590.0 * s,
        kneeCircumference: 386.0 * s,
        calfCircumference: 378.0 * s,
        handCircumference: 214.0 * s,
        backNeckToWaist: 404.0 * s,
        acrossBackShoulderWidth: 424.0 * s * shoulderScale,
        highHipCircumference: 880.0 * s,
        upperArmCircumference: 336.0 * s,
        forearmCircumference: 278.0 * s,
        inseam: 755.0 * s,
      },
    },
    head: {
      length: 197.5,
      cephalicIndex: 77.0,
      circumference: 569.0,
      height: 228.0,
      faceHeight: 127.5,
      faceWidth: 141.0,
      mandibularWidth: 105.0,
      minimumFrontalWidth: 111.5,
      mouthOpening: 54,
      mandibularLaterotrusion: 11,
      face: {
        eyePair: {
          left: { palpebralFissureLength: 28.8, palpebralFissureHeight: 8.3 },
          right: { palpebralFissureLength: 28.8, palpebralFissureHeight: 8.3 },
        },
        intercanthalWidth: 32.7,
        nose: { width: 36.1, height: 56.6, protrusion: 21.0 },
        mouth: {
          width: 51.0,
          upperVermilionHeight: 7.5,
          lowerVermilionHeight: 8.7,
        },
      },
      earPair: {
        left: { length: 64.7, breadth: 30.8, protrusion: 24.2 },
        right: { length: 64.7, breadth: 30.8, protrusion: 24.2 },
      },
    },
    extremities: {
      hands: {
        left: {
          handLength: 194 * s,
          palmLength: 117 * s,
          handBreadth: 90 * s,
          thumbLength: 59 * s,
        },
        right: {
          handLength: 194 * s,
          palmLength: 117 * s,
          handBreadth: 90 * s,
          thumbLength: 59 * s,
        },
      },
      feet: {
        left: {
          footLength: 270 * s,
          footBreadth: 101 * s,
          ankleHeight: 67 * s,
        },
        right: {
          footLength: 270 * s,
          footBreadth: 101 * s,
          ankleHeight: 67 * s,
        },
      },
    },
  };
}

/** Wardrobe color map for Rowan's charcoal waistcoat, off-white shirt sleeves, and bare hands. */
function rowanPartColors(): Readonly<Record<string, number>> {
  const skin = 0xdcb89b;
  const waistcoat = 0x262930;
  const shirt = 0xe4dfd3;
  const trousers = 0x22252b;
  const shoes = 0x2c1f17;

  const map: Record<string, number> = {
    head: skin,
    neck: skin,
    spine: waistcoat,
    chest: waistcoat,
    upperChest: waistcoat,
    hips: trousers,
    leftShoulder: shirt,
    rightShoulder: shirt,
    leftUpperArm: shirt,
    rightUpperArm: shirt,
    leftLowerArm: shirt,
    rightLowerArm: shirt,
    leftHand: skin,
    rightHand: skin,
    leftUpperLeg: trousers,
    rightUpperLeg: trousers,
    leftLowerLeg: trousers,
    rightLowerLeg: trousers,
    leftFoot: shoes,
    rightFoot: shoes,
    leftToes: shoes,
    rightToes: shoes,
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

/** Build Rowan's 6-beat FACS expression arc across the 52 s silent film. */
function buildRowanFaceCues(
  t: IRowanFaceTiming,
): readonly AutoMovieRenderHumanCartoon.IFaceCue[] {
  return normalizeFaceCues([
    // Beat 1: quiet absorbed focus inspecting repaired spine
    {
      at: 0,
      units: [{ unit: "browLowerer", intensity: 0.28, side: "both" }],
    },
    // Beat 1: hears footsteps, lifts head with warm welcoming recognition
    {
      at: Math.max(1.5, t.dracoAtDeskAt - 1.2),
      ease: 0.45,
      hold: 1.5,
      units: [
        { unit: "cheekRaiser", intensity: 0.34, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.42, side: "both" },
      ],
    },
    // Beat 2: calm professional focus closing & sliding the archival box
    {
      at: t.lidCloseStartAt,
      ease: 0.35,
      hold: 2.5,
      units: [{ unit: "browLowerer", intensity: 0.14, side: "both" }],
    },
    // Beat 2: polite warm eye contact after stepping back from desk
    {
      at: t.rowanGripEndAt + 0.35,
      ease: 0.35,
      hold: 1.6,
      units: [
        { unit: "cheekRaiser", intensity: 0.28, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.38, side: "both" },
        { unit: "lipsPart", intensity: 0.14, side: "both" },
      ],
      jaw: { opening: 3.5 },
    },
    // Beat 3: brief wistful stillness as Draco heads for the open exit
    {
      at: t.dracoLiftedAt + 2.2,
      ease: 0.4,
      hold: 1.4,
      units: [
        { unit: "innerBrowRaiser", intensity: 0.36, side: "both" },
        { unit: "lipCornerDepressor", intensity: 0.18, side: "both" },
      ],
    },
    // Beat 3: catches her over-the-shoulder glance — warm relief & open invitation
    {
      at: t.partingGlanceAt + 0.25,
      ease: 0.35,
      hold: 2.2,
      units: [
        { unit: "cheekRaiser", intensity: 0.42, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.48, side: "both" },
        { unit: "lipsPart", intensity: 0.15, side: "both" },
      ],
      jaw: { opening: 3.5 },
    },
    // Beat 4-5: soft, respectful warmth watching her breathe and pat the bench
    {
      at: t.dracoSeatedAt,
      ease: 0.6,
      hold: 3.5,
      units: [
        { unit: "cheekRaiser", intensity: 0.28, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.34, side: "both" },
      ],
    },
    // Beat 6: reserve visibly melts into a radiant, heartfelt smile + nod
    {
      at: t.rowanNodAt - 0.3,
      ease: 0.45,
      hold: 2.4,
      units: [
        { unit: "cheekRaiser", intensity: 0.74, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.88, side: "both" },
        { unit: "lipsPart", intensity: 0.18, side: "both" },
      ],
      jaw: { opening: 4.5 },
    },
    // Beat 6 finale: serene, glowing smile beside her in moonlight
    {
      at: t.rowanSeatedAt,
      ease: 0.55,
      units: [
        { unit: "cheekRaiser", intensity: 0.72, side: "both" },
        { unit: "lipCornerPuller", intensity: 0.84, side: "both" },
        { unit: "lipsPart", intensity: 0.14, side: "both" },
      ],
      jaw: { opening: 3 },
    },
  ]);
}

/**
 * Prepare Rowan Reed's canonical Polygon Man body and motion model once.
 */
export function prepareRowanSubject(): IRowanSubject {
  const params = createRowanHumanParameters();
  const canonical = AutoMovieHumanCanonicalBody.prepare(params, {
    id: ROWAN_SUBJECT_ID,
    mass: 76,
  });
  const body = AutoMovieMotionHumanBody.create(
    canonical.skeleton,
    canonical.profile,
    canonical.anthropometry,
    "male",
  );
  const display = AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
  return {
    id: ROWAN_SUBJECT_ID,
    canonical,
    body,
    display,
  };
}

/**
 * Mount Rowan Reed as a native `@automovie/human` Polygon Man figure with
 * cartoon facial expressions, short dark-brown hair cap, and matching silver
 * Hogwarts faculty lapel badge.
 */
export function createRowanActor(
  subject: IRowanSubject,
  timing: IRowanFaceTiming,
  gazeWorldAt?: (filmSeconds: number) => IAutoMovieVector3 | undefined,
): IRowanActor {
  const figure = AutoMovieRenderHumanPolygon.createFigure({
    evaluate: () => AutoMovieHumanCanonicalBody.display(subject.canonical),
    partColors: rowanPartColors(),
    profile: subject.canonical.profile,
  });

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const accessoryMeshes: THREE.Mesh[] = [];

  for (const mesh of figure.drawing.parts.values()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      mesh.material.roughness = 0.68;
      mesh.material.metalness = 0.04;
    }
  }

  // Short dark-brown hair cap + matching silver Hogwarts faculty lapel badge
  const darkBrownHairMat = new THREE.MeshStandardMaterial({
    color: 0x3b281c,
    roughness: 0.72,
    metalness: 0.04,
  });
  const silverBadgeMat = new THREE.MeshStandardMaterial({
    color: 0xdce4ee,
    emissive: 0x252c36,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.88,
  });
  ownedMaterials.push(darkBrownHairMat, silverBadgeMat);

  const headBounds = figure.drawing.head;
  const headCenterY = (headBounds.min[1] + headBounds.max[1]) * 0.5;
  const headHalfW = (headBounds.max[2] - headBounds.min[2]) * 0.5;
  const headHalfD = (headBounds.max[0] - headBounds.min[0]) * 0.5;

  const hairCapGeo = new THREE.SphereGeometry(
    Math.max(headHalfW, headHalfD) * 1.03,
    16,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.56,
  );
  ownedGeometries.push(hairCapGeo);
  const hairCap = new THREE.Mesh(hairCapGeo, darkBrownHairMat);
  hairCap.name = "rowan.accessory.hairCap";
  hairCap.position.set(-0.012, headCenterY + 0.02, 0);
  hairCap.scale.set(1.02, 0.94, 1.02);
  hairCap.castShadow = true;
  figure.drawing.head.object.add(hairCap);
  accessoryMeshes.push(hairCap);

  const hairBackGeo = new THREE.SphereGeometry(headHalfW * 0.94, 12, 10);
  ownedGeometries.push(hairBackGeo);
  const hairBack = new THREE.Mesh(hairBackGeo, darkBrownHairMat);
  hairBack.name = "rowan.accessory.hairBack";
  hairBack.position.set(-headHalfD * 0.5, headCenterY + 0.008, 0);
  hairBack.scale.set(0.68, 0.84, 0.92);
  hairBack.castShadow = true;
  figure.drawing.head.object.add(hairBack);
  accessoryMeshes.push(hairBack);

  // Matching gleaming silver Hogwarts faculty lapel badge on left waistcoat chest
  const chestGroup =
    figure.drawing.bones.get("upperChest") ?? figure.drawing.bones.get("chest");
  if (chestGroup !== undefined) {
    const badgeGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.005, 12);
    ownedGeometries.push(badgeGeo);
    const badge = new THREE.Mesh(badgeGeo, silverBadgeMat);
    badge.name = "rowan.accessory.facultyBadge";
    badge.position.set(0.106, 0.045, 0.072);
    badge.rotation.z = Math.PI * 0.5;
    chestGroup.add(badge);
    accessoryMeshes.push(badge);
  }

  const driverResult = AutoMovieRenderHumanCartoon.prepareDriver({
    seed: "night-margin-face-rowan",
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
    cues: buildRowanFaceCues(timing),
  });
  if (!driverResult.success) {
    throw new Error(
      `Failed to prepare Rowan face driver: ${JSON.stringify(driverResult.errors)}`,
    );
  }
  const faceDriver = driverResult.value;

  const root = new THREE.Group();
  root.name = `actor.${ROWAN_SUBJECT_ID}`;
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
          obj.name.startsWith("rowan.accessory.")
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
    id: ROWAN_SUBJECT_ID,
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
              position: { x: 0, y: 1.65, z: 0 },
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
