import { AutoMovieEngineBoneIndex } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanPerformer,
  IAutoMoviePose,
  IAutoMovieResolvedBones,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";
import { AutoMovieRenderHumanPolygon } from "@automovie/render";
import * as THREE from "three";

import { TollHumanParams } from "../../../laws/motion/TollHumanParams";

/**
 * Unnamed medieval knight of "Toll", staged strictly with the canonical
 * `@automovie/human` Polygon Man (`docs/body/brief/cast/knight.md#appearance`,
 * `#carrying`, `#knee`, `docs/research/history/mont-cenis.md#clothing`).
 *
 * Uses one prepared canonical body for both motion planning and polygon-man
 * display (`AutoMovieHumanCanonicalBody.prepare` ->
 * `AutoMovieMotionHumanBody.create` -> `AutoMovieRenderHumanPolygon.createFigure`
 * under `AutoMovieHumanCanonicalBody.REFLECTION`), accented with rigid
 * canonical-space medieval costume cues mounted onto the resolved bone frames:
 * - wet dark charcoal-slate wool cloak cape with an articulated right-front
 *   fold drawn across the wrapped panel in Beat 7 (`setCloakDrape`);
 * - brass brigandine stud plate on the chest revealed beneath the cloak;
 * - dark leather waist belt anchoring the brown belt-purse;
 * - torn right-knee cloth and reddened abrasion mark revealed on Beat 4 impact
 *   (`setKneeInjured`).
 *
 * @evidence docs/body/brief/cast/knight.md Realizes the broad-shouldered knight in a wet dark wool cloak over brass-studded brigandine with muddy leather shoes and Beat 4's torn reddened right knee.
 * @evidence contracts/development/common.md#meaningful-documentation Documents canonical body preparation, performer entry placement, bone-driven pose updates, knee-injury and cloak-drape controls, and disposal.
 * @evidence contracts/development/design.md#principled-representation Shares one prepared canonical body between motion planning and polygon rendering so bone placements and silhouettes match exactly.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the performer record, Three.js root, pose/state updaters, and disposal.
 * @evidence contracts/development/entities.md#settings-realization Uses canonical Polygon Man exclusively, dark wet wool palette, brass brigandine studs, and Beat 4 right-knee scrape.
 * @evidence contracts/development/entities.md#object-shape Immutable body preparation and readonly scene handles with zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Drives every garment cue and injury mark deterministically from canonical resolved bones and film-second scalars.
 */
export class Knight {
  /** Subject identifier shared across performance chains and scene graph. */
  public static readonly SUBJECT_ID: string = "knight";

  /** Prepared canonical Human body (shared by motion and polygon display). */
  public readonly canonical: IAutoMovieHumanCanonicalBody.IBody;

  /** Prepared motion body derived from {@link canonical}. */
  public readonly body: IAutoMovieMotionHumanBody;

  /** Precomputed Human-frame display reader for fast deterministic seeking. */
  private readonly display: IAutoMovieHumanCanonicalBody.IDisplay;

  /** Canonical polygon-man figure with cartoon face. */
  private readonly figure: AutoMovieRenderHumanPolygon.IFigure;

  /** Root Three.js group added to the scene in canonical world coordinates. */
  public readonly object: THREE.Group;

  /** Canonical-space cloak cape & brigandine stud group riding `upperChest`/`chest`. */
  private readonly torsoRig: THREE.Group;

  /** Hinged right-front dark wool cloak fold drawn over the panel in Beat 7. */
  private readonly cloakDrapePivot: THREE.Group;

  /** Leather waist belt riding `hips`. */
  private readonly beltRig: THREE.Group;

  /** Torn wet cloth & reddened abrasion mark riding `rightLowerLeg` at the patella. */
  private readonly kneeInjuryRig: THREE.Group;

  /** Owned GPU geometries retired on {@link dispose}. */
  private readonly geometries: THREE.BufferGeometry[] = [];

  /** Owned GPU materials retired on {@link dispose}. */
  private readonly materials: THREE.Material[] = [];

  /** Owned canvas textures retired on {@link dispose}. */
  private readonly textures: THREE.Texture[] = [];

