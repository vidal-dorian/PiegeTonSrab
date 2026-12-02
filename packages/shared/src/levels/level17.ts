import type { LevelDefinition } from "../level";

/**
 * Les Égouts: a cross-section under a street. The street runs along the top (solid rows 2-3,
 * with bins and bollards as one-cell bumps at x 7, 20-21, 25, 39, 44-45 and 58); below it the
 * sewer is drawn as round chambers and oval pipes carved in the ground. S is on the floor of
 * the domed collector in the bottom middle, F is in a small inspection vault under the middle
 * of the street, right above the collector but walled off from it. So the race forks at the
 * start: out of the collector to the west or to the east, up that side's pipes to a manhole,
 * then along the street back to the middle and down one of the two vault openings to F. Both
 * forks are near the same length (66 route cells by the west, 68 by the east).
 *
 * - Collector (x 20-44, rows 7-16): a dome 10 rows tall. Two weir blocks sit just outside the
 *   start zone ((27-28, 14) and (36-37, 14)), four inlet ledges hang higher up ((23-24, 13),
 *   (40-41, 13), (26-28, 10), (36-38, 10)), and silt humps on the floor (x 23-24 and 40-42)
 *   cut long cannon lines. Players climb its curved ends or the ledges to the high links.
 * - West, two ways out of the collector: the low pipe (rows 13-16, x 9-22), crossed by the
 *   outflow (x 15-17 on the bottom row, a 3-wide pit out of the map and the only built-in
 *   death), into the round west chamber (x 1-9, rows 10-16); or the high link (rows 7-10,
 *   x 14-22) into the high pipe under the street (x 4-16, rows 4-8). Up from there: the west
 *   chimney (x 1-3, from row 15 straight up through manhole M0, a wall-jump climb, also open
 *   into the high pipe at x 4), or the drain (x 6-8, rows 9-10, reached from a rubble block at
 *   (3-4, 14)) into the high pipe and out through manhole M1 (x 9-10, with a step at (7-8, 7)).
 * - East, two ways out of the collector: the low culvert (rows 14-16, x 43-51, three rows, a
 *   walk) or the high link (rows 7-10, x 42-50), both into the round cistern (x 49-61,
 *   rows 5-16) past a pillar (x 45-48, rows 11-13). In the cistern, three pipe stubs
 *   ((50-52, 12), (57-59, 11), (53-54, 7)), its curved walls and a spring on the floor at
 *   (55, 16) (it throws players up to the high link or the right stub) lead to manhole M2
 *   (x 55-56) or to the east chimney (x 59-61, rows 2-6, manhole M3).
 * - Street: every manhole lands on it; the two vault openings (x 28-29 and 35-36, row 2) drop
 *   into the vault (rows 3-4, x 28-36) with F at (32, 4). The vault roof (x 30-34) keeps the
 *   street continuous, so the west and east streets stay joined over F.
 * Every section has at least two ways forward (each side: two ways out of the collector and
 * two manholes; the west drain, the chimney's side opening into the high pipe and the spring
 * are extra), and nothing leads into a pocket: every reachable standing cell can still reach F.
 *
 * Measured (check-level): reachable, 160 standing cells, 688 free cells, critical cells 0.0 %,
 * spawn pad OK. Stress test, 5 players, 5 seeds: 10 rounds: refusals 23.1 % pooled over
 * rounds 8-10, critical cells 17.9 % at round 10, no lost object, standing cells at round 10
 * 61 % of round 0, route x1.36, graph build median 216 ms; 16 rounds: refusals 57.7 % pooled
 * over rounds 14-16, critical cells 21 % at round 16, no seed-round with a lost object, the
 * finish always reachable, 20 to 22 free cells in the 7x7 box around F at round 16.
 */
export const level17: LevelDefinition = {
  name: "Les Égouts",
  rows: [
    "................................................................",
    ".......#............##...#.............#....##............#.....",
    "#...#####..#################..#####..##################..##...##",
    "#...#####..#################.........##################..##...##",
    "#...####......##############....F....##################..##...##",
    "#................####################################.....#...##",
    "#................##################################...........##",
    "#......##.............########.....########..........##......###",
    "#...##.................##...............##...................###",
    "#...##...#####................................................##",
    "#........######...........###.......###.......................##",
    "#........###########.........................####........###..##",
    "#........###########.........................####.###.........##",
    "#......................##...............##...####.............##",
    "#..##......................##.......##.......................###",
    "#...........................................................####",
    "###.....#..............##.......S.......###.........#..T..######",
    "###############...##############################################",
  ],
};
