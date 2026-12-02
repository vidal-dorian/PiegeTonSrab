import type { LevelDefinition } from "../level";

/**
 * Le Sablier: a funnel read left to right, about 11 s on an empty map. Start high on a plateau
 * at the top left, go down into a wide basin at the bottom middle where every route meets,
 * then climb the right side to F high at the top right. The two side masses are hollow shells
 * (stepped roofs with a hall inside each), so the silhouette is an hourglass cut in half: solid
 * on both lower sides, open sky in the middle.
 * - Plateau (columns 0-12, row 4): S with its pad, then a 2-wide chute (9-10) right in front.
 * - Left slope, down, three lanes: drop into the chute and through the left hall (the sand
 *   falling through the neck) out of its door (19-20, rows 14-16) onto the basin floor; or hop
 *   the chute and go down the shell's two steps (13-16 and 17-20); or off the plateau onto the
 *   outer ledges over the basin (22-24 row 9, then 24-27 row 12).
 * - The basin (columns 21-42): a floor 22 cells wide with two 2-wide deadly pits (29-30 and
 *   39-40), a 2-high mound in the middle (32-34) and a slab on its right (36-38 row 12). Two
 *   tiers: the floor, and the ledge, mound and slab tops; open air above for traps.
 * - Right slope, up, three lanes: the shell's steps A (43-46), B (47-50), C (51-53), each one
 *   full jump higher, to the plateau's corner; the outer ledges (39-41 row 9, 44-47 row 6) from
 *   the slab to step C; or under step A into the right hall and up its ledges (59-62 row 14,
 *   52-55 row 12, 56-58 row 10, a nub at 56 row 7) and a 3-wide shaft (56-58) that comes out
 *   through the plateau beside the flag.
 * - Finish plateau (columns 54-63, row 4), open sky above, room for five arrivals.
 * No built-in objects. No pocket to fall into: every standing cell leads on to F.
 *
 * 5 players: every section has three lanes, the halls are long but sheltered alternatives to
 * the open slopes, and the basin is the one place everybody crosses, wide enough not to queue.
 * The two slopes are too far apart for placed objects to make a real shortcut: the highest
 * outer ledges (22-24 and 39-41, standing row 8) are 14 cells apart, so a bridge of two
 * platforms only skips the small dip onto the inner ledges, and the race line already stays
 * above the basin floor. Empty map: check-level 0 critical cells, shortest route
 * 76 cells. Stress test (5 players, 10 rounds, 5 seeds, medians): refusals 23 / 29 / 17 % at
 * rounds 8-10 (28 % pooled over every seed), critical cells 15.5 % at round 10, no lost object,
 * standing cells 124 -> 88 (71 %), route x1.53 at round 10 (seeds 1.21 to 1.58), graph build
 * median 244 ms, max 418 ms on a shared machine.
 */
export const level15: LevelDefinition = {
  name: "Le Sablier",
  rows: [
    "................................................................",
    "................................................................",
    "................................................................",
    "....S.......................................................F...",
    "#########..##.........................................##...#####",
    "#########..##.........................................##...#####",
    "#............#..............................####......##...#...#",
    "#............####..................................######..#...#",
    "#............####..................................#...........#",
    "#................#....###..............###.........#...........#",
    "#................####..........................####.....###....#",
    "#................####..........................#...............#",
    "#..................##...####........###........#....####.......#",
    "#..................##......................####................#",
    "#...............................###........................#####",
    "#...............................###............................#",
    "#....................########..########..##....................#",
    "#############################..########..#######################",
  ],
};
