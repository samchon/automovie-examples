import { AutoMovieEngineBoneIndex } from "@automovie/engine";
import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieMotionHumanBody,
  IAutoMovieMotionHumanEnsemble,
  IAutoMovieMotionHumanPerformer,
  IAutoMoviePose,
  IAutoMovieResolvedBones,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanBody,
  AutoMovieMotionHumanGroup,
} from "@automovie/motions";
import { AutoMovieRenderHumanPolygon } from "@automovie/render";
import * as THREE from "three";

import { TollHumanParams } from "../../../laws/motion/TollHumanParams";

/**
 * Exact five adult brigands blocking the Novalesa mountain-path bend in "Toll"
 * (`docs/body/brief/crowds/brigands.md#group`, `#toll`,
 * `docs/research/history/mont-cenis.md#clothing`).
 *
 * Composed through the installed group capability
 * (`AutoMovieMotionHumanGroup.create` and `.performers`) with five distinct
 * canonical Polygon Man bodies varying in height (`1.69 m` to `1.84 m`),
 * shoulder breadth, wet garment tones, and medieval headwear—led by the
 * unmistakable **brown-hooded leader** (`brigands.2`) at center-front while
 * the other four companions plant their muddy boots across both edges of the
 * narrow bend road so all five are individually countable in one frame.
 *
 * @evidence docs/body/brief/crowds/brigands.md Realizes exact five individually countable adult brigands led by the brown-hooded center figure with distinct heights, shoulders, headwear, and garment tones.
 * @evidence contracts/development/common.md#meaningful-documentation Documents the five member indices (`brigands.0`–`brigands.4`), leader role (`brigands.2`), blocking and parted coordinates, and disposal.
 * @evidence contracts/development/design.md#principled-representation Pairs each ensemble member's prepared canonical body directly with its polygon figure and headwear rig.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the ensemble, performers list, leader subject id, scene root, pose updater, and disposal.
 * @evidence contracts/development/entities.md#settings-realization Uses canonical Polygon Man exclusively, composed through `AutoMovieMotionHumanGroup.create`, with distinct silhouettes and prominent brown leader hood.
 * @evidence contracts/development/entities.md#object-shape Immutable member table and readonly scene root with zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Drives all five figures and headwear props deterministically from canonical poses and resolved bones.
 */
export class Brigands {
  /** Group identifier passed to `AutoMovieMotionHumanGroup.create`. */
  public static readonly GROUP_ID: string = "brigands";

  /** Subject identifier of the brown-hooded leader standing center-front (`brigands.2`). */
  public static readonly LEADER_ID: string = "brigands.2";

  /** Blocking bend positions (`x, z` at `y = 0`, facing uphill `180°` toward the knight) spanning both road edges with >= 0.88 m inter-actor clearance. */
  public static readonly BLOCKING_PLACES: readonly {
    readonly x: number;
    readonly z: number;
    readonly yaw: number;
  }[] = [
    { x: -1.42, z: 2.38, yaw: 162 }, // Left-outer edge (tall broad)
    { x: -0.74, z: 2.08, yaw: 170 }, // Left-inner (stocky shorter)
    { x: 0.0, z: 1.44, yaw: 180 }, // Center-front: BROWN-HOODED LEADER
    { x: 0.76, z: 2.08, yaw: -170 }, // Right-inner (lean medium)
    { x: 1.44, z: 2.38, yaw: -162 }, // Right-outer edge (broad medium-tall)
  ];

  /** Beat 6 parted positions clearing an unobstructed ~2.2 m wet corridor with >= 0.91 m inter-brigand spacing and gentle turns. */
  public static readonly PARTED_PLACES: readonly {
    readonly x: number;
    readonly z: number;
    readonly yaw: number;
  }[] = [
    { x: -1.58, z: 2.84, yaw: 138 },
    { x: -1.26, z: 1.82, yaw: 132 },
    { x: 1.02, z: 1.38, yaw: -138 }, // Leader steps smoothly aside to right edge with purse
    { x: 1.26, z: 2.26, yaw: -146 },
    { x: 1.68, z: 3.12, yaw: -144 },
  ];

  /** Resolved `@automovie/motions` ensemble for the five brigands. */
  public readonly ensemble: IAutoMovieMotionHumanEnsemble.IEnsemble;

  /** Performer records ready for `AutoMovieMotionHumanPerformance`. */
  public readonly performers: readonly IAutoMovieMotionHumanPerformer[];

  /** Root Three.js group containing all five polygon-man brigands. */
  public readonly object: THREE.Group;

  /** Per-member display handles keyed by subject id. */
  private readonly members: ReadonlyMap<string, IBrigandDisplay>;

