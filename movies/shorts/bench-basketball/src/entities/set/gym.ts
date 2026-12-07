import {
  AutoMovieArchetypeBasketballHoop,
  AutoMovieArchetypeBench,
} from "@automovie/archetypes";
import type { IAutoMovieVector3 } from "@automovie/interface";
import { AutoMovieRenderSceneLayout } from "@automovie/render";
import * as THREE from "three";

import {
  BasketballScoreboard,
  type IBasketballScoreboardState,
} from "../props/scoreboard";

/**
 * FIBA court landmarks in world metres (`+Z` toward Buksan's attacking hoop,
 * `-X` = Buksan's right side, `+X` = Buksan's left side, `Y = 0` hardwood floor).
 *
 * Derived directly from FIBA Official Basketball Rules 2026 court dimensions
 * (28 m × 15 m court, 3.05 m rim height, 1.575 m rim center inside baseline,
 * 4.9 m paint width, 5.8 m free-throw line from baseline, 6.75 m three-point arc).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Defines world axis orientation and FIBA court landmark coordinates in metres.
 * @evidence contracts/development/design.md#principled-representation Publishes immutable court geometry coordinates shared by staging, ball trajectories and tests.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Single authoritative coordinate table preventing magic-number drift between set and scenes.
 * @evidence contracts/development/entities.md#settings-realization Realizes court layout and left/right lane geometry from `docs/body/brief/sets/gym.md#gymlayout` and `#lanes`.
 * @evidence contracts/development/entities.md#object-shape Pure immutable landmark record.
 * @evidence contracts/development/entities.md#controls-and-source Shared geometry reference for both `one-step` and `right-here`.
 */
export interface IBasketballCourtLandmarks {
  /** Court total length along Z (28.0 m). */
  readonly lengthZ: number;
  /** Court total width along X (15.0 m). */
  readonly widthX: number;
  /** Buksan attacking baseline Z (+14.0 m). */
  readonly attackBaselineZ: number;
  /** Opponent attacking baseline Z (-14.0 m). */
  readonly defendBaselineZ: number;
  /** Buksan attacking rim center in world metres (`x = 0, y = 3.05, z = 12.425`). */
  readonly attackRimCenter: IAutoMovieVector3;
  /** Buksan attacking backboard front face Z (`12.80 m`). */
  readonly attackBackboardFaceZ: number;
  /** Right-side bank target on the backboard shooter's square (`x = -0.22, y = 3.36, z = 12.68`). */
  readonly rightBankPoint: IAutoMovieVector3;
  /** Attacking free-throw line Z (`8.20 m`, 5.8 m from `+14.0` baseline). */
  readonly attackFreeThrowZ: number;
  /** Paint half-width (`2.45 m`, FIBA 4.9 m key). */
  readonly paintHalfWidthX: number;
  /** Rim inside radius (`0.225 m`, FIBA 0.45 m diameter). */
  readonly rimRadius: number;
}

/**
 * Authoritative FIBA court landmarks for Buksan High School gymnasium.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Publishes exact FIBA dimensions for all court consumers.
 * @evidence contracts/development/implementation.md#principled-implementation Computes all landmarks from FIBA 2026 court regulations (`28 m × 15 m`, rim at `3.05 m`, `1.575 m` inside baseline).
 * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time pure factory returning a fresh immutable landmark object.
 * @evidence contracts/development/entities.md#settings-realization Matches `docs/body/brief/sets/gym.md#gymlayout` and `#lanes` with Buksan attacking `+Z`.
 * @evidence contracts/development/entities.md#object-shape Stateless data constructor.
 * @evidence contracts/development/entities.md#controls-and-source Guarantees identical court coordinates across entities, scenes and unit tests.
 */
export function createBasketballCourtLandmarks(): IBasketballCourtLandmarks {
  const attackBaselineZ: number = 14.0;
  const attackBackboardFaceZ: number = attackBaselineZ - 1.2; // 12.80 m (FIBA 1.20 m overhang)
  const attackRimCenterZ: number = attackBaselineZ - 1.575; // 12.425 m (FIBA 1.575 m)
  return {
    lengthZ: 28.0,
    widthX: 15.0,
    attackBaselineZ,
    defendBaselineZ: -14.0,
    attackRimCenter: { x: 0, y: 3.05, z: attackRimCenterZ },
    attackBackboardFaceZ,
    // Bank target on the right half of the shooter's square, offset by ball radius (0.12 m) in front of glass.
    rightBankPoint: {
      x: -0.22,
      y: 3.36,
      z: attackBackboardFaceZ - 0.12,
    },
    attackFreeThrowZ: attackBaselineZ - 5.8, // 8.20 m
    paintHalfWidthX: 2.45,
    rimRadius: 0.225,
  };
}

