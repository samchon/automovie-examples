import type {
  AutoMovieHumanSide,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieMotionHumanSwordGuard,
  IAutoMovieResult,
  IAutoMovieVector3,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCustody,
  AutoMovieMotionHumanHand,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanStep,
  AutoMovieMotionHumanTrunk,
} from "@automovie/motions";

/**
 * Named HEMA guard presets mapped onto native `AutoMovieMotionHumanFencing.guard`
 * postures (`middle` = Pflug, `ox` = Ochs, `high` = Vom Tag, `low` = Alber,
 * `shoulder` = shoulder Vom Tag, `hanging` = hanging parry).
 */
export interface ICombatGuardPreset {
  readonly guard: IAutoMovieMotionHumanSwordGuard.Guard;
  readonly hands: 1 | 2;
}

/** Canonical combat guard configurations for all 6 bridge combatants. */
export const COMBAT_GUARDS = {
  knightPflug: { guard: "middle", hands: 2 } as ICombatGuardPreset,
  knightOchs: { guard: "ox", hands: 2 } as ICombatGuardPreset,
  knightVomTag: { guard: "high", hands: 2 } as ICombatGuardPreset,
  knightAlber: { guard: "low", hands: 2 } as ICombatGuardPreset,
  knightBindLow: { guard: "hanging", hands: 2 } as ICombatGuardPreset,
  spearReady: { guard: "middle", hands: 2 } as ICombatGuardPreset,
  spearHigh: { guard: "high", hands: 2 } as ICombatGuardPreset,
  falchionHigh: { guard: "shoulder", hands: 1 } as ICombatGuardPreset,
  maceShoulder: { guard: "shoulder", hands: 1 } as ICombatGuardPreset,
  axeGuard: { guard: "middle", hands: 1 } as ICombatGuardPreset,
  daggerLow: { guard: "low", hands: 1 } as ICombatGuardPreset,
} as const;

/** Parameters for `armedCombatTravel`: grounded locomotion preserving weapon custody and guard posture. */
export interface IArmedCombatTravelParams {
  readonly mode: "walk" | "run" | "backpedal";
  readonly path: readonly [IAutoMovieVector3, ...IAutoMovieVector3[]];
  readonly seconds: number;
  readonly yaw?: number;
  readonly wait?: number;
  readonly hold?: number;
  readonly armSwing?: number;
  readonly twoHand?: {
    readonly prop: string;
    readonly pose: ICombatGuardPreset;
  };
}

/**
 * Grounded armed locomotion built strictly from native `AutoMovieMotionHumanStep.locomote`
 * with zero wild arm-swing (`armSwing: 0`) so held weapons stay steady and anatomical,
 * plus closed support fist when carrying a two-handed weapon.
 */
export function armedCombatTravel(
  context: IAutoMovieMotionHumanActionContext<IArmedCombatTravelParams>,
): IAutoMovieResult<
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanPrepared | null
> {
  const { mode, path, seconds, yaw, wait, hold, armSwing, twoHand } =
    context.params;
  const phasesRes = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      ...(wait !== undefined && wait > 0
        ? [{ name: "move" as const, length: wait, still: true }]
        : []),
      { name: "hold" as const, length: seconds },
      ...(hold !== undefined && hold > 0
        ? [{ name: "done" as const, length: hold, still: true }]
        : []),
    ],
  });
  if (!phasesRes.success) return phasesRes;
  const phases = phasesRes.value;
  const startName = wait !== undefined && wait > 0 ? "move" : "start";

  const travelRes = AutoMovieMotionHumanStep.locomote(context, {
    phases,
    mode,
    path,
    start: startName,
    end: "hold",
    facing: yaw === undefined ? "path" : { type: "yaw", yaw },
    armSwing: armSwing ?? (mode === "run" ? 0.35 : 0.08),
  });
  if (!travelRes.success) {
    return {
      success: false,
      value: null,
      errors: travelRes.errors,
      ...(travelRes.warnings !== undefined
        ? { warnings: travelRes.warnings }
        : {}),
    };
  }

  const parts: IAutoMovieMotionHumanPreparedPart[] = [];

  // Keep free left hand closed in a fist while carrying a two-handed weapon
  if (twoHand !== undefined && context.entry.holds.left === undefined) {
    const fistRes = AutoMovieMotionHumanHand.shape(context, {
      phases,
      side: "left",
      shape: "fist",
      start: "start",
    });
    if (fistRes.success) parts.push(fistRes.value);
  }

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base: travelRes.value,
    parts,
    decisive: "hold",
  });
}

/** Parameters for `staggerDropWeapon`: impact recoil + clean custody release onto deck. */
export interface IStaggerDropWeaponParams {
  readonly prop: string;
  readonly side: AutoMovieHumanSide;
  readonly velocity: IAutoMovieVector3;
  readonly duration: number;
  readonly leanBackDegrees?: number;
}

