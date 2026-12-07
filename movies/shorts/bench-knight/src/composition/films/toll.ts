import type { IAutoMovieMotionHumanVerdicts } from "@automovie/interface";
import type { IAutoMovieRenderFilm } from "@automovie/render";

import { MountainPathSlope } from "../../laws/motion/MountainPathSlope";
import { TollMountainPathScene } from "../scenes/toll/010-mountain-path/TollMountainPathScene";

/**
 * Direct 3D film assembly for "Toll" (`「통행료」`, 60 seconds, 1280×720, 30 fps).
 *
 * Plays the screenplay's single continuous mountain-road scene
 * (`docs/body/screenplay/toll/010-mountain-path.md`) with Polygon Man cast,
 * Beat 2 Korean subtitle plate (`약속대로 이 성모상을 예배당에 맡겨 주십시오.`),
 * and silent visual delivery matching the commissioned delivery profile.
 *
 * @evidence docs/body/screenplay/toll/010-mountain-path.md Plays scene 010 in full across all seven beats (60 seconds).
 * @evidence contracts/development/films.md#scene-order Plays the screenplay folder's single scene (`010-mountain-path.md`) in order with Beat 2's required Korean subtitle wording preserved verbatim.
 * @evidence contracts/development/films.md#delivery-profile Adopts the commissioned 1280×720, 30 fps, 60-second delivery profile from `PROJECT.md`.
 * @evidence contracts/development/films.md#camera-response Uses standard renderer display response matched directly to `OvercastMountainLight`'s overcast alpine exposure across all seven beats.
 * @evidence contracts/development/films.md#sound-list Follows the screenplay's wordless silent visual delivery profile with no dialogue track and Beat 2's subtitle rendered on-screen.
 * @evidence contracts/development/films.md#composition-only Resolves `TollMountainPathScene` once from a single deterministic seed per mount.
 */
export const toll: IAutoMovieRenderFilm<IAutoMovieMotionHumanVerdicts.ISource> =
  {
    durationSeconds: MountainPathSlope.FILM_DURATION_SECONDS,
    fps: MountainPathSlope.FILM_FPS,
    width: MountainPathSlope.FILM_WIDTH,
    height: MountainPathSlope.FILM_HEIGHT,
    create: async (progress?: (message: string) => void) => {
      progress?.("Preparing Toll (010-mountain-path)...");
      const production = TollMountainPathScene("toll-novalesa-1410");
      progress?.("Toll ready.");
      return production;
    },
  };
