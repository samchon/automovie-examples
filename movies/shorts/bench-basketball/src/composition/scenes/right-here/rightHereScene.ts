import type {
  IAutoMovieMotionError,
  IAutoMoviePose,
  IAutoMovieRigidTransform,
  IAutoMovieVector3,
} from "@automovie/interface";
import { AutoMovieEngineBoneIndex } from "@automovie/engine";

import {
  ALL_BASKETBALL_CAST_IDS,
  prepareBasketballSubject,
  type BasketballCastId,
  type IBasketballSubject,
} from "../../../entities/players";
import { COURT_GEOMETRY, COURT_MARKS, COURT_TARGETS } from "../../../laws/courtLayout";
import {
  prepareAct1aReboundOutlet,
  prepareAct1bTurnoverSteal,
  prepareAct1cFastBreakScore,
} from "./act1LostLead";
import { prepareAct2BenchTimeout } from "./act2BenchTimeout";
import { prepareAct3aPutback, prepareAct3bBoxOutStop } from "./act3PutbackAndStop";
import { prepareAct4aExtraPass, prepareAct4bClutchSteal } from "./act4ExtraPassAndSteal";
import { prepareAct5LastPossession, type IAct5Prepared } from "./act5LastPossession";
import {
  prepareRefereeSubject,
  RIGHT_HERE_DURATION_SECONDS,
  RIGHT_HERE_TIMING,
  type IRefereeSubject,
  type IRightHerePreparedAct,
  type RightHereCastId,
} from "./rightHereLayout";

/** Complete lazily-prepared 66.0 s motion scene for **《여기 있어》 (`right-here`)**. */
export interface IRightHerePreparedScene {
  readonly durationSeconds: number;
  readonly subjects: Readonly<Record<BasketballCastId, IBasketballSubject>>;
  readonly referee: IRefereeSubject;
  readonly act5: () => IAct5Prepared;
  readonly errors: () => readonly { readonly act: string; readonly error: IAutoMovieMotionError }[];
  actAt(filmSeconds: number): IRightHerePreparedAct;
  poseAt(id: RightHereCastId, filmSeconds: number): IAutoMoviePose | null;
  ballTransformAt(filmSeconds: number): IAutoMovieRigidTransform;
  gazeWorldAt(id: RightHereCastId, filmSeconds: number): IAutoMovieVector3 | undefined;
}

interface ILazyActSlot {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly build: () => IRightHerePreparedAct;
  cached: IRightHerePreparedAct | null;
  poseReaders: Map<RightHereCastId, ReturnType<IRightHerePreparedAct["performance"]["pose"]>> | null;
  boneReaders: Map<RightHereCastId, ReturnType<IRightHerePreparedAct["performance"]["bones"]>> | null;
}

/**
 * Prepare the 66.0 s `right-here` scene with lazy per-act caching so seeking any time window
 * prepares ONLY the acts actually visited (and caches every act once built).
 */
