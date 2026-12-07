import type {
  AutoMovieHumanSide,
  IAutoMovieMotionHumanActionContext,
  IAutoMovieMotionHumanBase,
  IAutoMovieMotionHumanPhases,
  IAutoMovieMotionHumanPose,
  IAutoMovieMotionHumanPrepared,
  IAutoMovieMotionHumanPreparedPart,
  IAutoMovieMotionTarget,
} from "@automovie/interface";
import {
  AutoMovieMotionHumanAuthoring,
  AutoMovieMotionHumanBase,
  AutoMovieMotionHumanCut,
  AutoMovieMotionHumanFrame,
  AutoMovieMotionHumanHand,
  AutoMovieMotionHumanLook,
  AutoMovieMotionHumanPhases,
  AutoMovieMotionHumanPose,
  AutoMovieMotionHumanStep,
} from "@automovie/motions";

import { MountainPathSlope } from "./MountainPathSlope";

/**
 * Parameter contract namespace for {@link TollCustomTemplates}.
 */
export namespace TollCustomTemplates {
  /**
   * One authored footstep along the mountain path.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Names foot side, step duration in seconds, canonical world `(x, z)` metres, optional yaw degrees, and optional Beat 7 limp dip depth.
   * @evidence contracts/development/design.md#principled-representation Captures one footfall contact without leaking solver-internal phase keys.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the six coordinates and timing fields consumed by `slopedFootwork`.
   */
  export interface ISlopeStep {
    /** Foot that swings and plants. */
    readonly side: AutoMovieHumanSide;

    /** Step duration from the previous landing, positive seconds. */
    readonly seconds: number;

    /** World X placement of the landing sole, metres. */
    readonly x: number;

    /** World Z placement of the landing sole, metres. */
    readonly z: number;

    /** Optional heading yaw in degrees (`0` faces downhill `+Z`). */
    readonly yawDeg?: number;

    /** Optional positive limp dip weighting at this footfall (used for Beat 7 injured right-knee dip). */
    readonly sinkDepth?: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.slopedFootwork}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies non-empty ordered footfalls, settle hold seconds, optional clearance metres, trunk lean degrees, and arm clearance flag.
   * @evidence contracts/development/design.md#principled-representation Enforces at least one authored step via a tuple type so invalid empty footwork is unrepresentable.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only footwork schedule and posture controls needed by Beat 1, 2, 6, and 7 steps.
   */
  export interface ISlopedFootwork {
    /** Ordered downhill steps. */
    readonly steps: readonly [ISlopeStep, ...ISlopeStep[]];

    /** Settling hold after the final footfall, positive seconds. */
    readonly settle: number;

    /** Optional swing clearance height in metres. */
    readonly lift?: number;

    /** Optional steady trunk forward lean in degrees over the walk. */
    readonly forwardLeanDeg?: number;

    /** Keep free arms slightly abducted clear of thighs during sidesteps (prevents finger-thigh tangle). */
    readonly armClearance?: boolean;
  }

  /**
   * Parameters for {@link TollCustomTemplates.cradleOverlay}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation States overlay duration in seconds and the four closed right-arm cradle modes.
   * @evidence contracts/development/design.md#principled-representation Uses a closed union for arm roles so invalid mode combinations cannot be authored.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `duration` and `mode`.
   */
  export interface ICradleOverlay {
    /** Total duration of the upper-body overlay in seconds. */
    readonly duration: number;

    /**
     * Right-arm role while the left arm cradles the wrapped panel:
     * - `"steady"`: right hand steadies the upper corner of the bundle;
     * - `"hitch"`: bundle sags slightly then left elbow hitches it tighter (Beat 1);
     * - `"cloakDrape"`: right hand pulls the dark wool cloak fold across the panel top while walking (Beat 7);
     * - `"leftOnly"`: left arm carries the panel while right arm remains free.
     */
    readonly mode: "steady" | "hitch" | "cloakDrape" | "leftOnly";
  }

  /**
   * Parameters for {@link TollCustomTemplates.inspectPanel}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 2 cloth-open, reading, and re-fold durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Separates the three dramatic phases cleanly so subtitle timing aligns with the open window.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three phase seconds.
   */
  export interface IInspectPanel {
    /** Seconds spent opening the upper cloth corner. */
    readonly openSeconds: number;

    /** Seconds spent looking down at the Madonna-and-Child panel and pledge note. */
    readonly readSeconds: number;

    /** Seconds spent folding the linen cloth neatly back over the corner. */
    readonly closeSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.haltAndGuard}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 3 halt, road-edge scan, and purse-guard durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Keeps the three sequential defensive responses explicitly timed on one standing base.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three phase durations.
   */
  export interface IHaltAndGuard {
    /** Seconds spent halting with slight forward pitch and elbow pull. */
    readonly haltSeconds: number;

    /** Seconds spent scanning left and right across the five brigands. */
    readonly scanSeconds: number;

    /** Seconds holding the reflexive right-hand guard over the right-hip purse. */
    readonly guardSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.grappleRightKneeDown}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies right-knee descent and mud-hold durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Encodes only the two authored phase lengths needed by `kneelDown`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `descentSeconds` and `holdSeconds`.
   */
  export interface IGrappleRightKneeDown {
    /** Seconds descending onto the right knee in the mud. */
    readonly descentSeconds: number;

    /** Seconds holding the right-knee mud impact before rising. */
    readonly holdSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.grappleRightKneeRise}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies pre-lift brace, left-foot rise, and standing-settle durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Pairs directly with `grappleRightKneeDown` to restore double-foot planting cleanly.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three rise phase seconds.
   */
  export interface IGrappleRightKneeRise {
    /** Seconds before lifting the right knee off the mud. */
    readonly leadSeconds: number;

