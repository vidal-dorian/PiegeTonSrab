import type { LevelDefinition } from "../level";

/**
 * Les Égouts: the sewers, read left to right, from S at the inlet on the left to F on the
 * outlet ledge on the right, about 9-10 s on an empty map (shortest route 62 cells). The look
 * is top-heavy: a solid vault (rows 0-4, with drips down to rows 5-6) covers the whole width,
 * and the floor under the low hall is a single row cut by sewage channels.
 * - Four manholes (columns 14-17, 24-27, 35-38, 45-48) and the wider exit shaft above F
 *   (56-61) open the vault upward to row 1 (closed by their covers on row 0, so nobody climbs
 *   out onto the roof). Each manhole sits above a junction of the pipe network, where it gives
 *   the jumps between pipes their headroom.
 * - Three lanes of pipes (`=` platforms) run the length of the hall, each a full jump (3 cells)
 *   above the one below, so a player can climb from any lane to the next almost anywhere:
 *   - floor lane (stand row 16): five channels drop out of the map (9-11, 20-22, 30-31,
 *     39-41, 50-51), 2-3 wide; the 2-wide one at 30-31 is crossed by a pipe lying at floor
 *     level (29-32), the others are jumped, with 5 empty rows of headroom over each;
 *   - main pipes (stand row 10): five long pipes (8-13, 18-23, 27-34, 38-43, 47-53) with
 *     3-4 cell gaps under the manholes; a short step pipe (stand row 13) hangs under every gap,
 *     so floor runners climb up and main-pipe runners drop down at each junction;
 *   - ceiling pipes (stand row 7): short pipes hung under the vault over the main pipes
 *     (9-11, 19-21, 29-32, 39-43, 50-52), reached from the main pipes, for hopping over a
 *     trapped stretch of main pipe.
 * - Outlet (56-63): F stands on a solid ledge one full jump above the floor, reached by
 *   jumping up from the floor, by dropping from the last main pipe or from the last ceiling
 *   pipe, with the exit shaft above it, so the air around F stays wide open for five arrivals.
 * Built-in objects: only the pipes (platforms). No hazard, none near S or F.
 * Five players: three jumpable lanes plus a step at every junction, so a trap slows one lane
 * and players switch lanes within a few cells instead of queueing; the lanes are as long as
 * each other, so filling the map lengthens the race without opening a shortcut.
 * Stress test (5 players, 10 rounds, 5 seeds): refusals pooled over rounds 8-10 about 32 %,
 * critical cells 0 % on the empty map and 19 % at round 10, no lost object, standing cells
 * 114 -> 90 at round 10, route x1.48 at round 10.
 */
export const level17: LevelDefinition = {
  name: "Les Égouts",
  rows: [
    "################################################################",
    "##############....######....#######....######....#######......##",
    "##############....######....#######....######....#######......##",
    "##############....######....#######....######....#######......##",
    "##############....######....#######....######....#######......##",
    "#######................#.........##.............................",
    "#####...........................................................",
    "................................................................",
    ".........===.......===.......====......=====......===...........",
    "................................................................",
    "................................................................",
    "........======....======...========...======...=======..........",
    "................................................................",
    "............................................................F...",
    "......##.......==........==........==.......==..........########",
    "........................................................########",
    "...S.........................====.......................########",
    "#########...########...#######..#######...########..############",
  ],
};
