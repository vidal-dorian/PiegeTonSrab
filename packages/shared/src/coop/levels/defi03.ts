/**
 * Défi 3, « Le Couloir noir » (→, dark): a timed plate and a belt that carries back into a deadly
 * slot, three saw ditches in the dark, then a wall climbed with a tower standing on a belt. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi03.solution.ts.
 *
 * - La plaque (x 8-9, need 2, 3.5 s): it opens the gate at x 20, at the end of a belt pulling left
 *   (x 12-19) towards a slot (x 11) with a deadly bottom: jump the slot, run against the belt.
 * - Le noir (x 22 on): three ditches (x 27, 34, 41), a saw at the bottom of each, seen only up close.
 * - Le tapis (x 43-53) pulls back towards the last ditch; at its end, a 3-high wall (x 54, top 9):
 *   Ruben keeps walking against the belt as the base, his neighbour climbs and hauls.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi03: CoopLevelDef = {
  id: "defi03",
  name: "Le Couloir noir",
  quote: "Qui a coupé la lumière ?",
  tags: "→ horizontal · noir · tapis · scies",
  rows: [
    "################################################################", // 0
    "################################################################", // 1
    "################################################################", // 2
    "################################################################", // 3
    "################################################################", // 4
    "#...................#..........................................#", // 5
    "#...................#..........................................#", // 6
    "#...................#........................................D.#", // 7
    "#...................g........................................D.#", // 8
    "#...................g.................................##########", // 9
    "#...................g.................................##########", // 10
    "#.S.................g.................................##########", // 11
    "########pp#.<<<<<<<<#######..#####..#####..(((((((((((##########", // 12
    "###########.###############*.#####*.#####*.#####################", // 13
    "###########~####################################################", // 14
    "################################################################", // 15
    "################################################################", // 16
  ],
  legend: {
    p: { kind: "plate", need: 2, timer: 3.5, link: "porte" },
    g: { kind: "gate", link: "porte" },
    "<": { kind: "belt", dir: -1 },
    "(": { kind: "belt", dir: -1 },
  },
  dark: [{ x: 21, y: 5, w: 42, h: 11 }],
  lamps: [
    { x: 24, y: 9, r: 2 },
    { x: 58, y: 7, r: 2.5 },
  ],
  signs: [
    { x: 9, y: 8.5, text: "Deux sur la plaque, puis courez !" },
    { x: 15.5, y: 10, text: "Le tapis vous ramène…" },
    { x: 24, y: 7.2, text: "Attention aux fossés" },
    { x: 48, y: 8.5, text: "Ruben, marche contre le tapis !" },
    { x: 58, y: 5.8, text: "Sortie", print: true },
  ],
};
