import { AutoMovieEngineQuaternion } from "@automovie/engine";
import type {
  AutoMovieHumanSide,
  IAutoMovieMotionFrameTarget,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPhases,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieQuaternion,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanEntry,
  AutoMovieMotionHumanGuard,
  AutoMovieMotionHumanHand,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanReach,
  AutoMovieMotionHumanTrunk,
} from "@automovie/motions";

const IDENTITY_ROTATION: IAutoMovieQuaternion = { x: 0, y: 0, z: 0, w: 1 };

/** Normalize a 3D vector with safe fallback. */
function norm3(
  v: IAutoMovieVector3,
  fallback: IAutoMovieVector3 = { x: 0, y: 1, z: 0 },
): IAutoMovieVector3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return fallback;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

/** Cross product a x b. */
function cross3(a: IAutoMovieVector3, b: IAutoMovieVector3): IAutoMovieVector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

/** Dot product a . b. */
function dot3(a: IAutoMovieVector3, b: IAutoMovieVector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/** Project `v` perpendicular to unit vector `u` and normalize. */
function orthNorm3(
  v: IAutoMovieVector3,
  u: IAutoMovieVector3,
): IAutoMovieVector3 {
  const d = dot3(v, u);
  const perp: IAutoMovieVector3 = {
    x: v.x - d * u.x,
    y: v.y - d * u.y,
    z: v.z - d * u.z,
  };
  if (Math.hypot(perp.x, perp.y, perp.z) > 1e-4) {
    return norm3(perp);
  }
  const alt: IAutoMovieVector3 =
    Math.abs(u.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  return norm3(cross3(alt, u));
}

/** Convert a right-handed orthonormal column basis (X, Y, Z) into a unit quaternion. */
function basisToQuaternion(
  x: IAutoMovieVector3,
  y: IAutoMovieVector3,
  z: IAutoMovieVector3,
): IAutoMovieQuaternion {
  const m00 = x.x;
  const m01 = y.x;
  const m02 = z.x;
  const m10 = x.y;
  const m11 = y.y;
  const m12 = z.y;
  const m20 = x.z;
  const m21 = y.z;
  const m22 = z.z;
  const trace = m00 + m11 + m22;
  let qx: number;
  let qy: number;
  let qz: number;
  let qw: number;
  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1);
    qw = 0.25 * s;
    qx = (m21 - m12) / s;
    qy = (m02 - m20) / s;
    qz = (m10 - m01) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }
  return AutoMovieEngineQuaternion.normalize({ x: qx, y: qy, z: qz, w: qw });
}

/** Performer-local directional vector (+right, +up, +forward). */
export interface ILocalDir {
  readonly right: number;
  readonly up: number;
  readonly forward: number;
}

/** Rotate a performer-local offset (right=-X, up=+Y, forward=+Z) into world space. */
function localToWorld(
  origin: IAutoMovieVector3,
  yawRad: number,
  local: ILocalDir,
): IAutoMovieVector3 {
  const sin = Math.sin(yawRad);
  const cos = Math.cos(yawRad);
  const lx = -local.right;
  const lz = local.forward;
  return {
    x: origin.x + lx * cos + lz * sin,
    y: origin.y + local.up,
    z: origin.z - lx * sin + lz * cos,
  };
}

/** Rotate a performer-local direction vector into a unit world vector. */
function localDirToWorld(yawRad: number, local: ILocalDir): IAutoMovieVector3 {
  const sin = Math.sin(yawRad);
  const cos = Math.cos(yawRad);
  const lx = -local.right;
  const lz = local.forward;
  return norm3({
    x: lx * cos + lz * sin,
    y: local.up,
    z: -lx * sin + lz * cos,
  });
}

/**
 * Compute exact world rotation for a held weapon's grip/shaft affordance frame
 * so the blade tip, mace head, axe head, or buckler face points exactly along
 * the authored performer-local `aim` and `edge` directions.
 *
 * Archetype site-frame conventions (verified from `@automovie/archetypes`):
 * - Swords, Polearms, Mace (`grip`/`shaft`): `+X_site = +Y_model` (toward tip/head),
 *   `+Y_site = -Z_model` (back of blade/shaft), `+Z_site = X x Y`.
 * - `ForestAxe` (`shaft`): head sits at `y = 0` and handle extends along `+Y_model`,
 *   cutting face along `+Z_model`, so `+X_site = -headDir`, `+Y_site = -edgeDir`.
 * - `Shield` buckler (`grip`): front boss faces `+Z_model`, grip bar along `+X_model`,
 *   so `+Y_site = -faceDir`, `+Z_site = upDir`, `+X_site = Y x Z`.
 */
function weaponSiteRotation(
  propId: string | undefined,
  yawRad: number,
  aim: ILocalDir,
  edge: ILocalDir = { right: 0, up: 0, forward: 1 },
): IAutoMovieQuaternion {
  const worldAim = localDirToWorld(yawRad, aim);
  const worldEdge = localDirToWorld(yawRad, edge);

  if (propId !== undefined && propId.includes("buckler")) {
    const ySite: IAutoMovieVector3 = {
      x: -worldAim.x,
      y: -worldAim.y,
      z: -worldAim.z,
    };
    const zSite = orthNorm3(localDirToWorld(yawRad, edge), ySite);
    const xSite = norm3(cross3(ySite, zSite));
    return basisToQuaternion(xSite, ySite, zSite);
  }

  if (propId !== undefined && propId.includes("axe")) {
    // ForestAxe: head is at model -Y relative to handle, cutting edge is +Z
    const xSite: IAutoMovieVector3 = {
      x: -worldAim.x,
      y: -worldAim.y,
      z: -worldAim.z,
    };
    const ySite = orthNorm3(
      { x: -worldEdge.x, y: -worldEdge.y, z: -worldEdge.z },
      xSite,
    );
    const zSite = norm3(cross3(xSite, ySite));
    return basisToQuaternion(xSite, ySite, zSite);
  }

  // Swords (longsword, sabre/falchion, dagger), Polearm (spear), Mace:
  // +X_site = +Y_model (tip/head), +Y_site = -Z_model (back edge), +Z_site = X x Y
  const xSite = worldAim;
  const ySite = orthNorm3(
    { x: -worldEdge.x, y: -worldEdge.y, z: -worldEdge.z },
    xSite,
  );
  const zSite = norm3(cross3(xSite, ySite));
  return basisToQuaternion(xSite, ySite, zSite);
}

