import type { LevelDefinition } from "../level";

/**
 * L'Archipel: no ground at all, a field of floating islands over the void, read left to right,
 * about 10-11 s on the empty map (shortest route 73 cells). Falling out of the bottom kills,
 * so every missed jump is a death and every push off an edge counts.
 * - Start on a wide 3-row island at mid height on the left; F on a 9-wide island on the right,
 *   one row higher, with open sky above it.
 * - Between them, five sections of islands 3 to 7 cells wide and 1 to 3 thick, blobs tapering
 *   underneath, with gaps of 1 to 4 cells. Two braided lanes:
 *   the high lane alternates high islands (H, standing rows 4-5) with mid islands (M, standing
 *   rows 7-8) one gap apart, so each hop is a 2-3 cell drop or climb; the low lane (L, standing
 *   rows 11 and 13) runs underneath, staggered so that every low island has 4 free rows above it.
 *   Every low island links to the next one, and most also link up or down to the high lane, so
 *   each section has at least two genuinely different ways forward and the lanes can be swapped
 *   when one is trapped.
 * - Built-in objects, all helps: a spring on the left end of the second low island (back up to
 *   the mid island above, otherwise out of reach), a spring on the left end of the third low
 *   island (up to the high lane, for whoever is stuck on the low lane), and one vine over
 *   the open sky between H2 and H3 (a swing straight from H2 to H3 over M2 that
 *   skips the mid island; also grabbable from that mid island). The low lane reaches F through a
 *   small stepping island under the last high island.
 * - No built-in hazard: the void is the hazard. Nothing near S or F.
 * Measured: check-level 0 % critical cells on the empty map. Stress test, 5 players, 10 rounds,
 * 5 seeds: refusals pooled over rounds 8-10 32 % (seeds 21 to 40 %), critical cells 14.7 % at
 * round 10, no lost object, standing cells 79 -> 62 (78 %), route x1.25 at round 10 (73 -> 91
 * cells), graph build median 160 ms. The open space around the islands keeps detours short.
 */
export const level13: LevelDefinition = {
  name: "L'Archipel",
  rows: [
    "................................................................",
    "................................................................",
    "......................................V.........................",
    "................................................................",
    "................................................................",
    ".............###..............................######............",
    "...........#####............######............######............",
    "...........#####............######.............####........F....",
    "...S.................................#######...........#########",
    "########...........#######...............###...........#########",
    "########...............###...............................######.",
    ".######....................T.......................###..........",
    ".........######............######...........######.###..........",
    ".........######..T.........######...........######..............",
    "..........####...######......###...#####.....####...............",
    ".................######............#####........................",
    "..................####..............###.........................",
    "................................................................",
  ],
};
