import type { LevelDefinition } from "../level";

/**
 * La Fourmilière: an ant farm seen in cross-section, read from the top right down to the
 * bottom left, about 10 s on an empty map (shortest route 65 cells). Only the top four
 * rows are open sky; below the crust the map is earth dug with a network of 2-3 high
 * galleries, stair tunnels and shafts linking five chambers, with five ways in from the
 * surface. S stands on the grass beside the anthill, F in the queen's chamber at the bottom.
 * It is the fourth underground map after La Mine, Les Égouts and La Grotte (closest
 * silhouette: L'Usine and La Mine), told apart by its even web of tunnels and chambers.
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
 *   The fungus garden (44-58, rows 11-15, floor on row 15) has fungus hanging at 51-52 and a
 *   one-cell ledge at 57 (row 12) beside the food store hole; a slanted tunnel (37-44, rows
 *   10-12) climbs from it to the nursery.
 * - The middle (columns 13-44), three levels:
 *   - the western gallery (19-30, rows 5-8, dipping at 21-24) and the midden (9-18, rows 5-8,
 *     a ledge beside E4), fed by the twin holes and E4;
 *   - the nursery (25-37, rows 9-12) under its chimney (30-37, rows 4-8), with a step (35-36)
 *     up to the upper gallery, the slanted tunnel to the fungus garden, a stair tunnel west
 *     (13-24, rows 10-13, one row down every four columns) and two holes (26-27, 33-34) down;
 *   - the deep gallery (13-43) from the fungus garden to the queen's chamber: its floor runs on
 *     from the garden's floor (row 15, 2 high) to 35, steps down one row there (rows 14-16
 *     from 30 to 34, rows 15-16 west of 30), with a step under each nursery hole (28 and 35)
 *     and the stair's own hole (16-17) above.
 * - The queen's chamber (1-12, rows 10-16), entered by three ways: the midden's 3-wide shaft
 *   (8-10, rows 8-9) from above, the stair tunnel at rows 12-13 and the deep gallery at rows
 *   15-16. F (column 5) stands on its floor with an egg pile at 10-11; the room is 7 high and
 *   12 wide, room for five arrivals around the finish zone.
 * No built-in objects. Most links climb both ways (stairs, 2-3 row steps, ledges under the
 * entrances), so a clogged tunnel cuts off little; every shaft lands in a chamber that leads
 * on to F, there is no pocket to fall into on the empty map. One cannon down the food store
 * hole (column 54) cuts the garden's east end (55-58) off for the path check, 4-5 cells.
 *
 * 5 players: every section has three lanes (east: food store, crater, upper gallery; middle:
 * western gallery and midden, nursery and stair, deep gallery; west: shaft, stair, deep
 * gallery). Tunnels are where traps hurt most: a cannon down a straight gallery kills it, and
 * row 15 is one straight line from the garden's east wall to the queen's chamber, so a single
 * cannon on it (for example at 52 facing left) cuts the garden floor, the crater landing and
 * the deep gallery at once, leaving the upper gallery, the nursery, the stair and the shaft
 * (the route survives, it is not a lock). A bump at 44-46 on row 15 to break that line was
 * tried and dropped: it cost the stress test (standing cells 41 % at round 10 with it at 45,
 * critical cells 23.8 % with it at 46). Empty map: check-level 0 critical cells, shortest
 * route 65 cells. Stress test (5 players, 5 seeds, medians): refusals pooled over rounds 8-10
 * 34.8 %, over rounds 14-16 50.0 %; critical cells 18.8 % at round 10, 17.0 % at round 16; no
 * lost object in 10 rounds, 1 seed-round of 80 in 16; standing cells 184 -> 92 (50 %), route
 * x1.46 at round 10; at least 21 free cells in the 7x7 box around F at round 16; graph build
 * median 164 ms, max 407 ms, worst end of placement 1.1 s (shared machine). Standing cells
 * vary a lot from seed to seed (36-78 % at round 10 over 10 seeds, median 48 %, so the
 * 5-seed median sits right on the 50 % target): a seed that cuts the surface near S early
 * loses its 48 standing cells, E1 alone keeping the route. Likeness: below every target
 * (closest: solid 0.330 L'Usine, floor 0.203 L'Usine, shape 0.487 L'Usine, 0.481 La Mine).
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
    "########...........##....######.........##................#....#",
    "########...###############............########..####.....##...##",
    "##..........#########...................######..######...#######",
    "#............####..................##.......##.....##.....######",
    "#...................................####...........##.....######",
    "#....................#####..#####..#########.......#.....#######",
    "#............###..########..##.............................#####",
    "#..........................................................#####",
    "#....F....##................#......#############################",
    "################################################################",
  ],
};