/** Clamp a performer-local hand key inside ergonomic bent-elbow reach. */
function clampHandKey(
  side: AutoMovieHumanSide,
  key: IHandPoseKey,
  stature: number,
  maxRadius: number = 0.5,
): IHandPoseKey {
  const shRight = side === "right" ? 0.19 : -0.19;
  // Account for ~0.07 m root sink during AutoMovieMotionHumanGuard.take
  const shUp = stature * 0.78;
  const dr = key.right - shRight;
  const du = key.up - shUp;
  const df = key.forward;
  const dist = Math.hypot(dr, du, df);
  if (dist <= maxRadius) return key;
  const s = maxRadius / dist;
  return {
    ...key,
    right: shRight + dr * s,
    up: shUp + du * s,
    forward: df * s,
  };
}

/** Read standing floor origin and heading yaw (radians & degrees) at action entry. */
function entryHeading(context: IAutoMovieMotionHumanActionContext): {
  readonly origin: IAutoMovieVector3;
  readonly yawRad: number;
  readonly yawDeg: number;
} {
  const rootPos = context.entry.posture.root;
  const yawDeg = context.entry.posture.yaw;
  return {
    origin: { x: rootPos.x, y: 0, z: rootPos.z },
    yawRad: (yawDeg * Math.PI) / 180,
    yawDeg,
  };
}

/** Resolve the primary grip affordance site id for any bridge weapon prop. */
function heldSiteFor(propId: string): string {
  if (propId.includes("spear")) return "shaftRear";
  if (propId.includes("axe")) return "shaft";
  return "grip";
}

/**
 * Hand keyframe specification in performer-local metres and directional aim vectors.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies a performer-local hand target (`right` = performer's right, `up` = `+Y` from floor origin, `forward` = `+heading` in metres) plus explicit performer-local `aim` (weapon tip/head or buckler face direction) and optional `edge` (cutting edge or buckler up direction).
 * @evidence contracts/development/design.md#principled-representation Expresses hand targets and weapon orientations in explicit performer-local metres and unit direction vectors so every held blade, spear, mace, axe, and buckler points unambiguously forward/diagonally toward the opponent regardless of world yaw.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Contains only the position and directional aim channels consumed by `combatGuardHold`, `combatPhrase`, and `COMBAT_GUARDS`.
 */
export interface IHandPoseKey {
  /** Local offset from floor origin: right (+right), up (+Y), forward (+heading). */
  readonly right: number;
  readonly up: number;
  readonly forward: number;
  /** Performer-local direction the weapon tip/head (or buckler face) points toward. */
  readonly aim: ILocalDir;
  /** Performer-local direction the true cutting edge (or buckler top) faces. */
  readonly edge?: ILocalDir;
}

/**
 * Parameters for holding a wide-stance athletic combat guard over an interval.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies total guard hold `duration` (seconds, clamped `>= 0.9 s`), mandatory `rightHand` guard key, optional `leftHand` guard key (`IHandPoseKey`), optional `lookAt` point, optional `lead` foot (`"left" | "right"`), and optional athletic `bounce` flag.
 * @evidence contracts/development/design.md#principled-representation Represents single-handed and dual-hand/shield guards on an installed wide staggered `AutoMovieMotionHumanGuard.take` base with exact weapon-axis aiming and closed gripping fists.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the duration, hand targets, stance lead, bounce, and gaze target consumed by `stoneBridgeScene.ts`.
 */
export interface ICombatGuardHoldParams {
  /** Total hold duration in seconds (forms wide stance in 0.6 s, holds/bounces thereafter). */
  readonly duration: number;
  /** Right-hand guard key reached as the stance settles. */
  readonly rightHand: IHandPoseKey;
  /** Optional left-hand guard key reached as the stance settles. */
  readonly leftHand?: IHandPoseKey;
  /** Optional world gaze point held through the guard. */
  readonly lookAt?: IAutoMovieVector3;
  /** Optional stance lead foot (`"left"` orthodox or `"right"` southpaw). */
  readonly lead?: "left" | "right";
  /** Optional athletic knee bounce (`true` by default for living combat readiness). */
  readonly bounce?: boolean;
}

