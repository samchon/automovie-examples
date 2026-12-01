import {
  AutoMovieArchetypeBasketballHoop,
  type AutoMovieArchetype,
} from "@automovie/archetypes";
import type { IAutoMovieVector3 } from "@automovie/interface";
import * as THREE from "three";

/**
 * One half of a FIBA court with its basket.
 *
 * World axes: `+Y` up and `+Z` from the basket toward half court, so a player
 * facing the basket looks along `-Z` with `+X` on his right. The backboard's
 * face stands on `z = 0`, 1.2 m in from the end line, and the ring projects
 * toward `+Z` at the hoop model's regulation height. The court is 15 m wide
 * and the half 14 m long (FIBA Official Basketball Rules 2024, Article 2).
 */
export class HalfCourt {
  /** The hoop's subject in the performance. */
  public static readonly HOOP: string = "hoop";

  /** The end line, world `z`, metres: 1.2 m behind the board's face. */
  public static readonly END_LINE: number = -1.2;

  /** The half-court line, world `z`, metres. */
  public static readonly HALF_LINE: number = HalfCourt.END_LINE + 14;

  /** Half the court's width, metres. */
  public static readonly HALF_WIDTH: number = 7.5;

  /** Where the hoop model stands: its origin on the floor under the board. */
  public static readonly HOOP_AT: IAutoMovieVector3 = { x: 0, y: 0, z: 0 };

  /** The hoop's model, built once. */
  public static hoop(): AutoMovieArchetype<
    AutoMovieArchetypeBasketballHoop.Affordance,
    AutoMovieArchetypeBasketballHoop.Dimension
  > {
    built ??= AutoMovieArchetypeBasketballHoop.create({ id: HalfCourt.HOOP });
    return built;
  }

  /**
   * The ring's centre, world metres, read from the hoop's `rimOpening`
   * contact at `HalfCourt.HOOP_AT`.
   */
  public static ring(): IAutoMovieVector3 {
    const opening = HalfCourt.hoop().affordances.find(
      ({ id }) => id === "rimOpening",
    )!;
    const t = opening.frame.translation;
    return {
      x: HalfCourt.HOOP_AT.x + t.x,
      y: HalfCourt.HOOP_AT.y + t.y,
      z: HalfCourt.HOOP_AT.z + t.z,
    };
  }