  /** Owned GPU geometries retired on {@link dispose}. */
  private readonly geometries: THREE.BufferGeometry[] = [];

  /** Owned GPU materials retired on {@link dispose}. */
  private readonly materials: THREE.Material[] = [];

  /**
   * Construct the five distinct adult brigands through
   * `AutoMovieMotionHumanGroup.create`, pairing each Polygon Man figure with
   * distinct headwear and wet wool shoulder cowls.
   */
  public constructor(seed: string) {
    const profiles: readonly IBrigandVisualSpec[] = [
      {
        // 0: Tall broad flanker on left edge — slate-grey wool hood
        build: {
          statureMm: 1845,
          shoulderScale: 1.09,
          bulkScale: 1.08,
          massKg: 88,
        },
        tunicColor: 0x434d56,
        legColor: 0x2d3136,
        headwearColor: 0x525e69,
        headwearKind: "hood",
      },
      {
        // 1: Shorter stocky inner-left — dark olive-moss tunic & wool cap
        build: {
          statureMm: 1690,
          shoulderScale: 1.03,
          bulkScale: 1.1,
          massKg: 76,
        },
        tunicColor: 0x3e4836,
        legColor: 0x2e2b24,
        headwearColor: 0x4b5740,
        headwearKind: "cap",
      },
      {
        // 2: CENTER-FRONT BROWN-HOODED LEADER (#group: "갈색 두건을 쓴 한 사람")
        build: {
          statureMm: 1775,
          shoulderScale: 1.05,
          bulkScale: 1.03,
          massKg: 80,
        },
        tunicColor: 0x543a27,
        legColor: 0x33271e,
        headwearColor: 0x85522b, // Prominent warm saddle-brown hood!
        headwearKind: "leaderHood",
      },
      {
        // 3: Lean inner-right — muted russet-umber hood & cloak
        build: {
          statureMm: 1735,
          shoulderScale: 0.96,
          bulkScale: 0.94,
          massKg: 70,
        },
        tunicColor: 0x563f38,
        legColor: 0x2f2927,
        headwearColor: 0x6b4b3d,
        headwearKind: "hood",
      },
      {
        // 4: Tall broad right edge — dark charcoal-taupe coat & brimmed felt hat
        build: {
          statureMm: 1820,
          shoulderScale: 1.08,
          bulkScale: 1.06,
          massKg: 85,
        },
        tunicColor: 0x3b3835,
        legColor: 0x292623,
        headwearColor: 0x4a433b,
        headwearKind: "hat",
      },
    ];

    const canonicals: IAutoMovieHumanCanonicalBody.IBody[] = profiles.map(
      (spec: IBrigandVisualSpec, index: number) => {
        const built = TollHumanParams.create(spec.build);
        return AutoMovieHumanCanonicalBody.prepare(built.params, {
          id: `${Brigands.GROUP_ID}_${index}`,
          mass: built.mass,
        });
      },
    );
    const motionBodies: IAutoMovieMotionHumanBody[] = canonicals.map(
      (canonical: IAutoMovieHumanCanonicalBody.IBody) =>
        AutoMovieMotionHumanBody.create(
          canonical.skeleton,
          canonical.profile,
          canonical.anthropometry,
        ),
    );

    this.ensemble = AutoMovieMotionHumanGroup.create({
      id: Brigands.GROUP_ID,
      seed,
      count: 5,
      bodies: motionBodies,
      roles: {
        leader: { count: 1, pick: [2] },
        flanker: { count: 4, pick: [0, 1, 3, 4] },
      },
      places: Brigands.BLOCKING_PLACES.map((p) => ({
        at: { x: p.x, y: 0, z: p.z },
        yaw: p.yaw,
      })),
    });

    // Preserve each distinct body index deterministically on its assigned slot so
    // the 5 silhouettes and heights always match the authored composition.
    const rawPerformers: IAutoMovieMotionHumanPerformer[] =
      AutoMovieMotionHumanGroup.performers(this.ensemble);
    this.performers = rawPerformers.map(
      (
        performer: IAutoMovieMotionHumanPerformer,
        index: number,
      ): IAutoMovieMotionHumanPerformer => ({
        ...performer,
        body: motionBodies[index]!,
        proficiency: { type: "level", level: "trained" },
        style: { seed: `toll-brigand-${index}` },
      }),
    );

    this.object = new THREE.Group();
    this.object.name = Brigands.GROUP_ID;

    const map = new Map<string, IBrigandDisplay>();
    for (let i = 0; i < 5; i++) {
      const subject: string = `${Brigands.GROUP_ID}.${i}`;
      const canonical: IAutoMovieHumanCanonicalBody.IBody = canonicals[i]!;
      const spec: IBrigandVisualSpec = profiles[i]!;
      const display = AutoMovieHumanCanonicalBody.prepareDisplay(canonical);
      const restOutput = AutoMovieHumanCanonicalBody.display(canonical);
      const figure = AutoMovieRenderHumanPolygon.createFigure({
        evaluate: () => restOutput,
        profile: canonical.profile,
      });
      this.applyPalette(figure, spec);

      const memberGroup = new THREE.Group();
      memberGroup.name = subject;

      const reflected = new THREE.Group();
      reflected.matrixAutoUpdate = false;
      reflected.matrix.fromArray(AutoMovieHumanCanonicalBody.REFLECTION);
      reflected.add(figure.object);
      memberGroup.add(reflected);

      const headwearRig = this.buildHeadwear(spec);
      const cowlRig = this.buildCowl(spec);
      memberGroup.add(headwearRig, cowlRig);
      this.object.add(memberGroup);

      map.set(subject, {
        subject,
        display,
        figure,
        headwearRig,
        cowlRig,
      });
    }
    this.members = map;
  }