/**
 * Buksan High School gymnasium set: daytime sunlit hardwood basketball court
 * with crisp FIBA markings, dual `@automovie/archetypes` basketball hoops
 * enhanced with translucent/white backboards, red shooter's squares, white
 * hanging nets, and an animated **red LED buzzer perimeter**, sideline
 * scorer's table & Buksan team bench (`AutoMovieArchetypeBench`), gymnasium
 * walls with `"북산 고교"` banner and clerestory windows, and synchronized
 * animated wall scoreboards (`4쿼터 북산 58 6.2 59 상대` + `"연습 경기"`).
 *
 * @evidence docs/body/brief/sets/gym.md Realizes the daytime high-school hardwood court, dual hoops/backboards/nets, school-name wall, sideline scorer's table, Buksan bench, wall scoreboard with `연습 경기` paper sign, and final-possession right/left lane geometry.
 * @evidence contracts/development/common.md#meaningful-documentation Documents world orientation, FIBA court geometry, buzzer LED control, net swish control and disposal.
 * @evidence contracts/development/design.md#principled-representation Composes landmarks, hoops, animated scoreboards, buzzer LED strip and net ripple into one immutable set owner.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes `landmarks`, `object`, `setScoreboardState`, `setNetSwish`, and `dispose`.
 * @evidence contracts/development/entities.md#settings-realization Realizes every brief set requirement in `docs/body/brief/sets/gym.md#gymlayout` and `#lanes`.
 * @evidence contracts/development/entities.md#object-shape Immutable set construction built from `createBasketballCourtLandmarks` and installed archetypes.
 * @evidence contracts/development/entities.md#controls-and-source Exposes deterministic `setScoreboardState` and `setNetSwish` controls driven by scene time.
 */
export class BasketballGym {
  /** Authoritative FIBA court landmarks in world metres. */
  public readonly landmarks: IBasketballCourtLandmarks;

  /** Root Three.js group containing the entire gymnasium set. */
  public readonly object: THREE.Group;

  /** Sideline wall scoreboard (above scorer's table / Buksan bench). */
  private readonly sidelineScoreboard: BasketballScoreboard;

  /** Baseline end-wall scoreboard (clearly legible behind the attacking hoop). */
  private readonly endWallScoreboard: BasketballScoreboard;

  /** Attacking backboard red LED buzzer perimeter material. */
  private readonly backboardBuzzerMat: THREE.MeshStandardMaterial;

  /** Attacking hoop net group animated with subtle swish wave when ball passes through. */
  private readonly attackNetGroup: THREE.Group;

  /** Owned geometries disposed on teardown. */
  private readonly geometries: THREE.BufferGeometry[];

  /** Owned materials disposed on teardown. */
  private readonly materials: THREE.Material[];

  /** Owned canvas textures disposed on teardown. */
  private readonly textures: THREE.Texture[];

  /** Archetype render root groups owned for disposal. */
  private readonly builtModelRoots: THREE.Group[];

  /** Build the Buksan High School gymnasium set. */
  public constructor() {
    this.landmarks = createBasketballCourtLandmarks();
    this.object = new THREE.Group();
    this.object.name = "gym";
    this.geometries = [];
    this.materials = [];
    this.textures = [];
    this.builtModelRoots = [];

    this.backboardBuzzerMat = new THREE.MeshStandardMaterial({
      color: 0x3a2020,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.2,
    });
    this.materials.push(this.backboardBuzzerMat);

    // 1. Hardwood floor & surrounding gym apron
    this.buildFloorAndLines();

    // 2. Gymnasium walls, daytime clerestory windows, and "북산 고교" school banner
    this.buildGymShell();

    // 3. Both basketball hoops (attacking hoop at +Z, defending hoop at -Z)
    this.attackNetGroup = this.buildHoopAssembly(
      "hoop.attack",
      this.landmarks.attackBackboardFaceZ,
      Math.PI, // Archetype board faces +Z; rotating PI makes it face -Z toward the court
      true,
    );
    this.buildHoopAssembly(
      "hoop.defend",
      -this.landmarks.attackBackboardFaceZ,
      0, // Faces +Z toward the court
      false,
    );

    // 4. Sideline scorer's table and Buksan bench on the -X sideline
    this.buildSidelineFurniture();

    // 5. Wall scoreboards: primary sideline wall + high end-wall display so
    //    score, live clock countdown, buzzer flash and 60-59 flip stay readable
    //    from every wide court angle.
    this.sidelineScoreboard = new BasketballScoreboard(
      "scoreboard.sideline",
      true,
    );
    this.sidelineScoreboard.object.position.set(-10.1, 3.6, 5.5);
    this.sidelineScoreboard.object.rotation.y = Math.PI * 0.5;
    this.object.add(this.sidelineScoreboard.object);

    this.endWallScoreboard = new BasketballScoreboard(
      "scoreboard.endwall",
      true,
    );
    // Positioned high on the far end wall cleanly to Buksan's right (-X) of the hoop
    // so wide and drive shots show both the red backboard LED and the full `북산 60 0.0 59 상대` unobstructed!
    this.endWallScoreboard.object.position.set(-5.35, 5.15, 16.35);
    this.endWallScoreboard.object.rotation.y = Math.PI;
    this.endWallScoreboard.object.scale.setScalar(1.06);
    this.object.add(this.endWallScoreboard.object);
  }

