import {
  AutoMovieEvidenceConfig,
  type IAutoMovieEvidenceProductionConstruction,
} from "@automovie/evidence";

const construction: Pick<
  IAutoMovieEvidenceProductionConstruction,
  "brief" | "screenplay"
> = {
  brief: "disabled",
  screenplay: "disabled",
};
const screenplayFiles = ["screenplay/*/???-*.md", "screenplay/*/*/???-*.md"];

/** 대본과 관련 문서를 검사하는 Short 경로 설정. */
const config = AutoMovieEvidenceConfig.create({
  location: import.meta.dirname,
  skills: "../../../.agents/skills",
  narrative: {
    mode: "short",
    construction,
    claims: [
      {
        name: "screenplay documents establish the characters' choices and their legibility",
        type: "markdown",
        root: "docs/body",
        files: screenplayFiles,
        symbol: "file",
        evidenceFiles: screenplayFiles.map(
          (file) => `docs/evidence/construction/files/${file}`,
        ),
        disabled: construction.screenplay === "disabled",
        reference: {
          type: "markdown",
          root: "docs/contracts",
          files: ["work/obligations/choices.md"],
          symbol: "h2",
          noEvidenceExclude: true,
          uniqueEvidence: true,
        },
      },
    ],
  },
  research: "disabled",
});

export default {
  ...config,
  claims: config.claims.map((claim) =>
    claim.type === "markdown" ? claim : { ...claim, disabled: true },
  ),
};
