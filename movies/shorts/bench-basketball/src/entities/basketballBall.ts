import { AutoMovieArchetypeBall } from "@automovie/archetypes";
import type {
  IAutoMovieModel,
  IAutoMovieMotionHumanProp,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieMotionHumanObject } from "@automovie/motions";
import {
  AutoMovieRenderCollisionSource,
  AutoMovieRenderPreparedModel,
  type IAutoMovieRenderModelInstance,
  type IAutoMovieRenderPreparedModel,
} from "@automovie/render";
import * as THREE from "three";

import {
  COURT_TARGETS,
  ONE_STEP_TIMING,
} from "../laws/courtLayout";

/** Scene prop ID for the single game basketball tracked across the entire film. */
export const GAME_BALL_ID = "basketball" as const;

/** Official men's Size 7 basketball radius (metres, FIBA `0.242 m` diameter). */
export const GAME_BALL_DIAMETER_M = 0.242;
export const GAME_BALL_RADIUS_M = GAME_BALL_DIAMETER_M / 2;

/** Mounted visual handle for the `@automovie/archetypes` basketball. */
export interface IBasketballVisual {
  readonly id: typeof GAME_BALL_ID;
  readonly object: THREE.Group;
  readonly radius: number;
  setTransform(transform: IAutoMovieRigidTransform): void;
  dispose(): void;
}

/** Build the canonical `@automovie/archetypes` basketball model once. */
function buildBasketballArchetype(): IAutoMovieModel {
  const built = AutoMovieArchetypeBall.create({
    id: GAME_BALL_ID,
    kind: "basketball",
    diameter: GAME_BALL_DIAMETER_M,
  });
  if (!built.success) {
    throw new Error(
      `Failed to construct basketball archetype: ${JSON.stringify(built.errors)}`,
    );
  }
  return built.value;
}

/**
 * Create the motion-layer `IAutoMovieMotionHumanProp` for the game basketball,
 * held initially in Miyagi's right hand (`grip` site) so frame 0 opens mid-dribble.
 */
export function createGameBallProp(
  initialPosition: IAutoMovieVector3,
): IAutoMovieMotionHumanProp {
  const model = buildBasketballArchetype();
  const base = AutoMovieMotionHumanObject.prop(GAME_BALL_ID, model, {
    at: initialPosition,
    yaw: 0,
    fixed: false,
  });
  return {
    ...base,
    held: {
      subject: "miyagi",
      side: "right",
      site: "grip",
    },
  };
}

/** Create a crisp procedural canvas texture for basketball ribs/seams applied to the archetype mesh. */
function createBasketballSeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx !== null) {
    // Rich burnt-orange pebble leather base
    ctx.fillStyle = "#d4621f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle leather grain speckle (deterministic grid)
    ctx.fillStyle = "rgba(90, 30, 8, 0.14)";
    for (let y = 2; y < canvas.height; y += 6) {
      for (let x = 2; x < canvas.width; x += 6) {
        const jx = ((x * 13 + y * 7) % 5) - 2;
        const jy = ((x * 5 + y * 11) % 5) - 2;
        ctx.fillRect(x + jx, y + jy, 2, 2);
      }
    }

    // Classic dark rubber basketball seam lines
    ctx.strokeStyle = "#1c1714";
    ctx.lineWidth = 6;
    // Equatorial seam
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    // Meridian seam
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, canvas.height);
    ctx.stroke();
    // Side ribs (sinusoidal curves)
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 4) {
      const u = (x / canvas.width) * Math.PI * 2;
      const y = canvas.height * 0.5 + Math.sin(u) * canvas.height * 0.34;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Instantiate the rendered basketball visual strictly from `@automovie/archetypes`
 * via `AutoMovieRenderPreparedModel`.
 */
export function createBasketballVisual(): IBasketballVisual {
  const model = buildBasketballArchetype();
  const prepared: IAutoMovieRenderPreparedModel =
    AutoMovieRenderPreparedModel.prepare(model);
  const instance: IAutoMovieRenderModelInstance = prepared.instantiate();
  const seamTexture =
    typeof document !== "undefined" ? createBasketballSeamTexture() : null;

  const object = new THREE.Group();
  object.name = `prop.${GAME_BALL_ID}`;
  instance.model.object.name = `${GAME_BALL_ID}.archetype`;
  object.add(instance.model.object);

  const parts: THREE.Object3D[] = [];
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.setHex(seamTexture !== null ? 0xffffff : 0xd4621f);
        if (seamTexture !== null) {
          child.material.map = seamTexture;
        }
        child.material.roughness = 0.62;
        child.material.metalness = 0.04;
        child.material.needsUpdate = true;
      }
      parts.push(child);
    }
  });
  object.updateMatrixWorld(true);
  AutoMovieRenderCollisionSource.bindAssembly(object, parts);

  return {
    id: GAME_BALL_ID,
    object,
    radius: GAME_BALL_RADIUS_M,
    setTransform(transform: IAutoMovieRigidTransform): void {
      object.position.set(
        transform.position.x,
        transform.position.y,
        transform.position.z,
      );
      object.quaternion
        .set(
          transform.rotation.x,
          transform.rotation.y,
          transform.rotation.z,
          transform.rotation.w,
        )
        .normalize();
    },
    dispose(): void {
      seamTexture?.dispose();
      instance.dispose();
      prepared.dispose(true);
      object.clear();
    },
  };
}

