import type { IAutoMovieProductionCheck } from "@automovie/interface";

import {
  NARROW_BRIDGE_DURATION_SECONDS,
  NARROW_BRIDGE_FILM_ID,
  prepareNarrowBridgePerformance,
} from "../composition/films/narrowBridgeFilm";

/**
 * Executable production checks for **《좁은 돌다리》 (`narrow-bridge`)**.
 *
 * Verifies deterministic motion preparation, beat ordering (falchion drop ->
 * mace drop -> spear drop), and final non-blocked 54 s / 1280x720 / 30 fps
 * delivery render compliance.
 */
const checks: readonly IAutoMovieProductionCheck[] = [
  {
    id: NARROW_BRIDGE_FILM_ID,
    required: {
      delivery: ["motion-drop-order", "delivery-film"],
    },
    checks: [
      {
        id: "motion-drop-order",
        kind: "measure",
        title:
          "Falchion, mace, and spear knockdowns drop weapons in screenplay order inside 54 s",
        scope:
          "All 6 combatants and 7 weapons in narrow-bridge across 0..54 s",
        source: "src/composition/films/narrowBridgeFilm.ts",
        inputs: [
          "src/composition/films/narrowBridgeFilm.ts",
          "src/laws/harnischfechtenActions.ts",
          "src/laws/bridgeLayout.ts",
          "src/entities/weapons.ts",
          "src/entities/combatants.ts",
        ],
        unit: "s",
        minimum: 10,
        maximum: NARROW_BRIDGE_DURATION_SECONDS,
        measure: async () => {
          const prepared = prepareNarrowBridgePerformance();
          if (
            !(
              prepared.falchionDropAt < prepared.maceDropAt &&
              prepared.maceDropAt < prepared.spearDropAt &&
              prepared.spearDropAt < prepared.durationSeconds
            )
          ) {
            throw new Error(
              `Out-of-order weapon drops: falchion=${prepared.falchionDropAt}, mace=${prepared.maceDropAt}, spear=${prepared.spearDropAt}`,
            );
          }
          return prepared.spearDropAt;
        },
      },
      {
        id: "delivery-film",
        kind: "delivery",
        title:
          "Final narrow-bridge film.mp4 renders non-blocked at 1280x720 30 fps for 54 s",
        scope: "media/automovie/narrow-bridge/videos/film.mp4",
        subject: NARROW_BRIDGE_FILM_ID,
        report: "media/automovie/narrow-bridge/videos/render-report.json",
      },
    ],
  },
];

export default checks;