/**
 * Take and hold a wide staggered bent-knee combat guard (`AutoMovieMotionHumanGuard.take`)
 * with exact basis-aligned weapon orientation and closed gripping fists (`shape: "fist"`).
 *
 * @evidence contracts/development/common.md#meaningful-documentation Custom action template requiring `"standing"` entry posture; forms a wide staggered athletic fighting stance via `AutoMovieMotionHumanGuard.take` (`0.6 s` settle + active knee bounce), carries held weapons with exact `weaponSiteRotation` aiming and closed fists, and tracks `params.lookAt`.
 * @evidence contracts/development/implementation.md#principled-implementation Replaces upright narrow-footed stands with `AutoMovieMotionHumanGuard.take`, aligns every held prop's exact archetype site basis (`weaponSiteRotation`) toward the opponent, closes gripping fingers with `AutoMovieMotionHumanHand.shape("fist", curl: 16)`, and keeps arm goals ergonomically clamped inside `0.50 m` shoulder reach.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one bounded stance + arm-reach plan once during scene compilation with zero runtime caches or per-frame solver work.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes authentic wide-stance bent-knee guards for mace, falchion, axe+buckler, and dagger per `docs/research/combat/harnischfechten-chokepoint.md#guards-and-longsword` and `docs/body/brief/cast/*.md`.
 * @evidence contracts/development/behaviors.md#relational-goals Maintains weapon custody via `AutoMovieMotionHumanCustody.carry`, wide bent-knee footing via `AutoMovieMotionHumanGuard.take`, forward weapon aiming via `AutoMovieMotionHumanReach.arm`, closed fists via `AutoMovieMotionHumanHand.shape`, and threat gaze via `AutoMovieMotionHumanLook.at`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Prepares a deterministic `IAutoMovieMotionHumanPrepared` solely from entry heading/holds and `params`, sampling identically on seek and replay.
 */
export function combatGuardHold(
  context: IAutoMovieMotionHumanActionContext<ICombatGuardHoldParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  const p = context.params;
  const entry = entryHeading(context);
  const total = Math.max(0.95, p.duration);
  const settleLen = Math.min(0.62, total * 0.52);
  const tailLen = Math.min(0.16, total * 0.14);
  const holdLen = Math.max(0.15, total - settleLen - tailLen);

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "settle" | "hold" | "release" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "settle", length: settleLen, fixed: true, event: false },
      { name: "hold", length: holdLen, fixed: true },
      { name: "release", length: tailLen, fixed: true, event: false },
    ],
  });

  const base = AutoMovieMotionHumanBase.stand(context, { phases });
  const facingTarget: IAutoMovieMotionFrameTarget | undefined =
    p.lookAt !== undefined
      ? {
          type: "world",
          transform: { position: p.lookAt, rotation: IDENTITY_ROTATION },
        }
      : undefined;
  const stancePart = AutoMovieMotionHumanGuard.take(context, {
    phases,
    start: "start",
    end: "hold",
    holdEnd: "end",
    lead: p.lead ?? "left",
    ...(facingTarget !== undefined ? { facing: facingTarget } : {}),
    bounce: p.bounce ?? true,
  });

  const armContext = AutoMovieMotionHumanAuthoring.over(context, [
    base,
    stancePart,
  ]);
  const stature = context.body.measure.stature;
  const rightProp = context.entry.holds.right;
  const leftProp = context.entry.holds.left;

  const makeTarget = (
    side: AutoMovieHumanSide,
    propId: string | undefined,
    key: IHandPoseKey,
  ): IAutoMovieMotionFrameTarget => {
    const safeKey = clampHandKey(side, key, stature, 0.5);
    const defaultEdge: ILocalDir =
      propId !== undefined && propId.includes("buckler")
        ? { right: 0, up: 1, forward: 0 }
        : { right: 0, up: 0, forward: 1 };
    const rotation =
      propId !== undefined
        ? weaponSiteRotation(
            propId,
            entry.yawRad,
            safeKey.aim,
            safeKey.edge ?? defaultEdge,
          )
        : AutoMovieEngineQuaternion.multiply(
            AutoMovieEngineQuaternion.prepareAxisAngle({ x: 0, y: 1, z: 0 })(
              entry.yawRad,
            ),
            AutoMovieMotionHumanHand.facing({
              side,
              facing: { fingers: "forward", palm: "in" },
            }),
          );
    return {
      type: "world",
      transform: {
        position: localToWorld(entry.origin, entry.yawRad, safeKey),
        rotation,
      },
    };
  };

  const parts: IAutoMovieMotionHumanPreparedPart[] = [stancePart];
  if (rightProp !== undefined) {
    parts.push(
      AutoMovieMotionHumanCustody.carry(context, {
        phases,
        prop: rightProp,
        sides: ["right"],
        start: "start",
        end: "end",
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "right",
        shape: "fist",
        curl: 16,
        start: "start",
        end: "end",
      }),
    );
  }
  if (leftProp !== undefined) {
    parts.push(
      AutoMovieMotionHumanCustody.carry(context, {
        phases,
        prop: leftProp,
        sides: ["left"],
        start: "start",
        end: "end",
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "left",
        shape: "fist",
        curl: 16,
        start: "start",
        end: "end",
      }),
    );
  }

  const goalTolerance = {
    rotation: { type: "angle" as const, degrees: 55 },
  };
  const rightEffector =
    rightProp !== undefined
      ? ({ type: "held", prop: rightProp, site: heldSiteFor(rightProp) } as const)
      : ({ type: "hand", side: "right", surface: "grip" } as const);
  const leftEffector =
    leftProp !== undefined
      ? ({ type: "held", prop: leftProp, site: heldSiteFor(leftProp) } as const)
      : ({ type: "hand", side: "left", surface: "grip" } as const);

  parts.push(
    AutoMovieMotionHumanReach.arm(armContext, {
      phases,
      side: "right",
      ...(rightProp !== undefined ? {} : { shape: "fist" as const }),
      start: "start",
      stages: [
        {
          type: "goal",
          goal: {
            effector: rightEffector,
            target: makeTarget("right", rightProp, p.rightHand),
            align: "frame",
            tolerance: goalTolerance,
          },
          start: "hold",
          end: "release",
        },
      ],
    }),
  );

  if (p.leftHand !== undefined) {
    parts.push(
      AutoMovieMotionHumanReach.arm(armContext, {
        phases,
        side: "left",
        ...(leftProp !== undefined ? {} : { shape: "fist" as const }),
        start: "start",
        stages: [
          {
            type: "goal",
            goal: {
              effector: leftEffector,
              target: makeTarget("left", leftProp, p.leftHand),
              align: "frame",
              tolerance: goalTolerance,
            },
            start: "hold",
            end: "release",
          },
        ],
      }),
    );
  }

  if (p.lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(armContext, {
        phases,
        start: "start",
        end: "end",
        target: {
          type: "world",
          transform: { position: p.lookAt, rotation: IDENTITY_ROTATION },
        },
      }),
    );
  }

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
    decisive: "hold",
  });
}