/**
 * Evaluate the basketball's post-glass-kiss scoring trajectory (`t >= glassKissAt`):
 *
 * From `0.0 s` through `glassKissAt` (`10.5 s`), the basketball is 100% driven by
 * `AutoMovieMotionHumanPerformance.prop("basketball")` (dribble custody, floor rebounds,
 * layup carry, finger-roll launch at `0.3`, airborne buzzer at `0.0`, and arrival at
 * `COURT_TARGETS.backboardKiss`).
 *
 * Once the ball kisses the backboard glass at `glassKissAt`, this deterministic closed-form
 * ballistic solver continues from that exact position through:
 * - Soft bank into rim center (`10.50 -> 10.74 s`)
 * - Clean swish through net (`10.74 -> 10.90 s`)
 * - Gravity drop to hardwood court & damped elastic rebounds (`10.90 -> 15.0 s`)
 *   rolling gently away from Miyagi and Sakuragi's rim-under celebration zone.
 */
export function evaluatePostKissBallTransform(
  t: number,
  kissFrame: IAutoMovieRigidTransform,
  kissAt: number = ONE_STEP_TIMING.glassKissAt,
): IAutoMovieRigidTransform {
  const dt = Math.max(0, t - kissAt);
  const r = GAME_BALL_RADIUS_M;
  const g = 9.81;

  // Phase 1: Soft glass kiss -> rim center (`0.00 .. 0.24 s` after kiss)
  const rimDuration = 0.24;
  // Phase 2: Rim entry -> net exit (`0.24 .. 0.40 s` after kiss)
  const netDuration = 0.16;
  const netEnd = rimDuration + netDuration;

  const p0 = kissFrame.position;
  const pRim = COURT_TARGETS.rimDrop;
  const pNet = COURT_TARGETS.netExit;

  let x: number;
  let y: number;
  let z: number;

  if (dt <= rimDuration) {
    // Exact ballistic arc from glass kiss to rim center with gentle upward loft
    const u = dt / rimDuration;
    const vx = (pRim.x - p0.x) / rimDuration;
    const vz = (pRim.z - p0.z) / rimDuration;
    const vy0 = (pRim.y - p0.y + 0.5 * g * rimDuration * rimDuration) / rimDuration;
    x = p0.x + vx * dt;
    y = p0.y + vy0 * dt - 0.5 * g * dt * dt;
    z = p0.z + vz * dt;
    void u;
  } else if (dt <= netEnd) {
    // Net deceleration as ball drops straight through white nylon cords
    const s = (dt - rimDuration) / netDuration;
    const eased = s * s * (3 - 2 * s);
    x = pRim.x + (pNet.x - pRim.x) * eased;
    y = pRim.y + (pNet.y - pRim.y) * s;
    z = pRim.z + (pNet.z - pRim.z) * eased;
  } else {
    // Gravity drop from net exit onto hardwood with damped basketball bounces rolling toward -X baseline
    const tFall = dt - netEnd;
    const vyStart = -3.1;
    // Time to first floor contact (`y = r`): pNet.y + vyStart*t - 0.5*g*t^2 = r
    const a = 0.5 * g;
    const b = -vyStart;
    const c = r - pNet.y;
    const tHit1 = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const vxRoll = -0.68;
    const vzRoll = -0.38;

    if (tFall <= tHit1) {
      x = pNet.x + vxRoll * tFall;
      y = pNet.y + vyStart * tFall - 0.5 * g * tFall * tFall;
      z = pNet.z + vzRoll * tFall;
    } else {
      // Simulate closed-form damped bounces (COR = 0.66 on hardwood)
      let elapsed = tFall - tHit1;
      let vBounce = Math.abs(vyStart - g * tHit1) * 0.66;
      const hitX = pNet.x + vxRoll * tHit1;
      const hitZ = pNet.z + vzRoll * tHit1;
      let bTime = 0;
      let yBounce = r;
      for (let i = 0; i < 8; i++) {
        const hopDuration = (2 * vBounce) / g;
        if (elapsed <= hopDuration || vBounce < 0.18) {
          if (vBounce < 0.18) {
            yBounce = r;
          } else {
            yBounce = r + vBounce * elapsed - 0.5 * g * elapsed * elapsed;
          }
          break;
        }
        elapsed -= hopDuration;
        bTime += hopDuration;
        vBounce *= 0.66;
      }
      const totalRollTime = Math.min(tFall - tHit1, 3.6);
      // Gentle floor friction deceleration
      const decel = 1 - 0.14 * totalRollTime;
      x = hitX + vxRoll * totalRollTime * Math.max(0.45, decel);
      y = Math.max(r, yBounce);
      z = hitZ + vzRoll * totalRollTime * Math.max(0.45, decel);
      void bTime;
    }
  }

  // Smooth backspin quaternion after finger-roll release
  const spinAngle = -dt * 9.5;
  const spinQ = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0.15, 0.2).normalize(),
    spinAngle,
  );
  const baseQ = new THREE.Quaternion(
    kissFrame.rotation.x,
    kissFrame.rotation.y,
    kissFrame.rotation.z,
    kissFrame.rotation.w,
  );
  baseQ.premultiply(spinQ).normalize();

  return {
    position: { x, y, z },
    rotation: { x: baseQ.x, y: baseQ.y, z: baseQ.z, w: baseQ.w },
  };
}
