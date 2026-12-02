import type { LevelDefinition } from "../level";

/**
 * Le Cirque: inside a circus big top, read right to left, from S on the right trapeze board
 * high under the canvas to F on the left trapeze board at the same height, about 9-10 s on
 * an empty map (shortest route 64 cells). The tent is a thin outline, not a mass: a stepped
 * canvas roof (rows 0-3, sealed from wall to wall, nothing above it can be reached), the
 * king pole hanging from the peak, the two side walls as poles. The king pole (31-32, rows
 * 1-10) is the map's rule: nothing passes above its foot, so every lane dips to row 11 or
 * lower in the middle. That keeps the route long although S and F are level, and no bridge
 * of placed platforms can beat it (the straight line under the pole is 62 cells).
 * - The right trapeze board (55-60, row 7) hangs by the right pole (63, rows 3-8). Ways off:
 *   left onto the trapeze or the tightrope (high), down the bleachers (middle), or right,
 *   down the drop between the board and the pole to the ground (low).
 * - The right half (37-54), three lanes:
 *   - high: a trapeze (vine 52) over the 4-cell gap off the board, then the tightrope, a
 *     row of planks with 1-cell gaps (46-50 and 36-40, row 7), broken by a 5-cell gap
 *     (41-45) with a second trapeze (vine 43) over it. A built-in cannon on the king pole
 *     (33, row 4) fires right along row 4, over the tightrope and through the top of both
 *     ropes, up to the edge of the start zone: walk and hop low, or swing low; a full jump
 *     over the 5-cell gap meets the ball. The tightrope ends over the right spotlight;
 *   - middle: the right bleachers, a diagonal of 3-wide seats (51-53 row 10 down to 39-41
 *     row 14), the top seat 3 rows under the board;
 *   - low: the ground under the bleachers, over the ring curb (47-48, 2 high) into the ring.
 * - The middle: two spotlight rigs (27-30 and 33-36, row 13) flank the king pole's foot with
 *   a 2-cell hop under it; under them the sawdust ring (17-46) between its curbs, open from
 *   row 11 to the floor, with two trampolines (built-in springs, 20 and 37) that throw ring
 *   runners back up to the spotlights, the bleachers or the left boards.
 * - The left half (0-26), three ways up to F:
 *   - the left bleachers: seat A (22-24, row 11), seat B (16-18, row 9), then the F board's
 *     end (12). A trapeze (vine 26) above the left spotlight is a swing from seat A;
 *   - the lower board (5-17, row 12) under the F board, to the rope ladder;
 *   - the ground, past the left curb (15-16) to the rope ladder on the left tent wall:
 *     three planks (1-2, rows 15, 12 and 9) in a 3-wide shaft that comes out on the F
 *     board's left end, so F has a way in from each side.
 * - F stands on the left trapeze board (3-12, row 7) under the canvas eave, with 4 rows of
 *   room above it and arrivals from the right (bleachers, trapeze) and the left (ladder).
 * Built-in objects: one cannon (on the king pole, far from S and F), two springs in the
 * ring, three vines (trapezes, never needed: the reach check ignores ropes, every graph
 * route works without them), and the planks of the boards, tightrope, spotlights, lower
 * board and ladder.
 *
 * Measured (5 players, 5 seeds, medians; 16-round run with 1 worker on a shared machine):
 * check-level reachable, spawn pad OK, 0 critical cells of 865 (0.0 %); route 64 cells.
 * Refusals pooled over rounds 8-10 28.6 % (seeds 14-39 %), over rounds 14-16 37.5 % (seeds
 * 35-58 %); critical cells 15.0 % at round 10, 19.9 % at round 16; no lost object in any of
 * the 80 seed-rounds; standing cells 130 -> 96 (74 %) at round 10, 57 % at round 16; route
 * x1.53 at round 10 (seeds 1.31-1.97) and at round 16; at least 20 free cells in the 7x7 box
 * around F at round 16; graph build median 138 ms, max 323 ms, worst end of placement 952 ms.
 * Likeness: below every target (closest: solid 0.271 Le Chantier, floor 0.306 L'Usine,
 * shape 0.499 La Grotte).
 */
export const level24: LevelDefinition = {
  name: "Le Cirque",
  rows: [
    ".......................##################.......................",
    ".............##########........##........##########.............",
    "....#########..................##..................#############",
    "#####.....................V....##..........V........V..........#",
    "...............................##>.............................#",
    "...............................##..............................#",
    "......F........................##.........................S....#",
    "...##########..................##...==.==.....==.==....======..#",
    "...............................##..............................#",
    ".==.............###............##...............................",
    "...............................##..................###..........",
    "......................###.......................###.............",
    ".==..=============...........................###................",
    "...........................====..====.....###...................",
    ".......................................###......................",
    ".==............##..............................##...............",
    "...............##..............................##...............",
    "####################T################T##########################",
  ],
};
