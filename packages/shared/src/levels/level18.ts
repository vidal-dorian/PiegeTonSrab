import type { LevelDefinition } from "../level";

/**
 * La Spirale: a narrow tower (44 wide) climbed in a spiral, from S at the bottom left to F on
 * the summit at the top right, about 9-11 s on an empty map (shortest route 62 cells).
 * Four stacked levels, six rows apart (more than a jump, so the spiral cannot be skipped):
 * floor 1 read left to right, up at the right end, floor 2 right to left, up at the left end,
 * floor 3 left to right, then the summit. Floors 2 and 3 are broken slabs, not a ceiling
 * band: each has a hole near its turn and a step or a gap at its ends, with open sky over
 * floor 3.
 * - Floor 1 (ground, row 16): S under the left landing (a 6-row hall, a stone at 8-10 to
 *   run under or over), then the hall under floor 2 (5 rows high) with a stone (17-18) and a
 *   wooden plank (23-24) one row up: walk under them or hop along their tops (two lanes).
 * - Right turn, the atrium (columns 27-43, rows 6-16, under the summit): pop up through the
 *   hole in floor 2 from the plank (23-24), jump from the ledge (28-29), take the built-in
 *   spring (34) onto the plank perches (31-32 and 36-38), or wall-jump the 2-wide chimney
 *   against the right edge behind the pillar (41). The summit block and floor 3 cap it, so
 *   nothing built in the atrium reaches higher than floor 2.
 * - Floor 2 (row 10, columns 15-26) read right to left, 5 rows high, a stone (21-22) to hop
 *   on or walk under, then a one-row step up at column 14 onto the left landing.
 * - Left turn, the landing (columns 0-17, rows 0-9): the ledge (9-11) to the corner of
 *   floor 3, the built-in spring (12) that throws you past that corner, or the ledge under
 *   floor 3's hole (16-17) to pop straight up through it. The landing's slab covers the
 *   start, so nobody climbs this turn from floor 1.
 * - Floor 3 (row 4, columns 15-33) read left to right under open sky: the floor itself, or
 *   the upper lane of three wooden beams (row 2), with a drop over a 3-cell gap onto the summit.
 * - Summit (columns 34-43): one step up from floor 3 or a drop across the gap from the last beam; F at 40
 *   with open sky above and room for five arrivals.
 * Built-in objects: two springs and six plank or beam pieces (map platforms). No hazards.
 *
 * 5 players: the halls are 5 or 6 rows high so one trap is jumped or walked under, every
 * stone and plank splits a hall into an upper and a lower lane, and each turn has three or
 * four ways up spread over its width. The holes near the turns only let placed objects save
 * a few cells, and the ground has no pit, so a fall never kills.
 * Stress test (5 players, 10 rounds, 5 seeds, medians): empty map 0.2 % critical cells;
 * refusals 29.6 % pooled over rounds 8-10; at round 10 17.4 % critical cells, no lost object
 * in any seed-round, standing cells 79 of 128 (62 %), route x1.32; graph build about 210 ms
 * median. Likeness: below every target against the other maps.
 */
export const level18: LevelDefinition = {
  name: "La Spirale",
  rows: [
    "............................................",
    "............................................",
    "..................===..===..===.............",
    "........................................F...",
    "..................................##########",
    "...............#..##########################",
    "............................................",
    "..###....###....##..........................",
    ".....................##..................#..",
    "............T............................#..",
    "###############..........................#..",
    "..............#########..##....==........#..",
    "....................................===..#..",
    "........###..............................#..",
    ".................##....==...##..............",
    "............................................",
    "...S..............................T.........",
    "############################################",
  ],
};
