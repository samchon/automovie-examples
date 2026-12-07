import {
  AutoMovieEvidenceConfig,
  type IAutoMovieEvidenceProductionConstruction,
} from "@automovie/evidence";

const construction: Partial<IAutoMovieEvidenceProductionConstruction> = {
  brief: "complete",
  screenplay: "complete",
};

export default AutoMovieEvidenceConfig.create({
  location: import.meta.dirname,
  skills: "../../../.agents/skills",
  research: "complete",
  development: {
    entities: "evidence",
    behaviors: "evidence",
    composition: "evidence",
    catalog: "disabled",
  },
  narrative: {
    mode: "short",
    construction,
    claims: [
      {
        name: "두 단편이 농구 각본 계약을 충족한다",
        type: "markdown",
        root: "docs/body",
        files: ["screenplay/*/*.md"],
        symbol: "file",
        evidenceFiles: ["docs/evidence/construction/files/screenplay/**/*.md"],
        disabled: construction.screenplay !== "evidence",
        reference: {
          type: "markdown",
          root: "docs/contracts",
          files: ["work/screenplay.md"],
          symbol: "h2",
          noEvidenceExclude: true,
          uniqueEvidence: true,
        },
      },
    ],
  },
});
