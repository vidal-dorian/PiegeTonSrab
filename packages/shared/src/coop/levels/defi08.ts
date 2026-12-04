/**
 * Défi 8, « La Cheminée » (↕, rising acid): a chimney where one block swaps a bridge and spikes,
 * a column of grilles, then a timed plate and a hole. Notes: docs/coop-levels/defis.md. Bot
 * solution: defi08.solution.ts.
 *
 * - Le premier mur (x 20, top 26): a 2-tower, Ruben at the foot, and a haul.
 * - Le bloc (x 27): hit from the first wall, it brings the B bridge out (x 10-19) to the rock
 *   ledge (x 1-9, top 25) and takes in the A spikes over the last grille (x 1-9, top 17). Hit it
 *   again and the spikes are back out (whoever is in the grille column then dies on them).
 * - Les grilles (x 1-9): every 2 rows up to the upper floor (top 17).
 * - La plaque minutée (x 10-12): Ruben and a friend on it open the gate at x 17 for 2.5 s after
 *   they leave it; past it, a hole back down the chimney (x 20-21), then the door.
 * - L'acide rises from the bottom 4 s after the start.
 */
import type { CoopLevelDef } from "../levelFormat";

const grille = { kind: "mover", link: "grille" } as const;

export const defi08: CoopLevelDef = {
  id: "defi08",
  name: "La Cheminée",
  quote: "Ça sent le brûlé en bas…",
  tags: "↕ vertical · acide · pics A/B · plaque minutée",
  rows: [
    "##############################", // 0
    "##############################", // 1
    "##############################", // 2
    "##############################", // 3
    "##############################", // 4
    "##############################", // 5
    "##############################", // 6
    "##############################", // 7
    "##############################", // 8
    "#................#...........#", // 9
    "#................#...........#", // 10
    "#................#...........#", // 11
    "#................#...........#", // 12
    "#................#...........#", // 13
    "#................g...........#", // 14
    "#................g.......D...#", // 15
    "#aaaaaaaaa.......g.......D...#", // 16
    "#oooooooooppp#######..########", // 17
    "#............................#", // 18
    "#nnnnnnnnn...................#", // 19
    "#............................#", // 20
    "#mmmmmmmmm...................#", // 21
    "#..........................s.#", // 22
    "#lllllllll...................#", // 23
    "#............................#", // 24
    "##########...................#", // 25
    "#.........bbbbbbbbbb##########", // 26
    "#...................##########", // 27
    "#...........S.......##########", // 28
    "##############################", // 29
    "##############################", // 30
    "##############################", // 31
  ],
  legend: {
    s: { kind: "switch", perJump: true },
    b: { kind: "shelf", group: "B" },
    a: { kind: "spikes", dir: "up", group: "A" },
    l: grille,
    m: grille,
    n: grille,
    o: grille,
    p: { kind: "plate", need: 3, timer: 2.5, link: "sortie" },
    g: { kind: "gate", link: "sortie" },
  },
  acid: { y0: 31, delay: 4, speed: { "2": 0.3, "3+": 0.3 }, top: 18 },
  signs: [
    { x: 8, y: 25.5, text: "L'acide monte : vite, la courte échelle !" },
    { x: 24, y: 20.2, text: "Frappez : le pont sort, les pics rentrent" },
    { x: 15, y: 23.5, text: "Ne refrappez pas !" },
    { x: 5, y: 13.5, text: "Montez par les grilles" },
    { x: 12, y: 14.5, text: "Ruben + un ami, puis on file" },
    { x: 20.5, y: 13.5, text: "Sautez le trou" },
    { x: 25.5, y: 12.3, text: "Sortie", print: true },
  ],
};
