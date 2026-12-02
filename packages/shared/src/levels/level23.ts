import type { LevelDefinition } from "../level";

/**
 * Le Paquebot: an ocean liner seen in cross-section, a hairpin. S is deep in the hold at the
 * bottom left, F on the roof of the bridge at the top left, right above it. Run right through
 * the inside of the hull, climb out at the stern, come back left along the top deck and the
 * deckhouse roofs, about 12 s on an empty map (shortest route 83 cells).
 * The hull (rows 7-17) and the deck band are closed from the bow to column 41: the main deck
 * is a 2-thick band (rows 7-8), the bow end is solid (the forepeak, columns 0-11 above the
 * inner floor), so nothing players place can make a way up anywhere but at the stern.
 * - Inside, two lanes from S to the stern (columns 7-50): the hold (rows 13-16, 4 high,
 *   standing row 16) and the upper inner deck (rows 9-11, 3 high, standing row 11), split by
 *   the inner floor (row 12) and linked by:
 *   - the forward hatch (14-17), a stair of two planks (15 row 13, 17 row 15), right after
 *     the start;
 *   - the cargo hatch (21-23) with a plank (22 row 14); crates on the hold floor (20, 24-25,
 *     two high at 25), a bulkhead under the deck (19 row 9);
 *   - the engine room (26-38), two decks tall: the inner floor gives way to three catwalks
 *     (26-27, 32-33, 38 on row 12) over two boilers (29-30 and 35-36, 2 high) on the hold floor,
 *     steam pipes hanging from the deck (30 and 35 row 9);
 *   - the stern hall (39-50): a hatch (41-43) with a plank below it (40 row 14).
 * - The stern, three ways up through the deck band:
 *   - the aft stairwell: a floating step (43 row 10) under a hole in the band (42-44), then a
 *     notch in the band (45 row 7) and the deck;
 *   - the spring shaft (47-48): two springs at the end of the hold (row 15) throw players up
 *     through the inner floor and the band, past the upper deck;
 *   - the stern rail: out of the upper deck through the stern door (51-53, rows 10-11) onto a
 *     balcony over the sea (54-56 row 12), then two rungs (56-58 row 9, 54-55 row 6) up to the
 *     poop (51-53, rows 5-6). Missing a rung means the sea: the open cells under and behind
 *     the stern (from column 50 on the bottom rows) fall out of the map.
 * - The top deck, back left, two lanes (columns 4-50): the deck (standing row 6), open aft and
 *   forward, covered (rows 4-6, 3 high) under the two deckhouses (12-21 and 27-39); and the
 *   deckhouse roofs (standing row 2) with the three funnels to hop (16-17, 29-30, 36-37, two
 *   high) and the gap between the deckhouses (22-26). Links between the lanes: the aft
 *   lifeboat (41-42 row 5), a skylight in the aft roof (32-33) over a step (34-35 row 5), the
 *   gap with its lifeboat (23-25 row 5) and the mainmast's vine (24 row 0, rope down to row 4),
 *   and a hatch in the forward roof (13) over a step (14 row 5).
 * - The bridge (columns 5-11): F stands on its roof (row 1), open sky above, room for five
 *   arrivals. Three ways up: one step up from the forward roof, the bridge ladder (a plank at
 *   11 row 4 under a hole at 11 row 2) from the covered deck, or the forecastle (columns 0-3,
 *   standing row 3) at the bow, three up from the deck, with the foremast's vine (4 row 0)
 *   hanging beside it.
 * Built-in objects: the two shaft springs, the propeller (a saw at 52 row 16, under the stern
 * in the sea, it only meets players who already fell), two vines (foremast, mainmast) and
 * planks (stairs, catwalks, lifeboats, balcony, rungs). Nothing near S or F.
 *
 * 5 players: two lanes inside, three ways up at the stern, two lanes on top with four links
 * between them, three ways onto the bridge. The empty sky over the stern and the sea soak up
 * part of the placements. Stress test (5 players, 5 seeds, medians): empty map 0 critical
 * cells (check-level), route 83 cells. 10 rounds: refusals pooled over rounds 8-10 32 % (seeds
 * 14 to 47 %), critical cells 17.5 % at round 10, no lost object, standing cells 158 -> 124
 * (78 %), route x1.55 at round 10 (seeds 1.22 to 1.67). 16 rounds: refusals pooled over rounds
 * 14-16 40 %, critical cells 21.5 % at round 16, no lost object in 80 seed-rounds, at least 24
 * free cells of the 7x7 box around F inside the map at round 16. Graph build median 159 ms,
 * max 478 ms (machine shared with four other stress runs). Likeness: below every target
 * (closest: shape 0.498 Le Damier, floor 0.315 L'Usine, solid 0.299 La Cascade).
 */
export const level23: LevelDefinition = {
  name: "Le Paquebot",
  rows: [
    ".###V...........##......V....##.....##..........................",
    ".#......F.......##...........##.....##..........................",
    ".#...######.....................................................",
    ".#..........#.########.....#####..######........................",
    "####.......=....................................................",
    "####..........=........===........==.....==........###..........",
    "####...............................................###==........",
    "##########################################....#..#####..........",
    "##########################################...##..#####..........",
    "############.......#..........#....#...............###..===.....",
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
