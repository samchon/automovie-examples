import * as THREE from "three";

/**
 * Bright sunlit daytime high-school gymnasium lighting rig: warm sky-floor
 * hemisphere fill, sunlit upper clerestory directional key with soft shadow
 * map, and cool overhead fluorescent gym fill.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents the four daytime gymnasium lights (`HemisphereLight`, shadow-casting sunlight `DirectionalLight`, opposite cool fluorescent fill `DirectionalLight`, and north-paint `PointLight`) grouped under `light.gymDaylight` and released via `dispose()`.
 * @evidence contracts/development/design.md#principled-representation Encapsulates all Three.js light nodes inside a single `readonly object: THREE.Group` with deterministic world-metre coordinates, shadow frustum bounds (`[-15, 15] x [-18, 18]`, `near: 1`, `far: 42`), and `2048x2048` shadow map.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `object` for scene mounting and `dispose()` for GPU cleanup, keeping individual light handles private.
 * @evidence contracts/development/entities.md#settings-realization Realizes the bright daytime high-school gymnasium look specified in `PROJECT.md` and `docs/body/brief/sets/gym.md#gymlayout` so white/crimson Buksan uniforms, deep navy opponent uniforms, and hardwood court markings remain legible across every shot; no separate brief file exists for lights.
 * @evidence contracts/development/entities.md#object-shape Immutable light-rig entity with `readonly object` and private `readonly lights` array and zero imports from other entities.
 * @evidence contracts/development/entities.md#controls-and-source Built purely from deterministic Three.js light primitives with fixed colors, intensities, and coordinates, reproducible across runs and freed in `dispose()`.
 */
export class GymDaylight {
  /** Root Three.js group holding all gymnasium lights. */
  public readonly object: THREE.Group;

  private readonly lights: THREE.Light[] = [];

  public constructor() {
    this.object = new THREE.Group();
    this.object.name = "light.gymDaylight";

    const hemi: THREE.HemisphereLight = new THREE.HemisphereLight(
      0xfffcf5,
      0xc99c6b,
      1.15,
    );
    hemi.position.set(0, 8.5, 0);
    this.object.add(hemi);
    this.lights.push(hemi);

    // Warm afternoon sunlight streaming down from the upper sideline windows.
    const sunKey: THREE.DirectionalLight = new THREE.DirectionalLight(
      0xfff6e5,
      1.65,
    );
    sunKey.position.set(-9.5, 11.5, 6.5);
    sunKey.target.position.set(0, 0, 8.0);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(2048, 2048);
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 42;
    sunKey.shadow.camera.left = -15;
    sunKey.shadow.camera.right = 15;
    sunKey.shadow.camera.top = 18;
    sunKey.shadow.camera.bottom = -18;
    sunKey.shadow.bias = -0.0005;
    this.object.add(sunKey, sunKey.target);
    this.lights.push(sunKey);

    // Opposite-side cool fluorescent gym fill so navy jerseys keep rich form.
    const gymFill: THREE.DirectionalLight = new THREE.DirectionalLight(
      0xe6f0ff,
      0.75,
    );
    gymFill.position.set(9.0, 9.0, -4.0);
    gymFill.target.position.set(0, 1.0, 6.0);
    this.object.add(gymFill, gymFill.target);
    this.lights.push(gymFill);

    // Dedicated gentle rim lift on the north attacking paint & scoreboard.
    const northFill: THREE.PointLight = new THREE.PointLight(
      0xfff8ec,
      0.55,
      24,
      1.2,
    );
    northFill.position.set(0, 7.2, 10.5);
    this.object.add(northFill);
    this.lights.push(northFill);
  }

  /**
   * Dispose owned lights.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States that `dispose()` releases every Three.js light created by the constructor.
   * @evidence contracts/development/implementation.md#principled-implementation Iterates through every light pushed into `this.lights` and calls `light.dispose()` so shadow-map and light resources are freed on scene teardown.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed `O(4)` loop matching the four lights allocated at construction with no extra allocations.
   * @evidence contracts/development/entities.md#settings-realization Cleanly disposes the daytime gymnasium lighting rig when a scene ends.
   * @evidence contracts/development/entities.md#object-shape Operates solely on the private `readonly lights` list owned by `GymDaylight`.
   * @evidence contracts/development/entities.md#controls-and-source Completes the deterministic acquire/release lifecycle of all Three.js light resources.
   */
  public dispose(): void {
    for (const light of this.lights) light.dispose();
  }
}
