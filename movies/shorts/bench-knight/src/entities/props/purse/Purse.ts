import type { IAutoMovieRigidTransform } from "@automovie/interface";
import * as THREE from "three";

/**
 * Knight's warm saddle-brown leather belt-purse with separate waist tie,
 * articulated drawstring neck, and gleaming gold/brass coins revealed in Beat 6
 * (`docs/body/brief/props/purse.md#money`,
 * `docs/research/history/mont-cenis.md#clothing`).
 *
 * Crafted in warm saddle brown (`#96592a`) with tan saddle-stitch highlights
 * and a bright brass cinch ring so it stands out sharply against the knight's
 * dark charcoal-slate wet wool cloak in every beat, and cleanly transfers
 * custody from the knight's right hip to his right hand to the brown-hooded
 * leader's palm with zero floating frames.
 *
 * @evidence docs/body/brief/props/purse.md Realizes the warm brown leather belt-purse hanging at the right hip with separate waist tie, drawstring mouth, coin-weighted lower pouch, and gleaming interior coins.
 * @evidence contracts/development/common.md#meaningful-documentation Defines purse metre dimensions, local frame (+Y toward waist tie, belly hanging along -Y), mouth opening range [0, 1], and disposal.
 * @evidence contracts/development/design.md#principled-representation Keeps rigid custody transform separate from drawstring mouth opening state.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only transform placement, mouth opening control, and disposal.
 * @evidence contracts/development/entities.md#settings-realization Distinct silhouette, warm brown leather color, and gleaming gold coins separate the purse unmistakably from the bright rectangular cream-linen panel.
 * @evidence contracts/development/entities.md#object-shape Immutable geometry with explicit readonly dimensions and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Single procedural Three.js hierarchy driven cleanly by world custody transforms and mouth-opening scalar.
 */
export class Purse {
  /** Approximate belly width in metres (`11.5 cm`). */
  public static readonly WIDTH: number = 0.115;

  /** Total hanging height from tie loop to bottom of coin-weighted pouch (`15 cm`). */
  public static readonly HEIGHT: number = 0.15;

  /** Root Three.js group placed in canonical world space. */
  public readonly object: THREE.Group;

  /** Drawstring ruffled mouth collar that widens when opened in Beat 6. */
  private readonly mouthCollar: THREE.Group;

  /** Gleaming gold/brass coin cluster revealed inside the opened mouth in Beat 6. */
  private readonly coinsGroup: THREE.Group;

  /** Waist tie loop hidden once untied/held cleanly in the hand. */
  private readonly waistLoop: THREE.Mesh;

  /** Owned GPU geometries retired on {@link dispose}. */
  private readonly geometries: THREE.BufferGeometry[] = [];

  /** Owned GPU materials retired on {@link dispose}. */
  private readonly materials: THREE.Material[] = [];

  /**
   * Construct the warm saddle-brown leather belt-purse with brass cinch ring,
   * waist tie loop, drawstring mouth collar, and interior gold coin stack.
   */
  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "purse";

