import type { IAutoMovieProductionCheck } from "@automovie/interface";

import { buildNightMarginEditorial } from "../composition/films/nightMargin";
import {
  MANUSCRIPT_PROP_ID,
  NIGHT_MARGIN_DURATION_SECONDS,
  NIGHT_MARGIN_SUBJECT,
  prepareNightMarginScene,
} from "../composition/scenes/night-margin/nightMarginScene";
import { LIBRARY_LAYOUT } from "../entities/hogwartsLibrary";

const SCENE_INPUTS: readonly string[] = [
  "src/entities/dracoMalfoy.ts",
  "src/entities/rowanReed.ts",
  "src/entities/alchemicalManuscript.ts",
  "src/entities/hogwartsLibrary.ts",
  "src/laws/manuscriptHandling.ts",
  "src/composition/scenes/night-margin/nightMarginScene.ts",
  "src/composition/films/nightMargin.ts",
];

/**
 * Authored production checks for `night-margin` executed by `pnpm run check`.
 */
export const checks: readonly IAutoMovieProductionCheck[] = [
  {
    id: NIGHT_MARGIN_SUBJECT,
    required: {
      delivery: [
        "six-beat-causal-order",
        "bench-seating-separation",
        "editorial-runtime",
        "delivery-film",
      ],
    },
    checks: [
      {
        id: "six-beat-causal-order",
        title:
          "All six silent dramatic beats prepare cleanly in strict causal order",
        scope: "performance",
        kind: "measure",
        inputs: SCENE_INPUTS,
        unit: "count",
        minimum: 1,
        maximum: 1,
        measure: () => {
          const { timings } = prepareNightMarginScene();
          const ordered: boolean =
            timings.dracoAtDeskAt < timings.lidCloseStartAt &&
            timings.lidCloseStartAt < timings.lidClosedAt &&
            timings.lidClosedAt < timings.rowanGripStartAt &&
            timings.rowanGripStartAt < timings.handoffPlacedAt &&
            timings.handoffPlacedAt < timings.rowanGripEndAt &&
            timings.rowanGripEndAt < timings.dracoGripStartAt &&
            timings.dracoGripStartAt < timings.dracoLiftedAt &&
            timings.dracoLiftedAt < timings.doorwayHaltAt &&
            timings.doorwayHaltAt < timings.doorwayPivotAt &&
            timings.doorwayPivotAt < timings.sideTablePlacedAt &&
            timings.sideTablePlacedAt < timings.dracoGripEndAt &&
            timings.dracoGripEndAt < timings.dracoSeatedAt &&
            timings.dracoSeatedAt < timings.seatPatAt &&
            timings.seatPatAt < timings.rowanNodAt &&
            timings.rowanNodAt < timings.rowanSeatedAt;
          return ordered ? 1 : 0;
        },
      },
      {
        id: "bench-seating-separation",
        title:
          "Draco and Rowan sit side by side on the window bench a respectful hand's-breadth apart",
        scope: "staging",
        kind: "measure",
        inputs: SCENE_INPUTS,
        unit: "m",
        minimum: 0.55,
        maximum: 0.8,
        measure: () => {
          const { performance, timings } = prepareNightMarginScene();
          const t: number = timings.rowanSeatedAt + 1.0;
          const dracoRoot = performance.pose("draco")(t).root;
          const rowanRoot = performance.pose("rowan")(t).root;
          if (dracoRoot === null || rowanRoot === null) return 0;
          return Math.hypot(
            dracoRoot.translation.x - rowanRoot.translation.x,
            dracoRoot.translation.z - rowanRoot.translation.z,
          );
        },
      },
      {
        id: "side-table-placement-accuracy",
        title:
          "Manuscript box rests squarely on the wooden side table after Draco releases it",
        scope: "custody",
        kind: "measure",
        inputs: SCENE_INPUTS,
        unit: "m",
        minimum: 0,
        maximum: 0.03,
        measure: () => {
          const { performance, timings } = prepareNightMarginScene();
          const pos = performance.prop(MANUSCRIPT_PROP_ID)(
            timings.dracoGripEndAt + 0.5,
          ).position;
          return Math.hypot(
            pos.x - LIBRARY_LAYOUT.boxSideTableMark.x,
            pos.y - LIBRARY_LAYOUT.boxSideTableMark.y,
            pos.z - LIBRARY_LAYOUT.boxSideTableMark.z,
          );
        },
      },
      {
        id: "editorial-runtime",
        title: "Multi-shot editorial cut spans exactly 60.0 seconds",
        scope: "editorial",
        kind: "measure",
        inputs: SCENE_INPUTS,
        unit: "s",
        minimum: NIGHT_MARGIN_DURATION_SECONDS - 0.01,
        maximum: NIGHT_MARGIN_DURATION_SECONDS + 0.01,
        measure: () => {
          const { timings } = prepareNightMarginScene();
          const editorial = buildNightMarginEditorial(timings);
          return editorial.timeline.runtime;
        },
      },
      {
        id: "delivery-film",
        title: "Published non-blocked night-margin film passes render audit",
        scope: "delivery",
        kind: "delivery",
        subject: NIGHT_MARGIN_SUBJECT,
        report: "media/automovie/night-margin/videos/render-report.json",
      },
    ],
  },
];

export default checks;