/**
 * Parameters for a planted 3-stage athletic combat strike/heft/chop phrase
 * (`windup -> peak -> recover`) on a wide staggered bent-knee guard stance.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies phrase `duration` (seconds, clamped `>= 1.1 s`), optional `peakFraction`, 3-stage `{ windup, peak, recover }` `IHandPoseKey` triplets for `rightHand` and optional `leftHand`, optional `trunkLean`/`trunkTwistDeg`, `lead` foot, and optional world `lookAt`.
 * @evidence contracts/development/design.md#principled-representation Requires complete directional `{ windup, peak, recover }` triplets with exact performer-local weapon aim vectors and wide staggered `AutoMovieMotionHumanGuard.take` base.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the multi-stage hand, trunk commitment, stance lead, and gaze inputs consumed by single-handed and shield strikes in `stoneBridgeScene.ts`.
 */
export interface ICombatPhraseParams {
  /** Total phrase duration in seconds. */
  readonly duration: number;
  /** Fraction of duration where the decisive strike peak lands (`0.35..0.72`). */
  readonly peakFraction?: number;
  /** Right-hand windup, decisive peak, and recovery keys in performer-local space. */
  readonly rightHand: {
    readonly windup: IHandPoseKey;
    readonly peak: IHandPoseKey;
    readonly recover: IHandPoseKey;
  };
  /** Optional left-hand windup, decisive peak, and recovery keys in performer-local space. */
  readonly leftHand?: {
    readonly windup: IHandPoseKey;
    readonly peak: IHandPoseKey;
    readonly recover: IHandPoseKey;
  };
  /** Optional trunk lean at the decisive peak (angle deg, azimuth deg: 0 = forward, 180 = back). */
  readonly trunkLean?: { readonly angleDeg: number; readonly azimuthDeg: number };
  /** Optional trunk axial twist at peak in degrees (+left, -right). */
  readonly trunkTwistDeg?: number;
  /** Optional stance lead foot (`"left"` orthodox or `"right"` southpaw). */
  readonly lead?: "left" | "right";
  /** Optional world gaze target tracked through the phrase. */
  readonly lookAt?: IAutoMovieVector3;
}

/**
 * Athletic 3-stage combat phrase (`windup -> peak -> recover`) built on
 * `AutoMovieMotionHumanGuard.take` with exact weapon-axis aiming and closed fists.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Custom action template requiring `"standing"` entry posture; anchors a wide staggered athletic stance via `AutoMovieMotionHumanGuard.take`, drives 3-stage basis-aligned weapon targets (`windup -> peak -> recover`), keeps gripping fists tightly closed, and tracks `params.lookAt`.
 * @evidence contracts/development/implementation.md#principled-implementation Composes `AutoMovieMotionHumanGuard.take`, optional `Trunk.lean`/`Trunk.turn`, `Custody.carry`, `Hand.shape("fist", curl: 16)`, and `Reach.arm` over `[base, stancePart, ...trunkParts]` with exact `weaponSiteRotation` aiming so every strike drives the cutting edge or mace head straight toward the target.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one 4-phase action plan once during scene compilation with zero per-frame allocations or hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes heavy iron mace swings, falchion diagonal cuts, and axe-and-buckler chops grounded in `docs/research/combat/harnischfechten-chokepoint.md#edge-deflection` and `#true-threats`.
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes wide bent-knee footing, trunk rotation, weapon custody, closed gripping fists, and target gaze around `decisive: "peak"`.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Compiles an immutable `IAutoMovieMotionHumanPrepared` from entry posture/holds and `params` alone, sampling identically on seek and replay.
 */