    const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // High-contrast warm saddle-brown leather so the purse pops against the dark wet wool cloak.
    const leatherMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c5d2c,
        roughness: 0.62,
        metalness: 0.05,
      }),
    );
    const leatherTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc28145,
        roughness: 0.68,
        metalness: 0.04,
      }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9ae48,
        roughness: 0.28,
        metalness: 0.82,
      }),
    );
    const goldCoinMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4c842,
        emissive: 0x3b2a06,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.9,
      }),
    );

    // Coin-weighted rounded lower leather belly hanging below the neck (`y ∈ [-0.140, -0.012]`),
    // spaced cleanly from neck ring, collar, waist tie, and interior coins so zero sub-meshes penetrate.
    const belly = new THREE.Mesh(
      trackGeom(new THREE.SphereGeometry(0.056, 16, 12)),
      leatherMat,
    );
    belly.scale.set(1.02, 1.14, 0.86);
    belly.position.set(0, -0.076, 0);
    belly.castShadow = true;
    belly.receiveShadow = true;
    this.object.add(belly);

    // Brass drawstring cinch ring cleanly above the belly (`y ∈ [-0.009, -0.001]`).
    const neckRing = new THREE.Mesh(
      trackGeom(new THREE.TorusGeometry(0.028, 0.004, 8, 16)),
      brassMat,
    );
    neckRing.rotation.x = Math.PI * 0.5;
    neckRing.position.set(0, -0.005, 0);
    this.object.add(neckRing);

    // Hanging drawstring cord tails cleanly outside the belly (`x = ±0.068`).
    const cordL = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.003, 0.003, 0.052, 6)),
      leatherTrimMat,
    );
    cordL.position.set(-0.068, -0.042, 0.016);
    cordL.rotation.z = 0.16;
    const cordR = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.003, 0.003, 0.052, 6)),
      leatherTrimMat,
    );
    cordR.position.set(0.068, -0.042, 0.016);
    cordR.rotation.z = -0.16;
    this.object.add(cordL, cordR);

    // Separate waist-tie loop cleanly above the mouth collar (`y ∈ [0.036, 0.072]`).
    this.waistLoop = new THREE.Mesh(
      trackGeom(new THREE.TorusGeometry(0.016, 0.0038, 6, 12)),
      leatherTrimMat,
    );
    this.waistLoop.position.set(0, 0.054, 0);
    this.object.add(this.waistLoop);

    // Articulated drawstring mouth collar cleanly above neckRing (`y ∈ [0.003, 0.031]`).
    this.mouthCollar = new THREE.Group();
    this.mouthCollar.name = "purse_mouth";
    this.mouthCollar.position.set(0, 0.003, 0);
    const collarMesh = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.038, 0.028, 0.028, 14, 1, true)),
      new THREE.MeshStandardMaterial({
        color: 0x8a5126,
        roughness: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    this.materials.push(collarMesh.material);
    collarMesh.position.set(0, 0.014, 0);
    this.mouthCollar.add(collarMesh);
    this.object.add(this.mouthCollar);

    // Gleaming medieval gold/brass coins spaced non-overlapping inside the flared Beat 6 mouth (#s01-b06).
    this.coinsGroup = new THREE.Group();
    this.coinsGroup.name = "purse_coins";
    this.coinsGroup.position.set(0, 0.016, 0);
    const coinOffsets: readonly [number, number, number, number, number][] = [
      [0.0, 0.016, 0.0, 0.08, 0.06],
      [-0.024, 0.008, 0.012, -0.12, 0.1],
      [0.024, 0.008, 0.012, 0.14, -0.1],
      [-0.018, 0.008, -0.018, 0.1, 0.14],
      [0.018, 0.008, -0.018, -0.1, -0.12],
    ];
    const coinGeom = trackGeom(new THREE.CylinderGeometry(0.011, 0.011, 0.0032, 14));
    for (const [cx, cy, cz, rx, rz] of coinOffsets) {
      const coin = new THREE.Mesh(coinGeom, goldCoinMat);
      coin.position.set(cx, cy, cz);
      coin.rotation.set(rx, 0, rz);
      this.coinsGroup.add(coin);
    }
    this.coinsGroup.visible = false;
    this.object.add(this.coinsGroup);
  }

  /**
   * Place the purse at an exact world rigid transform.
   *
   * @param transform World position (metres) and unit quaternion.
   * @evidence contracts/development/common.md#meaningful-documentation Writes canonical world translation and orientation onto the purse root.
   * @evidence contracts/development/implementation.md#principled-implementation Direct rigid-transform placement guarantees continuous custody transfer without drift.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time vector and quaternion copy.
   * @evidence contracts/development/entities.md#settings-realization Preserves the leather belt-purse scale and silhouette across hip, hand, and palm custody.
   * @evidence contracts/development/entities.md#object-shape Updates only the root transform of `Purse`.
   * @evidence contracts/development/entities.md#controls-and-source Applies exact bone-driven custody transforms deterministically.
   */
  public setTransform(transform: IAutoMovieRigidTransform): void {
    this.object.position.set(
      transform.position.x,
      transform.position.y,
      transform.position.z,
    );
    this.object.quaternion.set(
      transform.rotation.x,
      transform.rotation.y,
      transform.rotation.z,
      transform.rotation.w,
    );
  }

  /**
   * Set how wide the purse drawstring mouth is opened (`0` cinched closed, `1`
   * wide open revealing gleaming gold coins inside).
   *
   * @param amount Opening factor clamped to `[0, 1]`.
   * @evidence contracts/development/common.md#meaningful-documentation Controls drawstring collar flare and interior coin visibility in `[0, 1]`.
   * @evidence contracts/development/implementation.md#principled-implementation Widens collar radius smoothly while exposing coins above `0.15` opening so closed shots show no clipping.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time scale and visibility update.
   * @evidence contracts/development/entities.md#settings-realization Reveals gleaming gold/brass coins inside the loosened drawstring in Beat 6.
   * @evidence contracts/development/entities.md#object-shape Modifies only the owned `mouthCollar` and `coinsGroup` subtrees.
   * @evidence contracts/development/entities.md#controls-and-source Pure clamped `[0, 1]` scalar control with zero hidden state.
   */
  public setMouthOpen(amount: number): void {
    const t: number = Math.max(0, Math.min(1, amount));
    const flare: number = 1 + t * 0.72;
    this.mouthCollar.scale.set(flare, 1 - t * 0.18, flare);
    this.coinsGroup.visible = t > 0.15;
    this.coinsGroup.scale.setScalar(0.65 + t * 0.45);
    this.coinsGroup.position.y = 0.002 + t * 0.016;
  }

  /**
   * Toggle the waist-tie loop visibility (visible while tied to the knight's
   * belt, folded away once gripped tightly in hand).
   *
   * @param tied Whether the purse is currently tied at the waist.
   * @evidence contracts/development/common.md#meaningful-documentation Toggles waist-tie strap display when attached at the hip vs held in hand.
   * @evidence contracts/development/implementation.md#principled-implementation Simple boolean visibility flag on the waist-tie mesh.
   * @evidence contracts/development/implementation.md#efficient-algorithms Constant-time boolean write.
   * @evidence contracts/development/entities.md#settings-realization Reflects the separate waist tie loop (`docs/body/brief/props/purse.md#money`) when tied vs held.
   * @evidence contracts/development/entities.md#object-shape Toggles only the owned `waistLoop` mesh.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic boolean visibility switch.
   */
  public setWaistTied(tied: boolean): void {
    this.waistLoop.visible = tied;
  }

  /**
   * Release all owned GPU resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes geometries and materials owned by the purse.
   * @evidence contracts/development/implementation.md#principled-implementation Releases every tracked buffer and material once.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in the small fixed mesh count.
   * @evidence contracts/development/entities.md#settings-realization Retires leather pouch, drawstring collar, and coin meshes cleanly.
   * @evidence contracts/development/entities.md#object-shape Releases only buffers owned by `Purse`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic resource teardown.
   */
  public dispose(): void {
    for (const mat of this.materials) mat.dispose();
    for (const geom of this.geometries) geom.dispose();
  }
}