  /**
   * The floor, the court lines and the hoop's stand. The lines are flat
   * strips of their regulation width lying on the floor.
   */
  public static draw(): THREE.Group {
    const group: THREE.Group = new THREE.Group();
    group.name = "half-court";

    // Maple floor, its top 1 mm under the players' soles at y = 0, wide
    // enough that the camera never sees its edge.
    const floor: THREE.Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.05, 40),
      new THREE.MeshStandardMaterial({ color: 0xc8955a, roughness: 0.55 }),
    );
    floor.name = "floor";
    floor.position.set(
      0,
      -0.026,
      (HalfCourt.END_LINE + HalfCourt.HALF_LINE) / 2,
    );
    group.add(floor);

    // The gym's walls: the far side wall 5 m beyond the left sideline and
    // the end wall 4 m behind the end line, 9 m high.
    const wall: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0x8a8f98,
      roughness: 0.9,
    });
    const side: THREE.Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 9, 40),
      wall,
    );
    side.name = "side-wall";
    side.position.set(
      -HalfCourt.HALF_WIDTH - 5,
      4.5,
      (HalfCourt.END_LINE + HalfCourt.HALF_LINE) / 2,
    );
    // The end wall starts at the side wall's inner face, so the two meet
    // without overlapping.
    const inner: number = -HalfCourt.HALF_WIDTH - 5 + 0.15;
    const end: THREE.Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(20 - inner, 9, 0.3),
      wall,
    );
    end.name = "end-wall";
    end.position.set((inner + 20) / 2, 4.5, HalfCourt.END_LINE - 4);
    group.add(side, end);

    const points: THREE.Vector3[] = [];
    function segment(a: [number, number], b: [number, number]): void {
      points.push(
        new THREE.Vector3(a[0], LINE_Y, a[1]),
        new THREE.Vector3(b[0], LINE_Y, b[1]),
      );
    }
    function arc(
      centre: [number, number],
      radius: number,
      from: number,
      to: number,
    ): void {
      const steps: number = 48;
      for (let i: number = 0; i < steps; ++i) {
        const a: number = from + ((to - from) * i) / steps;
        const b: number = from + ((to - from) * (i + 1)) / steps;
        segment(
          [centre[0] + radius * Math.sin(a), centre[1] + radius * Math.cos(a)],
          [centre[0] + radius * Math.sin(b), centre[1] + radius * Math.cos(b)],
        );
      }
    }
    const basket: IAutoMovieVector3 = HalfCourt.ring();
    // Boundary.
    segment(
      [-HalfCourt.HALF_WIDTH, HalfCourt.END_LINE],
      [HalfCourt.HALF_WIDTH, HalfCourt.END_LINE],
    );
    segment(
      [-HalfCourt.HALF_WIDTH, HalfCourt.END_LINE],
      [-HalfCourt.HALF_WIDTH, HalfCourt.HALF_LINE],
    );
    segment(
      [HalfCourt.HALF_WIDTH, HalfCourt.END_LINE],
      [HalfCourt.HALF_WIDTH, HalfCourt.HALF_LINE],
    );
    segment(
      [-HalfCourt.HALF_WIDTH, HalfCourt.HALF_LINE],
      [HalfCourt.HALF_WIDTH, HalfCourt.HALF_LINE],
    );
    // Restricted area: 4.9 m wide, 5.8 m from the end line to the
    // free-throw line, and the free-throw circle of 1.8 m radius.
    const lane: number = 4.9 / 2;
    const freeThrow: number = HalfCourt.END_LINE + 5.8;
    segment([-lane, HalfCourt.END_LINE], [-lane, freeThrow]);
    segment([lane, HalfCourt.END_LINE], [lane, freeThrow]);
    segment([-lane, freeThrow], [lane, freeThrow]);
    arc([0, freeThrow], 1.8, -Math.PI / 2, Math.PI / 2);
    // Three-point line: 6.75 m from the basket's centre, straight 0.9 m in
    // from the sidelines.
    const corner: number = HalfCourt.HALF_WIDTH - 0.9;
    const meet: number = Math.asin(corner / 6.75);
    const along: number = basket.z + 6.75 * Math.cos(meet);
    segment([-corner, HalfCourt.END_LINE], [-corner, along]);
    segment([corner, HalfCourt.END_LINE], [corner, along]);
    arc([basket.x, basket.z], 6.75, -meet, meet);
    // No-charge semicircle, 1.25 m.
    arc([basket.x, basket.z], 1.25, -Math.PI / 2, Math.PI / 2);
    // Each segment is a flat strip of the line's width. The strips draw over
    // the floor by a negative polygon offset, as three.js draws decals, so
    // the floor never shows through them at a grazing view.
    const strips: number[] = [];
    for (let i: number = 0; i < points.length; i += 2) {
      const a: THREE.Vector3 = points[i]!;
      const b: THREE.Vector3 = points[i + 1]!;
      const along: THREE.Vector3 = b.clone().sub(a).normalize();
      const side: THREE.Vector3 = new THREE.Vector3(
        -along.z,
        0,
        along.x,
      ).multiplyScalar(LINE_WIDTH / 2);
      const [a0, a1, b0, b1] = [
        a.clone().sub(side),
        a.clone().add(side),
        b.clone().sub(side),
        b.clone().add(side),
      ];
      for (const v of [a0, a1, b1, a0, b1, b0]) strips.push(v.x, v.y, v.z);
    }
    const geometry: THREE.BufferGeometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(strips, 3),
    );
    geometry.computeVertexNormals();
    const lines: THREE.Mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: 0xf4f1ea,
        roughness: 0.55,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -4,
      }),
    );
    lines.name = "court-lines";
    group.add(lines);

    // The stand: a padded post behind the end line and an arm to the board.
    const pad: THREE.MeshStandardMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f3d7a,
      roughness: 0.7,
    });
    const post: THREE.Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 2.9, 0.35),
      pad,
    );
    post.name = "stand-post";
    post.position.set(0, 1.45, HalfCourt.END_LINE - 1.0);
    // The arm runs from the post's front face to 10 mm short of the board's
    // back, so neither touches the other part.
    const thickness: number = HalfCourt.hoop().dimensions.thickness!;
    const from: number = HalfCourt.END_LINE - 1.0 + 0.175;
    const to: number = -thickness - 0.01;
    const arm: THREE.Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.2, to - from),
      new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.4 }),
    );
    arm.name = "stand-arm";
    arm.position.set(0, 2.8, (from + to) / 2);
    group.add(post, arm);
    return group;
  }
}

/*
 * Court lines lie 0.5 mm over the floor's top at y = -0.001, under the
 * players' soles at y = 0, and are 5 cm wide (FIBA Official Basketball Rules
 * 2024, Article 2.4.1).
 */
const LINE_Y: number = -0.0005;
const LINE_WIDTH: number = 0.05;

let built:
  | AutoMovieArchetype<
      AutoMovieArchetypeBasketballHoop.Affordance,
      AutoMovieArchetypeBasketballHoop.Dimension
    >
  | undefined;