export function prepareRightHereScene(): IRightHerePreparedScene {
  const subjectsRecord = {} as Record<BasketballCastId, IBasketballSubject>;
  for (const id of ALL_BASKETBALL_CAST_IDS) {
    subjectsRecord[id] = prepareBasketballSubject(id);
  }
  const referee = prepareRefereeSubject();

  const slots: ILazyActSlot[] = [
    { id: "act1a-rebound-outlet", start: 0.0, end: 4.5, build: () => prepareAct1aReboundOutlet(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act1b-turnover-steal", start: 4.5, end: 9.0, build: () => prepareAct1bTurnoverSteal(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act1c-fastbreak-score", start: 9.0, end: 14.0, build: () => prepareAct1cFastBreakScore(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act2-bench-timeout", start: 14.0, end: 26.0, build: () => prepareAct2BenchTimeout(subjectsRecord, referee), cached: null, poseReaders: null, boneReaders: null },
    { id: "act3a-putback", start: 26.0, end: 34.0, build: () => prepareAct3aPutback(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act3b-boxout-stop", start: 34.0, end: 41.0, build: () => prepareAct3bBoxOutStop(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act4a-extra-pass", start: 41.0, end: 46.0, build: () => prepareAct4aExtraPass(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act4b-clutch-steal", start: 46.0, end: 51.0, build: () => prepareAct4bClutchSteal(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
    { id: "act5-last-possession", start: 51.0, end: 66.0, build: () => prepareAct5LastPossession(subjectsRecord), cached: null, poseReaders: null, boneReaders: null },
  ];

  const ensureSlot = (slot: ILazyActSlot): ILazyActSlot => {
    if (slot.cached !== null) return slot;
    const act = slot.build();
    const pMap = new Map<RightHereCastId, ReturnType<IRightHerePreparedAct["performance"]["pose"]>>();
    const bMap = new Map<RightHereCastId, ReturnType<IRightHerePreparedAct["performance"]["bones"]>>();
    for (const id of ALL_BASKETBALL_CAST_IDS) {
      pMap.set(id, act.performance.pose(id));
      bMap.set(id, act.performance.bones(id));
    }
    if (act.hasReferee) {
      pMap.set("referee", act.performance.pose("referee"));
      bMap.set("referee", act.performance.bones("referee"));
    }
    slot.cached = act;
    slot.poseReaders = pMap;
    slot.boneReaders = bMap;
    return slot;
  };

  const slotAt = (filmSeconds: number): ILazyActSlot => {
    const clamped = Math.max(0, Math.min(RIGHT_HERE_DURATION_SECONDS - 1e-6, filmSeconds));
    for (const slot of slots) {
      if (clamped >= slot.start && clamped < slot.end) {
        return ensureSlot(slot);
      }
    }
    return ensureSlot(slots[slots.length - 1]!);
  };

  const actAt = (filmSeconds: number): IRightHerePreparedAct => slotAt(filmSeconds).cached!;

  const poseAt = (id: RightHereCastId, filmSeconds: number): IAutoMoviePose | null => {
    const slot = slotAt(filmSeconds);
    const reader = slot.poseReaders?.get(id);
    if (reader === undefined) return null;
    const act = slot.cached!;
    const local = Math.max(0, Math.min(act.end - act.start, filmSeconds - act.start));
    return reader(act.preRollSeconds + local);
  };

  const ballTransformAt = (filmSeconds: number): IAutoMovieRigidTransform => {
    return actAt(filmSeconds).ballTransformAt(filmSeconds);
  };

  const headOf = (slot: ILazyActSlot, id: RightHereCastId, filmSeconds: number): IAutoMovieVector3 => {
    const reader = slot.boneReaders?.get(id);
    if (reader === undefined) return { x: 0, y: 1.5, z: 0 };
    const act = slot.cached!;
    const local = Math.max(0, Math.min(act.end - act.start, filmSeconds - act.start));
    return reader(act.preRollSeconds + local)[AutoMovieEngineBoneIndex.head]?.worldPosition ?? { x: 0, y: 1.5, z: 0 };
  };

  const gazeWorldAt = (id: RightHereCastId, filmSeconds: number): IAutoMovieVector3 | undefined => {
    const slot = slotAt(filmSeconds);
    const act = slot.cached!;
    const ballPos = act.ballTransformAt(filmSeconds).position;

    if (filmSeconds >= RIGHT_HERE_TIMING.act5Start) {
      const t = filmSeconds - RIGHT_HERE_TIMING.act5Start;
      if (id === "miyagi") {
        if (t >= 6.8 && t <= 7.5) return headOf(slot, "sakuragi", filmSeconds);
        if (t >= 7.5 && t <= 11.15) return COURT_TARGETS.rimCenter;
        if (t > 11.15) return headOf(slot, "sakuragi", filmSeconds);
        return headOf(slot, "defender-12", filmSeconds);
      }
      if (id === "sakuragi") {
        if (t >= 4.2 && t < 4.75) return { x: COURT_MARKS.def12HelpWall.x, y: 0.12, z: COURT_MARKS.def12HelpWall.z };
        if (t >= 4.75 && t < 5.6) return COURT_MARKS.sakuragiLeftBlock;
        if (t >= 9.5 && t < 11.15) return ballPos;
        return headOf(slot, "miyagi", filmSeconds);
      }
      if (id === "defender-6") {
        if (t >= 10.6) return COURT_GEOMETRY.endWallScoreboardPos;
        return headOf(slot, "miyagi", filmSeconds);
      }
      if (id === "defender-12") {
        if (t >= 6.8 && t <= 8.3) return headOf(slot, "sakuragi", filmSeconds);
        if (t >= 11.0) return { x: 0.2, y: 0.0, z: 4.9 };
        return ballPos;
      }
    }

    if (act.id === "act2-bench-timeout") {
      if (id === "miyagi") return headOf(slot, "sakuragi", filmSeconds);
      if (id === "sakuragi") {
        if (filmSeconds >= 20.6 && filmSeconds <= 21.8) {
          return { x: 1.85, y: 0.9, z: 4.55 };
        }
        return headOf(slot, "miyagi", filmSeconds);
      }
      if (id === "referee") return headOf(slot, "coach", filmSeconds);
    }

    return ballPos;
  };

  return {
    durationSeconds: RIGHT_HERE_DURATION_SECONDS,
    subjects: subjectsRecord,
    referee,
    act5: () => ensureSlot(slots[slots.length - 1]!).cached as IAct5Prepared,
    errors: () => {
      const all: { readonly act: string; readonly error: IAutoMovieMotionError }[] = [];
      for (const slot of slots) {
        if (slot.cached === null) continue;
        for (const error of slot.cached.errors) {
          all.push({ act: slot.id, error });
        }
      }
      return all;
    },
    actAt,
    poseAt,
    ballTransformAt,
    gazeWorldAt,
  };
}