/**
 * Recoil from a decisive strike and release the held weapon via native
 * `AutoMovieMotionHumanCustody.launch`, opening the releasing hand's digits
 * naturally before `AutoMovieMotionHumanReaction.knockdown`.
 */
export function staggerDropWeapon(
  context: IAutoMovieMotionHumanActionContext<IStaggerDropWeaponParams>,
): IAutoMovieResult<
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanPrepared | null
> {
  const { prop, side, velocity, duration, leanBackDegrees } = context.params;
  const dropTime = Math.max(0.15, Math.min(duration * 0.38, 0.32));
  const tailTime = Math.max(0.2, duration - dropTime);

  const phasesRes = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "drop" as const, length: dropTime },
      { name: "release" as const, length: tailTime },
    ],
  });
  if (!phasesRes.success) return phasesRes;
  const phases = phasesRes.value;

  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];

  // Recoil backward away from the Knight's strike
  const leanRes = AutoMovieMotionHumanTrunk.lean(context, {
    phases,
    start: "start",
    end: "release",
    toward: { type: "heading", azimuth: 180 },
    angle: leanBackDegrees ?? 16,
  });
  if (leanRes.success) parts.push(leanRes.value);

  // Release prop cleanly with native Custody.prepareLaunch
  const launchRes = AutoMovieMotionHumanCustody.prepareLaunch(context, {
    phases,
    prop,
    sides: [side],
    time: "drop",
    aim: { type: "velocity", velocity },
  });
  if (!launchRes.success) {
    return {
      success: false,
      value: null,
      errors: launchRes.errors,
      ...(launchRes.warnings !== undefined
        ? { warnings: launchRes.warnings }
        : {}),
    };
  }
  parts.push(launchRes.value);

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts,
    decisive: "drop",
  });
}

/** Parameters for `armoredShoulderDrive`: short forward trunk drive while keeping two-handed sword grip. */
export interface IArmoredShoulderDriveParams {
  readonly duration: number;
  readonly leanDegrees?: number;
}

/**
 * Short armored forward shoulder/hip drive (`Ringen`) built purely from native
 * `AutoMovieMotionHumanBase.entered` + `AutoMovieMotionHumanTrunk.lean` while
 * preserving active weapon custody.
 */
export function armoredShoulderDrive(
  context: IAutoMovieMotionHumanActionContext<IArmoredShoulderDriveParams>,
): IAutoMovieResult<
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanPrepared | null
> {
  const { duration, leanDegrees } = context.params;
  const phasesRes = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [
      { name: "drive" as const, length: duration * 0.45 },
      { name: "settle" as const, length: duration * 0.55 },
    ],
  });
  if (!phasesRes.success) return phasesRes;
  const phases = phasesRes.value;

  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];

  const leanRes = AutoMovieMotionHumanTrunk.lean(context, {
    phases,
    start: "start",
    end: "settle",
    toward: { type: "heading", azimuth: 0 },
    angle: leanDegrees ?? 14,
  });
  if (leanRes.success) parts.push(leanRes.value);

  if (context.entry.holds.left === undefined) {
    const fistRes = AutoMovieMotionHumanHand.shape(context, {
      phases,
      side: "left",
      shape: "fist",
      start: "start",
    });
    if (fistRes.success) parts.push(fistRes.value);
  }

  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts,
    decisive: "drive",
  });
}

/** Parameters for `holdCombatStance`: hold entered guard posture cleanly without re-solving arm trajectories. */
export interface IHoldCombatStanceParams {
  readonly duration: number;
  readonly twoHand?: boolean;
}

/**
 * Hold the combatant's entered guard posture and closed weapon grip for
 * `duration` seconds using native `AutoMovieMotionHumanBase.entered` (O(1) prep).
 */
export function holdCombatStance(
  context: IAutoMovieMotionHumanActionContext<IHoldCombatStanceParams>,
): IAutoMovieResult<
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionError,
  IAutoMovieMotionHumanPrepared | null
> {
  const { duration, twoHand } = context.params;
  const phasesRes = AutoMovieMotionHumanPhases.sequenceResult(context, {
    phases: [{ name: "held" as const, length: Math.max(0.1, duration), still: true }],
  });
  if (!phasesRes.success) return phasesRes;
  const phases = phasesRes.value;
  const base = AutoMovieMotionHumanBase.entered(context, { phases });
  const parts: IAutoMovieMotionHumanPreparedPart[] = [];
  if (twoHand === true && context.entry.holds.left === undefined) {
    const fistRes = AutoMovieMotionHumanHand.shape(context, {
      phases,
      side: "left",
      shape: "fist",
      start: "start",
    });
    if (fistRes.success) parts.push(fistRes.value);
  }
  return AutoMovieMotionHumanAuthoring.prepareResult(context, {
    phases,
    base,
    parts,
    decisive: "held",
  });
}
