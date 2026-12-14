import { AutoMovieEngineBoneIndex, AutoMovieEngineVector3 } from "@automovie/engine";
import type { IAutoMovieProductionCheck } from "@automovie/interface";
import { AutoMovieMotionHumanVerdicts } from "@automovie/motions";
import { AutoMovieRenderInspectionCamera } from "@automovie/render";
import * as THREE from "three";

import {
  ONE_STEP_DURATION_SECONDS,
  ONE_STEP_FILM_ID,
  oneStepFilm,
  prepareOneStepScene,
} from "../composition/films/oneStepFilm";
import { ONE_STEP_TIMING } from "../laws/courtLayout";

/**
 * Executable production checks for **《한 발》 (`one-step`, 15.0 s @ 30 fps)**.
 *
 * Verifies:
 * 1. `motion-release-timing`: Zero SDK preparation errors, layup release at `~9.7 s` (`clock 0.3`),
 *    ball clearly airborne at `10.0 s` (`clock 0.0` buzzer), and palm-to-palm high-five inside `15.0 s`.
 * 2. `camera`: Headless `AutoMovieRenderInspectionCamera.precheckFilm` across all 4 shots.
 * 3. `acting-rhythm`: `AutoMovieMotionHumanVerdicts.readActingRhythm` on the prepared performance.
 * 4. `delivery-film`: Final non-blocked `1280×720` `30 fps` `15.0 s` H.264 MP4 delivery render.
 */
const checks: readonly IAutoMovieProductionCheck[] = [
  {
    id: ONE_STEP_FILM_ID,
    required: {
      delivery: ["motion-release-timing", "camera", "delivery-film"],
    },
    checks: [
      {
        id: "motion-release-timing",
        kind: "measure",
        title:
          "Miyagi releases layup before 0.0 buzzer, ball stays airborne through 10.0 s, and high-five palms meet cleanly",
        scope:
          "Miyagi, Sakuragi, #6, #12, perimeter pairs, bench, and game basketball across 0..15.0 s",
        source: "src/composition/films/oneStepFilm.ts",
        inputs: [
          "src/composition/films/oneStepFilm.ts",
          "src/composition/scenes/one-step/010-gym/oneStepScene.ts",
          "src/entities/players.ts",
          "src/entities/basketballBall.ts",
          "src/entities/gymSet.ts",
          "src/laws/courtLayout.ts",
        ],
        unit: "s",
        minimum: 8.8,
        maximum: ONE_STEP_TIMING.buzzerAt - 0.1,
        measure: async () => {
          const prepared = prepareOneStepScene();
          if (prepared.errors.length > 0) {
            throw new Error(
              `Preparation failed with ${prepared.errors.length} error(s): ${JSON.stringify(prepared.errors)}`,
            );
          }
          const ballAtBuzzer = prepared.ballTransformAt(
            ONE_STEP_TIMING.buzzerAt,
          ).position;
          if (ballAtBuzzer.y < 2.5) {
            throw new Error(
              `Ball not clearly airborne at 0.0 buzzer (${ONE_STEP_TIMING.buzzerAt} s): y=${ballAtBuzzer.y.toFixed(3)} m`,
            );
          }
          const mHand = prepared.performance.bones("miyagi")(
            prepared.highFiveMeetAt,
          )[AutoMovieEngineBoneIndex.rightHand]!.worldPosition;
          const sHand = prepared.performance.bones("sakuragi")(
            prepared.highFiveMeetAt,
          )[AutoMovieEngineBoneIndex.rightHand]!.worldPosition;
          const handDist = AutoMovieEngineVector3.distance(mHand, sHand);
          if (handDist > 0.16) {
            throw new Error(
              `High-five hands did not meet closely at ${prepared.highFiveMeetAt.toFixed(3)} s: dist=${handDist.toFixed(4)} m`,
            );
          }
          if (prepared.highFiveMeetAt >= ONE_STEP_DURATION_SECONDS - 0.6) {
            throw new Error(
              `High-five meet too late (${prepared.highFiveMeetAt.toFixed(3)} s) for 15.0 s film`,
            );
          }
          return prepared.releaseAt;
        },
      },
      {
        id: "camera",
        kind: "validate",
        title:
          "Delivery camera frames all required players and basketball across all 4 shots",
        scope: "Headless precheckFilm on one-step across 0..15.0 s",
        source: "src/composition/films/oneStepFilm.ts",
        inputs: [
          "src/composition/films/oneStepFilm.ts",
          "src/composition/scenes/one-step/010-gym/oneStepScene.ts",
          "src/entities/gymSet.ts",
          "src/laws/courtLayout.ts",
        ],
        validate: async () =>
          AutoMovieRenderInspectionCamera.precheckFilm(
            ONE_STEP_FILM_ID,
            oneStepFilm,
            { three: THREE },
          ),
      },
      {
        id: "acting-rhythm",
        kind: "validate",
        title:
          "Prepared performance acting rhythm check across 0..15.0 s",
        scope: "All 14 cast members in one-step",
        source: "src/composition/films/oneStepFilm.ts",
        inputs: [
          "src/composition/films/oneStepFilm.ts",
          "src/composition/scenes/one-step/010-gym/oneStepScene.ts",
        ],
        validate: async () => {
          const prepared = prepareOneStepScene();
          return AutoMovieMotionHumanVerdicts.readActingRhythm(
            prepared.performance,
          );
        },
      },
      {
        id: "delivery-film",
        kind: "delivery",
        title:
          "Final one-step film.mp4 renders non-blocked at 1280x720 30 fps for 15.0 s",
        scope: "media/automovie/one-step/videos/film.mp4",
        subject: ONE_STEP_FILM_ID,
        report: "media/automovie/one-step/videos/render-report.json",
      },
    ],
  },
];

export default checks;
