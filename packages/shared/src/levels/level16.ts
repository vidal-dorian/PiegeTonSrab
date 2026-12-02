import type { LevelDefinition } from "../level";

/**
 * Le Damier: a checkerboard of small solid blocks hanging over the void, read left to right,
 * from S on a raised start block at the bottom left to F at mid height on the right, about
 * 11-14 s (shortest route 75 cells on the empty map).
 * - The board: four tiers of 2-high blocks, tops on rows 13, 10, 7 and 4 (call them A, B, C,
 *   D from the bottom), plus floor pieces on rows 16-17. Every other tier is shifted by half
 *   a step, so each block sits over a gap of the tier below and under a gap of the tier
 *   above: every block top has 4 rows of headroom, and every rise between tiers is 3.
 * - A middle tier cannot be run along (the block of the tier above caps each gap at one
 *   row), so the board is crossed on diagonals: up onto the next tier's block, down onto the
 *   one below, or straight through a gap. Dozens of crossing diagonals: one trap closes one
 *   step, never a lane, and five players spread over the whole board.
 * - Two patterns, so the board stays readable but not uniform: the left half (columns 8-37)
 *   is 3x2 blocks on a 6-cell step; the right half (38-56) is 2x2 blocks on a 5-cell step,
 *   tighter and quicker to cross, but with smaller landings.
 * - Tier D is open to the sky: the fast lane over the top, with 3-cell hops, cut by a 9-cell
 *   hole (columns 26-34) under the vine. Swing across, or drop into the board and climb back.
 * - Bottom: floor pieces under the gaps of tier A catch whoever falls through the board
 *   (jump straight back up onto A). Under each A block is a covered pit: walking off a floor
 *   piece sideways drops you out of the map, the board's one built-in danger.
 * - Start block (columns 0-7, top row 12): three ways out, step down onto the first A block,
 *   jump up to the first B block, or drop to the floor and climb from there.
 * - Finish: F on a 5-wide block (columns 56-60) on the B level, climbed onto from A, dropped
 *   onto from C and D (the last B block is cut off by a capped gap), no ceiling and void
 *   below: room for five players and traps around F.
 * One built-in object: the vine over the hole in tier D. None near S or F.
 * Stress test (5 players, 10 rounds, 5 seeds): refusals pooled over rounds 8-10 26.8 %
 * (median of seeds), critical cells 16 % at round 10 (0 % on the empty map), no lost object,
 * standing cells 97 of 127 at round 10 (76 %), route x1.37 at round 10.
 */
export const level16: LevelDefinition = {
  name: "Le Damier",
  rows: [
    "..............................V.................................",
    "................................................................",
    "................................................................",
    "................................................................",
    "...........###...###...###.........###...##...##...##...........",
    "...........###...###...###.........###...##...##...##...........",
    "................................................................",
    "........###...###...###...###...###...##...##...##...##.........",
    "........###...###...###...###...###...##...##...##...##.........",
    "..........................................................F.....",
    "...........###...###...###...###...###...##...##...##...#####...",
    "...S.......###...###...###...###...###...##...##...##...#####...",
    "########........................................................",
    "###########...###...###...###...###...##...##...##...##.........",
    "###########...###...###...###...###...##...##...##...##.........",
    "########........................................................",
    "##############...###...###...###...###..###..###..###..##.......",
    "##############...###...###...###...###..###..###..###..##.......",
  ],
};