  /**
   * Update both wall scoreboards and the attacking backboard's red LED buzzer
   * perimeter deterministically for the current film instant.
   *
   * @param state Target quarter, scores, remaining clock and buzzer flag.
   * @evidence contracts/development/common.md#meaningful-documentation Documents synchronized scoreboard and backboard LED buzzer update.
   * @evidence contracts/development/implementation.md#principled-implementation Sets both wall scoreboards and toggles the backboard LED frame emissive intensity in lockstep.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time material update plus cached scoreboard redraws.
   * @evidence contracts/development/entities.md#settings-realization Makes the `0.0` buzzer unmistakable on screen while the layup is airborne.
   * @evidence contracts/development/entities.md#object-shape Mutates only owned display/material state.
   * @evidence contracts/development/entities.md#controls-and-source Pure function of `state` for deterministic seeking.
   */
  public setScoreboardState(state: IBasketballScoreboardState): void {
    this.sidelineScoreboard.setState(state);
    this.endWallScoreboard.setState(state);
    if (state.buzzerActive) {
      this.backboardBuzzerMat.color.setHex(0xff2020);
      this.backboardBuzzerMat.emissive.setHex(0xff1414);
      this.backboardBuzzerMat.emissiveIntensity = 3.2;
    } else {
      this.backboardBuzzerMat.color.setHex(0x3a2020);
      this.backboardBuzzerMat.emissive.setHex(0x000000);
      this.backboardBuzzerMat.emissiveIntensity = 0;
    }
  }

  /**
   * Animate the attacking hoop's white net with a damped swish ripple when the
   * ball drops through the rim (`intensity` in `[0, 1]`, `phase` in radians).
   *
   * @param intensity Normalized swish amplitude in `[0, 1]`.
   * @param phase Oscillatory phase in radians.
   * @evidence contracts/development/common.md#meaningful-documentation Documents net swish amplitude and oscillation inputs.
   * @evidence contracts/development/implementation.md#principled-implementation Applies bounded radial flare and tilt to the net cylinder when the ball passes through.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time scale and rotation update with zero allocations.
   * @evidence contracts/development/entities.md#settings-realization Realizes visible net motion ("그물 아래로 떨어진다") from `docs/body/brief/props/ball.md#continuity`.
   * @evidence contracts/development/entities.md#object-shape Updates only owned net group transform.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic function of `(intensity, phase)`.
   */
  public setNetSwish(intensity: number, phase: number): void {
    const k: number = Math.max(0, Math.min(1, intensity));
    const flare: number = 1 + 0.22 * k * Math.sin(phase);
    const stretch: number = 1 + 0.1 * k * Math.cos(phase * 0.5);
    this.attackNetGroup.scale.set(flare, stretch, flare);
    this.attackNetGroup.rotation.z = 0.14 * k * Math.sin(phase * 1.4);
    this.attackNetGroup.rotation.x = 0.1 * k * Math.cos(phase * 1.1);
  }