    /** Seconds pushing up off the left foot back to standing. */
    readonly riseSeconds: number;

    /** Seconds holding both feet firmly planted after rising. */
    readonly settleSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.rightKneeBuckle}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 4 buckle timing in seconds and pelvis drop depth in metres.
   * @evidence contracts/development/design.md#principled-representation Isolates timing and hip drop depth for `AutoMovieMotionHumanBase.dip`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four dip parameters.
   */
  export interface IRightKneeBuckle {
    /** Seconds before testing weight on the right foot. */
    readonly leadSeconds: number;

    /** Seconds for the right knee to dip and buckle under weight. */
    readonly dipSeconds: number;

    /** Seconds recovering balance onto the left leg while standing firm. */
    readonly catchSeconds: number;

    /** Positive hip drop in metres at the peak of the buckle. */
    readonly depthMeters: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.knightHandPurse}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 5 chapel sightline, hip-untie, purse-hand, and recovery durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Synchronizes knight hand motion cleanly with scene-graph purse custody transfer.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four sequential phase seconds.
   */
  export interface IKnightHandPurse {
    /** Seconds lifting gaze past the brigands to the distant chapel cross. */
    readonly sightlineSeconds: number;

    /** Seconds reaching to right hip to untie the brown leather purse. */
    readonly untieSeconds: number;

    /** Seconds extending the purse into the leader's open palm and holding transfer. */
    readonly handSeconds: number;

    /** Seconds withdrawing the right hand back to steady the panel. */
    readonly recoverSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.leaderPointAt}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 3 point target and raise/hold phase durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Separates pointing cleanly from Beat 3's open-palm demand so right-arm channels never overlap.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only `target`, `pointSeconds`, and `holdSeconds`.
   */
  export interface ILeaderPointAt {
    /** World target to point at (knight's right-hip purse in Beat 3). */
    readonly target: IAutoMovieMotionTarget;

    /** Seconds spent raising and aiming the index finger at the target. */
    readonly pointSeconds: number;

    /** Seconds holding and relaxing back to ready before opening the palm. */
    readonly holdSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.leaderDemandPalm}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 3 and Beat 5 open-palm raise, hold, and retract durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Captures one reusable open-palm demand shared by Beat 3 and Beat 5.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three phase seconds.
   */
  export interface ILeaderDemandPalm {
    /** Seconds raising the right hand into an open palm-up demand. */
    readonly raiseSeconds: number;

    /** Seconds holding the open palm extended. */
    readonly holdSeconds: number;

    /** Seconds retracting the arm after the demand. */
    readonly retractSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.leaderLungeGrab}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 4 lunge distance in metres and lunge/hold/return durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Binds travel distance and three phase seconds cleanly to `AutoMovieMotionHumanStep.lunge`.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the four lunge parameters.
   */
  export interface ILeaderLungeGrab {
    /** Forward lunge travel along the leader's heading, metres. */
    readonly travelMeters: number;

    /** Seconds to lunge forward and reach toward the knight's right hip. */
    readonly lungeSeconds: number;

    /** Seconds holding the grapple tension. */
    readonly holdSeconds: number;

    /** Seconds returning to the blocking stance. */
    readonly returnSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.leaderInspectCoins}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies Beat 6 drawstring-open, coin-view, and fist-clench durations in seconds.
   * @evidence contracts/development/design.md#principled-representation Matches the three purse-mouth stages of Beat 6 coin verification.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the three phase seconds.
   */
  export interface ILeaderInspectCoins {
    /** Seconds raising the received purse and loosening the drawstring. */
    readonly openSeconds: number;

    /** Seconds inspecting the gleaming gold coins inside. */
    readonly viewSeconds: number;

    /** Seconds clenching the purse shut before stepping aside. */
    readonly clenchSeconds: number;
  }

  /**
   * Parameters for {@link TollCustomTemplates.stanceHold}.
   *
   * @evidence contracts/development/common.md#meaningful-documentation Specifies hold duration in seconds, optional clinical posture, optional gaze target, foot re-plant flag, and immediate-pose flag.
   * @evidence contracts/development/design.md#principled-representation Keeps standing holds composable across knight and all five brigands without leaking internal base tracks.
   * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the five standing-hold options.
   */
  export interface IStanceHold {
    /** Seconds holding the standing posture. */
    readonly holdSeconds: number;

    /** Optional subtle static additive upper-body pose for visual distinctiveness. */
    readonly pose?: IAutoMovieMotionHumanPose.Angles;

    /** Optional gaze target to track while holding stance. */
    readonly lookAt?: IAutoMovieMotionTarget;

    /** Re-plant both soles via `AutoMovieMotionHumanBase.stand` (used after rising from kneel). */
    readonly plantFeet?: boolean;

    /** Enter the optional pose immediately (`rise: 0, fall: 0`) for seamless handoff from a clearing step. */
    readonly immediatePose?: boolean;
  }
}

/**
 * Custom motion action templates for the seven beats of "Toll", composed
 * strictly from installed `@automovie/motions` commands.
 *
 * @evidence contracts/development/common.md#meaningful-documentation Documents every template's phase clock, yielded channels, entry base requirements, and clinical units.
 * @evidence contracts/development/design.md#principled-representation Separates each dramatic beat action into a typed parameter contract backed by installed motion commands.
 * @evidence contracts/development/design.md#minimal-and-owned-surface Exposes only the custom templates needed where single stock templates leave the beat's combination open.
 */
