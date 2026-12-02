import type { LevelDefinition } from "../level";

/**
 * Le Château: a castle seen from the side, read left to right, from a meadow outside the
 * walls to F on the keep's roof, about 10-12 s on an empty map (shortest route 67 cells).
 * The castle is wide, not tall: three lanes (ground, wall-walk, tower tops) run across it,
 * and every wall has several ways over or through it.
 * - The meadow (columns 0-10): S on open grass, an earth bank (7-9) two cells up.
 * - The moat (11-15) falls out of the map. Two crossings: the lowered drawbridge (three
 *   planks, 13-15) one step down from the grass, straight into the gate; or the harder jump
 *   from the top of the bank to a stone corbel on the gatehouse (14-15, a 4-cell gap).
 * - The front wall, gatehouse and west tower (16-24), three ways through:
 *   - the gate passage at ground level, 3 high, under the gatehouse and the west tower;
 *   - the postern, a 1-high crawl straight on from the corbel, out onto the courtyard hoarding;
 *   - the battlements: up from the corbel onto the merlons, then through the wall-walk door
 *     of the west tower (2 high). A built-in cannon on the tower's face fires left over the
 *     merlons and the moat: walk or hop low on the battlements, a full jump meets the ball.
 *   The towers (3 wide) can be wall-climbed; the west tower's top is the start of the high lane.
 * - The courtyard (25-44), three lanes: the ground (the well to hop, under the scaffold, under
 *   or over the stable roof); the wall-walk lane (hoarding 25-28, scaffold 32-34, stable roof
 *   38-42, east tower door); the high lane of tower tops and two stones of a broken flying
 *   bridge (32-34 and 39-41). The well, the stable roof and the scaffold link the lanes.
 * - The east tower (45-47): a gate arch at the bottom, a wall-walk door in the middle, a top.
 * - The inner bailey: a 3-wide dry ditch (49-51, deadly) to jump on the ground, or the
 *   balcony (50-51) on the wall-walk lane.
 * - The keep (53-63): ground lane through its door into the hall, wall-walk lane through its
 *   upper door onto the upper floor, high lane from the east tower top or up the keep's face.
 *   Inside, a wooden stair links the hall to two upper floors, each under a trapdoor in the
 *   roof (55-56, and 61-62 half inside the finish zone, where nothing can be placed).
 *   F stands on the roof with open sky above it, room for five arrivals.
 * Built-in objects: one cannon (on the west tower, aimed back at the incoming players, over
 * the battlements only: the gate and the postern are out of its line), fifteen wooden planks
 * (drawbridge, hoarding, scaffold, keep floors). No hazard near S or F.
 *
 * Stress test (5 players, 10 rounds, 5 seeds, medians): empty map 0.1 % critical cells
 * (check-level), route 67 cells; refusals pooled over rounds 8-10 26.8 % (seeds 25-46 %),
 * critical cells 13.8 % at round 10, no lost object in any seed-round, standing cells
 * 125 -> 89 (71 %), route x1.36 at round 10; graph build median about 200 ms (shared machine).
 * Likeness: below every target against the other maps.
 */
export const level20: LevelDefinition = {
  name: "Le Château",
  rows: [
    "................................................................",
    "................................................................",
    "......................#.#....................#.#................",
    "......................###....................###...............#",
    "......................###....................###...............#",
    ".....................<###.......###..........###...............#",
    "......................###....................###.....#.....F...#",
    ".......................................###...###.....##..####..#",
    "................#.#.#..........................................#",
    "................#########......................................#",
    "................................===..........###..##.#####..===#",
    "..............###########====................###.....#.........#",
    ".......###............................#####....................#",
    "...S...###....................##..........................==...#",
    "###########...................##...............................#",
    "###########..===#################################...##.........#",
    "###########.....#################################...############",
    "###########.....#################################...############",
  ],
};
