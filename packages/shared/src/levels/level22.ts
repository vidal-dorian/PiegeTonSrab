import type { LevelDefinition } from "../level";

/**
 * La Fourmilière: an ant farm seen in cross-section, read from the top right down to the
 * bottom left, about 10 s on an empty map (shortest route 65 cells). Only the top four
 * rows are open sky; below the crust the map is earth dug with a network of 2-3 high
 * galleries, stair tunnels and shafts linking five chambers, with five ways in from the
 * surface. S stands on the grass beside the anthill, F in the queen's chamber at the bottom.
 * - The surface (rows 0-3): S on row 3 (column 57). The anthill is a thatch dome (43-50,
 *   rows 0-1) held over its crater (46-47): walk under the dome and hop or drop into the
 *   crater, or climb over the dome. Five entrances: E1 (61-62) right of the pad; the crater;
 *   twin holes (26-27 and 30-33, split by a strip of crust) over the western gallery and the nursery;
 *   E4 (13-16) over the midden.
 * - The east (columns 37-63), three lanes down:
 *   - E1 into the food store (52-62, rows 5-9: a food pile at 57-58, a ledge under E1 to
 *     climb back out), then down its 3-wide hole (54-56) into the fungus garden;
 *   - the crater shaft (46-47), a 12-row drop past the upper gallery into the fungus garden;
 *   - the upper gallery (33-51, rows 5-8, a root knot at 40-41) from the food store west
 *     across the crater gap to the nursery's chimney, where it drops into the nursery.
 *   The fungus garden (44-58, rows 11-15) has fungus hanging at 51-52 and a ledge under the
 *   food store hole (57-58); a slanted tunnel (37-44, rows 10-12) climbs from it to the
 *   nursery.
 * - The middle (columns 13-44), three levels:
 *   - the western gallery (19-30, rows 5-8, dipping at 21-24) and the midden (9-18, rows 5-8,
 *     a ledge beside E4), fed by the twin holes and E4;
 *   - the nursery (25-37, rows 9-12) under its chimney (30-37, rows 4-8), with a step (35-36)
 *     up to the upper gallery, the slanted tunnel to the fungus garden, a stair tunnel west
 *     (13-24, rows 10-13, one row down every four columns) and two holes (26-27, 33-34) down;
 *   - the deep gallery (13-43, rows 14-16 east of 30, rows 15-16 west of it) from the fungus
 *     garden to the queen's chamber, under the nursery holes (with a step under each, 28 and
 *     35) and the stair's own hole (16-17).
 * - The queen's chamber (1-12, rows 10-16), entered by three ways: the midden's 3-wide shaft
 *   (8-10) from above, the stair tunnel at rows 12-13 and the deep gallery at rows 15-16.
 *   F (column 5) stands on its floor with an egg pile at 10-11; the room is 7 high and 12
 *   wide, room for five arrivals around the finish zone.
 * No built-in objects. Most links climb both ways (stairs, 2-3 row steps, ledges under the
 * entrances), so a clogged tunnel cuts off little; every shaft lands in a chamber that leads
 * on to F, there is no pocket to fall into.
 *
 * 5 players: every section keeps three lanes (east: food store, crater, upper gallery; middle:
 * western gallery and midden, nursery and stair, deep gallery; west: shaft, stair, deep
 * gallery). Tunnels are where traps hurt most (a cannon down a straight gallery kills it), so
 * the galleries bend and the chambers give the room. Empty map: check-level 0 critical cells,
 * shortest route 65 cells. Stress test (5 players, 5 seeds, medians): refusals pooled over
 * rounds 8-10 31.8 %, over rounds 14-16 56.1 %; critical cells 16.0 % at round 10, 22.0 % at
 * round 16; no lost object in 10 rounds, 1 seed-round of 80 in 16; standing cells 184 -> 108
 * (59 %), route x1.58 at round 10; at least 21 free cells in the 7x7 box around F at round 16;
 * graph build median 144 ms, max 382 ms, worst end of placement 1.3 s (shared machine).
 * Standing cells vary a lot from seed to seed (44-78 % at round 10 over 10 seeds, median 55 %):
 * a seed that cuts the surface early loses its 48 standing cells. Likeness: below every target
 * (closest: solid 0.315 L'Usine and La Mine, floor 0.236 Le Château, shape 0.487 La Mine).
 */
export const level22: LevelDefinition = {
  name: "La Fourmilière",
  rows: [
    ".............................................####...............",
    "...........................................########.............",
    "................................................................",
    ".........................................................S......",
    "#############....#########..##....############..#############..#",
    "##########.........#######........########..........#..........#",
    "#########..##........####........######........................#",
    "#########....................................................###",
    "#########..........##....######.........##................#....#",
    "########...###############............########..####.....##...##",
    "##..........#########...................######..######...#######",
    "#............####..................##.......##.....##.....######",
    "#...................................####...........##.....######",
    "#....................#####..#####..#########.......#.....#######",
    "#............###..########..##.............................#####",
    "#..........................................................#####",
    "#....F....##................#......#........####################",
    "################################################################",
  ],
};