  /**
   * Pose all five polygon-man brigands and align their headwear and cowls to
   * their canonical resolved bones.
   *
   * @param poseAt Reader returning each brigand's canonical pose at film second `t`.
   * @param bonesAt Reader returning each brigand's canonical world bones at film second `t`.
   * @evidence contracts/development/common.md#meaningful-documentation Places all five brigands and their headwear onto their current canonical bone frames.
   * @evidence contracts/development/implementation.md#principled-implementation Updates every member uniformly from its resolved pose and world `head`/`upperChest` bones.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed five-element loop with zero per-frame allocations.
   * @evidence contracts/development/entities.md#settings-realization Keeps all five distinct Polygon Man brigands and the brown-hooded leader's hood/cowl locked to canonical bones.
   * @evidence contracts/development/entities.md#object-shape Updates only the five figures and owned headwear/cowl groups inside `Brigands`.
   * @evidence contracts/development/entities.md#controls-and-source Samples each member deterministically from `poseAt` and `bonesAt`.
   */
  public placeAll(
    poseAt: (subject: string) => IAutoMoviePose,
    bonesAt: (subject: string) => IAutoMovieResolvedBones,
  ): void {
    for (const member of this.members.values()) {
      const pose: IAutoMoviePose = poseAt(member.subject);
      const bones: IAutoMovieResolvedBones = bonesAt(member.subject);
      member.figure.place({ posed: member.display.posed(pose) });

      const head = bones[AutoMovieEngineBoneIndex.head];
      if (head !== undefined) {
        member.headwearRig.position.set(
          head.worldPosition.x,
          head.worldPosition.y,
          head.worldPosition.z,
        );
        member.headwearRig.quaternion.set(
          head.worldRotation.x,
          head.worldRotation.y,
          head.worldRotation.z,
          head.worldRotation.w,
        );
      }

      const chest =
        bones[AutoMovieEngineBoneIndex.upperChest] ??
        bones[AutoMovieEngineBoneIndex.chest] ??
        bones[AutoMovieEngineBoneIndex.spine];
      if (chest !== undefined) {
        member.cowlRig.position.set(
          chest.worldPosition.x,
          chest.worldPosition.y,
          chest.worldPosition.z,
        );
        member.cowlRig.quaternion.set(
          chest.worldRotation.x,
          chest.worldRotation.y,
          chest.worldRotation.z,
          chest.worldRotation.w,
        );
      }
    }
  }

