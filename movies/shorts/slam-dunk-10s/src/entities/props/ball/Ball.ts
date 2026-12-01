import {
  AutoMovieArchetypeSphericalBall,
  type AutoMovieArchetype,
} from "@automovie/archetypes";

/**
 * The game ball: the stock basketball with its own diameter, mass and
 * restitution ([study](../../../../docs/research/basketball/possession.md#ball-and-hoop)).
 */
export class Ball {
  /** The ball's subject in the performance. */
  public static readonly SUBJECT: string = "ball";

  /** The ball's model, built once. */
  public static model(): AutoMovieArchetype<string, string> {
    built ??= AutoMovieArchetypeSphericalBall.create({
      id: Ball.SUBJECT,
      kind: "basketball",
    });
    return built;
  }

  /** The ball's radius, metres. */
  public static radius(): number {
    return Ball.model().dimensions.diameter! / 2;
  }
}

let built: AutoMovieArchetype<string, string> | undefined;
