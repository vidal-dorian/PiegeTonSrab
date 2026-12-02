import type { LevelDefinition } from "../level";

/**
 * La Mine: a mine under a flat plain, read left to right and top to bottom, from S at the
 * pit head on the surface (top left, open sky above the pad) to F in a big chamber at the
 * bottom right, under a hill. About 10 s on an empty map (shortest route 67 cells, 6 hops).
 * The idea is the inverse of the other maps: a block of rock with the galleries carved into
 * it (433 of 1152 cells are rock, 38 %, the most of any map; see the note at the end).
 * Columns and rows below are 0-based; S is at (4,2), F at (57,16).
 * - The plain (stand on row 2, open sky): five pit shafts through a 2-row crust and three
 *   spoil heaps (a 1-high one at 11, 2-high ones at 24-25 and 37-38). Shaft A (7-9), C
 *   (19-21), D (32-33) and E (41-42) drop into the upper drift; shaft B (13-15) is the deep
 *   one, straight down to the lower drift. The plain is a lane of its own: run along it and
 *   drop in late through E, or go underground at once.
 * - The upper drift (rows 5-8, 4 high, columns 7-43). Its floor is pierced by five holes:
 *   B (13-15), chimney 1 (18-19), winze 1 (24-27), chimney 2 (31-32), winze 2 (38-41). None is
 *   wider than 4, and there are 4 rows of headroom, so the drift is a real lane: run it from
 *   7 to 43 hopping the holes, or drop into any of them. It opens into the chamber at 44.
 * - The rock band (rows 9-11, 3 thick) between the drifts, cut by the five holes above. Each
 *   hole is a straight 3-row shaft. B, both chimneys and winze 1 are two-way (climb with a
 *   wall jump; the floating rubble steps at (20,14) and (29,14) and the humps give the
 *   take-off); winze 2 is a one-way drop.
 * - The lower drift (rows 12-16, 5 high, columns 12-43): two rubble humps on its floor (1 high
 *   at 16-17, 2 high at 22-23), then a sill (33-34, 1 high) and the flooded sump (35-36): a
 *   2-wide hole in the floor that drops out of the map, the one built-in hazard. It lies under
 *   a solid stretch of the band, not under a hole: a drop from chimney 2 lands against the
 *   sill, a drop from winze 2 lands right of it, and a runner hops sill and sump in one jump.
 * - The chamber (columns 44-62, rows 5-16): the plain (through E), both drifts open into it.
 *   A timber landing (planks at 45-47, row 12) under the upper drift's mouth breaks the drop;
 *   the roof steps down to the right under the hill. F stands on the chamber floor with open
 *   air above and on both sides: room for five arrivals and for traps.
 * Built-in objects: the three timber planks. No saw, spikes or cannon.
 *
 * At 5 players there are three lanes over most of the map (plain, upper drift, lower drift),
 * two left of shaft B (plain and upper drift) and two in the chamber (the drop from the
 * upper drift and the lower drift floor); the links between the drifts are mostly two-way,
 * so a trap in one drift is passed in another. Stress test (5 players, 10 rounds, 5 seeds,
 * medians): empty map 0 % critical cells; refusals 23 % pooled over rounds 8-10 (seeds
 * 19-29 %), critical cells 15 % at round 10 (seeds 14-26 %), no lost object, standing cells
 * 118 -> 82 at round 10 (seeds 54-100), route x1.27 at round 10 (seeds 1.21-2.04), graph
 * build median about 180 ms. Two seeds end above 22 % critical cells and one above x1.7.
 * Solid rock: versions with more than half the cells solid (3-high drifts, a mountain over
 * the whole mine instead of the plain, a smaller chamber) all failed the critical cell
 * target (22-28 % at round 10): with so few free cells, every long gallery turns critical as
 * soon as the other one fills. The open plain, the 4- and 5-high drifts and the big chamber
 * are what keep it under 22 %.
 */
export const level14: LevelDefinition = {
  name: "La Mine",
  rows: [
    ".......................................................#########",
    "........................##...........##...........##############",
    "....S......#............##...........##.....####################",
    "#######...###...###...##########..#######..#####################",
    "#######...###...###...##########..#######..#####################",
    "#######.................................................########",
    "#######.................................................########",
    "#######.....................................................####",
    "#######.....................................................####",
    "#############...##..####....###..#####....##...................#",
    "#############...##..####....###..#####....##...................#",
    "#############...##..####....###..#####....##...................#",
    "############.................................===...............#",
    "############...................................................#",
    "############........#........#.................................#",
    "############..........##.......................................#",
    "############....##....##.........##......................F.....#",
    "###################################..###########################",
  ],
};
