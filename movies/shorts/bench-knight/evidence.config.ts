import { AutoMovieEvidenceConfig } from "@automovie/evidence";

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
    construction: {
      brief: "complete",
      screenplay: "complete",
    },
    claims: [
      {
        name: "screenplay documents answer the commissioned screenplay duties",
        type: "markdown",
        root: "docs/body",
        files: ["screenplay/toll/???-*.md"],
        symbol: "file",
        disabled: true,
        reference: {
          type: "markdown",
          root: "docs/contracts",
          files: ["work/obligations/screenplay.md"],
          symbol: "h2",
          noEvidenceExclude: true,
          uniqueEvidence: true,
        },
      },
    ],
  },
});
