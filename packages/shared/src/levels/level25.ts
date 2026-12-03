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
 *   - further out, the outer climb: rocks and a stump by the edge wall, 2-row steps (left
 *     columns 2-7, rows 9-16; right 57-62, rows 11-16) up to the limb tip (left 8-12 row 8,
 *     right 54-57 row 9). On the left the last hop is 1 row, from the rock 6-7 row 9. On the
 *     right it is 2 rows, from the rock 60-62 row 11, whose top is roofed by the leaf mass;
 *     that mass's lower row only covers 60-63, so the gap 58-59 has full headroom, and a jump
 *     from the rock's last cell or just after running off it lands (a window of about 0.3 s;
 *     an earlier jump bonks under the leaves). Each hop works with a plain run and jump; a
 *     missed one drops back one step.
 * - Back in along the low limb, stepping down to the trunk (left 16-20 row 9 and 21-27 row 10;
 *   right 43-51 row 9 and 36-42 row 10). Then up, three ways:
 *   - the hollow trunk: a knot-hole door on each side (28-30 and 33-35, rows 8-9, 2 high) into
 *     a 2-wide chimney (31-32, rows 3-9) climbed by wall jumps, out at the top between the
 *     forks (row 3). It also links the two sides at mid height;
 *   - on the right, a rope ladder of two planks (38-39 row 8, 36-37 row 6) in the slot between
 *     the trunk and the treehouse limb, straight onto that limb;
 *   - on the left, the crown: leaf clumps (3-6 rows 5-6, 10-13 rows 3-4, 16-19 rows 1-2, 23-26
 *     rows 2-3) lead to the left fork. The first one sits exactly a full jump (3 rows) above
 *     the limb tip, so a plain jump peaks level with its top and falls back: getting on takes
 *     one wall jump off its right face; the next clumps are plain jumps. A beehive (built-in
 *     saw at 17, row 3) hangs under the clump 16-19, where nobody stands or takes off: in a
 *     sweep of plain jumps around the crown, the limb tip and limb 16-20 it touched no one.
 *   The jump from the left limb tip to limb 16-20 (gap 13-15) wants a take-off from the tip's
 *   last cell: an earlier jump falls short onto the ladder, or down the limb's face and, if
 *   the player keeps holding right, into creek 17-19.
 *   On the right the treehouse limb (39-46, row 4) and the deck (47-63, row 5) make a closed
 *   roof (they touch only at a corner), so the right lane cannot go up before it has come back
 *   to the trunk; the right pocket under the deck (58-63) is closed by a leaf mass (58-63 row 6,
 *   60-63 row 7).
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
 * Empty map: check-level reachable, 191 standing cells, 0 critical cells, spawn pad OK; the
 * chimney alone (every other way up filled in) still leads to the top. Stress test (5 players,
 * 5 seeds, 16 rounds, medians; the 10-round figures are its first 10 rounds):
 * 10 rounds: refusals pooled over rounds 8-10 25 %, critical cells 14.2 % at round 10, no lost
 * object, standing cells 191 -> 117 (61 %), route x1.46 at round 10 (seeds 1.23 to 1.63).
 * 16 rounds: refusals pooled over rounds 14-16 45 %, critical cells 20.0 % at round 16, no
 * lost object in 80 seed-rounds, the finish reachable in every seed-round, at least 35 free
 * cells in the 7x7 box around F. Graph build median 171 ms, max 391 ms, worst end of placement
 * 0.9 s (on a machine shared with other agents). The route figure counts each reach-graph move
 * by its endpoints, so a spring bounce through the sky can read as a shortcut (one review got
 * x0.71 with three chosen objects while the real path was longer): check a low route figure
 * with --dump. Likeness: below every target (closest: solid 0.296 Le Labyrinthe, floor 0.180
 * Le Sablier, shape 0.495 L'Usine).
 */
export const level25: LevelDefinition = {
  name: "L'Arbre",
  rows: [
    "................................................................",
    "................####............................###......=======",
    "##..............####...####...............................#.....",
    "##........####...*.....#######....##......................#.....",
    "..........####..............###..###...########.......F.........",
    "...####.....................###..###...........#################",
    "...####.....................###..###==....................######",
    "............................###..###........................####",
    "........#####.........................==........................",
    "......##........##V##......................##V######..####......",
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
