/**
 * Level 6, "Le RU" (the university restaurant), the first level of the harder half: timer plates
 * (« minuterie »), the race's springs `T` and saws `*` as traps, and the RU's machines (the
 * dumbwaiter, the heat lamps, the meal tray over the fryer, the trolley and the till). Notes:
 * docs/coop-levels/coop06.md.
 *
 * 0. Le distributeur de plateaux (top left, no death): the team spawns on the right; three springs T
 *    (x 14-16) at the foot of a ledge 6 high (top 6). One by himself is held back by the rope (rise
 *    about 5); everyone running over at once flies 7 onto it. Down the shaft (x 2-3) into the self.
 * 1. La file du self (x 1-23, no death): the badge plate a (x 7-8, timer 3 s) needs the team but one
 *    (W-1: Ruben at 2 players, Ruben with friends on his head from 3) and holds the counter f (an
 *    inverted gate, x 9-19) over a catch pit with a floor and stairs back. From 3 players Ruben walks
 *    the tower across, the friend left off follows; at 2 Ruben holds it and comes last.
 * 2. Le monte-plats (x 24-41, no death): a crawl 1 high (x 26-28) where nobody passes anybody, then
 *    the dumbwaiter's lift h (x 30), which goes up only with Ruben by himself on it (`alone`): Ruben
 *    must get in front before the crawl (after the self he is behind). He rides up to the upper floor
 *    (top 13) and hauls the friends up the shaft one by one.
 * 3. Le grand distributeur (x 40-52): three springs (x 42-44) at the foot of a ledge 6 high (top 7),
 *    the bread slicer `*` at (42, 5), Ruben's key at (42, 8) under it. Held by a friend standing still,
 *    a throw takes the key and stays under the slicer; thrown together the team flies onto the ledge,
 *    if nobody goes straight up into the slicer (deadly moment 1).
 * 4. Le micro-ondes (x 53-66): the plate at the bottom of a well 3 deep (x 53, need 1, timer 3.2 /
 *    3.9 / 4.6 / 5.4 s by team size) holds the floor n (x 55-61) over the slicers. The presser is
 *    hauled out by the others walking on; a friend makes it, Ruben (hauled at 1.2) does not (deadly 2).
 * 5. Les lampes chauffantes (x 66-88): five heat lamps over the slicers (x 69-83), two bodies a lamp
 *    at most, rope neighbours at most one place apart (deadly 3); then down the shaft (x 89-90).
 * 6. Le plateau (lower level, going left): the tray p (x 71, speed 2) leaves only with the whole
 *    team on it (a stack on Ruben); the shutter r (x 63) is open while the bell b (a shelf 2 up, x
 *    74-75, timer 6 s) runs: whoever rings climbs on last (deadly 4).
 * 7. La caisse (lower level, x 32-60): the trolley k (a crate, need 2) must go over its timed floor e
 *    (x 46-54, plate i at 55 by the trolley, its twin x on a shelf for the way back, timer 5.5 / 5.5 /
 *    8 / 9.6 s) onto the till z (x 42-43), whose floor y over fryer B (x 35-41) stays only while
 *    weight 2 sits on it: nobody can stay behind on it, the trolley can (deadly 5). Ruben, with the
 *    key, opens the door (x 33).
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
    { x: 20.5, y: 4.5, text: "Le distributeur de plateaux" },
    { x: 21, y: 6.2, text: "Il faut être plusieurs ?" },
    { x: 13.5, y: 15, text: "La file du self" },
    { x: 24.6, y: 16.5, text: "La plonge" },
    { x: 34, y: 8.7, text: "Monte-plats : un seul à la fois" },
    { x: 42.5, y: 10.4, text: "Le grand distributeur" },
    { x: 44.6, y: 5.5, text: "La trancheuse" },
    { x: 35.5, y: 11.2, text: "Tout seul, la corde retient…" },
    { x: 57.5, y: 4, text: "Le micro-ondes" },
    { x: 58, y: 5.4, text: "Ruben pèse lourd…" },
    { x: 72, y: 3, text: "Les lampes chauffantes" },
    { x: 66, y: 16, text: "La friteuse" },
    { x: 47, y: 15, text: "La caisse" },
    { x: 38, y: 16.2, text: "Qui reste sur la caisse ?" },
  ],
};
