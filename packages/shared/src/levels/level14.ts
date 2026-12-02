import type { LevelDefinition } from "../level";

/**
 * La Mine: a cross-section of a coal mine under a hill. S is at the coal face, deep in the
 * rock at the bottom right; F is at the pithead, in the yard at the top left. The race climbs
 * out of the mine through slanted galleries that branch and meet again, a wall-jump chimney
 * and a spring lift. 415 of the 1152 cells are rock (36 %, more than any of the ten original
 * maps). Columns and rows below are 0-based; S is at (55,16), F at (6,3).
 * - The surface: rows 0-2 are open sky over the whole width, apart from the spoil heaps; the rock starts on row 3. Spoil
 *   heaps sit on it (row 2 at 29-35, 38-40 and 53-56, row 1 at 54-55). The rock top is cut by
 *   the stair mouth (0-2) and the hollow around F (3-9), the shaft (11-14), the adit portal
 *   (20-24), the outcrop where veins B and W come out (41-51) and the chimney (59-61).
 * - The coal face (columns 47-61, rows 11-16, 6 high, 5-seat pad at 53-57). Two ways out: west
 *   into the stope through a 5-high opening (rows 12-16, under a 1-cell lip at (46,11)), and
 *   east up the chimney (59-61, rows 3-11), climbed with wall jumps (open on its left into
 *   vein W at rows 6-9; below row 10 the climb uses the right wall and the slab edge at 57-58).
 * - Vein W leaves the chimney at row 9 (standing on (58,10)) and climbs up-left in 1-cell
 *   steps to the outcrop. A slanted slab of rock lies between W and vein B: from 44-46 on
 *   row 5 to 45-58 on row 10.
 * - The stope (about columns 32-46, rows 9-16) is where veins A, B and D meet. Their carvings
 *   overlap there, so it is one tall chamber. Two timber stages (platforms at 43-44 on row 13
 *   and 39-40 on row 10) lead from its floor to its top, where vein B goes up-right to the
 *   outcrop on the surface and vein A goes west. Without the stages nothing climbs out of
 *   the stope. West of its floor lies a stepped rubble heap (row 16 at 32-40, row 15 at
 *   33-35, row 14 at 35); the way to the haulage goes over it.
 * - Vein A, upper part (columns 24-42, rows 4-8): runs roughly level westwards (a small bump at 24-28) under a 1-2 row skin
 *   of rock (the hill top at 25-40, standing on row 2), then climbs the inclined portal (row 4
 *   at 21-28, row 3 at 20-24) up into the yard.
 * - The haulage (rows 13-16, 4 high, columns 11-31): from the rubble heap west to the foot of
 *   the shaft. From there three ways lead up: the lift (shaft 11-14, rows 3-16; the springs
 *   at (12,17) and (13,17) are its cage and throw a player 7 cells up, wall jumps do the
 *   rest); the stair raise (3 high, 1-cell steps up-left from (10,16) to its mouth at 0-2,
 *   rows 3-8, right beside F); and the crosscut (3 high, from the shaft at rows 9-11 up-right
 *   to vein A at column 25).
 * - The yard: F stands in a hollow one row below the surface (3-9 on row 3). Players arrive
 *   from the surface strip (15-19), the portal, the shaft and the stair mouth. The F zone and
 *   open sky leave 22 to 25 free cells in the 7x7 box around F at round 16.
 * Routes: four ways climb out of the coal face area: the stope and vein A, the stope and vein
 * B, the chimney (or W) and the surface, and the haulage with its lift, stair or crosscut.
 * The surface, the portal, the shaft and the stair raise all end in the yard, so it is fed
 * from four sides. Shortest route on the empty map: 64 cells, 9 moves, about 10 s.
 * Built-in objects: the two lift springs and the four timber-stage platforms. No hazard.
 *
 * Measured (5 players, 5 seeds, medians): check-level 0 critical cells of 688 (0.0 %);
 * compare-levels max solid 0.313 (La Cascade), floor 0.242 (Le Sablier), shape 0.448 (Le
 * Damier), below every target. 10 rounds: refusals 31.8 % pooled over rounds 8-10 (seeds
 * 11.8-42.3), critical cells 18.5 % at round 10 (12.1-23.8), no lost object, standing cells
 * 141 -> 79 at round 10 (ratio 0.56, seeds 0.43-0.78), route x1.41 (1.19-1.66). 16 rounds:
 * refusals 47.4 % pooled over rounds 14-16 (38.8-57.1), critical cells 21.5 % at round 16
 * (10.4-29.0), no lost object in the 80 seed-rounds, the finish reachable in every
 * seed-round. Graph build median 150-210 ms, max about 350-430 ms (shared machine).
 * What failed while tuning: horizontal drifts stacked over each other (they read as
 * L'Usine); versions with 46-48 % rock (23-26 % critical cells at round 10); a yard floor
 * below the surface strip (players there cannot jump into the open sky and the yard clogged
 * in late rounds); raises starting 4-6 rows above the chamber floor (they cannot be climbed).
 */
export const level14: LevelDefinition = {
  name: "La Mine",
  rows: [
    "................................................................",
    "......................................................##........",
    ".............................#######..###............####.......",
    "......F...#....#####.....################...........#######...##",
    "...########....######........####..#####...............####...##",
    "...########....#######......................###..........##...##",
    "....#######....#######.....................######.............##",
    ".....######....####.......................##########..........##",
    "......#####....##.......#####..............############.......##",
    "####...####...........#############.........#############.....##",
    "#####...###........##############......==....##############...##",
    "######..###......###############..............#...............##",
    "#######..##....################...............................##",
    "########..#................................==.................##",
    "########...........................#..........................##",
    "#########........................###..........................##",
    "##########......................#########..............S......##",
    "############TT##################################################",
  ],
};