  /**
   * Construct the canonical Polygon Man knight (`1.785 m`, `82 kg`) and his
   * medieval cloak, brigandine studs, leather belt, and right-knee injury indicator.
   */
  public constructor() {
    // Broad-shouldered adult medieval knight (#appearance: "어깨가 다부진 성인 기사").
    const built = TollHumanParams.create({
      statureMm: 1785,
      shoulderScale: 1.07,
      bulkScale: 1.05,
      massKg: 82,
    });
    this.canonical = AutoMovieHumanCanonicalBody.prepare(built.params, {
      id: Knight.SUBJECT_ID,
      mass: built.mass,
    });
    this.body = AutoMovieMotionHumanBody.create(
      this.canonical.skeleton,
      this.canonical.profile,
      this.canonical.anthropometry,
    );
    this.display = AutoMovieHumanCanonicalBody.prepareDisplay(this.canonical);

    const restOutput = AutoMovieHumanCanonicalBody.display(this.canonical);
    this.figure = AutoMovieRenderHumanPolygon.createFigure({
      evaluate: () => restOutput,
      profile: this.canonical.profile,
    });
    this.applyMedievalPalette();

    this.object = new THREE.Group();
    this.object.name = Knight.SUBJECT_ID;

    // Reflect Human-frame polygon drawing (+X forward, +Z left) into canonical world (+Z forward, +X left).
    const reflected = new THREE.Group();
    reflected.name = "knight_polygon_reflected";
    reflected.matrixAutoUpdate = false;
    reflected.matrix.fromArray(AutoMovieHumanCanonicalBody.REFLECTION);
    reflected.add(this.figure.object);
    this.object.add(reflected);

    const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // Wet dark charcoal-slate wool cloak material (#appearance: "비에 젖은 짙은 모직 망토").
    const cloakMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x222830,
        roughness: 0.62,
        metalness: 0.06,
        side: THREE.DoubleSide,
      }),
    );
    // Brass brigandine rivet heads (#appearance: "가슴께 황동 징").
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9ad46,
        roughness: 0.28,
        metalness: 0.84,
      }),
    );
    // Dark leather waist belt for the brown purse.
    const beltMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x452d1a,
        roughness: 0.72,
        metalness: 0.08,
      }),
    );

    // 1. Torso rig: rear wet wool cloak cape, proud brass brigandine studs, and Beat 7 cloak drape fold,
    // positioned cleanly outside the polygon torso so zero meshes self-penetrate.
    this.torsoRig = new THREE.Group();
    this.torsoRig.name = "knight_cloak_and_brigandine";

    // Rear wet wool cloak drape hanging cleanly behind the knight's back (`z = -0.235 m`), clearing chest and kneeling right leg.
    const rearCape = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.42, 0.72, 0.022)),
      cloakMat,
    );
    rearCape.position.set(0, -0.24, -0.235);
    rearCape.rotation.x = 0.22;
    rearCape.castShadow = true;
    rearCape.receiveShadow = true;
    this.torsoRig.add(rearCape);

    // Subtle brass brigandine stud matrix cleanly proud of upper-front chest (`z = 0.152 m`, #appearance).
    const studGeom = trackGeom(new THREE.SphereGeometry(0.007, 8, 6));
    for (let row = 0; row < 2; row++) {
      for (let col = -2; col <= 2; col++) {
        const stud = new THREE.Mesh(studGeom, brassMat);
        stud.position.set(col * 0.044, 0.045 - row * 0.042, 0.152);
        this.torsoRig.add(stud);
      }
    }

    // Brass cloak clasp cleanly at throat (`z = 0.148 m`).
    const clasp = new THREE.Mesh(
      trackGeom(new THREE.TorusGeometry(0.02, 0.005, 8, 14)),
      brassMat,
    );
    clasp.position.set(0, 0.115, 0.148);
    this.torsoRig.add(clasp);

    // Hinged right-shoulder dark wool cloak wing swept diagonally over the upper corner of the wrapped panel in Beat 7 (#s01-b07).
    // Sculpted as a single curved cloth sheet connecting smoothly from right collar/shoulder (`x = -0.23, z = 0.175`)
    // forward across the upper-right panel corner (`x = +0.16, z = 0.288`) so it reads as continuous shoulder cloth.
    this.cloakDrapePivot = new THREE.Group();
    this.cloakDrapePivot.name = "knight_cloak_drape_flap";
    this.cloakDrapePivot.position.set(-0.22, 0.17, 0.17);
    const drapeGeom = trackGeom(new THREE.PlaneGeometry(0.4, 0.24, 8, 4));
    const drapePos = drapeGeom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < drapePos.count; i++) {
      // Normalize local u ∈ [0, 1] from right-shoulder anchor (0) to swept corner over panel (1), v ∈ [-1, 1] bottom..top.
      const u: number = (drapePos.getX(i) + 0.2) / 0.4;
      const v: number = drapePos.getY(i) / 0.12;
      // Local X runs from 0 (right shoulder) across to +0.39 m (over upper panel corner).
      const lx: number = u * 0.39;
      // Diagonal top edge dips gently from shoulder collar (`+0.07`) across panel top (`+0.08`); bottom drapes lower over panel.
      const bottomY: number = -0.07 - u * 0.09;
      const topY: number = 0.07 + Math.sin(u * Math.PI) * 0.025 + u * 0.015;
      const ly: number = bottomY + (v * 0.5 + 0.5) * (topY - bottomY);
      // Smooth rapid forward arc in Z: connects at right shoulder (`z = 0.02`) and sweeps continuously IN FRONT of panel (`z = 0.11`).
      const fastArc: number = Math.pow(u, 0.35);
      const lz: number = 0.02 + fastArc * 0.092;
      drapePos.setXYZ(i, lx, ly, lz);
    }
    drapeGeom.computeVertexNormals();
    const frontFold = new THREE.Mesh(drapeGeom, cloakMat);
    frontFold.castShadow = true;
    this.cloakDrapePivot.add(frontFold);
    this.cloakDrapePivot.visible = false;
    this.torsoRig.add(this.cloakDrapePivot);
    this.object.add(this.torsoRig);

    // 2. Leather waist belt encircling true waist (`y = 0.145 m` above hip crease) so kneeling left thigh clears buckle.
    this.beltRig = new THREE.Group();
    this.beltRig.name = "knight_belt";
    const beltBand = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.205, 0.208, 0.036, 18, 1, true)),
      beltMat,
    );
    beltBand.scale.set(1.16, 1.0, 0.88);
    beltBand.position.set(0, 0.145, 0);
    const buckle = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.04, 0.034, 0.008)),
      brassMat,
    );
    buckle.position.set(0, 0.145, 0.194);
    this.beltRig.add(beltBand, buckle);
    this.object.add(this.beltRig);

    // 3. Single non-overlapping curved knee-injury patch riding cleanly proud of `rightLowerLeg` (#s01-b04, #knee).
    this.kneeInjuryRig = new THREE.Group();
    this.kneeInjuryRig.name = "knight_right_knee_injury";
    const injuryTex: THREE.Texture | null = this.buildKneeInjuryTexture();
    const injuryMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: injuryTex === null ? 0x9e2b25 : 0xffffff,
        ...(injuryTex === null ? {} : { map: injuryTex }),
        roughness: 0.65,
        side: THREE.DoubleSide,
      }),
    );
    const injuryPatch = new THREE.Mesh(
      trackGeom(
        new THREE.CylinderGeometry(
          0.084,
          0.082,
          0.115,
          12,
          1,
          true,
          -Math.PI * 0.36,
          Math.PI * 0.72,
        ),
      ),
      injuryMat,
    );
    injuryPatch.position.set(0, -0.025, 0.01);
    this.kneeInjuryRig.add(injuryPatch);
    this.kneeInjuryRig.visible = false;
    this.object.add(this.kneeInjuryRig);
  }

  /**
   * Build the `IAutoMovieMotionHumanPerformer` registration at starting world
   * floor coordinates `at` and heading `yawDeg`.
   *
   * @param at Starting floor point, world metres.
   * @param yawDeg Initial heading about `+Y`, degrees (`0` faces `+Z`).
   * @returns Performer record for `AutoMovieMotionHumanPerformance`.
   * @evidence contracts/development/common.md#meaningful-documentation Creates the knight performer registration with trained proficiency and persistent style seed.
   * @evidence contracts/development/implementation.md#principled-implementation Uses the same prepared `body` as the displayed polygon man.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time record construction.
   * @evidence contracts/development/entities.md#settings-realization Registers the canonical Polygon Man knight with trained medieval travel proficiency.
   * @evidence contracts/development/entities.md#object-shape Returns an immutable performer record referencing only `this.body`.
   * @evidence contracts/development/entities.md#controls-and-source Uses fixed style seed `"toll-knight-1410"` for deterministic playback.
   */
  public performer(
    at: IAutoMovieVector3,
    yawDeg: number,
  ): IAutoMovieMotionHumanPerformer {
    return {
      subject: Knight.SUBJECT_ID,
      body: this.body,
      at,
      yaw: yawDeg,
      proficiency: { type: "level", level: "trained" },
      style: { seed: "toll-knight-1410" },
    };
  }

  /**
   * Pose the polygon man and update all canonical-space garment cues and knee
   * injury attachment for the sampled frame.
   *
   * @param pose Canonical pose sampled from `AutoMovieMotionHumanPerformance.pose`.
   * @param bones Canonical world bone frames sampled from `AutoMovieMotionHumanPerformance.bones`.
   * @evidence contracts/development/common.md#meaningful-documentation Applies the sampled canonical pose to the polygon figure and places cloak, belt, and knee-injury rigs on their exact world bones.
   * @evidence contracts/development/implementation.md#principled-implementation Reads canonical world bone transforms directly so attached props never suffer Human-frame reflection mismatch.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time map lookups and matrix writes with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Updates the Polygon Man knight, wet dark wool cloak, brass studs, belt, and right-knee patch in canonical world space.
   * @evidence contracts/development/entities.md#object-shape Writes only onto `figure` and owned rigid garment rigs.
   * @evidence contracts/development/entities.md#controls-and-source Drives every bone attachment purely from resolved canonical bones.
   */
  public place(pose: IAutoMoviePose, bones: IAutoMovieResolvedBones): void {
    this.figure.place({ posed: this.display.posed(pose) });

    const chest =
      bones[AutoMovieEngineBoneIndex.upperChest] ??
      bones[AutoMovieEngineBoneIndex.chest] ??
      bones[AutoMovieEngineBoneIndex.spine];
    if (chest !== undefined) {
      this.torsoRig.position.set(
        chest.worldPosition.x,
        chest.worldPosition.y,
        chest.worldPosition.z,
      );
      this.torsoRig.quaternion.set(
        chest.worldRotation.x,
        chest.worldRotation.y,
        chest.worldRotation.z,
        chest.worldRotation.w,
      );
    }

    const hips = bones[AutoMovieEngineBoneIndex.hips];
    if (hips !== undefined) {
      this.beltRig.position.set(
        hips.worldPosition.x,
        hips.worldPosition.y,
        hips.worldPosition.z,
      );
      this.beltRig.quaternion.set(
        hips.worldRotation.x,
        hips.worldRotation.y,
        hips.worldRotation.z,
        hips.worldRotation.w,
      );
    }

    const rightKnee = bones[AutoMovieEngineBoneIndex.rightLowerLeg];
    if (rightKnee !== undefined) {
      this.kneeInjuryRig.position.set(
        rightKnee.worldPosition.x,
        rightKnee.worldPosition.y,
        rightKnee.worldPosition.z,
      );
      this.kneeInjuryRig.quaternion.set(
        rightKnee.worldRotation.x,
        rightKnee.worldRotation.y,
        rightKnee.worldRotation.z,
        rightKnee.worldRotation.w,
      );
    }
  }

  /**
   * Show or hide the Beat 4 right-knee torn cloth and reddened abrasion mark.
   *
   * @param injured `true` at and after Beat 4 right-knee impact.
   * @evidence contracts/development/common.md#meaningful-documentation Toggles visibility of the right-knee mud-and-scrape injury patch.
   * @evidence contracts/development/implementation.md#principled-implementation Direct boolean toggle driven deterministically by film time.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time boolean write.
   * @evidence contracts/development/entities.md#settings-realization Reveals Beat 4's torn cloth and reddened scraped right-knee mark (`docs/body/brief/cast/knight.md#knee`).
   * @evidence contracts/development/entities.md#object-shape Toggles only the owned `kneeInjuryRig` visibility.
   * @evidence contracts/development/entities.md#controls-and-source Pure deterministic boolean switch driven by film time.
   */
  public setKneeInjured(injured: boolean): void {
    this.kneeInjuryRig.visible = injured;
  }

  /**
   * Sweep the right-front dark wool cloak fold across the upper corner of the
   * wrapped panel (`0` hanging naturally at right side, `1` draped protectively
   * over the bundle top in Beat 7).
   *
   * @param amount Cloak drape factor clamped to `[0, 1]`.
   * @evidence contracts/development/common.md#meaningful-documentation Maps normalized Beat 7 cloak drape in `[0, 1]` onto the right-front cloak fold hinge.
   * @evidence contracts/development/implementation.md#principled-implementation Rotates the fold inward and forward over the panel upper-right corner without clipping the chest.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time Euler and position update.
   * @evidence contracts/development/entities.md#settings-realization Realizes Beat 7's protective cloak fold pulled across the upper corner of the wrapped panel.
   * @evidence contracts/development/entities.md#object-shape Articulates only the owned `cloakDrapePivot` hinge.
   * @evidence contracts/development/entities.md#controls-and-source Pure clamped `[0, 1]` scalar mapping with zero hidden state.
   */
  public setCloakDrape(amount: number): void {
    const t: number = Math.max(0, Math.min(1, amount));
    this.cloakDrapePivot.visible = t > 0.02;
    this.cloakDrapePivot.position.set(-0.21, 0.175, 0.185);
    // Unfurls smoothly outward from the right shoulder continuously in front of the upper panel corner.
    this.cloakDrapePivot.scale.set(0.25 + 0.75 * t, 0.8 + 0.2 * t, 1);
    this.cloakDrapePivot.rotation.set(0, (1 - t) * 0.55, (1 - t) * -0.18);
  }

  /**
   * Release all polygon-man and costume GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes the polygon figure and all owned garment geometries and materials.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes figure first, then tracked materials and geometries.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in the small fixed mesh count.
   * @evidence contracts/development/entities.md#settings-realization Retires the Polygon Man figure and medieval garment meshes cleanly.
   * @evidence contracts/development/entities.md#object-shape Disposes only GPU resources owned by `Knight`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic single-pass teardown.
   */
  public dispose(): void {
    this.figure.dispose();
    for (const tex of this.textures) tex.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const geom of this.geometries) geom.dispose();
  }

  /** Draw torn wet dark cloth rim, mud splatter, and reddened scraped right-knee flesh onto one canvas texture. */
  private buildKneeInjuryTexture(): THREE.Texture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    // Muddy dark hose base.
    ctx.fillStyle = "#3a2e22";
    ctx.fillRect(0, 0, 256, 256);

    // Jagged torn black wool edges around the patella.
    ctx.fillStyle = "#16191e";
    ctx.beginPath();
    ctx.ellipse(128, 128, 76, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reddened scraped skin exposed through the tear (#knee).
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 56);
    grad.addColorStop(0, "#b8362c");
    grad.addColorStop(0.65, "#8f241e");
    grad.addColorStop(1, "#4d1b16");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(128, 128, 52, 62, 0.08, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  /** Assign dark wet wool cloak, weathered skin, and muddy leather boot colors to every emitted polygon part. */
  private applyMedievalPalette(): void {
    const colors: Record<string, number> = {};
    for (const partName of this.figure.drawing.parts.keys()) {
      const lower: string = partName.toLowerCase();
      if (
        lower.includes("head") ||
        lower.includes("neck") ||
        lower.includes("jaw") ||
        lower.includes("hand") ||
        lower.includes("finger") ||
        lower.includes("thumb") ||
        lower.includes("index") ||
        lower.includes("middle") ||
        lower.includes("ring") ||
        lower.includes("little") ||
        lower.includes("pinky")
      ) {
        colors[partName] = 0xc9a78a; // Weathered medieval skin
      } else if (lower.includes("foot") || lower.includes("toe")) {
        colors[partName] = 0x3d2c1e; // Muddy wet leather shoes (#appearance)
      } else if (
        lower.includes("shin") ||
        lower.includes("lowerleg") ||
        lower.includes("lower_leg") ||
        lower.includes("thigh") ||
        lower.includes("upperleg") ||
        lower.includes("upper_leg")
      ) {
        colors[partName] = 0x2f3339; // Dark damp hose / chausses
      } else {
        colors[partName] = 0x242a32; // Wet dark charcoal-slate wool cloak & tunic
      }
    }
    this.figure.drawing.setPartColors(colors);
  }
}
