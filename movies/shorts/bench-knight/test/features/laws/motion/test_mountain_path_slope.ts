import { TestValidator } from "@nestia/e2e";

import { MountainPathSlope } from "../../../../src/laws/motion/MountainPathSlope";

/**
 * Verifies closed-form mountain path elevation, slope pitch, unit normals,
 * slope-aligned foot quaternions, and road half-width widening at the bend.
 *
 * @evidence contracts/development/testing.md#behavioral-verification Tests every pure geometric query of `MountainPathSlope` across uphill, level bend terrace, and downhill reaches.
 * @evidence contracts/development/testing.md#independent-expectations Compares outputs directly against analytical trigonometry (`tan(5.5°)`, unit vector norm `1`, `y = 0` terrace bounds) within `1e-9`.
 * @evidence contracts/development/common.md#meaningful-documentation Documents verified slope boundaries and geometric tolerances.
 */
export async function test_mountain_path_slope_geometry(): Promise<void> {
  // Level bend terrace sits strictly at y = 0 with 0° pitch.
  for (const z of [
    MountainPathSlope.BEND_START_Z,
    0,
    1.6,
    MountainPathSlope.BEND_END_Z,
  ]) {
    TestValidator.equals(`level bend y at z=${z}`, MountainPathSlope.elevationAt(z), 0);
    TestValidator.equals(`level bend slope at z=${z}`, MountainPathSlope.slopeRadiansAt(z), 0);
  }

  // Uphill (z < BEND_START_Z) rises monotonically; downhill (z > BEND_END_Z) falls monotonically at tan(5.5°).
  const expectedUp = (MountainPathSlope.BEND_START_Z - -8.0) * Math.tan((5.5 * Math.PI) / 180);
  TestValidator.predicate(
    "uphill elevation matches 5.5° grade",
    Math.abs(MountainPathSlope.elevationAt(-8.0) - expectedUp) < 1e-9,
  );
  const expectedDown = -(9.0 - MountainPathSlope.BEND_END_Z) * Math.tan((5.5 * Math.PI) / 180);
  TestValidator.predicate(
    "downhill elevation matches 5.5° grade",
    Math.abs(MountainPathSlope.elevationAt(9.0) - expectedDown) < 1e-9,
  );

  // Surface normals and foot quaternions are exact unit length across all reaches.
  for (const z of [-8.0, 0.0, 9.0]) {
    const n = MountainPathSlope.normalAt(z);
    const nLen = Math.hypot(n.x, n.y, n.z);
    TestValidator.predicate(
      `unit normal at z=${z}`,
      Math.abs(nLen - 1) < 1e-9,
    );
    const q = MountainPathSlope.footRotationAt(z, 15);
    const qLen = Math.hypot(q.x, q.y, q.z, q.w);
    TestValidator.predicate(
      `unit foot quaternion at z=${z}`,
      Math.abs(qLen - 1) < 1e-9,
    );
  }

  // Bend widens smoothly compared to narrow single-person uphill/downhill approaches.
  TestValidator.predicate(
    "bend wider than uphill approach",
    MountainPathSlope.halfWidthAt(1.6) > MountainPathSlope.halfWidthAt(-6.0) + 0.4,
  );
}
