import type { IAutoMovieProductionCheck } from "@automovie/interface";
import { AutoMovieMotionHumanVerdictInspection } from "@automovie/motions";

import { OneStepGymScene } from "../composition/scenes/one-step/010-gym/OneStepGymScene";
import { RightHereGymScene } from "../composition/scenes/right-here/010-gym/RightHereGymScene";

const SHARED_LAW_INPUTS: readonly string[] = [
  "src/laws/basketball/BasketballCourtLayout.ts",
  "src/laws/basketball/BasketballHumanSpecs.ts",
  "src/laws/basketball/BasketballBallFlight.ts",
  "src/laws/basketball/BasketballPolygonRig.ts",
  "src/laws/basketball/BasketballMotionTemplates.ts",
  "src/entities/sets/gym/Gym.ts",
  "src/entities/props/ball/Ball.ts",
  "src/entities/props/scoreboard/Scoreboard.ts",
];

const targets: readonly IAutoMovieProductionCheck[] = [
  {
    id: "one-step",
    required: {
      delivery: ["motion-verdicts", "delivery-mp4"],
    },
    checks: [
      {
        id: "motion-verdicts",
        title: "All 10 performers in one-step pass human-motion verdict inspection with zero findings.",
        scope: "one-step (0.0-15.0s)",
        kind: "measure",
        inputs: [
          ...SHARED_LAW_INPUTS,
          "src/composition/scenes/one-step/010-gym/OneStepGymScene.ts",
        ],
        unit: "findings",
        minimum: 0,
        maximum: 0,
        measure: async (): Promise<number> => {
          const production = await OneStepGymScene.create();
          try {
            const source = production.humanPerformance?.();
            if (source === undefined) return 1;
            const packet = AutoMovieMotionHumanVerdictInspection.read(source);
            return packet.findings.length;
          } finally {
            production.dispose();
          }
        },
      },
      {
        id: "delivery-mp4",
        title: "Published non-blocked 1280x720 30 fps silent H.264 MP4 for one-step.",
        scope: "media/automovie/one-step/videos/render-report.json",
        kind: "delivery",
        subject: "one-step",
        report: "media/automovie/one-step/videos/render-report.json",
      },
    ],
  },
  {
    id: "right-here",
    required: {
      delivery: ["motion-verdicts", "delivery-mp4"],
    },
    checks: [
      {
        id: "motion-verdicts",
        title: "All 9 acts and 12 performers in right-here pass human-motion verdict inspection with zero findings.",
        scope: "right-here (0.0-66.0s)",
        kind: "measure",
        inputs: [
          ...SHARED_LAW_INPUTS,
          "src/composition/scenes/right-here/010-gym/RightHereGymScene.ts",
        ],
        unit: "findings",
        minimum: 0,
        maximum: 0,
        measure: async (): Promise<number> => {
          const production = await RightHereGymScene.create();
          try {
            const audits = production.auditAllActs();
            return audits.reduce((sum, a) => sum + a.findings.length, 0);
          } finally {
            production.dispose();
          }
        },
      },
      {
        id: "delivery-mp4",
        title: "Published non-blocked 1280x720 30 fps silent H.264 MP4 for right-here.",
        scope: "media/automovie/right-here/videos/render-report.json",
        kind: "delivery",
        subject: "right-here",
        report: "media/automovie/right-here/videos/render-report.json",
      },
    ],
  },
];

export default targets;
