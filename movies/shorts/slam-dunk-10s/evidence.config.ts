import { AutoMovieEvidenceConfig } from "@automovie/evidence";

/** The default project checks source and tests without selecting a narrative, against the workspace root's skills. */
export default AutoMovieEvidenceConfig.create({
  location: import.meta.dirname,
  skills: "../../../.agents/skills",
});
