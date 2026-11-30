/**
 * Level 6, "Le RU" (the university restaurant), the first level of the harder half: timer plates
 * (« minuterie »), the race's springs and saws as traps, and the RU's old machines (the
 * dumbwaiter, the heat lamps, the meal tray over the fryer). Notes: docs/coop-levels/coop06.md.
 *
 * DRAFT: beats being designed.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop06: CoopLevelDef = {
  id: "coop06",
  name: "Le RU",
  quote: "Y'a des frites ?",
  rows: [
    "#######################################################################################",
    "#######################################################################################",
    "########################################.............................................##",
    "########################################.............................................##",
    "########################################.............................................##",
    "########################################..*..........................................##",
    "########################################.............................................##",
    "########################################.....########.#nnnnnnn####g..uu.vv.ww.g####..##",
    "##############################............K..########.#.......#######.........#####..##",
    "##############################...............########.#*******#######*********#####..##",
    "##############################...............########M#############################..##",
    "##############################...............######################################..##",
    "##############################...............######################################..##",
    "##############################l###########TTT######################################..##",
    "#.......................######.#####################...........r.....................##",
    "#.......................######.#####################...........r.....................##",
    "#..............................#####################...........r.....................##",
    "#..............................#####################..D........r.....................##",
    "#.S............................#####################..D........r.....................##",
    "#######aafffffffffffg#########.##############################..r........bb#############",
    "###########.........##########.##############################..........p###############",
    "###########.........##########.##############################~~~~~~~~~~~###############",
    "#############.......##########h########################################################",
    "#############.......###################################################################",
    "###############.....###################################################################",
    "###############.....###################################################################",
    "#######################################################################################",
    "#######################################################################################",
    "#######################################################################################",
  ],
  legend: {
    // 1. La file du self: the badge plate (a timer) holds the counter over the catch pit.
    a: { kind: "plate", need: 2, link: "self", timer: 2.5 },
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
    // 6. Le plateau: the tray goes with the whole team on it; the shutter is open while the bell's timer runs.
    b: { kind: "plate", need: 1, link: "rideau", timer: 4.5 },
    r: { kind: "gate", link: "rideau" },
    p: { kind: "mover", need: "W", dx: -10, waits: true },
  },
  cells: {
    M: { "2": "m", "3": "o", "4": "q", "5": "j" },
  },
  signs: [
    { x: 13.5, y: 15, text: "La file du self" },
    { x: 26.5, y: 16.45, text: "La plonge" },
    { x: 35, y: 9, text: "Monte-plats : un seul à la fois" },
    { x: 37, y: 3.5, text: "Le distributeur de plateaux" },
    { x: 44.6, y: 5.5, text: "La trancheuse" },
    { x: 37, y: 11, text: "Tout seul, la corde retient…" },
    { x: 57.5, y: 4, text: "Le micro-ondes" },
    { x: 58, y: 5.4, text: "Ruben pèse lourd…" },
    { x: 72, y: 3, text: "Les lampes chauffantes" },
    { x: 66, y: 16, text: "La friteuse" },
    { x: 56.5, y: 15, text: "La caisse" },
  ],
};
