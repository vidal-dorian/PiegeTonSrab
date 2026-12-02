import type { LevelDefinition } from "../level";

/**
 * La Cascade: a downhill map, read left to right and top to bottom, about 10-12 s on an
 * empty map. S stands on a summit terrace high on the left (row 4, a solid cliff under it);
 * F stands on a low bank at the bottom right (row 14), with open sky above it. Between them
 * the river falls in steps, in three lanes laid on parallel diagonals, so 5 runners spread out:
 * - High terraces: slabs that step down to the right, each with a one-cell rim (the weir) at
 *   its right end, and two rocks that stick up (columns 22-25 and 41-43) as short climbs.
 *   In the middle the lane crosses the top of the waterfall shaft on its two wall tops.
 * - Low ledges: about five rows lower, staggered under the terraces (each ledge sits under
 *   a gap or with 4 free rows of headroom, except the first: the high slab over 14-16 leaves
 *   it 2 rows, so leave it with a low hop), with two rocks of their own to climb (25-27 and
 *   41-44). The waterfall walls cut this lane: there you climb to the high lane or drop.
 * - The waterfall shaft (columns 30-32, walls at 29 and 33, rows 6-12): drop down it into the
 *   basin, or wall-jump up it. A spring on the basin floor under it (the geyser) throws a
 *   fallen runner back up into the shaft, the basin's way back to the upper lanes.
 * - The basin (bottom, row 16): the floor that catches every fall, from the cliff foot to the
 *   bank. It is the slow lane: rocks to climb (2, 3 and 2 high), a 2-wide outflow pit to hop
 *   (columns 44-45, the only place a fall kills), then a 2-high step up to the bank. A step at
 *   the cliff foot (7-8) leads back up to the low ledges, so no part of it is a dead end.
 * There is no free fall from the start area to the finish: every drop lands on a lower ledge
 * or in the basin, still far from F.
 * One built-in object (the geyser spring), no built-in hazards.
 *
 * Stress test (5 players, 10 rounds, 5 seeds, medians): empty map 0 % critical cells, route
 * 70 cells in 7 moves; refusals 23 % pooled over rounds 8-10; at round 10 about 17 % critical
 * cells, no lost object in any seed-round, standing cells 100 of 122 (82 %), route x1.49;
 * graph build about 230 ms median. Likeness: below every target against the other maps.
 */
export const level11: LevelDefinition = {
  name: "La Cascade",
  rows: [
    "................................................................",
    "................................................................",
    "................................................................",
    "................................................................",
    "...S............................................................",
    "############..........####......................................",
    "#######............#.........#...#.......###....................",
    "#######.......######.........#...#....#.........................",
    "#######......................#...######...........#.............",
    "#######......................#...#...........######.............",
    "#######.........#........###.#...#..............................",
    "#######.....#####............#...#.......####.......###.........",
    "#######............#####.....#...#..............................",
    "#########..........................#####........................",
    "#########................##...................#####........F....",
    "#########........##......##.............#..............#########",
    "#########........##......##....T........#..............#########",
    "############################################..##################",
  ],
};