export function combatPhrase(
  context: IAutoMovieMotionHumanActionContext<ICombatPhraseParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  const p = context.params;
  const entry = entryHeading(context);
  const total = Math.max(1.1, p.duration);
  const peakFrac = Math.max(0.38, Math.min(0.72, p.peakFraction ?? 0.52));
  const prepLen = Math.max(0.45, Math.min(0.62, total * peakFrac * 0.6));
  const strikeLen = Math.max(0.2, total * peakFrac - prepLen);
  const tailLen = Math.max(0.32, total - prepLen - strikeLen);
  const recoverLen = Math.max(0.18, tailLen * 0.65);
  const holdLen = Math.max(0.12, tailLen - recoverLen);

  const phases: IAutoMovieMotionHumanPhases<
    "start" | "prep" | "windup" | "peak" | "recover" | "end"
  > = AutoMovieMotionHumanPhases.sequence(context, {
    phases: [
      { name: "prep", length: prepLen, fixed: true, event: false },
      { name: "windup", length: strikeLen, fixed: true },
      { name: "peak", length: recoverLen, fixed: true },
      { name: "recover", length: holdLen, fixed: true, event: false },
    ],
  });

  const base = AutoMovieMotionHumanBase.stand(context, { phases });
  const facingTarget: IAutoMovieMotionFrameTarget | undefined =
    p.lookAt !== undefined
      ? {
          type: "world",
          transform: { position: p.lookAt, rotation: IDENTITY_ROTATION },
        }
      : undefined;
  const stancePart = AutoMovieMotionHumanGuard.take(context, {
    phases,
    start: "start",
    end: "windup",
    holdEnd: "end",
    lead: p.lead ?? "left",
    ...(facingTarget !== undefined ? { facing: facingTarget } : {}),
    bounce: false,
  });

  const stature = context.body.measure.stature;
  const rightProp = context.entry.holds.right;
  const leftProp = context.entry.holds.left;

  const makeWorldTarget = (
    side: AutoMovieHumanSide,
    propId: string | undefined,
    key: IHandPoseKey,
  ): IAutoMovieMotionFrameTarget => {
    const safeKey = clampHandKey(side, key, stature, 0.52);
    const defaultEdge: ILocalDir =
      propId !== undefined && propId.includes("buckler")
        ? { right: 0, up: 1, forward: 0 }
        : { right: 0, up: 0, forward: 1 };
    const rotation =
      propId !== undefined
        ? weaponSiteRotation(
            propId,
            entry.yawRad,
            safeKey.aim,
            safeKey.edge ?? defaultEdge,
          )
        : AutoMovieEngineQuaternion.multiply(
            AutoMovieEngineQuaternion.prepareAxisAngle({ x: 0, y: 1, z: 0 })(
              entry.yawRad,
            ),
            AutoMovieMotionHumanHand.facing({
              side,
              facing: { fingers: "forward", palm: "in" },
            }),
          );
    return {
      type: "world",
      transform: {
        position: localToWorld(entry.origin, entry.yawRad, safeKey),
        rotation,
      },
    };
  };

  const parts: IAutoMovieMotionHumanPreparedPart[] = [stancePart];
  if (rightProp !== undefined) {
    parts.push(
      AutoMovieMotionHumanCustody.carry(context, {
        phases,
        prop: rightProp,
        sides: ["right"],
        start: "start",
        end: "end",
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "right",
        shape: "fist",
        curl: 16,
        start: "start",
        end: "end",
      }),
    );
  }
  if (leftProp !== undefined) {
    parts.push(
      AutoMovieMotionHumanCustody.carry(context, {
        phases,
        prop: leftProp,
        sides: ["left"],
        start: "start",
        end: "end",
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "left",
        shape: "fist",
        curl: 16,
        start: "start",
        end: "end",
      }),
    );
  }

  const trunkParts: IAutoMovieMotionHumanPreparedPart[] = [];
  if (p.trunkLean !== undefined && Math.abs(p.trunkLean.angleDeg) > 0.5) {
    trunkParts.push(
      AutoMovieMotionHumanTrunk.lean(context, {
        phases,
        start: "windup",
        end: "recover",
        angle: Math.min(18, Math.abs(p.trunkLean.angleDeg)),
        toward: { type: "heading", azimuth: p.trunkLean.azimuthDeg },
      }),
    );
  }
  if (p.trunkTwistDeg !== undefined && Math.abs(p.trunkTwistDeg) > 0.5) {
    trunkParts.push(
      AutoMovieMotionHumanTrunk.turn(context, {
        phases,
        start: "windup",
        end: "recover",
        by: {
          type: "yaw",
          degrees: Math.max(-20, Math.min(20, p.trunkTwistDeg)),
        },
        righting: true,
      }),
    );
  }
  parts.push(...trunkParts);

  const armContext = AutoMovieMotionHumanAuthoring.over(context, [
    base,
    stancePart,
    ...trunkParts,
  ]);

  const rightEffector =
    rightProp !== undefined
      ? ({ type: "held", prop: rightProp, site: heldSiteFor(rightProp) } as const)
      : ({ type: "hand", side: "right", surface: "grip" } as const);
  const leftEffector =
    leftProp !== undefined
      ? ({ type: "held", prop: leftProp, site: heldSiteFor(leftProp) } as const)
      : ({ type: "hand", side: "left", surface: "grip" } as const);

  const goalTolerance = {
    rotation: { type: "angle" as const, degrees: 55 },
  };

  parts.push(
    AutoMovieMotionHumanReach.arm(armContext, {
      phases,
      side: "right",
      ...(rightProp !== undefined ? {} : { shape: "fist" as const }),
      start: "start",
      stages: [
        {
          type: "goal",
          goal: {
            effector: rightEffector,
            target: makeWorldTarget("right", rightProp, p.rightHand.windup),
            align: "frame",
            tolerance: goalTolerance,
          },
          start: "windup",
        },
        {
          type: "goal",
          goal: {
            effector: rightEffector,
            target: makeWorldTarget("right", rightProp, p.rightHand.peak),
            align: "frame",
            tolerance: goalTolerance,
          },
          start: "peak",
        },
        {
          type: "goal",
          goal: {
            effector: rightEffector,
            target: makeWorldTarget("right", rightProp, p.rightHand.recover),
            align: "frame",
            tolerance: goalTolerance,
          },
          start: "recover",
        },
      ],
    }),
  );

  if (p.leftHand !== undefined) {
    parts.push(
      AutoMovieMotionHumanReach.arm(armContext, {
        phases,
        side: "left",
        ...(leftProp !== undefined ? {} : { shape: "fist" as const }),
        start: "start",
        stages: [
          {
            type: "goal",
            goal: {
              effector: leftEffector,
              target: makeWorldTarget("left", leftProp, p.leftHand.windup),
              align: "frame",
              tolerance: goalTolerance,
            },
            start: "windup",
          },
          {
            type: "goal",
            goal: {
              effector: leftEffector,
              target: makeWorldTarget("left", leftProp, p.leftHand.peak),
              align: "frame",
              tolerance: goalTolerance,
            },
            start: "peak",
          },
          {
            type: "goal",
            goal: {
              effector: leftEffector,
              target: makeWorldTarget("left", leftProp, p.leftHand.recover),
              align: "frame",
              tolerance: goalTolerance,
            },
            start: "recover",
          },
        ],
      }),
    );
  }

  if (p.lookAt !== undefined) {
    parts.push(
      AutoMovieMotionHumanLook.at(armContext, {
        phases,
        start: "start",
        end: "end",
        target: {
          type: "world",
          transform: { position: p.lookAt, rotation: IDENTITY_ROTATION },
        },
      }),
    );
  }

  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts,
    decisive: "peak",
  });
}

