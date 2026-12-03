import type { LevelDefinition } from "../level";

/**
 * Le Paquebot: an ocean liner seen in cross-section, a hairpin. S is deep in the hold at the
 * bottom left, F on the roof of the bridge at the top left, right above it. Run right through
 * the inside of the hull, climb out at the stern, come back left along the top deck and the
 * deckhouse roofs, about 12 s on an empty map (shortest route 79 cells).
 * The hull (rows 7-17) and the deck band are closed from the bow to column 41: the main deck
 * is a 2-thick band (rows 7-8), the bow end is solid (the forepeak, columns 0-11 above the
 * inner floor), so nothing players place can make a way up anywhere but at the stern.
 * - Inside, two lanes from S to the stern (columns 7-50): the hold (rows 13-16, 4 high,
 *   standing row 16) and the upper inner deck (rows 9-11, 3 high, standing row 11), split by
 *   the inner floor (row 12). The upper deck's 4-wide gaps (the forward hatch 14-17 and the
 *   two engine room gaps 28-31 and 34-37) are hopped with a short hop from the edge (a full
 *   jump bonks the 3-high ceiling); a miss only drops into the hold. The lanes are linked by:
 *   - the forward hatch (14-17), a stair of two planks (15 row 13, 17 row 15), right after
 *     the start;
 *   - the cargo hatch (21-23) with a plank (22 row 14); crates on the hold floor (20, 24-25,
 *     two high at 25), a bulkhead under the deck (19 row 9);
 *   - the engine room (26-38), two decks tall: the inner floor gives way to three catwalks
 *     (26-27, 32-33, 38 on row 12) over two boilers (29-30 and 35-36, 2 high) on the hold floor;
 *   - the stern hall (39-50): a hatch (41-43) with a plank below it (40 row 14).
 * - The stern, three ways up through the deck band:
 *   - the aft stairwell: a floating step (43 row 10) under a hole in the band (42-44), then a
 *     notch in the band (45 row 7) and the deck;
 *   - the spring shaft (47-48), in two moves: two springs at the end of the hold (row 15)
 *     throw players up through the inner floor onto the upper deck beside the shaft (44 or
 *     49-51 row 11); from there the shaft through the band is climbed by wall jumps to the deck;
 *   - the stern rail: out of the upper deck through the stern door (51-53, rows 10-11) onto a
 *     balcony over the sea (54-56 row 12), then two rungs (56-58 row 9, 54-55 row 6) up to the
 *     poop (51-53, rows 5-6). Missing a rung means the sea: the open cells under and behind
 *     the stern (from column 50 on the bottom rows) fall out of the map.
 * - The top deck, back left, two lanes (columns 4-50): the deck (standing row 6), open aft and
 *   forward, covered (rows 4-6, 3 high) under the two deckhouses (12-21 and 27-39); and the
 *   deckhouse roofs (standing row 2) with the three funnels to hop (16-17, 29-30, 36-37, two
 *   high). The roofs are two pieces: the gap between the deckhouses (22-26) is 5 wide with the
 *   mainmast's anchor (24 row 0) over it, so it is not hopped; the roof lane drops onto the gap
 *   lifeboat (23-25 row 5) and climbs out 2 up on the other side. The mainmast's rope (24,
 *   rows 1-4) hangs over that lifeboat, so a jump out of the gap can grab it (hold down to pass
 *   it). Links between the lanes: the aft lifeboat (41-42 row 5), a skylight in the aft roof
 *   (32-33) over a step (34-35 row 5), the gap lifeboat, and a hatch in the forward roof (13)
 *   over a step (14 row 5).
 * - The bridge (columns 5-10): F stands on its roof (the slab 5-8 on row 2, F at 8 row 1),
 *   open sky above; arrivals finish on touching F. Three ways up: one step up and left from the
 *   forward roof (12 row 2); the bridge ladder from the covered deck, two planks (10 row 5,
 *   then 9 row 4) under a 2-wide hatch (9-10 row 2) that lies inside the finish zone, so
 *   nothing can be placed in it, and roof runners can also drop onto the ladder from the roof
 *   edge at 12; or the forecastle (columns 0-3, standing row 3) at the bow, three up from the
 *   deck, with the foremast's vine (4 row 0) hanging beside it. A saw in the air between the
 *   roof and the bridge (column 11, rows 0-1, just outside the finish zone) hurts the roof
 *   step but leaves the ladder: no second saw near the bridge then cuts the path.
 * Built-in objects: the two shaft springs, the propeller (a saw at 52 row 16, under the stern
 * in the sea, it only meets players who already fell), two vines (foremast, mainmast) and
 * planks (stairs, catwalks, lifeboats, balcony, rungs, bridge ladder). Nothing near S or F.
 *
 * 5 players: two lanes inside, three ways up at the stern, two lanes on top with four links
 * between them, three ways onto the bridge. The empty sky over the stern and the sea soak up
 * part of the placements. Known weak spot: the covered deck (row 6, columns 4-45) and row 4,
 * which most deck-to-roof links cross, are straight lines, so one cannon along either sweeps a
 * whole top lane (along row 4, most links too) and the guard then treats the top section as
 * one lane; players can still time the balls. Stress test (5 players, 5 seeds, medians):
 * empty map 0 critical cells (check-level), 157 standing cells, route 79 cells. 10 rounds:
 * refusals pooled over rounds 8-10 35 % (seeds 21 to 46 %), critical cells 21.5 % at round
 * 10, no lost object, standing cells 157 -> 111 (71 %), route x1.56 at round 10 (seeds 1.25
 * to 1.86). 16 rounds: refusals pooled over rounds 14-16 56.5 % (seeds 40 to 61 %), critical
 * cells 23.4 % at round 16, objects lost in 2 of 80 seed-rounds (rounds 14 and 15), at least
 * 21 free cells (median 25) of the 7x7 box around F inside the map at round 16. Graph build
 * median 155 ms, max 416 ms (machine shared with other stress runs). Likeness: below every
 * target (closest: shape 0.498 Le Damier, floor 0.316 L'Usine, solid 0.303 La Cascade). A
 * family likeness with L'Usine: both start at the bottom left in a hall under a holed band
 * with a second hall stacked above; the hairpin and the ship outline set them apart.
 */
export const level23: LevelDefinition = {
  name: "Le Paquebot",
  rows: [
    ".###V...........##......V....##.....##..........................",
    ".#......F.......##...........##.....##..........................",
    ".#...####.......................................................",
    ".#..........#.########.....#####..######........................",
    "####.....=......................................................",
    "####......=...=........===........==.....==........###..........",
    "####...............................................###==........",
    "##########################################....#..#####..........",
    "##########################################...##..#####..........",
    "############.......#...............................###..===.....",
    "############...............................#....................",
    "############....................................................",
    "##############....###...##==....==....=##...###..#####===.......",
    "#######........=..................................####..........",
    ".######...............=.................=.........###...........",
    "..#####..........=.......#...##....##..........TT.##............",
    "....###...S.........#...##...##....##..........##.#.*...........",
    ".....#############################################..............",
  ],
};