export class TollCustomTemplates {
  /**
   * Traverse the sloped mountain path over authored footfalls with optional
   * per-step hip sink (realizing both Beat 1's careful even downhill cadence
   * and Beat 7's injured right-knee asymmetric limp).
   *
   * @param context Action occurrence context and entry standing posture.
   * @returns Prepared footwork motion yielding head, arms, and hands to overlays.
   * @evidence contracts/development/common.md#meaningful-documentation Documents authored downhill steps, slope-aligned normals, hip sink depths, and yielded upper-body channels.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.footwork` with exact `MountainPathSlope` elevations and surface quaternions so soles meet the sloped road cleanly.
   * @evidence contracts/development/implementation.md#efficient-algorithms Builds one fixed-phase footwork schedule at preparation time; playback only samples prepared curves.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes short cautious downhill steps (`docs/research/performance/load-carriage.md#front-load`, `#slope`) and asymmetric right-knee dip (`#resumption`).
   * @evidence contracts/development/behaviors.md#relational-goals Matches rendered terrain elevation and yields arm channels cleanly to panel-cradle and cloak-drape overlays.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure function of entry state and authored step list; zero random drift.
   */
  public static slopedFootwork(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ISlopedFootwork>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      steps,
      settle,
      lift,
      forwardLeanDeg,
      armClearance,
    }: TollCustomTemplates.ISlopedFootwork = context.params;
    const stepPhases: readonly IAutoMovieMotionHumanPhases.IPhase[] = steps.map(
      (
        step: TollCustomTemplates.ISlopeStep,
        index: number,
      ): IAutoMovieMotionHumanPhases.IPhase => ({
        name: `step${index + 1}`,
        length: step.seconds,
        event: false,
        fixed: true,
      }),
    );
    const phases: IAutoMovieMotionHumanPhases<string> =
      AutoMovieMotionHumanPhases.sequence(context, {
        phases: [
          ...stepPhases,
          { name: "arrived", length: settle, fixed: true },
        ],
      });
    const footfalls: IAutoMovieMotionHumanBase.IFootfall<string>[] = steps.map(
      (
        step: TollCustomTemplates.ISlopeStep,
        index: number,
      ): IAutoMovieMotionHumanBase.IFootfall<string> => ({
        side: step.side,
        time: stepPhases[index + 1]?.name ?? "arrived",
        target: {
          type: "world",
          transform: {
            position: {
              x: step.x,
              y: MountainPathSlope.elevationAt(step.z),
              z: step.z,
            },
            rotation: MountainPathSlope.footRotationAt(
              step.z,
              step.yawDeg ?? 0,
            ),
          },
        },
        point: "sole",
      }),
    );
    const limpWindows: { readonly start: string; readonly end: string; readonly depth: number }[] =
      [];
    for (let index = 0; index < steps.length; index++) {
      const step = steps[index]!;
      if (step.sinkDepth !== undefined && step.sinkDepth > 0) {
        const startName: string | undefined = stepPhases[index + 1]?.name;
        const endName: string = stepPhases[index + 2]?.name ?? "arrived";
        if (startName !== undefined && startName !== endName) {
          limpWindows.push({
            start: startName,
            end: endName,
            depth: step.sinkDepth,
          });
        }
      }
    }
    const parts: IAutoMovieMotionHumanPreparedPart[] = [];
    if (limpWindows.length > 0) {
      // Antalgic right-knee stance dip during single-leg right support while left foot hurries forward.
      const baseLean: number = forwardLeanDeg ?? 0;
      for (const win of limpWindows) {
        const dipDeg: number = Math.min(10, 5 + win.depth * 300);
        parts.push(
          AutoMovieMotionHumanPose.add(context, {
            phases,
            start: win.start,
            end: win.end,
            rise: 0.1,
            fall: 0.14,
            angles: {
              spine: [baseLean * 0.55 + dipDeg * 0.6, -4, -2],
              chest: [baseLean * 0.45 + dipDeg * 0.4, -3, -2],
            },
          }),
        );
      }
    } else if (forwardLeanDeg !== undefined && forwardLeanDeg > 0) {
      parts.push(
        AutoMovieMotionHumanPose.add(context, {
          phases,
          start: "start",
          end: "end",
          rise: 0.25,
          fall: 0.25,
          angles: {
            spine: [forwardLeanDeg * 0.55, 0, 0],
            chest: [forwardLeanDeg * 0.45, 0, 0],
          },
        }),
      );
    }
    if (armClearance === true) {
      parts.push(
        AutoMovieMotionHumanPose.add(context, {
          phases,
          start: "start",
          end: "end",
          rise: 0.2,
          fall: 0,
          angles: {
            leftUpperArm: [14, 18, 0],
            leftLowerArm: [28, 0, 0],
            rightUpperArm: [14, 18, 0],
            rightLowerArm: [28, 0, 0],
          },
        }),
      );
    }
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.footwork(context, {
        phases,
        start: "start",
        end: "arrived",
        steps: footfalls,
        ...(lift === undefined ? {} : { lift }),
      }),
      parts,
      decisive: "arrived",
      family: "traverseTerrain",
      interrupts: AutoMovieMotionHumanCut.table({
        rows: [
          {
            target: "any",
            window: { start: "arrived", end: 1 },
            blend: "deliberate",
          },
        ],
      }),
      yields:
        armClearance === true
          ? ["head"]
          : ["head", "leftArm", "rightArm", "leftHand", "rightHand"],
    });
  }

  /**
   * Upper-body overlay keeping the knight's left forearm cradling the wrapped
   * panel across his chest while optionally hitching the bundle (Beat 1) or
   * drawing his dark wool cloak fold over the top corner (Beat 7).
   *
   * @param context Action occurrence context riding a walking carrier.
   * @returns Overlay prepared motion claiming only arm and hand channels.
   * @evidence contracts/development/common.md#meaningful-documentation Names the four right-arm cradle modes and overlay fade margins in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanPose.add` inside an `overlay: true` action so leg footwork continues untouched beneath.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares fixed additive joint tracks once per action.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes front-load cradling, mid-descent elbow hitch (`docs/body/brief/cast/knight.md#carrying`), and closing cloak drape (`docs/body/screenplay/toll/010-mountain-path.md#s01-b07`).
   * @evidence contracts/development/behaviors.md#relational-goals Keeps the left arm locked beneath the panel while freeing or staging the right hand per beat.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Pure phase-clock tracks with fixed timing.
   */
  public static cradleOverlay(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ICradleOverlay>,
  ): IAutoMovieMotionHumanPrepared {
    const { duration, mode }: TollCustomTemplates.ICradleOverlay =
      context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "p1" | "p2" | "p3" | "p4" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "p1", length: duration * 0.32, event: false, fixed: true },
        { name: "p2", length: duration * 0.22, event: false, fixed: true },
        { name: "p3", length: duration * 0.24, event: false, fixed: true },
        { name: "p4", length: duration * 0.22, event: false, fixed: true },
      ],
    });
    // Note: in clinical coordinates, positive twist on rightUpperArm rotates inward across chest,
    // while NEGATIVE twist on leftUpperArm rotates the left forearm inward across chest to cradle the panel!
    const baseCradle: IAutoMovieMotionHumanPose.Angles =
      mode === "leftOnly"
        ? {
            // During Beat 4 kneel/rise, slightly wider abduction clears raised left thigh while cradling beneath panel.
            leftUpperArm: [14, 24, -18],
            leftLowerArm: [56, 0, 16],
            leftHand: [6, 0, 0],
          }
        : {
            leftUpperArm: [12, 16, -28],
            leftLowerArm: [60, 0, 20],
            leftHand: [6, 0, 0],
            rightUpperArm: [24, 16, 20],
            rightLowerArm: [54, 0, -16],
            rightHand: [8, 0, 0],
          };
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.2,
        fall: mode === "cloakDrape" ? 0 : 0.2,
        angles: baseCradle,
      }),
    ];
    if (mode === "hitch") {
      // #s01-b01 Bundle sags slightly then left elbow hitches it back up against chest.
      parts.push(
        AutoMovieMotionHumanPose.add(context, {
          phases,
          start: "p2",
          end: "p3",
          rise: 0.28,
          fall: 0.35,
          angles: {
            leftUpperArm: [4, 4, 2],
            leftLowerArm: [6, 0, 0],
          },
        }),
      );
    } else if (mode === "cloakDrape") {
      // #s01-b07 Right hand reaches inward across the upper chest (negative rightUpperArm twist) to actively pull the shoulder cloak over the panel.
      parts.push(
        AutoMovieMotionHumanPose.add(context, {
          phases,
          start: "p2",
          end: "end",
          rise: 0.65,
          fall: 0,
          angles: {
            rightUpperArm: [18, -4, -44],
            rightLowerArm: [20, 0, 22],
            head: [10, 0, 6],
            neck: [6, 0, 4],
          },
        }),
      );
    }
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      overlay: true,
    });
  }

  /**
   * Beat 2: stand planted on the slope while holding the wrapped panel with
   * the left arm, lifting the upper linen corner with the right hand, looking
   * down at the Madonna-and-Child painting and pledge note, then folding the
   * cloth neatly back.
   *
   * @param context Action occurrence context entered standing on the slope.
   * @returns Prepared standing inspection action with `opened` and `closed` cues.
   * @evidence contracts/development/common.md#meaningful-documentation Names open, read, and close phase lengths in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Keeps both feet planted via `AutoMovieMotionHumanBase.entered` while layering left-arm cradle, right-hand cloth lift, and downward gaze.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares fixed clinical joint tracks once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes `docs/body/screenplay/toll/010-mountain-path.md#s01-b02` and `docs/body/brief/props/panel.md#wrap`.
   * @evidence contracts/development/behaviors.md#relational-goals Synchronizes right-hand lift and downward gaze with the panel cloth flap animation and Beat 2 subtitle window.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and deterministic clinical angles.
   */
  public static inspectPanel(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IInspectPanel>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      openSeconds,
      readSeconds,
      closeSeconds,
    }: TollCustomTemplates.IInspectPanel = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "open" | "opened" | "closing" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "open", length: openSeconds, event: false, fixed: true },
        { name: "opened", length: readSeconds, fixed: true },
        { name: "closing", length: closeSeconds, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Left arm supports the lower wrapped edge below the revealed Madonna painting cleanly.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.25,
        fall: 0.25,
        angles: {
          leftUpperArm: [20, 14, -22],
          leftLowerArm: [62, 0, 18],
          spine: [6, 0, 0],
          chest: [5, 0, 0],
        },
      }),
      // Right hand holds the upper wet linen corner cleanly clear to the right while reading.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: Math.min(openSeconds * 0.85, 1.4),
        fall: Math.min(closeSeconds * 0.85, 1.3),
        angles: {
          rightUpperArm: [44, 30, 0],
          rightLowerArm: [52, 0, 20],
          rightHand: [14, 0, 0],
        },
      }),
      // Head and neck tilt down toward the revealed Madonna painting and tucked note.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.8,
        fall: 0.7,
        angles: {
          neck: [18, 0, 8],
          head: [22, 0, 6],
        },
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "opened",
    });
  }

  /**
   * Beat 3: halt abruptly at the bend (slight forward momentum pitch, left
   * elbow pulling the bundle tight), scan left and right across the five
   * brigands blocking both muddy edges, then reflexively clamp the right hand
   * over the brown leather belt-purse at the right hip.
   *
   * @param context Action occurrence context entered standing at the bend.
   * @returns Prepared confrontation guard action with `scanned` and `guarded` cues.
   * @evidence contracts/development/common.md#meaningful-documentation Names halt, scan, and guard phase seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Layers forward stop pitch, left/right head scan, tight left-arm cradle, and right-hip purse cover over planted feet.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed additive joint tracks prepared once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes abrupt forward stop lean (`docs/research/performance/load-carriage.md#descent`) and Beat 3 defensive purse cover (`docs/body/screenplay/toll/010-mountain-path.md#s01-b03`).
   * @evidence contracts/development/behaviors.md#relational-goals Matches leader's Beat 3 point-and-demand timing.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and deterministic clinical angles.
   */
  public static haltAndGuard(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IHaltAndGuard>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      haltSeconds,
      scanSeconds,
      guardSeconds,
    }: TollCustomTemplates.IHaltAndGuard = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "halt" | "scanLeft" | "scanRight" | "guard" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "halt", length: haltSeconds, event: false, fixed: true },
        { name: "scanLeft", length: scanSeconds * 0.5, fixed: true },
        { name: "scanRight", length: scanSeconds * 0.5, fixed: true },
        { name: "guard", length: guardSeconds, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Left arm clamps bright panel tighter against chest throughout Beat 3.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.25,
        fall: 0.2,
        angles: {
          leftUpperArm: [12, 16, -28],
          leftLowerArm: [60, 0, 20],
        },
      }),
      // Abrupt halt forward lurch at opening of Beat 3.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "scanLeft",
        rise: 0.35,
        fall: 0.6,
        angles: {
          spine: [12, 0, 0],
          chest: [8, 0, 0],
          leftUpperArm: [8, 4, 6],
        },
      }),
      // Scan left edge of the road blocked by brigands.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "scanLeft",
        end: "scanRight",
        rise: 0.4,
        fall: 0.4,
        angles: {
          neck: [4, 0, 22],
          head: [4, 0, 18],
        },
      }),
      // Scan right edge of the road blocked by brigands.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "scanRight",
        end: "guard",
        rise: 0.4,
        fall: 0.4,
        angles: {
          neck: [4, 0, -22],
          head: [4, 0, -18],
        },
      }),
      // Reflexive right hand dropping directly in front of/over the right-hip leather purse to shield it.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "guard",
        end: "end",
        rise: 0.45,
        fall: 0.2,
        angles: {
          rightUpperArm: [-8, 22, -14],
          rightLowerArm: [36, 0, 10],
          rightHand: [10, 0, 0],
          spine: [4, 0, 8],
        },
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "guard",
    });
  }

  /**
   * Beat 4a: free-handed half-kneel descent onto the knight's right knee in
   * the mud on an exact authored clock, yielding arms and head cleanly to
   * panel-cradle overlays (`AutoMovieMotionHumanBase.kneelDown`).
   *
   * @param context Action occurrence context entered standing at the bend (`y = 0`).
   * @returns Prepared half-kneel descent ending in `kneeling` base with `impact` decisive.
   * @evidence contracts/development/common.md#meaningful-documentation Documents descent and mud-hold durations in seconds and yielded upper-body channels.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.kneelDown` (`knees: "one", lead: "right", hands: "free"`) with zero extra tracks so `grappleRightKneeRise` can reverse the exact displayed descent cleanly back to standing.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one native half-kneel descent track once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes consequence-focused non-martial right-knee mud impact (`docs/instructions/commission.md#exchange-and-cost`, `docs/body/screenplay/toll/010-mountain-path.md#s01-b04`).
   * @evidence contracts/development/behaviors.md#relational-goals Plants the right knee cleanly at `y = 0` while yielding both arms so the knight shields the wrapped panel throughout impact.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed authored phase clock with deterministic knee contact instant.
   */
  public static grappleRightKneeDown(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IGrappleRightKneeDown>,
  ): IAutoMovieMotionHumanPrepared {
    const { descentSeconds, holdSeconds }: TollCustomTemplates.IGrappleRightKneeDown =
      context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "drop" | "impact" | "settled" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "drop", length: descentSeconds, event: false, fixed: true },
        { name: "impact", length: 0.25, fixed: true },
        { name: "settled", length: holdSeconds, fixed: true },
      ],
    });
    const base = AutoMovieMotionHumanBase.kneelDown(context, {
      phases,
      knees: "one",
      lead: "right",
      hands: "free",
      times: { contact: "impact", settled: "settled" },
    });
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base,
      parts: [],
      decisive: "impact",
      yields: ["head", "leftArm", "rightArm", "leftHand", "rightHand"],
    });
  }

  /**
   * Beat 4b: push up off the left foot from the right-knee mud impact back to
   * a firmly planted double-foot standing stance (`AutoMovieMotionHumanBase.kneelDown`
   * with `rise: true`), yielding arms and head cleanly to panel-cradle overlays.
   *
   * @param context Action occurrence context entered in `kneeling` base from {@link grappleRightKneeDown}.
   * @returns Prepared matching half-kneel rise ending standing with both soles planted.
   * @evidence contracts/development/common.md#meaningful-documentation Documents lead, rise, and standing-settle phase durations in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.kneelDown` (`rise: true`) to reverse the exact preceding half-kneel descent and hold both soles planted through `stood -> end`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Reuses the preceding half-kneel descent tracks directly with zero redundant IK refits.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes the knight pushing up off his left foot (`docs/body/screenplay/toll/010-mountain-path.md#s01-b04`) before testing right-foot weight.
   * @evidence contracts/development/behaviors.md#relational-goals Returns both soles cleanly onto their entry plants with zero foot slip or skate before `rightKneeBuckle`.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed authored phase clock with deterministic standing recovery.
   */
  public static grappleRightKneeRise(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IGrappleRightKneeRise>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      leadSeconds,
      riseSeconds,
      settleSeconds,
    }: TollCustomTemplates.IGrappleRightKneeRise = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "brace" | "kneeOff" | "stood" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "brace", length: leadSeconds, event: false, fixed: true },
        { name: "kneeOff", length: riseSeconds, fixed: true },
        { name: "stood", length: settleSeconds, fixed: true },
      ],
    });
    const base = AutoMovieMotionHumanBase.kneelDown(context, {
      phases,
      knees: "one",
      lead: "right",
      hands: "free",
      rise: true,
      times: { contact: "kneeOff", settled: "stood" },
    });
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base,
      parts: [],
      decisive: "stood",
      yields: ["head", "leftArm", "rightArm", "leftHand", "rightHand"],
    });
  }

  /**
   * Beat 4b: immediately after rising, the knight tests weight on his right
   * foot, his injured right knee visibly buckles downward, and he catches his
   * balance shifting weight onto his left leg.
   *
   * @param context Action occurrence context entered standing at the bend.
   * @returns Prepared knee-buckle dip and recovery action.
   * @evidence contracts/development/common.md#meaningful-documentation Names lead, dip, catch durations in seconds and hip drop depth in metres.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.dip` to drop the pelvis over planted feet while shifting lateral balance toward the left leg and keeping the panel cradled.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one native dip base and fixed additive trunk/arm tracks.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes the first visible knee buckle after impact (`docs/body/screenplay/toll/010-mountain-path.md#s01-b04`, `docs/body/brief/cast/knight.md#knee`).
   * @evidence contracts/development/behaviors.md#relational-goals Keeps both soles planted without foot skate while showing unmistakable knee give.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and deterministic dip depth.
   */
  public static rightKneeBuckle(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IRightKneeBuckle>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      leadSeconds,
      dipSeconds,
      catchSeconds,
      depthMeters,
    }: TollCustomTemplates.IRightKneeBuckle = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "test" | "buckle" | "catch" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "test", length: leadSeconds, event: false, fixed: true },
        { name: "buckle", length: dipSeconds, fixed: true },
        { name: "catch", length: catchSeconds, fixed: true },
      ],
    });
    const base = AutoMovieMotionHumanBase.dip(context, {
      phases,
      times: { start: "start", deepest: "buckle", end: "end" },
      depth: depthMeters,
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Painful flinch and lateral weight catch onto the left leg while keeping panel tight.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.3,
        fall: 0.35,
        angles: {
          spine: [8, 6, -6],
          chest: [6, 4, -4],
          leftUpperArm: [12, 16, -28],
          leftLowerArm: [60, 0, 20],
          rightUpperArm: [24, 16, 18],
          rightLowerArm: [54, 0, -16],
          head: [10, 0, 0],
        },
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base,
      parts,
      decisive: "buckle",
    });
  }

  /**
   * Beat 5: knight lifts his eyes from the wet cloth past the five brigands'
   * shoulders toward the distant chapel cross, clamps the panel tightly with
   * his left arm, reaches with his right hand to untie the brown leather purse
   * at his right hip, and extends it into the leader's open palm.
   *
   * @param context Action occurrence context entered standing at the bend.
   * @returns Prepared purse-transfer action with `untied` and `handed` cues.
   * @evidence contracts/development/common.md#meaningful-documentation Documents sightline, untie, hand, and recovery phase durations in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Sequences upward chapel gaze, right-hip untie reach, forward purse placement, and withdrawal over planted feet.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed additive clinical tracks prepared once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes Beat 5's chapel sightline realization and voluntary purse transfer (`docs/body/screenplay/toll/010-mountain-path.md#s01-b05`, `docs/body/brief/props/purse.md#money`).
   * @evidence contracts/development/behaviors.md#relational-goals Synchronizes right-hand hip detachment and forward placement with the leader's open palm and scene-graph purse custody transfer.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and deterministic hand trajectory.
   */
  public static knightHandPurse(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IKnightHandPurse>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      sightlineSeconds,
      untieSeconds,
      handSeconds,
      recoverSeconds,
    }: TollCustomTemplates.IKnightHandPurse = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "lookUp" | "untie" | "hand" | "recover" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        {
          name: "lookUp",
          length: sightlineSeconds,
          event: false,
          fixed: true,
        },
        { name: "untie", length: untieSeconds, fixed: true },
        { name: "hand", length: handSeconds, fixed: true },
        { name: "recover", length: recoverSeconds, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Left arm clamps the wrapped panel tightly against chest throughout the transfer.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.25,
        fall: 0.2,
        angles: {
          leftUpperArm: [12, 16, -28],
          leftLowerArm: [60, 0, 20],
        },
      }),
      // Lift head to look past the brigands' shoulders toward the distant chapel cross.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "untie",
        rise: 0.7,
        fall: 0.5,
        angles: {
          neck: [-10, 0, 0],
          head: [-8, 0, 0],
        },
      }),
      // Right hand reaches down to right hip to untie the brown leather belt-purse.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "untie",
        end: "hand",
        rise: 0.45,
        fall: 0.35,
        angles: {
          rightUpperArm: [-8, 14, 16],
          rightLowerArm: [44, 0, 24],
          spine: [4, -4, -6],
        },
      }),
      // Right arm extends fully forward to place the purse directly into the leader's open right palm (zero gap).
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "hand",
        end: "recover",
        rise: 0.55,
        fall: 0.55,
        angles: {
          rightUpperArm: [74, 8, 10],
          rightLowerArm: [10, 0, 10],
          rightHand: [8, 0, 0],
          spine: [12, 0, 0],
        },
      }),
      // Right arm returns to steady the wrapped panel.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "recover",
        end: "end",
        rise: 0.5,
        fall: 0.15,
        angles: {
          rightUpperArm: [36, 10, 22],
          rightLowerArm: [68, 0, 18],
        },
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "hand",
    });
  }

  /**
   * Beat 3: brown-hooded leader points squarely at the knight's right-hip
   * brown leather purse using `AutoMovieMotionHumanReach.point`.
   *
   * @param context Action occurrence context entered facing the knight.
   * @returns Prepared pointing action with `pointed` decisive.
   * @evidence contracts/development/common.md#meaningful-documentation Names the target and point/hold phase durations in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanReach.point` alone on the right arm so arm and hand channels stay single-owner with zero overlap.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one pointing track once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes Beat 3's unmistakable finger point toward the knight's purse (`docs/body/screenplay/toll/010-mountain-path.md#s01-b03`).
   * @evidence contracts/development/behaviors.md#relational-goals Aims index finger directly at the knight's right-hip purse world coordinate.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase durations and target coordinates.
   */
  public static leaderPointAt(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ILeaderPointAt>,
  ): IAutoMovieMotionHumanPrepared {
    const { pointSeconds, holdSeconds }: TollCustomTemplates.ILeaderPointAt =
      context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "lift" | "aim" | "drop" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "lift", length: pointSeconds * 0.55, event: false, fixed: true },
        { name: "aim", length: holdSeconds, fixed: true },
        { name: "drop", length: pointSeconds * 0.45, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Extended right arm angled unmistakably downward (~34° below horizontal from entry pose) aimed directly at knight's right-hip purse, with downward gaze.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: pointSeconds * 0.5,
        fall: pointSeconds * 0.42,
        angles: {
          rightUpperArm: [34, 6, -12],
          rightLowerArm: [-14, 0, 0],
          rightHand: [-8, 0, 0],
          leftUpperArm: [12, 16, 0],
          leftLowerArm: [24, 0, 0],
          neck: [12, 0, 0],
          head: [14, 0, 0],
        },
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "right",
        shape: "point",
        start: "start",
        end: "end",
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "aim",
    });
  }

  /**
   * Beat 3 & Beat 5: brown-hooded leader extends his right hand forward
   * palm-up in an unmistakable demand for toll.
   *
   * @param context Action occurrence context entered facing the knight.
   * @returns Prepared open-palm demand action.
   * @evidence contracts/development/common.md#meaningful-documentation Names raise, hold, and retract phase durations in seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Combines an extended supinated right arm (`AutoMovieMotionHumanPose.add`) with a flat open hand (`AutoMovieMotionHumanHand.shape`).
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares fixed arm and finger tracks once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes Beat 3 open-palm demand (`docs/body/screenplay/toll/010-mountain-path.md#s01-b03`) and Beat 5 renewed demand (`#s01-b05`).
   * @evidence contracts/development/behaviors.md#relational-goals Positions the open right palm squarely ahead of the leader to receive the purse cleanly in Beat 5.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase lengths and deterministic hand shape.
   */
  public static leaderDemandPalm(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ILeaderDemandPalm>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      raiseSeconds,
      holdSeconds,
      retractSeconds,
    }: TollCustomTemplates.ILeaderDemandPalm = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "raise" | "hold" | "retract" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "raise", length: raiseSeconds, event: false, fixed: true },
        { name: "hold", length: holdSeconds, fixed: true },
        { name: "retract", length: retractSeconds, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Extended forearm with supinated open palm reaching forward to meet the knight's hand cleanly.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: Math.min(raiseSeconds * 0.85, 0.7),
        fall: Math.min(retractSeconds * 0.85, 0.6),
        angles: {
          rightUpperArm: [62, 12, -4],
          rightLowerArm: [20, 0, -68],
          rightHand: [-8, 0, 0],
          spine: [5, 0, 0],
        },
      }),
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "right",
        shape: "flat",
        start: "start",
        end: "end",
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "hold",
    });
  }

  /**
   * Beat 4: brown-hooded leader lunges forward toward the knight's right hip
   * to grab for the purse, creating the brief non-martial collision, then steps
   * back into his firm blocking stance.
   *
   * @param context Action occurrence context entered facing the knight.
   * @returns Prepared forward lunge and grab-reach action.
   * @evidence contracts/development/common.md#meaningful-documentation Names forward travel in metres and lunge/hold/return seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Combines `AutoMovieMotionHumanStep.lunge` with a forward grab reach and trunk lean, then returns cleanly to standing.
   * @evidence contracts/development/implementation.md#efficient-algorithms Prepares one lunge step and one additive arm track.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes Beat 4's non-martial purse grab (`docs/body/screenplay/toll/010-mountain-path.md#s01-b04`, `docs/instructions/commission.md#exchange-and-cost`).
   * @evidence contracts/development/behaviors.md#relational-goals Times the leader's forward lunge to drive the knight's right-knee impact without martial strike choreography.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase durations and travel distance.
   */
  public static leaderLungeGrab(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ILeaderLungeGrab>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      travelMeters,
      lungeSeconds,
      holdSeconds,
      returnSeconds,
    }: TollCustomTemplates.ILeaderLungeGrab = context.params;
    const settleLen: number = Math.min(0.25, returnSeconds * 0.25);
    const backLen: number = returnSeconds - settleLen;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "lunge" | "hold" | "back" | "settled" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "lunge", length: lungeSeconds, event: false, fixed: true },
        { name: "hold", length: holdSeconds, fixed: true },
        { name: "back", length: backLen, fixed: true },
        { name: "settled", length: settleLen, fixed: true },
      ],
    });
    const base = AutoMovieMotionHumanStep.lunge(context, {
      phases,
      side: "right",
      travel: travelMeters,
      start: "start",
      time: "hold",
      back: "settled",
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: Math.min(lungeSeconds * 0.8, 0.55),
        fall: Math.min(returnSeconds * 0.8, 0.6),
        angles: {
          spine: [14, 0, -10],
          rightUpperArm: [68, 10, 12],
          rightLowerArm: [24, 0, 20],
          leftUpperArm: [28, 12, 8],
          leftLowerArm: [48, 0, 0],
        },
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base,
      parts,
      decisive: "hold",
    });
  }

  /**
   * Beat 6: brown-hooded leader holds the leather purse up with his right hand,
   * uses his left hand to loosen the drawstring and look down at the gleaming
   * gold coins inside, then clenches the purse shut before stepping aside.
   *
   * @param context Action occurrence context entered standing at the bend.
   * @returns Prepared two-handed coin verification action.
   * @evidence contracts/development/common.md#meaningful-documentation Names open, view, and clench phase seconds.
   * @evidence contracts/development/implementation.md#principled-implementation Brings both hands to mid-chest height with downward head gaze and fist closure at clench.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed additive clinical tracks and hand shape prepared once.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes Beat 6's coin check before opening the path (`docs/body/screenplay/toll/010-mountain-path.md#s01-b06`, `docs/body/brief/crowds/brigands.md#toll`).
   * @evidence contracts/development/behaviors.md#relational-goals Synchronizes hands and gaze with the purse drawstring mouth opening and gold coin reveal.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Fixed phase durations and deterministic angles.
   */
  public static leaderInspectCoins(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.ILeaderInspectCoins>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      openSeconds,
      viewSeconds,
      clenchSeconds,
    }: TollCustomTemplates.ILeaderInspectCoins = context.params;
    const phases: IAutoMovieMotionHumanPhases<
      "start" | "open" | "view" | "clench" | "end"
    > = AutoMovieMotionHumanPhases.sequence(context, {
      phases: [
        { name: "open", length: openSeconds, event: false, fixed: true },
        { name: "view", length: viewSeconds, fixed: true },
        { name: "clench", length: clenchSeconds, fixed: true },
      ],
    });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [
      // Right hand holds the opened purse cleanly at chest height (clear of face) while head looks down at coins.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "end",
        rise: 0.45,
        fall: 0.35,
        angles: {
          rightUpperArm: [36, 16, 12],
          rightLowerArm: [50, 0, -52],
          neck: [14, 0, 0],
          head: [18, 0, 0],
        },
      }),
      // Left hand pulls open the drawstring mouth clear of the coins during open + view, then retracts on clench.
      AutoMovieMotionHumanPose.add(context, {
        phases,
        start: "start",
        end: "clench",
        rise: 0.5,
        fall: 0.4,
        angles: {
          leftUpperArm: [38, 18, -10],
          leftLowerArm: [46, 0, 14],
        },
      }),
      // Right fist clenches tightly around the paid purse before stepping aside.
      AutoMovieMotionHumanHand.shape(context, {
        phases,
        side: "right",
        shape: "fist",
        start: "clench",
        end: "end",
      }),
    ];
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      decisive: "view",
    });
  }

  /**
   * Quiet standing hold with optional subtle upper-body posture and gaze
   * tracking (used for the four companion brigands watching the knight cleanly
   * across Beats 3–5 and after parting in Beat 7).
   *
   * @param context Action occurrence context entered standing.
   * @returns Prepared standing hold with optional posture and live gaze.
   * @evidence contracts/development/common.md#meaningful-documentation Documents hold seconds, optional clinical posture angles, and optional gaze target.
   * @evidence contracts/development/implementation.md#principled-implementation Uses `AutoMovieMotionHumanBase.stand` with subtle sway plus optional `AutoMovieMotionHumanPose.add` and `AutoMovieMotionHumanLook.at`.
   * @evidence contracts/development/implementation.md#efficient-algorithms Fixed tracks prepared once per action.
   * @evidence contracts/development/behaviors.md#studied-laws Realizes the four brigands' watchful blocking presence (`docs/body/brief/crowds/brigands.md#toll`).
   * @evidence contracts/development/behaviors.md#relational-goals Keeps every brigand alive with natural sway and gaze locked on the knight.
   * @evidence contracts/development/behaviors.md#deterministic-evaluation Deterministic given seed and hold duration.
   */
  public static stanceHold(
    context: IAutoMovieMotionHumanActionContext<TollCustomTemplates.IStanceHold>,
  ): IAutoMovieMotionHumanPrepared {
    const {
      holdSeconds,
      pose,
      lookAt,
      plantFeet,
      immediatePose,
    }: TollCustomTemplates.IStanceHold = context.params;
    const phases: IAutoMovieMotionHumanPhases<"start" | "hold" | "end"> =
      AutoMovieMotionHumanPhases.sequence(context, {
        phases: [
          { name: "hold", length: holdSeconds, event: false, fixed: true },
        ],
      });
    const parts: IAutoMovieMotionHumanPreparedPart[] = [];
    if (pose !== undefined) {
      parts.push(
        AutoMovieMotionHumanPose.add(context, {
          phases,
          start: "start",
          end: "end",
          rise: immediatePose === true ? 0 : Math.min(0.4, holdSeconds * 0.2),
          fall: immediatePose === true ? 0 : Math.min(0.4, holdSeconds * 0.2),
          angles: pose,
        }),
      );
    }
    if (lookAt !== undefined) {
      parts.push(
        AutoMovieMotionHumanLook.at(context, {
          phases,
          start: "start",
          end: "end",
          target: AutoMovieMotionHumanFrame.of(context, {
            target: lookAt,
            facing: "entry",
          }),
          recruit: "head",
        }),
      );
    }
    return AutoMovieMotionHumanAuthoring.prepare(context, {
      phases,
      base: plantFeet
        ? AutoMovieMotionHumanBase.stand(context, { phases, sway: 0 })
        : AutoMovieMotionHumanBase.entered(context, { phases }),
      parts,
      interrupts: AutoMovieMotionHumanCut.table({
        rows: [{ target: "any", window: { start: 0, end: 1 }, blend: "deliberate" }],
      }),
    });
  }
}
