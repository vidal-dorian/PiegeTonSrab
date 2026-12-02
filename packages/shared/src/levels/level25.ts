import type { LevelDefinition } from "../level";

/**
 * L'Arbre: one giant tree filling the map, climbed from its roots to a treehouse in its crown,
 * about 10 s on an empty map (shortest route 70 cells). S stands at the bottom middle, at the
 * foot of the trunk between its roots; F is on the treehouse deck at the top right, with open
 * sky above it. The trunk (columns 28-35, rows 3-11) is closed underneath and the low limbs
 * roof the ground on both sides, so the straight line up is blocked: every route runs out
 * along the ground under a low limb, climbs onto it, comes back in along it to the trunk, and
 * only then goes up. The climb zig-zags out and back on one side or the other.
 * - The roots (columns 21-42, row 16, with a root knuckle to hop at 21-22 and 41-42, row 15):
 *   S and its pad sit in the hollow under the trunk (rows 12-15, 4 high), open on both sides.
 * - Out along the ground, left or right, under the low limbs (rows 8-10): a spring there
 *   bounces into the bark. Each side has a 3-wide creek that falls out of the map (17-19 left,
 *   44-46 right), with a vine hanging over it from the limb (built-in V at 18 and 45, row 9).
 * - Onto the low limb, two ways on each side:
 *   - a rope ladder of three planks (left 12-15, right 52-55, rows 11-15) up through a gap in
 *     the limb (left 13-15, right 52-53);
 *   - further out, the outer climb: rocks and a stump by the edge wall, 2-cell steps (left
 *     columns 2-7, rows 9-16; right 57-62, rows 11-16) up to the limb tip (left 8-12 row 8,
 *     right 54-57 row 9).
 * - Back in along the low limb, stepping down to the trunk (left 16-20 row 9 and 21-27 row 10;
 *   right 43-51 row 9 and 36-42 row 10). Then up, three ways:
 *   - the hollow trunk: a knot-hole door on each side (28-30 and 33-35, rows 8-9, 2 high) into
 *     a 2-wide chimney (31-32, rows 3-9) climbed by wall jumps, out at the top between the
 *     forks (row 3). It also links the two sides at mid height;
 *   - on the right, a rope ladder of two planks (38-39 row 8, 36-37 row 6) in the slot between
 *     the trunk and the treehouse limb, straight onto that limb;
 *   - on the left, the crown: from the limb tip, leaf clumps step up (3-6 rows 5-6, 10-13 rows
 *     3-4, 16-19 rows 1-2, 23-26 rows 2-3) to the left fork. A beehive (built-in saw at 11,
 *     row 5) hangs under the clump 10-13: don't jump straight up from the limb tip below it.
 *   On the right the treehouse limb (39-46, row 4) and the deck (47-63, row 5) make a closed
 *   roof (they touch only at a corner), so the right lane cannot go up before it has come back
 *   to the trunk; the right pocket under the deck (58-63) is closed by a leaf mass (rows 6-7).
 * - The top: from the trunk top across the forks (27-29 and 34-35, row 3) onto the treehouse
 *   limb, one step down onto the deck, F at column 54. Above the clumps the open sky is a high
 *   lane. The deck has a small cabin at its right end (roof planks 57-63 row 1, a post at 58,
 *   a doorway you can walk into) and a clump at 48-50 row 1; the deck around F is open, room
 *   for five arrivals.
 * The left side is the longer one (F is on the right), so both halves get used: the right
 * lane is shorter but enclosed (ground under the limb, limb under the treehouse roof), the
 * left lane is longer and open (the crown). No pocket to fall into: every standing cell leads
 * on to F. Built-in objects: 23 planks (three rope ladders and the cabin roof), 2 vines, 1 saw
 * (the beehive, far from S and F).
 *
 * Empty map: check-level reachable, 0 critical cells, spawn pad OK; the chimney alone (every
 * other way up filled in) still leads to the top. Stress test (5 players, 5 seeds, medians):
 * 10 rounds: refusals pooled over rounds 8-10 31 %, critical cells 15.0 % at round 10, no lost
 * object, standing cells 191 -> 124 (65 %), route x1.20 at round 10 (seeds 1.20 to 1.97).
 * 16 rounds: refusals pooled over rounds 14-16 49 %, critical cells 15.1 % at round 16, no
 * lost object in 80 seed-rounds, the finish reachable in every seed-round, at least 33 free
 * cells in the 7x7 box around F. Graph build median 233 ms, max 411 ms, worst end of placement
 * 1.3 s (on a machine shared by five agents, where Le Château measured 1.2-1.4x its documented
 * times). Likeness: below every target (closest: solid 0.295 Le Labyrinthe, floor 0.180
 * Le Sablier, shape 0.500 L'Usine).
 */
export const level25: LevelDefinition = {
  name: "L'Arbre",
  rows: [
    "................................................................",
    "................####............................###......=======",
    "##..............####...####...............................#.....",
    "##........####.........#######....##......................#.....",
    "..........####..............###..###...########.......F.........",
    "...####....*................###..###...........#################",
    "...####.....................###..###==....................######",
    "............................###..###......................######",
    "........#####.........................==........................",
    ".....##.........##V##......................##V######..####......",
    ".....................######################.....................",
    "..###.......==............############..............==......###.",
    "................................................................",
    "......##......==......................................==.##.....",
    "................................................................",
    "..###.......==.......##........S.........##.........==......###.",
    "..###................######################.................###.",
    "#################...########################...#################",
  ],
};