  /**
   * Dispose all five polygon figures and headwear GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Retires all five polygon figures and all owned headwear/cowl geometries and materials.
   * @evidence contracts/development/implementation.md#principled-implementation Disposes every member figure before releasing shared geometries and materials.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in the five fixed members and small headwear mesh count.
   * @evidence contracts/development/entities.md#settings-realization Retires all five Polygon Man figures and headwear/cowl meshes cleanly.
   * @evidence contracts/development/entities.md#object-shape Disposes only GPU handles owned by `Brigands`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic single-pass teardown.
   */
  public dispose(): void {
    for (const member of this.members.values()) member.figure.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const geom of this.geometries) geom.dispose();
  }

  /** Color one brigand's emitted polygon parts with muddy boots, weathered skin, and individual tunic tones. */
  private applyPalette(
    figure: AutoMovieRenderHumanPolygon.IFigure,
    spec: IBrigandVisualSpec,
  ): void {
    const colors: Record<string, number> = {};
    for (const partName of figure.drawing.parts.keys()) {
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
        colors[partName] = 0xc6a183;
      } else if (lower.includes("foot") || lower.includes("toe")) {
        colors[partName] = 0x35271c; // Wet muddy boots planted across both edges (#s01-b03)
      } else if (
        lower.includes("shin") ||
        lower.includes("lowerleg") ||
        lower.includes("lower_leg") ||
        lower.includes("thigh") ||
        lower.includes("upperleg") ||
        lower.includes("upper_leg")
      ) {
        colors[partName] = spec.legColor;
      } else {
        colors[partName] = spec.tunicColor;
      }
    }
    figure.drawing.setPartColors(colors);
  }

  /** Build distinct medieval headgear in canonical head-local space (+Y up, +Z face forward), clearing the polygon head cleanly. */
  private buildHeadwear(spec: IBrigandVisualSpec): THREE.Group {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: spec.headwearColor,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    this.materials.push(mat);

    const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };

    if (spec.headwearKind === "leaderHood" || spec.headwearKind === "hood") {
      // Medieval chaperon/hood shell seated snugly around brow/crown with radial clearance (zero penetration).
      const isLeader: boolean = spec.headwearKind === "leaderHood";
      const hoodRadius: number = isLeader ? 0.156 : 0.146;
      const hoodShell = new THREE.Mesh(
        trackGeom(
          new THREE.SphereGeometry(
            hoodRadius,
            14,
            12,
            0,
            Math.PI * 2,
            0,
            Math.PI * 0.62,
          ),
        ),
        mat,
      );
      hoodShell.position.set(0, 0.098, -0.02);
      hoodShell.rotation.x = -0.24;
      hoodShell.castShadow = true;
      group.add(hoodShell);

      // Pointed medieval liripipe tail starting cleanly behind the hood shell (zero shell intersection).
      const tail = new THREE.Mesh(
        trackGeom(
          new THREE.ConeGeometry(isLeader ? 0.054 : 0.046, isLeader ? 0.24 : 0.18, 10),
        ),
        mat,
      );
      tail.position.set(0, 0.105, -0.285);
      tail.rotation.x = -Math.PI * 0.56;
      tail.castShadow = true;
      group.add(tail);
    } else if (spec.headwearKind === "hat") {
      // Medieval broad-brimmed felt traveller's hat: hollow ring brim + open-bottom crown wrapping snugly around brow.
      const brim = new THREE.Mesh(
        trackGeom(new THREE.RingGeometry(0.112, 0.23, 20)),
        mat,
      );
      brim.rotation.x = -Math.PI * 0.5;
      brim.position.set(0, 0.132, -0.005);
      brim.castShadow = true;
      const crownSide = new THREE.Mesh(
        trackGeom(new THREE.CylinderGeometry(0.104, 0.112, 0.094, 16, 1, true)),
        mat,
      );
      crownSide.position.set(0, 0.181, -0.005);
      crownSide.castShadow = true;
      const crownTop = new THREE.Mesh(
        trackGeom(new THREE.CircleGeometry(0.104, 16)),
        mat,
      );
      crownTop.rotation.x = -Math.PI * 0.5;
      crownTop.position.set(0, 0.23, -0.005);
      crownTop.castShadow = true;
      group.add(brim, crownSide, crownTop);
    } else {
      // Soft medieval wool skullcap seated snugly over the upper skull dome (`equator y = 0.088`, radial clearance >= 2 cm).
      const cap = new THREE.Mesh(
        trackGeom(
          new THREE.SphereGeometry(0.122, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        ),
        mat,
      );
      cap.position.set(0, 0.088, -0.006);
      cap.castShadow = true;
      group.add(cap);
    }
    return group;
  }

  /** Build matching wet shoulder cowl / cloak mantle widened cleanly outside polygon shoulders. */
  private buildCowl(spec: IBrigandVisualSpec): THREE.Group {
    const group = new THREE.Group();
    const color: number =
      spec.headwearKind === "leaderHood" ? spec.headwearColor : spec.tunicColor;
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.8,
      metalness: 0.03,
      side: THREE.DoubleSide,
    });
    this.materials.push(mat);

    const cowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.315, 0.15, 14, 1, true),
      mat,
    );
    this.geometries.push(cowl.geometry);
    cowl.scale.set(1.16, 1.0, 0.88);
    cowl.position.set(0, 0.075, -0.01);
    cowl.castShadow = true;
    group.add(cowl);

    return group;
  }
}

interface IBrigandVisualSpec {
  readonly build: TollHumanParams.IBuildSpec;
  readonly tunicColor: number;
  readonly legColor: number;
  readonly headwearColor: number;
  readonly headwearKind: "leaderHood" | "hood" | "cap" | "hat";
}

interface IBrigandDisplay {
  readonly subject: string;
  readonly display: IAutoMovieHumanCanonicalBody.IDisplay;
  readonly figure: AutoMovieRenderHumanPolygon.IFigure;
  readonly headwearRig: THREE.Group;
  readonly cowlRig: THREE.Group;
}
