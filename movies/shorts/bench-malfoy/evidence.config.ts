import {
  AutoMovieEvidenceConfig,
  type IAutoMovieEvidenceProductionConstruction,
} from "@automovie/evidence";

const construction: Pick<
  IAutoMovieEvidenceProductionConstruction,
  "brief" | "screenplay"
> = {
  brief: "complete",
  screenplay: "complete",
};
const screenplayFiles = ["screenplay/*/???-*.md", "screenplay/*/*/???-*.md"];

/** Short 경로의 완료된 기획·대본·연구와 전체 3D 개발 검증을 함께 관리하는 설정. */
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
        name: "screenplay documents establish the characters' choices and their legibility",
        type: "markdown",
        root: "docs/body",
        files: screenplayFiles,
        symbol: "file",
        evidenceFiles: screenplayFiles.map(
          (file) => `docs/evidence/construction/files/${file}`,
        ),
        disabled: construction.screenplay !== "evidence",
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
});
