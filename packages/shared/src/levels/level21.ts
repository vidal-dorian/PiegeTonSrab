import type { LevelDefinition } from "../level";

/**
 * Le Flipper: a pinball table seen from the side. The race follows the ball's way round the
 * table, an upside-down U: S in the launch lane at the bottom right, up the lane, right to
 * left across the arched top of the playfield, then down the left side to F beside the left
 * flipper at the bottom left. The bottom middle is the drain, open to the bottom edge
 * (deadly), so nobody walks from S to F; about 11 s on an empty map (shortest route
 * 77 cells). Columns and rows are 0-based; S is at (58,16), F at (4,15).
 * - The launch lane (columns 54-63, rows 3-16), closed on its left by the lane wall (52-53,
 *   rows 7-17), so there is no low way out: the only exit is over the top of the wall. The
 *   5-seat pad (56-60) stands on the lane floor (54-61, row 17). A divider post (58-59,
 *   rows 6-12) splits the climb in two 4-wide shafts:
 *   - the ledge column (54-57): four ledges 2 rows apart, alternating between the lane wall
 *     and the post, (54-55, row 15), (56-57, row 13), (54-55, row 11), (56-57, row 9), then
 *     onto the top of the lane wall (standing row 6) or the top of the post (standing row 5).
 *     Each step is a plain jump (hold the direction, jump, keep jump held), no wall jump;
 *     checked with the real CharacterController from the edge of each ledge;
 *   - the plunger shaft (60-63): two springs in the floor (62-63, row 17) throw a player onto
 *     a second pair of springs (60-61, row 11), which throw them up beside the top of the post
 *     (standing row 5) and the rounded cabinet corner above (56-63, rows 0-2). The plunger
 *     is outside the start zone (columns 55-61), so one saw at (62,15) can close it; the
 *     ledge column then remains, still climbed with plain jumps.
 * - The top of the playfield (columns 8-51, rows 1-11), two lanes from right to left:
 *   - the orbit, on top of the arched rail: seven 1-thick segments, one row apart, rising from
 *     (45-49, row 8) to the peak (27-31, row 5) and falling to (10-12, row 8), with 2-wide
 *     gaps between them (columns 13-14, 19-20, 25-26, 32-33, 37-38, 43-44);
 *   - under the rail, the bumper lane: from the right slingshot (48-51, row 12, under the
 *     lane exit) across five bumpers 3 to 4 cells apart: (42-44, row 11), (36-38, row 10),
 *     (31-32, row 10), (24-26, row 10), (19-20, row 11), to the left slingshot. Three bumpers
 *     are pop bumpers with a spring in the middle (43, 37 and 25), each under a gap in the
 *     rail: hop over it, or let it throw you up through the gap onto the orbit.
 *   The open sky above the rail and the drain below the bumpers leave room for traps. Row 9
 *   is open from column 8 to 51, so one cannon at either end of it (range 40) sweeps the
 *   whole bumper lane; the orbit above stays open. The bumpers sit right under the rail, so
 *   a standing jump from one bumper to the next hits its head; run up and jump at the edge.
 * - The left side, three ways down to F: off the rail's left end into the outlane (0-5, the
 *   far side of the outlane guide post at 6-7, rows 9-12) straight down to the flag; into the
 *   inlane (8-12) onto the flipper; or down the left slingshot (a stair-step block, 13-14
 *   row 11 to 13-16 row 13) onto the left flipper and up it. The left flipper is a slanted
 *   bat of planks from its mount (9-11, rows 15-17) down to its tip over the drain:
 *   (9-11, row 14), (12-14, row 15), (15-17, row 16).
 * - F stands at the bottom of the outlane on the floor (0-11, row 16), open up to the cabinet
 *   corner (0-6, rows 0-2): players arrive from above and from the flipper on the right.
 * - The drain: columns 18-41 between the flipper tips, empty from the bumpers down to the
 *   bottom edge. The right flipper (45-47 row 14, 42-44 row 15) and the right outlane (48-51,
 *   rows 14-17) frame it on the right; they are off the route (a player who drops there
 *   climbs back up the right slingshot).
 * Built-in objects: seven springs (the plunger pair, the second stage, the three pop
 * bumpers) and fifteen planks (both flippers). No hazard. No pocket to fall into: every
 * standing cell reachable from S leads on to F.
 *
 * 5 players: two climbs out of the lane, two lanes across the top that swap through the rail
 * gaps and the pop bumpers (until a cannon sweeps row 9), three ways down to F. The drain is
 * 24 cells wide, so a bridge of placed objects across it from the right flipper saves
 * little: it still starts at the top of the launch lane.
 * Measured: check-level 0 critical cells of 922 (0.0 %), 92 standing cells; compare-levels
 * max solid 0.202 (Le Grand Huit), floor 0.163 (Le Labyrinthe), shape 0.398 (La Tour),
 * below every target. Stress test (5 players, 5 seeds, medians, one 16-round run):
 * 10 rounds: refusals 28.6 % pooled over rounds 8-10 (seeds 9-30 %), critical cells 10.9 %
 * at round 10 (8.3-20.2), no lost object, standing cells 92 -> 70 (76 %, seeds 57-85 %),
 * route x1.21 at round 10 (1.13-1.44). 16 rounds: refusals 36.2 % pooled over rounds 14-16
 * (28.6-48.3), critical cells 15.1 % at round 16 (12.0-25.7), 1 lost object in the 80
 * seed-rounds (round 11), the finish reachable in every seed-round, 20 to 23 free cells in
 * the 7x7 box around F at round 16. Graph build median 95 ms, max 202 ms, worst end of
 * placement 632 ms (shared machine).
 */
export const level21: LevelDefinition = {
  name: "Le Flipper",
  rows: [
    "#######.................................................########",
    "####........................................................####",
    "##............................................................##",
    "................................................................",
    "................................................................",
    "...........................#####................................",
    ".....................####.........###.....................##....",
    "...............####....................####.........##....##....",
    "..........###................................#####..##....##....",
    "......##............................................##..####....",
    "......##................#T#....##...#T#.............##....##....",
    "......##.....##....##.....................#T#.......####..##TT..",
    "......##.....###................................######....##....",
    ".............####................................#####..##......",
    ".........===.................................===....##..........",
    "....F....###===...........................===.......####........",
    "############...===..................................##....S.....",
    "############........................................##########TT",
  ],
};