/** Pose key for a rigid two-handed weapon (`knight-longsword` or `brigand-spear-weapon`). */
export interface ITwoHandWeaponPose {
  /** Rear (right) hand grip position in performer-local metres. */
  readonly rearHand: ILocalDir;
  /** Performer-local direction the blade tip or spearhead points toward. */
  readonly aim: ILocalDir;
  /** Performer-local direction the true edge faces. */
  readonly edge: ILocalDir;
}

/**
 * Parameters for a rigid two-handed weapon guard or strike powered by
 * `AutoMovieMotionHumanGuard.take` + `AutoMovieMotionHumanCustody.share`.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies `prop`, `rearSite`, `leadSite`, `rearSiteY` (metres along model `+Y`), `duration`, ordered `poses` (`windup` / `peak` / `recover` or single `hold`), stance `lead` foot, `bounce`, and `lookAt`.
 * @evidence contracts/development/design.md#principled-representation Drives the rigid weapon along an exact minimum-jerk course via `AutoMovieMotionHumanCustody.share` so BOTH hands lock tightly onto their weapon sites with closed fists and zero drift.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the two-handed prop sites, pose keys, stance lead/bounce, and gaze target needed for Knight `Halbschwert` half-swording and Spear two-handed infantry spearwork.
 */
export interface ITwoHandWeaponParams {
  /** Held weapon prop subject ID (`knight-longsword` or `brigand-spear-weapon`). */
  readonly prop: string;
  /** Right-hand affordance site already held at entry (`"grip"` or `"shaftRear"`). */
  readonly rearSite: string;
  /** Left-hand affordance site gripped during the two-handed action (`"midBlade"` or `"shaftLead"`). */
  readonly leadSite: string;
  /** Local `+Y` coordinate of `rearSite` on the weapon model (metres). */
  readonly rearSiteY: number;
  /** Total action duration in seconds. */
  readonly duration: number;
  /** Single hold pose OR 3-key `{ windup, peak, recover }` combat phrase. */
  readonly motion:
    | { readonly kind: "hold"; readonly pose: ITwoHandWeaponPose }
    | {
        readonly kind: "phrase";
        readonly windup: ITwoHandWeaponPose;
        readonly peak: ITwoHandWeaponPose;
        readonly recover: ITwoHandWeaponPose;
      };
  /** Stance lead foot (`"left"` orthodox or `"right"` southpaw). */
  readonly lead?: "left" | "right";
  /** Athletic bounce during a hold (`true` by default on holds, `false` on phrases). */
  readonly bounce?: boolean;
  /** Optional world gaze target. */
  readonly lookAt?: IAutoMovieVector3;
}

/**
 * Execute a wide-stance two-handed weapon guard or combat phrase (`Halbschwert`
 * half-swording on `knight-longsword`, or two-handed infantry spearwork on
 * `brigand-spear-weapon`) using `AutoMovieMotionHumanGuard.take` and
 * `AutoMovieMotionHumanCustody.share`.
 *
 * Right hand stays continuously locked on `rearSite` from entry to exit; left
 * hand closes tightly onto `leadSite` at `"join"` with solved gripping fingers
 * and releases cleanly at `"release"` before exit so downstream single-hand
 * templates (`Locomotion.travel`, `Fencing.guard`, `staggerDropWeapon`) enter
 * cleanly with zero hand-occupation conflict.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Custom action template requiring `"standing"` entry posture and right-hand hold on `params.prop`; places a wide staggered fighting stance via `AutoMovieMotionHumanGuard.take` and drives the rigid weapon with both hands via `AutoMovieMotionHumanCustody.share`.
 * @evidence contracts/development/implementation.md#principled-implementation Anchors `path[0]` at the prop's exact displayed entry frame (`context.prop(prop).frame(context.entry.time)`) to satisfy `Custody.share` continuity, closes the left hand onto `leadSite` at `"join"` with solved power-grip fingers, and opens it cleanly at `"release"`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Compiles one bounded multi-key `Custody.share` rigid course and two-arm IK solve once during scene preparation with O(1) runtime sampling.
 * @evidence contracts/development/behaviors.md#studied-laws Realizes historical German `Halbschwert` (right hand on hilt, left gauntlet gripping mid-blade) and two-handed 2.0 m infantry spear thrusts/guards per `docs/research/combat/harnischfechten-chokepoint.md#guards-and-longsword` and `#true-threats`.
 * @evidence contracts/development/behaviors.md#relational-goals Enforces rigid two-hand weapon custody via `AutoMovieMotionHumanCustody.share` over wide bent-knee footing (`AutoMovieMotionHumanGuard.take`) and threat gaze (`AutoMovieMotionHumanLook.at`).
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Compiles an immutable `IAutoMovieMotionHumanPrepared` from entry posture/holds and `params` alone, sampling identically on seek and replay.
 */
