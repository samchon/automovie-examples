import { AutoMovieHumanCanonicalBody } from "@automovie/human";
import type {
  IAutoMovieHumanCanonicalBody,
  IAutoMovieHumanParameters,
  IAutoMovieMotionHumanBody,
} from "@automovie/interface";
import { AutoMovieMotionHumanBody } from "@automovie/motions";

import { averageManParameters } from "./averageManParameters";

/**
 * The possession's three players, each the stock average man scaled to a
 * professional player's stature and mass
 * ([study](../../../../docs/research/basketball/possession.md#players)).
 *
 * Lengths scale by `s = stature / 1.756 m`. Mass is the body mass index of
 * recent professional rookie classes, 24.8, times the stature squared. Girths
 * scale by `s * sqrt(mass / (78.36 kg * s^3))`, so the drawn volume follows
 * the mass rather than the average man's build. The head keeps its size.
 */
export class Players {
  /** Blue 1, the point guard who brings the ball up: 1.88 m. */
  public static handler(): Players.IPlayer {
    return prepare("blue1", 1.88);
  }

  /** Blue 2, the wing who catches and dunks: 1.98 m. */
  public static wing(): Players.IPlayer {
    return prepare("blue2", 1.98);
  }

  /** White 1, the forward guarding the wing: 2.01 m. */
  public static defender(): Players.IPlayer {
    return prepare("white1", 2.01);
  }

  /**
   * Another player of the same build at a given stature.
   *
   * @param subject The performance subject.
   * @param stature Stature, metres.
   * @returns The prepared player.
   */
  public static scaled(subject: string, stature: number): Players.IPlayer {
    return prepare(subject, stature);
  }
}

export declare namespace Players {
  /** A prepared player. */
  export interface IPlayer {
    /** The performance subject. */
    subject: string;

    /** Stature, metres. */
    stature: number;

    /** Mass, kilograms. */
    mass: number;

    /** The canonical body the polygon man is drawn from. */
    canonical: IAutoMovieHumanCanonicalBody.IBody;

    /** The body the motion performance places. */
    motion: IAutoMovieMotionHumanBody;
  }
}

/* Body mass index of the 2009 professional rookie class (Top End Sports). */
const BMI: number = 24.8;

/* The stock average man's mass, kilograms (`M_AVERAGE`). */
const BASE_MASS: number = 78.36467405880832;

const cache: Map<string, Players.IPlayer> = new Map();

function prepare(subject: string, stature: number): Players.IPlayer {
  const cached: Players.IPlayer | undefined = cache.get(subject);
  if (cached !== undefined) return cached;
  const base = averageManParameters;
  const s: number = (stature * 1000) / base.body.anatomy.stature;
  const mass: number = BMI * stature * stature;
  const g: number = s * Math.sqrt(mass / (BASE_MASS * s ** 3));
  const params: IAutoMovieHumanParameters = {
    ...base,
    body: {
      ...base.body,
      anatomy: scale(base.body.anatomy, (key: string): number =>
        key === "bodyFatPercentage" ? 1 : key.endsWith("Circumference") ? g : s,
      ),
    },
    extremities: {
      hands: {
        left: scale(base.extremities.hands.left, () => s),
        right: scale(base.extremities.hands.right, () => s),
      },
      feet: {
        left: scale(base.extremities.feet.left, () => s),
        right: scale(base.extremities.feet.right, () => s),
      },
    },
  };
  const canonical: IAutoMovieHumanCanonicalBody.IBody =
    AutoMovieHumanCanonicalBody.prepare(params, { id: subject, mass });
  const player: Players.IPlayer = {
    subject,
    stature,
    mass,
    canonical,
    motion: AutoMovieMotionHumanBody.create(
      canonical.skeleton,
      canonical.profile,
      canonical.anthropometry,
    ),
  };
  cache.set(subject, player);
  return player;
}

/* Multiply a record's numeric fields by a per-key factor, keeping the rest. */
function scale<T extends object>(
  record: T,
  factor: (key: string) => number,
): T {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]: [string, unknown]) => [
      key,
      typeof value === "number" ? value * factor(key) : value,
    ]),
  ) as T;
}
