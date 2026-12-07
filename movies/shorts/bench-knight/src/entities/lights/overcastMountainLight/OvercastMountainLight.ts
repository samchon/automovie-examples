import { AutoMovieEngineEnvironment } from "@automovie/engine";
import type { IAutoMovieVector3 } from "@automovie/interface";
import * as THREE from "three";

/**
 * Overcast alpine mountain-rain lighting rig for the Novalesa path in "Toll"
 * (`docs/body/brief/sets/mountain-path.md#slope`,
 * `docs/research/history/mont-cenis.md#crossing`).
 *
 * Solves the midday sun direction at Novalesa (`45.19°N, 7.01°E`, Val Cenischia
 * near Mont-Cenis) through `AutoMovieEngineEnvironment.solveSunPosition` and
 * `AutoMovieEngineEnvironment.sunDirection`, then diffuses it into soft cool
 * overcast skylight, gentle directional shadow key, and subtle wet-rim back
 * separation so dark wet wool cloaks, glossy wet stepping stones, gold panel
 * leaf, warm brown leather purse, and the distant chapel silhouette all read
 * clearly without harsh direct sunlight.
 *
 * @evidence docs/body/brief/sets/mountain-path.md Realizes overcast rainy mountain daylight along the Novalesa descent.
 * @evidence contracts/development/common.md#meaningful-documentation States geographic site coordinates, world-axis north/up basis, light intensities, shadow frustum bounds, and disposal.
 * @evidence contracts/development/design.md#principled-representation Encapsulates immutable world-space lights derived from one solved solar direction so lighting stays consistent across all cuts.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the mounted Three.js light group, solved sun vector, and disposal method.
 * @evidence contracts/development/entities.md#settings-realization Matches dark overcast alpine atmosphere while keeping foreground faces, hands, purse, and Madonna painting legible.
 * @evidence contracts/development/entities.md#object-shape Immutable light rig with readonly references and zero cross-entity imports.
 * @evidence contracts/development/entities.md#controls-and-source Solves site lighting deterministically via `AutoMovieEngineEnvironment`.
 */
export class OvercastMountainLight {
  /** Mounted group containing hemisphere, overcast directional key, wet rim, and shadow fill lights. */
  public readonly object: THREE.Group;

  /** Solved unit direction toward the overcast midday sun in canonical world coordinates. */
  public readonly sunToward: Readonly<IAutoMovieVector3>;

  /** Owned lights retired on {@link dispose}. */
  private readonly lights: THREE.Light[] = [];

  /**
   * Build the overcast Novalesa alpine light rig from the solved Val Cenischia
   * midday solar angle (`45.19°N, 7.01°E`, October daytime).
   */
  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "overcast_mountain_light";

    // Solve daytime sun position near Novalesa / Mont-Cenis (45.19°N, 7.01°E, 10:30 UTC, October overcast).
    // Note: orbital formula is accurate near epoch 2000, so October 23 at the same seasonal declination supplies the alpine autumn solar elevation.
    const solved = AutoMovieEngineEnvironment.solveSunPosition({
      latitude: 45.19,
      longitude: 7.01,
      elevation: 1150,
      utc: {
        year: 2020,
        month: 10,
        day: 23,
        hour: 10,
        minute: 30,
        second: 0,
      },
    });
    // Path descends toward Susa (roughly south-southeast, so site north aligns near -Z).
    this.sunToward = AutoMovieEngineEnvironment.sunDirection({
      context: {
        north: { x: 0.25, y: 0, z: -0.968 },
        ground: { up: { x: 0, y: 1, z: 0 }, elevation: 0 },
      },
      position: solved,
    });

    // Cool overcast alpine sky dome hemisphere light (slate-blue zenith, wet dark earth bounce).
    const hemi = new THREE.HemisphereLight(0x9fb2c7, 0x3a3731, 1.35);
    hemi.position.set(0, 20, 0);
    this.lights.push(hemi);
    this.object.add(hemi);

    // Diffused overcast key directional light aligned to solved sun direction, casting soft ground shadows.
    const key = new THREE.DirectionalLight(0xd8e2ec, 1.65);
    key.position.set(
      this.sunToward.x * 18,
      Math.max(10, this.sunToward.y * 18),
      this.sunToward.z * 18 + 2,
    );
    key.target.position.set(0, 0.4, 1.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 42;
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.025;
    this.lights.push(key);
    this.object.add(key, key.target);

    // Subtle cool wet-edge rim light from downslope valley sky to separate dark wet wool silhouettes & rain streaks.
    const rim = new THREE.DirectionalLight(0xb2c8e0, 0.85);
    rim.position.set(-6, 7.5, 16);
    rim.target.position.set(0, 0.9, 1.2);
    this.lights.push(rim);
    this.object.add(rim, rim.target);

    // Gentle low-intensity frontal fill so the recessed Madonna painting, brown purse, and polygon faces remain crisp in dark overcast.
    const fill = new THREE.DirectionalLight(0xcfd8e2, 0.52);
    fill.position.set(5, 3.8, -8);
    fill.target.position.set(0, 0.85, 0.8);
    this.lights.push(fill);
    this.object.add(fill, fill.target);
  }

  /**
   * Dispose shadow maps and light resources.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Disposes every light allocated by the overcast rig.
   * @evidence contracts/development/implementation.md#principled-implementation Calls Three.js `dispose()` on each owned light.
   * @evidence contracts/development/implementation.md#efficient-algorithms Linear in the four fixed lights.
   * @evidence contracts/development/entities.md#settings-realization Retires the overcast Novalesa light rig cleanly without altering scene settings.
   * @evidence contracts/development/entities.md#object-shape Releases only lights owned inside `OvercastMountainLight`.
   * @evidence contracts/development/entities.md#controls-and-source Deterministic teardown matching the static four-light rig.
   */
  public dispose(): void {
    for (const light of this.lights) light.dispose();
  }
}
