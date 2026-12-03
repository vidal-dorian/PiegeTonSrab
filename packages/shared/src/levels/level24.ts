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
 * - The right half (37-54), two graph lanes and a bonus:
 *   - high (bonus, vines and timing only): a trapeze (vine 52) over the 4-cell gap off the
 *     board, then the tightrope, a row of planks with 1-cell gaps (46-50 and 36-40, row 7),
 *     broken by a 5-cell gap (41-45) with a second trapeze (vine 43) over it. A built-in
 *     cannon on the king pole (33, row 4) fires right along row 4, over the tightrope and
 *     through the top of both ropes, up to the edge of the start zone: walk and hop low, or
 *     swing low; a full jump off the board or over the 5-cell gap meets the ball unless it
 *     is timed. The reach check counts the whole line of fire as deadly and ignores ropes,
 *     so it only knows the tightrope's right half (46-50), reached from the bleachers; the
 *     jump off the board and the left half (36-40) are never needed by a graph route, and
 *     the path guard does not protect them (a block under vine 43's anchor, at (43,4),
 *     takes its rope away). The tightrope ends over the right spotlight;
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
 *     four planks zig-zagging 2 rows apart (2-3 row 15, 0-1 row 13, 2-3 row 11 just off
 *     the lower board's end, a single plank at 0 row 9), each one an ordinary jump above
 *     the last (no wall jump needed), coming out on the F board's left end, so F has a way
 *     in from each side.
 * - F stands on the left trapeze board (3-12, row 7) under the canvas eave, with 4 rows of
 *   room above it and arrivals from the right (bleachers, trapeze) and the left (ladder).
 *   Each way in is narrow: the right one is the window over the board's end (13, rows 5-6),
 *   the left one the gap over the board's left end (2-3, rows 5-6). Two saws close either
 *   one, and the path guard then keeps the other open.
 * Built-in objects: one cannon (on the king pole, far from S and F), two springs in the
 * ring, three vines (trapezes, never needed: the reach check ignores ropes, every graph
 * route works without them), and the planks of the boards, tightrope, spotlights, lower
 * board and ladder.
 *
 * Measured (5 players, 5 seeds, medians; 16-round run with 1 worker on a shared machine):
 * check-level reachable, spawn pad OK, 0 critical cells of 864 (0.0 %); route 64 cells.
 * Refusals pooled over rounds 8-10 23.1 % (seeds 6-35 %), over rounds 14-16 48.3 % (seeds
 * 33-58 %); critical cells 15.1 % at round 10, 17.9 % at round 16; no lost object in any of
 * the 80 seed-rounds; standing cells 131 -> 87 (66 %) at round 10, 55 % at round 16; route
 * x1.56 at round 10 (seeds 1.25-1.84) and at round 16; at least 33 free cells in the 7x7 box
 * around F at round 16; graph build median 106 ms, max 244 ms, worst end of placement 1045 ms.
 * Likeness: below every target (closest: solid 0.274 Le Chantier, floor 0.300 L'Usine,
 * shape 0.501 La Grotte).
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
    "=...............###............##...............................",
    "...............................##..................###..........",
    "..==..................###.......................###.............",
    ".....=============...........................###................",
    "==.........................====..====.....###...................",
    ".......................................###......................",
    "..==...........##..............................##...............",
    "...............##..............................##...............",
    "####################T################T##########################",
  ],
};
