import type { LevelDefinition } from "../level";

/**
 * Le Volcan: one massive volcano in the middle of the map, read left to right, from S at its
 * left foot to F on a basalt shelf at its right foot, about 9-11 s on an empty map. The peak
 * (columns 15-48) rises almost to the top of the map over a low slot (the lava tunnel); the only ways past it
 * are over it, through its middle or under it, and each of the three lanes reaches F alone.
 * - Left foot: flat ground from the spawn, then a 2-wide vent pit (9-10) with a spring at its
 *   bottom. Jump over the vent to stay on the ground, or drop onto the spring: it throws you
 *   onto the tunnel's lintel (a spare way up, no faster). The other way up is the floating rock (12-13) and
 *   the tunnel's lintel (15-16). Falling into the vent beside the spring is a one-hop exit.
 * - Over the top (summit lane): from the left terrace (17-22, gallery level), the lip ledge
 *   over the gallery mouth and two cone steps up to the crater rim (row 3). The crater is a
 *   4-wide, 3-deep pit (30-33) with a built-in saw on its floor: jump it from rim to rim;
 *   whoever falls in short can climb out on either side. Down the right flank by its steps
 *   onto the right terrace, or off a floating ledge (45-47, row 5) straight over the exit shaft.
 * - Through the middle (gallery lane): a 3-high gallery under the crater (23-40, rows 7-9),
 *   level with both terraces, so it is the middle lane in length too.
 * - Under it (lava tunnel): a 3-high lava tube through the base that sags under the crater
 *   (ground level, one lower, two lower in the magma chamber, then back up), with three 2-wide
 *   lava holes in its floor (23-24, 31-32, 39-40) that drop out of the map. It ends in a 2-wide
 *   exit shaft (49-50) with a step, up to the basalt pillar.
 * - Right foot: every lane meets on the basalt pillar (51-53) or above it, then crosses a
 *   2-wide lava crack (54-55) onto the finish shelf, low or from a basalt ledge over the crack
 *   (52-54, row 8). The shelf (56-63) is 8 wide with open sky above it, room for 5 arrivals
 *   and for traps around F; the void under it keeps the right of the map light.
 * Built-in objects: the spring in the vent and the saw in the crater, neither near S or F.
 *
 * At 5 players: the tunnel is the shortest line; the gallery climbs 5 rows and the summit 12,
 * so as traps fill the tunnel the race moves up the mountain lane by lane, and no placed
 * platform or spring can beat the tunnel's straight line (no shortcut). Empty map: 0 critical cells
 * of 815, shortest route 64 cells (9 hops). Stress test (5 players, 10 rounds, 5 seeds, median):
 * refusals pooled over rounds 8-10 33 % (seeds 19-68 %), critical cells 12.8 % at round 10,
 * no lost object, standing cells 116 -> 74 (64 %), route x1.34 at round 10 (seeds 1.22-1.41),
 * graph build median 162 ms, max 322 ms (shared machine).
 */
export const level12: LevelDefinition = {
  name: "Le Volcan",
  rows: [
    "................................................................",
    "................................................................",
    "................................................................",
    "...........................###....###...........................",
    ".........................#####....#####.........................",
    ".........................#####.*..#####......###................",
    ".......................##################.......................",
    "....................##..........................................",
    "....................................................###.........",
    "................................................................",
    ".................##############################.................",
    "...............##################################...........F...",
    "............##......########################.......###..########",
    "...........................##########..............###..########",
    "...S..............................................####..........",
    "#########..#########........................##########..........",
    "#########T.############..##..........##..#############..........",
    "#######################..######..######..#############..........",
  ],
};