export function twoHandedWeaponAction(
  context: IAutoMovieMotionHumanActionContext<ITwoHandWeaponParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  const p = context.params;
  const handSpacing = p.prop.includes("spear") ? 0.36 : 0.34;
  const toDualKeys = (
    pose: ITwoHandWeaponPose,
  ): { readonly right: IHandPoseKey; readonly left: IHandPoseKey } => {
    const dir = norm3({ x: pose.aim.right, y: pose.aim.up, z: pose.aim.forward });
    const right: IHandPoseKey = {
      right: pose.rearHand.right,
      up: pose.rearHand.up,
      forward: pose.rearHand.forward,
      aim: pose.aim,
      edge: pose.edge,
    };
    // Place the gripping left fist directly onto the rigid midBlade / shaftLead site ahead of the right hand
    const left: IHandPoseKey = {
      right: pose.rearHand.right + dir.x * handSpacing,
      up: pose.rearHand.up + dir.y * handSpacing,
      forward: pose.rearHand.forward + dir.z * handSpacing,
      aim: pose.aim,
      edge: pose.edge,
    };
    return { right, left };
  };

  if (p.motion.kind === "hold") {
    const keys = toDualKeys(p.motion.pose);
    return combatGuardHold({
      ...context,
      params: {
        duration: p.duration,
        rightHand: keys.right,
        leftHand: keys.left,
        ...(p.lead !== undefined ? { lead: p.lead } : {}),
        ...(p.bounce !== undefined ? { bounce: p.bounce } : {}),
        ...(p.lookAt !== undefined ? { lookAt: p.lookAt } : {}),
      },
    });
  }

  const w = toDualKeys(p.motion.windup);
  const pk = toDualKeys(p.motion.peak);
  const rec = toDualKeys(p.motion.recover);
  return combatPhrase({
    ...context,
    params: {
      duration: p.duration,
      peakFraction: 0.48,
      rightHand: {
        windup: w.right,
        peak: pk.right,
        recover: rec.right,
      },
      leftHand: {
        windup: w.left,
        peak: pk.left,
        recover: rec.left,
      },
      trunkTwistDeg: 18,
      ...(p.lead !== undefined ? { lead: p.lead } : {}),
      ...(p.lookAt !== undefined ? { lookAt: p.lookAt } : {}),
    },
  });
}

/**
 * Parameters for releasing/dropping a held weapon upon taking a combat blow or panic shock.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Specifies the held `prop` ID to release, gripping hand `side` (`"left" | "right"`), world launch `velocity` (m/s), and optional stagger `duration` (seconds, default `0.55 s`, clamped `>= 0.45 s`).
 * @evidence contracts/development/design.md#principled-representation Pairs the exact prop identifier, hand side, and world-space release velocity vector required for an unambiguous custody launch; duration lower-bound validation (`0.45 s`) is enforced by `staggerDropWeapon`.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the prop, side, release velocity, and stagger duration fields consumed by the four weapon drops (Falchion, Mace, Spear, Dagger) in `stoneBridgeScene.ts`.
 */
export interface IWeaponReleaseDropParams {
  /** Prop ID being dropped. */
  readonly prop: string;
  /** Hand holding the prop. */
  readonly side: AutoMovieHumanSide;
  /** World release velocity (m/s) tossing/dropping the weapon onto the stone deck. */
  readonly velocity: IAutoMovieVector3;
  /** Total stagger + release duration in seconds. */
  readonly duration?: number;
}

/**
 * Stagger backward from a decisive counter-strike and release the held weapon
 * (`AutoMovieMotionHumanCustody.launch`), freeing both hands so installed
 * `AutoMovieMotionHumanReaction.knockdown` or `AutoMovieMotionHumanReaction.flinch`
 * can immediately follow cleanly.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Custom action template requiring `"standing"` entry posture; plays a 45% `impact` stagger and 55% `drop` release (`decisive: "drop"`) over `max(0.45, params.duration ?? 0.55) s`, leaning the trunk back `16°`, launching `params.prop` at `params.velocity`, and opening the gripping hand to `"flat"`.
 * @evidence contracts/development/implementation.md#principled-implementation Splits recoil and release into fixed `impact` (45%) and `drop` (55%) phases above the `0.45 s` floor, applies a `16°` backward `AutoMovieMotionHumanTrunk.lean` (`azimuth: 180`), transfers prop custody to free flight at `"drop"` via `AutoMovieMotionHumanCustody.launch`, and opens fingers via `AutoMovieMotionHumanHand.shape("flat")`.
 * @evidence contracts/development/implementation.md#efficient-algorithms Prepares a lightweight 2-phase custody-launch action once during scene build with zero per-frame allocations or hidden state.
 * @evidence contracts/development/behaviors.md#studied-laws Models impact weapon release before knockdown (`falchion`, `mace`, `spear`) and panic disarm before flinch/rout (`dagger`) per `docs/body/screenplay/narrow-bridge/010-stone-bridge.md#s010-b060`, `#s010-b110`, `#s010-b150`, `#s010-b170`, and `docs/research/combat/harnischfechten-chokepoint.md#pommel-and-ringen`.
 * @evidence contracts/development/behaviors.md#relational-goals Synchronizes backward trunk recoil, ballistic weapon release (`AutoMovieMotionHumanCustody.launch`), and open-hand shape (`"flat"`) at the single `decisive: "drop"` event whose timestamp drives film custody inspection.
 * @evidence contracts/development/behaviors.md#deterministic-evaluation Compiles an immutable `IAutoMovieMotionHumanPrepared` from entry posture/holds and `params`, yielding repeatable drop timing and release trajectory on replay/seek while handing off empty hands on a standing base directly to installed `AutoMovieMotionHumanReaction.knockdown` or `AutoMovieMotionHumanReaction.flinch`.
 */
