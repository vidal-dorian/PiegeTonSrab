import type { LevelDefinition } from "../level";

/**
 * Le Chantier: a building site under an open sky, read left to right, from S on the low
 * ground at the bottom left to F on the top lift of the right-hand scaffold, about 11 s.
 * The look is a lattice of lines, not blocks: girders (lifts) one cell thick held by posts
 * one cell wide. Each storey is 3 cells high. Posts are staggered from one storey to the next,
 * so a post never closes a level for long: pass it over the lift above or under the lift below,
 * through 3-wide gaps left of every post (climb by jumping through the gap and wall-jumping off
 * the girder end or the post).
 * - Left scaffold (columns 0-26) on raised ground (rows 15-17): lifts at rows 11, 7 and 3.
 *   The ground-storey post at column 14 sends the start up at once: the shaft at 11-13 (post on
 *   its right), or a jump onto the end of the row 11 lift from the start area. The shafts at
 *   11-13 and 19-21 run up to the top lift (row 3, open sky).
 * - The crane pit (columns 27-35): the site floor two cells lower, nothing above it but the
 *   crane boom on row 0. Three ways across: the floor; the row 11 lift that sticks out over the
 *   pit as a cantilever (reached by dropping from above) and lands on the right scaffold's
 *   lowest lift; and the hook, a built-in vine hanging from the boom at column 31, swung from
 *   the end of the left top lift (stand row 2) to the right top lift (row 5). The vine only
 *   adds a route: without it, the top-left lift is a 10-cell gap away, so you drop and climb.
 * - Right scaffold (columns 36-63): lifts at rows 13, 9 and 5 over the low site floor, posts at
 *   44 (ground and second storey) and 52 (first storey), aligned 3-wide gaps at 41-43, 49-51
 *   and 57-59 (58-60 on the top lift) that make climbing shafts; the girder ends and the end
 *   post at column 36 are a wall to climb out of the pit.
 * - Finish: F on the top lift at column 56, three free rows above it under the boom, reached
 *   along the top lift from the left or up the shaft at 58-60 on its right. The boom rests on
 *   a short mast (column 63, rows 1-4) standing on the top lift.
 * One built-in object: the hook vine. None near S or F.
 * Stress test (5 players, 10 rounds, 5 seeds, medians): route 75 cells / 9 moves on the empty
 * map, x1.11 at round 10; refusals pooled over rounds 8-10 21 % (27 % over all seeds); critical
 * cells 0.0 % empty, 15 % at round 10; standing cells 170 -> 102 (60 %); no lost object.
 */
export const level19: LevelDefinition = {
  name: "Le Chantier",
  rows: [
    "..............................#V################################",
    "...............................................................#",
    "...............................................................#",
    "###########...#####...#####....................................#",
    "..............#...........#.............................F......#",
    "..............#...........#.........#####...#####...######...###",
    "..............#...........#.........#.......#...................",
    "#####...###...#####...#####.........#.......#...................",
    "......................#.............#.......#...................",
    "......................#.............#####...#####...#####...####",
    "......................#.............................#...........",
    "........###...#####...###########...................#...........",
    "..............#.....................................#...........",
    "..............#.....................#####...#####...#####...####",
    "...S..........#.............................#...................",
    "###########################.................#...................",
    "###########################.................#...................",
    "################################################################",
  ],
};
