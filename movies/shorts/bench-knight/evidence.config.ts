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
  },
});