  /**
   * Dispose all gymnasium geometries, materials, textures, archetypes and
   * scoreboards.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Documents full teardown of set GPU resources.
   * @evidence contracts/development/implementation.md#principled-implementation Releases every owned mesh geometry, material, texture, built archetype and scoreboard.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear traversal over bounded ownership arrays.
   * @evidence contracts/development/entities.md#settings-realization Clean teardown between captures and renders.
   * @evidence contracts/development/entities.md#object-shape Disposes only set-owned resources.
   * @evidence contracts/development/entities.md#controls-and-source Supports repeatable mount/dispose lifecycles.
   */
  public dispose(): void {
    this.sidelineScoreboard.dispose();
    this.endWallScoreboard.dispose();
    for (const root of this.builtModelRoots) {
      root.traverse((child: THREE.Object3D): void => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            for (const mat of child.material) mat.dispose();
          } else if (child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        }
      });
    }
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }

  private buildFloorAndLines(): void {
    const floorGroup: THREE.Group = new THREE.Group();
    floorGroup.name = "gym.floor";
    this.object.add(floorGroup);

    // Outer gymnasium apron floor (matte warm wood surround)
    const apronGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(22.0, 35.0);
    const apronMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: 0xb98b5a,
        roughness: 0.72,
        metalness: 0.04,
      },
    );
    this.geometries.push(apronGeo);
    this.materials.push(apronMat);
    const apron: THREE.Mesh = new THREE.Mesh(apronGeo, apronMat);
    apron.name = "gym.floor.apron";
    apron.rotation.x = -Math.PI * 0.5;
    apron.position.y = -0.004;
    apron.receiveShadow = true;
    floorGroup.add(apron);

    // Main hardwood court surface with subtle plank texture
    const woodTex: THREE.CanvasTexture | null = this.createHardwoodTexture();
    const courtGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      this.landmarks.widthX,
      this.landmarks.lengthZ,
    );
    const courtMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: woodTex === null ? 0xd9a76a : 0xffffff,
        map: woodTex,
        roughness: 0.42,
        metalness: 0.06,
      },
    );
    this.geometries.push(courtGeo);
    this.materials.push(courtMat);
    const court: THREE.Mesh = new THREE.Mesh(courtGeo, courtMat);
    court.name = "gym.floor.hardwood";
    court.rotation.x = -Math.PI * 0.5;
    court.position.y = 0;
    court.receiveShadow = true;
    floorGroup.add(court);

    // Painted keys (warm Buksan-crimson tint on both ends so paint & blocks read clearly)
    const paintMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: 0xb84a39,
        roughness: 0.52,
        metalness: 0.05,
      },
    );
    this.materials.push(paintMat);
    const paintW: number = this.landmarks.paintHalfWidthX * 2;
    const paintL: number = 5.8;
    const paintGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      paintW,
      paintL,
    );
    this.geometries.push(paintGeo);

    for (const sign of [1, -1] as const) {
      const paintMesh: THREE.Mesh = new THREE.Mesh(paintGeo, paintMat);
      paintMesh.name =
        sign > 0 ? "gym.floor.paintAttack" : "gym.floor.paintDefend";
      paintMesh.rotation.x = -Math.PI * 0.5;
      paintMesh.position.set(0, 0.002, sign * (14.0 - paintL * 0.5));
      paintMesh.receiveShadow = true;
      floorGroup.add(paintMesh);
    }

    // Crisp white FIBA court markings (0.05 m line width, y = 0.004 m)
    const lineMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xf7f7f5,
    });
    this.materials.push(lineMat);

    const addRectLine = (
      id: string,
      cx: number,
      cz: number,
      w: number,
      l: number,
    ): void => {
      const geo: THREE.PlaneGeometry = new THREE.PlaneGeometry(w, l);
      this.geometries.push(geo);
      const mesh: THREE.Mesh = new THREE.Mesh(geo, lineMat);
      mesh.name = id;
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.position.set(cx, 0.004, cz);
      floorGroup.add(mesh);
    };

    const lw: number = 0.06;
    // Outer boundary sidelines & baselines + half-court line
    addRectLine("line.baselineNorth", 0, 14.0, 15.0 + lw, lw);
    addRectLine("line.baselineSouth", 0, -14.0, 15.0 + lw, lw);
    addRectLine("line.sidelineRight", -7.5, 0, lw, 28.0);
    addRectLine("line.sidelineLeft", 7.5, 0, lw, 28.0);
    addRectLine("line.halfcourt", 0, 0, 15.0, lw);

    // Center circle (radius 1.80 m)
    const centerRingGeo: THREE.RingGeometry = new THREE.RingGeometry(
      1.8 - lw * 0.5,
      1.8 + lw * 0.5,
      48,
    );
    this.geometries.push(centerRingGeo);
    const centerRing: THREE.Mesh = new THREE.Mesh(centerRingGeo, lineMat);
    centerRing.name = "line.centerCircle";
    centerRing.rotation.x = -Math.PI * 0.5;
    centerRing.position.set(0, 0.004, 0);
    floorGroup.add(centerRing);

    // Paint borders, free-throw circles, restricted arcs, and 3-point arcs on both ends
    const ftRingGeo: THREE.RingGeometry = new THREE.RingGeometry(
      1.8 - lw * 0.5,
      1.8 + lw * 0.5,
      40,
    );
    const restrictedArcGeo: THREE.RingGeometry = new THREE.RingGeometry(
      1.25 - lw * 0.5,
      1.25 + lw * 0.5,
      32,
      1,
      0,
      Math.PI,
    );
    const threeArcGeo: THREE.RingGeometry = new THREE.RingGeometry(
      6.75 - lw * 0.5,
      6.75 + lw * 0.5,
      56,
      1,
      0,
      Math.PI,
    );
    this.geometries.push(ftRingGeo, restrictedArcGeo, threeArcGeo);

    for (const sign of [1, -1] as const) {
      const tag: string = sign > 0 ? "attack" : "defend";
      const baseZ: number = sign * 14.0;
      const ftZ: number = sign * (14.0 - 5.8);
      const rimZ: number = sign * 12.425;

      // Paint side lines and free-throw line
      addRectLine(
        `line.paintRight.${tag}`,
        -this.landmarks.paintHalfWidthX,
        sign * (14.0 - 2.9),
        lw,
        5.8,
      );
      addRectLine(
        `line.paintLeft.${tag}`,
        this.landmarks.paintHalfWidthX,
        sign * (14.0 - 2.9),
        lw,
        5.8,
      );
      addRectLine(
        `line.freeThrow.${tag}`,
        0,
        ftZ,
        this.landmarks.paintHalfWidthX * 2 + lw,
        lw,
      );

      // Low-post block hash marks (1.75 m from baseline) so right/left blocks read clearly!
      addRectLine(
        `line.blockRight.${tag}`,
        -(this.landmarks.paintHalfWidthX + 0.14),
        baseZ - sign * 1.95,
        0.28,
        0.4,
      );
      addRectLine(
        `line.blockLeft.${tag}`,
        this.landmarks.paintHalfWidthX + 0.14,
        baseZ - sign * 1.95,
        0.28,
        0.4,
      );

      // Free-throw circle
      const ftRing: THREE.Mesh = new THREE.Mesh(ftRingGeo, lineMat);
      ftRing.name = `line.ftCircle.${tag}`;
      ftRing.rotation.x = -Math.PI * 0.5;
      ftRing.position.set(0, 0.004, ftZ);
      floorGroup.add(ftRing);

      // Restricted area semicircle under the rim
      const restArc: THREE.Mesh = new THREE.Mesh(restrictedArcGeo, lineMat);
      restArc.name = `line.restricted.${tag}`;
      restArc.rotation.x = -Math.PI * 0.5;
      restArc.rotation.z = sign > 0 ? Math.PI : 0;
      restArc.position.set(0, 0.004, rimZ);
      floorGroup.add(restArc);

      // Three-point arc + straight corner extensions (6.6 m from center)
      const threeArc: THREE.Mesh = new THREE.Mesh(threeArcGeo, lineMat);
      threeArc.name = `line.threeArc.${tag}`;
      threeArc.rotation.x = -Math.PI * 0.5;
      threeArc.rotation.z = sign > 0 ? Math.PI : 0;
      threeArc.position.set(0, 0.004, rimZ);
      floorGroup.add(threeArc);

      const cornerLen: number = 1.575;
      addRectLine(
        `line.threeCornerRight.${tag}`,
        -6.75,
        baseZ - sign * (cornerLen * 0.5),
        lw,
        cornerLen,
      );
      addRectLine(
        `line.threeCornerLeft.${tag}`,
        6.75,
        baseZ - sign * (cornerLen * 0.5),
        lw,
        cornerLen,
      );
    }
  }

  private createHardwoodTexture(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    ctx.fillStyle = "#d9a76a";
    ctx.fillRect(0, 0, 512, 512);

    // Deterministic maple strip planks along Z
    const strips: number = 16;
    const stripW: number = 512 / strips;
    const tones: readonly string[] = [
      "#dfa96c",
      "#d49c5e",
      "#e2b377",
      "#cf9658",
      "#dba568",
    ];
    for (let i: number = 0; i < strips; ++i) {
      ctx.fillStyle = tones[i % tones.length]!;
      ctx.fillRect(i * stripW, 0, stripW, 512);
      ctx.fillStyle = "rgba(110, 72, 34, 0.16)";
      ctx.fillRect(i * stripW, 0, 1.5, 512);
      // Horizontal plank butt joints
      const offset: number = ((i * 97) % 128) + 32;
      for (let y: number = offset; y < 512; y += 160) {
        ctx.fillRect(i * stripW, y, stripW, 1.5);
      }
    }

    const texture: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 9);
    this.textures.push(texture);
    return texture;
  }

  private buildGymShell(): void {
    const shell: THREE.Group = new THREE.Group();
    shell.name = "gym.shell";
    this.object.add(shell);

    const wallHeight: number = 8.6;
    const halfW: number = 10.4;
    const halfL: number = 16.6;

    const lowerWallMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0xc29e74, // Warm wooden wainscot paneling typical of Japanese school gyms
        roughness: 0.78,
      });
    const upperWallMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0xe7e3d8, // Bright off-white upper gym plaster wall
        roughness: 0.85,
      });
    const windowMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xf4f8ff, // Daytime sunlit clerestory windows
    });
    const beamMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0x5c6670,
      roughness: 0.65,
      metalness: 0.35,
    });
    this.materials.push(lowerWallMat, upperWallMat, windowMat, beamMat);

    // End walls (+Z north wall behind attacking hoop, -Z south wall) trimmed 2 mm clear of side walls at corners
    const endInnerW: number = halfW * 2 - 0.304;
    const endLowerGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      endInnerW,
      2.598,
      0.3,
    );
    const endUpperGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      endInnerW,
      wallHeight - 2.602,
      0.3,
    );
    const sideLowerGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      0.3,
      2.598,
      halfL * 2 - 0.304,
    );
    const sideUpperGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      0.3,
      wallHeight - 2.602,
      halfL * 2 - 0.304,
    );
    this.geometries.push(endLowerGeo, endUpperGeo, sideLowerGeo, sideUpperGeo);

    for (const sign of [1, -1] as const) {
      const tag: string = sign > 0 ? "north" : "south";
      const low: THREE.Mesh = new THREE.Mesh(endLowerGeo, lowerWallMat);
      low.name = `gym.wall.${tag}Lower`;
      low.position.set(0, 1.299, sign * halfL);
      const up: THREE.Mesh = new THREE.Mesh(endUpperGeo, upperWallMat);
      up.name = `gym.wall.${tag}Upper`;
      up.position.set(0, 2.602 + (wallHeight - 2.602) * 0.5, sign * halfL);
      shell.add(low, up);
    }

    for (const sign of [-1, 1] as const) {
      const tag: string = sign < 0 ? "right" : "left";
      const low: THREE.Mesh = new THREE.Mesh(sideLowerGeo, lowerWallMat);
      low.name = `gym.wall.${tag}Lower`;
      low.position.set(sign * halfW, 1.299, 0);
      const up: THREE.Mesh = new THREE.Mesh(sideUpperGeo, upperWallMat);
      up.name = `gym.wall.${tag}Upper`;
      up.position.set(sign * halfW, 2.602 + (wallHeight - 2.602) * 0.5, 0);
      shell.add(low, up);

      // Clerestory daytime windows along the upper sideline walls
      const winGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(3.4, 1.8);
      this.geometries.push(winGeo);
      for (let wz: number = -11; wz <= 11; wz += 5.5) {
        const win: THREE.Mesh = new THREE.Mesh(winGeo, windowMat);
        win.name = `gym.window.${tag}.${wz}`;
        win.position.set(sign * (halfW - 0.17), 6.4, wz);
        win.rotation.y = sign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        shell.add(win);
      }
    }

    // Overhead roof trusses & ceiling plane
    const ceilingGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(
      halfW * 2,
      halfL * 2,
    );
    const ceilingMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0xd9d6cc,
        roughness: 0.9,
      });
    this.geometries.push(ceilingGeo);
    this.materials.push(ceilingMat);
    const ceiling: THREE.Mesh = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.name = "gym.ceiling";
    ceiling.rotation.x = Math.PI * 0.5;
    ceiling.position.y = wallHeight;
    shell.add(ceiling);

    const trussGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      halfW * 2 - 0.36,
      0.32,
      0.24,
    );
    this.geometries.push(trussGeo);
    for (let tz: number = -12; tz <= 12; tz += 6) {
      const truss: THREE.Mesh = new THREE.Mesh(trussGeo, beamMat);
      truss.name = `gym.truss.${tz}`;
      truss.position.set(0, wallHeight - 0.35, tz);
      shell.add(truss);
    }

    // "북산 고교" school banner mounted high on the far wall (visible above hoop)
    const bannerTex: THREE.CanvasTexture | null = this.createSchoolBanner();
    const bannerGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(4.4, 0.95);
    const bannerMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: bannerTex === null ? 0x991b1b : 0xffffff,
      map: bannerTex,
    });
    this.geometries.push(bannerGeo);
    this.materials.push(bannerMat);
    const banner: THREE.Mesh = new THREE.Mesh(bannerGeo, bannerMat);
    banner.name = "gym.schoolBanner";
    banner.position.set(3.8, 5.2, halfL - 0.18);
    banner.rotation.y = Math.PI;
    shell.add(banner);
  }

  private createSchoolBanner(): THREE.CanvasTexture | null {
    if (typeof document === "undefined") return null;
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 166;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) return null;

    ctx.fillStyle = "#8c1d1d";
    ctx.fillRect(0, 0, 768, 166);
    ctx.strokeStyle = "#f2e8cf";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 752, 150);
    ctx.fillStyle = "#faf7f0";
    ctx.font = 'bold 78px "Malgun Gothic", "Noto Sans KR", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("북산 고교 농구부", 384, 86);

    const texture: THREE.CanvasTexture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(texture);
    return texture;
  }

  private buildHoopAssembly(
    id: string,
    backboardFaceZ: number,
    rotY: number,
    withBuzzerLed: boolean,
  ): THREE.Group {
    const group: THREE.Group = new THREE.Group();
    group.name = id;
    group.position.set(0, 0, backboardFaceZ);
    group.rotation.y = rotY;
    this.object.add(group);

    // Canonical basketball hoop from @automovie/archetypes (FIBA 3.05 m rim, 1.80 m board)
    const hoopArchetype = AutoMovieArchetypeBasketballHoop.create({
      id: `${id}.archetype`,
      width: 1.8,
      board: 1.05,
      height: 3.05,
      ring: 0.45,
      offset: 0.151,
    });
    const builtHoop = AutoMovieRenderSceneLayout.buildModel(hoopArchetype);
    this.builtModelRoots.push(builtHoop.object);

    // Style the archetype parts: bright white/acrylic backboard + vibrant orange rim
    builtHoop.object.traverse((child: THREE.Object3D): void => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (child.name.toLowerCase().includes("board")) {
            mat.color.setHex(0xf4f7fb);
            mat.roughness = 0.25;
            mat.metalness = 0.08;
          } else {
            mat.color.setHex(0xe84a1c);
            mat.roughness = 0.35;
            mat.metalness = 0.45;
          }
        }
        child.castShadow = true;
      }
    });
    group.add(builtHoop.object);

    // Heavy red shooter's square painted on the backboard front (+Z in local hoop frame)
    // Bottom of backboard is at y = 2.90 m (0.15 m below 3.05 m rim), height = 1.05 m -> center y = 3.425 m.
    const squareMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xd92626,
    });
    const borderMat: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: 0xc92a2a,
    });
    this.materials.push(squareMat, borderMat);

    const sqW: number = 0.59;
    const sqH: number = 0.45;
    const sqT: number = 0.045;
    const sqBottomY: number = 3.05;
    const sqHGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(sqW, sqT);
    const sqVGeo: THREE.PlaneGeometry = new THREE.PlaneGeometry(sqT, sqH);
    this.geometries.push(sqHGeo, sqVGeo);

    const sqBottom: THREE.Mesh = new THREE.Mesh(sqHGeo, squareMat);
    sqBottom.position.set(0, sqBottomY + sqT * 0.5, 0.008);
    const sqTop: THREE.Mesh = new THREE.Mesh(sqHGeo, squareMat);
    sqTop.position.set(0, sqBottomY + sqH - sqT * 0.5, 0.008);
    const sqLeft: THREE.Mesh = new THREE.Mesh(sqVGeo, squareMat);
    sqLeft.position.set(-(sqW - sqT) * 0.5, sqBottomY + sqH * 0.5, 0.008);
    const sqRight: THREE.Mesh = new THREE.Mesh(sqVGeo, squareMat);
    sqRight.position.set((sqW - sqT) * 0.5, sqBottomY + sqH * 0.5, 0.008);
    group.add(sqBottom, sqTop, sqLeft, sqRight);

    // Backboard perimeter LED buzzer frame (flashes bright red at 0.0)
    const ledMat: THREE.Material = withBuzzerLed
      ? this.backboardBuzzerMat
      : borderMat;
    const ledThick: number = 0.065;
    const boardW: number = 1.8;
    const boardH: number = 1.05;
    const boardBottomY: number = 2.9;
    const ledHGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      boardW + ledThick * 2,
      ledThick,
      0.06,
    );
    const ledVGeo: THREE.BoxGeometry = new THREE.BoxGeometry(
      ledThick,
      boardH,
      0.06,
    );
    this.geometries.push(ledHGeo, ledVGeo);

    const ledTop: THREE.Mesh = new THREE.Mesh(ledHGeo, ledMat);
    ledTop.name = `${id}.buzzerTop`;
    ledTop.position.set(0, boardBottomY + boardH + ledThick * 0.5, -0.01);
    const ledBot: THREE.Mesh = new THREE.Mesh(ledHGeo, ledMat);
    ledBot.name = `${id}.buzzerBottom`;
    ledBot.position.set(0, boardBottomY - ledThick * 0.5, -0.01);
    const ledL: THREE.Mesh = new THREE.Mesh(ledVGeo, ledMat);
    ledL.name = `${id}.buzzerLeft`;
    ledL.position.set(
      -(boardW * 0.5 + ledThick * 0.5),
      boardBottomY + boardH * 0.5,
      -0.01,
    );
    const ledR: THREE.Mesh = new THREE.Mesh(ledVGeo, ledMat);
    ledR.name = `${id}.buzzerRight`;
    ledR.position.set(
      boardW * 0.5 + ledThick * 0.5,
      boardBottomY + boardH * 0.5,
      -0.01,
    );
    group.add(ledTop, ledBot, ledL, ledR);

    // Steel stanchion & padded base behind the baseline (-Z in local hoop frame)
    const stanchionMat: THREE.MeshStandardMaterial =
      new THREE.MeshStandardMaterial({
        color: 0x2f3b4c,
        roughness: 0.55,
        metalness: 0.5,
      });
    const padMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0x992222,
      roughness: 0.72,
    });
    this.materials.push(stanchionMat, padMat);

    // Non-overlapping stanchion pad (y 0..2.02), upper steel post (y 2.04..3.30) and horizontal support arm (z -1.48..-0.06)
    const armGeo: THREE.BoxGeometry = new THREE.BoxGeometry(0.18, 0.18, 1.42);
    const postGeo: THREE.BoxGeometry = new THREE.BoxGeometry(0.24, 1.26, 0.24);
    const padGeo: THREE.BoxGeometry = new THREE.BoxGeometry(0.56, 2.02, 0.56);
    this.geometries.push(armGeo, postGeo, padGeo);

    const arm: THREE.Mesh = new THREE.Mesh(armGeo, stanchionMat);
    arm.name = `${id}.stanchionArm`;
    arm.position.set(0, 3.4, -0.78);
    const post: THREE.Mesh = new THREE.Mesh(postGeo, stanchionMat);
    post.name = `${id}.stanchionPost`;
    post.position.set(0, 2.67, -1.62);
    const pad: THREE.Mesh = new THREE.Mesh(padGeo, padMat);
    pad.name = `${id}.stanchionPad`;
    pad.position.set(0, 1.01, -1.62);
    pad.castShadow = true;
    group.add(arm, post, pad);

    // White woven-look basketball net hanging beneath rim center (local z = +0.375 m)
    const netGroup: THREE.Group = new THREE.Group();
    netGroup.name = `${id}.net`;
    netGroup.position.set(0, 3.04, 0.375);
    group.add(netGroup);

    const netMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0xfafaf8,
      roughness: 0.85,
      wireframe: true,
    });
    const netGeo: THREE.CylinderGeometry = new THREE.CylinderGeometry(
      0.225,
      0.135,
      0.44,
      14,
      5,
      true,
    );
    this.geometries.push(netGeo);
    this.materials.push(netMat);
    const netMesh: THREE.Mesh = new THREE.Mesh(netGeo, netMat);
    netMesh.name = `${id}.netMesh`;
    netMesh.position.y = -0.22;
    netGroup.add(netMesh);

    return netGroup;
  }

  private buildSidelineFurniture(): void {
    const group: THREE.Group = new THREE.Group();
    group.name = "gym.sideline";
    this.object.add(group);

    // Scorer's table centered at half-court outside the -X sideline
    const tableMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial(
      {
        color: 0x3b4859,
        roughness: 0.65,
      },
    );
    const topMat: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0xcaa472,
      roughness: 0.6,
    });
    this.materials.push(tableMat, topMat);

    const bodyGeo: THREE.BoxGeometry = new THREE.BoxGeometry(0.75, 0.74, 3.2);
    const topGeo: THREE.BoxGeometry = new THREE.BoxGeometry(0.84, 0.06, 3.3);
    this.geometries.push(bodyGeo, topGeo);
    const tableBody: THREE.Mesh = new THREE.Mesh(bodyGeo, tableMat);
    tableBody.position.set(-8.8, 0.37, 0);
    const tableTop: THREE.Mesh = new THREE.Mesh(topGeo, topMat);
    tableTop.position.set(-8.8, 0.77, 0);
    group.add(tableBody, tableTop);

    // Buksan team benches along the -X sideline (z = +3.5..+9.5 m) using installed archetype
    for (let i: number = 0; i < 3; ++i) {
      const benchArch = AutoMovieArchetypeBench.create({
        id: `bench.buksan.${i}`,
        kind: "flat",
        length: 1.3,
        width: 0.32,
        height: 0.45,
      });
      const built = AutoMovieRenderSceneLayout.buildModel(benchArch);
      this.builtModelRoots.push(built.object);
      built.object.position.set(-8.9, 0, 3.6 + i * 1.45);
      group.add(built.object);
    }
  }
}
