/**
 * Level 6, "Le RU" (the university restaurant), the first level of the harder half: timer plates
 * (« minuterie »), the race's springs `T` and saws `*` as traps, and the RU's machines (the
 * dumbwaiter, the heat lamps, the meal tray over the fryer). Notes: docs/coop-levels/coop06.md.
 *
 * 1. La file du self (x 1-23, no death): the badge plate a (x 7-8, a timer of 2.5 s, need 2: Ruben,
 *    or two friends) holds the counter f (an inverted gate, x 9-19) over a catch pit with a floor
 *    and stairs back. Whoever holds it comes last; the counter goes 2.5 s after the plate is free.
 * 2. Le monte-plats (x 24-41, no death): the dumbwaiter's lift h at the bottom of its well (x 30)
 *    goes up only with Ruben by himself on it (`alone`); he rides it to the upper floor (top 13)
 *    and hauls the friends up the shaft one by one. At 2 players he must first get past his friend.
 * 3. Le distributeur de plateaux (x 40-52): three springs T (x 42-44) at the foot of a ledge 6 high
 *    (top 7, from x 45), the bread slicer `*` hanging at (42, 5), Ruben's key at (42, 8) under it. A
 *    friend thrown by himself is held by the rope (rise about 5): he takes the key and stays under
 *    the slicer, but falls short of the ledge; thrown together (one right after the other) the team
 *    flies 7 and lands on the ledge, if nobody goes straight up into the slicer (deadly moment 1).
 * 4. Le micro-ondes (x 53-66): the plate at the bottom of a well 3 deep (x 53, need 1, a timer of
 *    3.2 / 3.9 / 4.6 / 5.4 s at 2 / 3 / 4 / 5 players) holds the floor n (x 55-61) over the
 *    slicers. Nobody climbs out of the well alone: the presser is hauled out by the others walking
 *    on across the floor, and the timer starts as he leaves the plate. A friend is hauled at 2.5
 *    cells/s and makes it; Ruben, at 1.2, does not: the floor goes under the team (deadly moment 2).
 * 5. Les lampes chauffantes (x 66-82): three heat lamps u, v, w swing over the slicers (x 69-77),
 *    two bodies a lamp at most, rope neighbours at most one place apart (deadly moment 3); then down
 *    the drop shaft (x 83-84) to the lower level (top 19).
 * 6. Le plateau (lower level, x 52-84, going left): the tray p (x 71) leaves only with the whole
 *    team's weight on it (a stack on Ruben); the shutter r (x 63) over the fryer is open while the
 *    bell b (on a shelf 2 above the floor, x 74-75, a timer of 5 s) runs. The bell rung first, the
 *    stack built after, the shutter is shut when the tray gets there from 3 players: whoever rings
 *    climbs on last (deadly moment 4). Ruben, with the key, opens the door (x 54).
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop06: CoopLevelDef = {
  id: "coop06",
  name: "Le RU",
  quote: "Y'a des frites ?",
  rows: [
    "#############################################################################################",
    "#############################################################################################",
    "#...........................############...................................................##",
    "#...........................############...................................................##",
    "#...........................############...................................................##",
    "#...........................############..*................................................##",
    "##..#########g..............############...................................................##",
    "##..##########..............############.....g#######.#nnnnnnn####g..uu.vv.ww.ss.LL.g####..##",
    "##..##########..............##............K..########.#.......#######...............#####..##",
    "##..##########..............##...............########.#*******#######***************#####..##",
    "##..##########..............##...............########M###################################..##",
    "##..##########.....S........##...............############################################..##",
    "##..##########TTT#############...............############################################..##",
    "##..##########################l###########TTT############################################..##",
    "#.......................######.#...............................r...........................##",
    "#.......................######.#...............................r...........................##",
    "#.........................###..#...............................r...........................##",
    "#.........................###..#.D..........x..................r..........bb...............##",
    "#..............................#.D.......|..............k......r...........................##",
    "#######aafffffffffffg#########.####yyyyyyyzz##eeeeeeeeei#####..r........#####################",
    "###########.........##########.####.......####.........######..........p#####################",
    "###########.........##########.####~~~~~~~####~~~~~~~~~######~~~~~~~~~~~#####################",
    "#############.......##########h##############################################################",
    "#############.......#########################################################################",
    "###############.....#########################################################################",
    "###############.....#########################################################################",
    "#############################################################################################",
    "#############################################################################################",
    "#############################################################################################",
  ],
  legend: {
    // 1. La file du self: the badge plate (a timer) holds the counter over the catch pit.
    a: { kind: "plate", need: "W-1", link: "self", timer: 3 },
    f: { kind: "gate", link: "self", inverted: true },
    g: { kind: "grip" },
    // 2. Le monte-plats: up the shaft with Ruben by himself on it, back down once he is off.
    h: { kind: "mover", need: 2, alone: true, dy: -9, speed: 5 },
    l: { kind: "mover", link: "grille" }, // still (nothing sets "grille"): a one-way floor over the shaft
    // 4. Le micro-ondes: the plate at the bottom of its well holds the floor over the slicers.
    // Its timer grows with the team (one more friend to hop over the well behind the hauled one).
    m: { kind: "plate", need: 1, link: "micro", timer: 3.2 },
    o: { kind: "plate", need: 1, link: "micro", timer: 3.9 },
    q: { kind: "plate", need: 1, link: "micro", timer: 4.6 },
    j: { kind: "plate", need: 1, link: "micro", timer: 5.4 },
    n: { kind: "gate", link: "micro", inverted: true },
    // 5. Les lampes chauffantes: pendulums from the ceiling over the slicers, out of step by a tenth of a swing.
    u: { kind: "mover", arc: { px: 69, py: 1, degrees: 12.6, period: 2.8, phase: 0 } },
    v: { kind: "mover", arc: { px: 72, py: 1, degrees: 12.6, period: 2.8, phase: 0.1 } },
    w: { kind: "mover", arc: { px: 75, py: 1, degrees: 12.6, period: 2.8, phase: 0.2 } },
    s: { kind: "mover", arc: { px: 78, py: 1, degrees: 12.6, period: 2.8, phase: 0.3 } },
    L: { kind: "mover", arc: { px: 81, py: 1, degrees: 12.6, period: 2.8, phase: 0.4 } },
    // 6. Le plateau: the tray goes with the whole team on it; the shutter is open while the bell's timer runs.
    b: { kind: "plate", need: 1, link: "rideau", timer: 6 },
    r: { kind: "gate", link: "rideau" },
    p: { kind: "mover", need: "W", dx: -10, waits: true, speed: 2 },
    // 7. La caisse: the trolley must be pushed over a timed floor (fryer A) onto the till, whose
    // floor (fryer B) only stays while something heavy sits on the till.
    k: { kind: "crate", need: 2, label: "Chariot" },
    // Its timer by team size (the rear of a longer row leaves its floor later): 4.6 s at 2-3, 7 at 4, 8.7 at 5.
    i: { kind: "plate", need: 1, link: "chariot", timer: 5.5 },
    c: { kind: "plate", need: 1, link: "chariot", timer: 8 },
    d: { kind: "plate", need: 1, link: "chariot", timer: 9.6 },
    x: { kind: "plate", need: 1, link: "chariot", timer: 5.5 },
    t: { kind: "plate", need: 1, link: "chariot", timer: 8 },
    A: { kind: "plate", need: 1, link: "chariot", timer: 9.6 },
    e: { kind: "gate", link: "chariot", inverted: true },
    z: { kind: "plate", need: 2, link: "tiroir" },
    y: { kind: "gate", link: "tiroir", inverted: true },
  },
  cells: {
    M: { "2": "m", "3": "o", "4": "q", "5": "j" },
    i: { "2-3": "i", "4": "c", "5": "d" },
    x: { "2-3": "x", "4": "t", "5": "A" },
  },
  signs: [
    { x: 13.5, y: 15, text: "La file du self" },
    { x: 26.5, y: 16.45, text: "La plonge" },
    { x: 34, y: 8.7, text: "Monte-plats : un seul à la fois" },
    { x: 42.5, y: 10.4, text: "Le distributeur de plateaux" },
    { x: 44.6, y: 5.5, text: "La trancheuse" },
    { x: 35.5, y: 11.2, text: "Tout seul, la corde retient…" },
    { x: 57.5, y: 4, text: "Le micro-ondes" },
    { x: 58, y: 5.4, text: "Ruben pèse lourd…" },
    { x: 72, y: 3, text: "Les lampes chauffantes" },
    { x: 66, y: 16, text: "La friteuse" },
    { x: 56.5, y: 15, text: "La caisse" },
  ],
};
