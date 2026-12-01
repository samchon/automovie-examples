import type { AutoMovieMotionHumanVerdicts } from "@automovie/motions";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { handshakeDecline } from "./handshake-decline";
import { helmetDonning } from "./helmet-donning";
import { hillDoor } from "./hill-door";
import { propHandoff } from "./prop-handoff";
import { railing } from "./railing";
import { ridingMoving, ridingStanding } from "./riding";
import { sailing } from "./sailing";
import { sculling } from "./sculling";
import { waterPoloCatch } from "./water-polo-catch";

/** Every check film, under the name `capture --subject` takes. */
export const films: Readonly<
  Record<string, IAutoMovieRenderFilm<AutoMovieMotionHumanVerdicts.ISource>>
> = {
  "handshake-decline": handshakeDecline,
  "helmet-donning": helmetDonning,
  "hill-door": hillDoor,
  "prop-handoff": propHandoff,
  railing,
  "riding-moving": ridingMoving,
  "riding-standing": ridingStanding,
  sailing,
  sculling,
  "water-polo-catch": waterPoloCatch,
};