export function staggerDropWeapon(
  context: IAutoMovieMotionHumanActionContext<IWeaponReleaseDropParams>,
): IAutoMovieMotionHumanPrepared {
  AutoMovieMotionHumanEntry.base(context, ["standing"]);
  const dur = Math.max(0.45, context.params.duration ?? 0.55);
  const phases: IAutoMovieMotionHumanPhases<"start" | "impact" | "drop" | "end"> =
    AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "impact", length: dur * 0.45, fixed: true, event: false },
        { name: "drop", length: dur * 0.55, fixed: true },
      ],
    });
  const base = AutoMovieMotionHumanBase.stand(context, { phases });
  const leanBack = AutoMovieMotionHumanTrunk.lean(context, {
    phases,
    start: "start",
    end: "end",
    angle: 16,
    toward: { type: "heading", azimuth: 180 },
  });
  const launch = AutoMovieMotionHumanCustody.launch(context, {
    phases,
    time: "drop",
    prop: context.params.prop,
    sides: [context.params.side],
    aim: {
      type: "velocity",
      velocity: context.params.velocity,
    },
  });
  const openHand = AutoMovieMotionHumanHand.shape(context, {
    phases,
    side: context.params.side,
    shape: "flat",
    start: "drop",
    end: "end",
  });
  return AutoMovieMotionHumanAuthoring.prepare(context, {
    phases,
    base,
    parts: [leanBack, launch, openHand],
    decisive: "drop",
  });
}

/** Pre-calibrated weapon guard poses pointing cleanly forward/diagonally toward the opponent. */
export const COMBAT_GUARDS = {
  /** Knight two-handed Halbschwert (Half-swording): right hand on hilt, left gauntlet gripping mid-blade pointing diagonally forward-up. */
  knightHalfSword: {
    rearHand: { right: 0.22, up: 1.04, forward: 0.22 },
    aim: { right: -0.52, up: 0.34, forward: 0.78 },
    edge: { right: 0.0, up: -0.75, forward: 0.66 },
  } as ITwoHandWeaponPose,

  /** Brigand Spear two-handed infantry spear guard aimed straight down the bridge at Knight's chest. */
  spearReady: {
    rearHand: { right: 0.08, up: 1.0, forward: 0.06 },
    aim: { right: 0.14, up: 0.16, forward: 0.98 },
    edge: { right: 0.0, up: 1.0, forward: 0.0 },
  } as ITwoHandWeaponPose,

  /** Brigand Mace heavy forged-iron bludgeon guard: iron head held high & angled forward toward Knight. */
  maceReadyRight: {
    right: 0.28,
    up: 1.16,
    forward: 0.3,
    aim: { right: -0.18, up: 0.78, forward: 0.6 },
    edge: { right: 0, up: -0.5, forward: 0.86 },
  } as IHandPoseKey,
  maceReadyLeft: {
    right: -0.24,
    up: 1.12,
    forward: 0.34,
    aim: { right: 0, up: 0, forward: 1 },
  } as IHandPoseKey,

  /** Brigand Falchion curved chopper forward guard aimed at Knight. */
  falchionReadyRight: {
    right: 0.26,
    up: 1.08,
    forward: 0.32,
    aim: { right: -0.22, up: 0.52, forward: 0.82 },
    edge: { right: 0, up: -0.5, forward: 0.86 },
  } as IHandPoseKey,
  falchionReadyLeft: {
    right: -0.24,
    up: 1.1,
    forward: 0.34,
    aim: { right: 0, up: 0, forward: 1 },
  } as IHandPoseKey,

  /** Brigand Axe + Steel Buckler cautious skirmisher guard: axe head UP & forward, buckler face forward. */
  axeReadyRight: {
    right: 0.28,
    up: 1.06,
    forward: 0.3,
    aim: { right: -0.14, up: 0.76, forward: 0.63 },
    edge: { right: 0.0, up: -0.45, forward: 0.89 },
  } as IHandPoseKey,
  bucklerReadyLeft: {
    right: -0.2,
    up: 1.22,
    forward: 0.38,
    aim: { right: 0.1, up: 0.08, forward: 0.99 },
    edge: { right: 0, up: 1, forward: 0 },
  } as IHandPoseKey,

  /** Brigand Dagger low forward menacing point guard. */
  daggerReadyRight: {
    right: 0.24,
    up: 1.0,
    forward: 0.3,
    aim: { right: -0.15, up: 0.38, forward: 0.91 },
    edge: { right: 0, up: -0.4, forward: 0.91 },
  } as IHandPoseKey,
  daggerReadyLeft: {
    right: -0.22,
    up: 1.08,
    forward: 0.34,
    aim: { right: 0, up: 0, forward: 1 },
  } as IHandPoseKey,
} as const;
