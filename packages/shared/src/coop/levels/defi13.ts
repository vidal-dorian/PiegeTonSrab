/**
 * Défi 13, « Panne de courant » (→, all dark, lamps): a terminal that answers only while its plate
 * is powered, a bridge that is there only while a timed plate counts, and spikes that come out
 * behind whoever hits the block. Notes: docs/coop-levels/defis.md. Bot solution: defi13.solution.ts.
 *
 * - Le courant (x 11-13): the plate (weight 2: Ruben, or two friends) powers the terminal at x 10,
 *   « Ouvre la grille » (gate x 15), which a friend types.
 * - Le pont de lumière (x 23-32, over a deadly pit): there only while the timed plate at x 19-21
 *   (weight 3: Ruben and a friend) is held, and 3 s after: everyone across before it goes out.
 * - Le bloc (x 39): it takes the A spikes in (x 41-46) and brings the B spikes out (x 33-35, behind
 *   the team): everyone past them before the hit.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi13: CoopLevelDef = {
  id: "defi13",
  name: "Panne de courant",
  quote: "Qui a éteint la lumière ?",
  tags: "→ horizontal · noir total · plaques minutées · terminal · pics A/B",
  rows: [
    "##########################################################", // 0
    "##########################################################", // 1
    "##########################################################", // 2
    "##########################################################", // 3
    "#..............#.........................................#", // 4
    "#..............#.........................................#", // 5
    "#..............#.........................................#", // 6
    "#..............#.........................................#", // 7
    "#..............g.......................s.................#", // 8
    "#..............g.........................................#", // 9
    "#..............g.....................................D...#", // 10
    "#.S.......1....g.................bbb.....aaaaaa......D...#", // 11
    "###########ppp#####qqq#wwwwwwwwww#########################", // 12
    "#######################..........#########################", // 13
    "#######################~~~~~~~~~~#########################", // 14
    "##########################################################", // 15
  ],
  legend: {
    "1": { kind: "terminal", prompt: "Ouvre la grille", link: "grille", set: "on", power: "courant" },
    p: { kind: "plate", need: 2, link: "courant" },
    g: { kind: "gate", link: "grille" },
    q: { kind: "plate", need: 3, timer: 3, link: "pont" },
    w: { kind: "gate", link: "pont", inverted: true },
    s: { kind: "switch", perJump: true },
    a: { kind: "spikes", dir: "up", group: "A" },
    b: { kind: "spikes", dir: "up", group: "B" },
  },
  dark: [{ x: 0, y: 0, w: 58, h: 16 }],
  lamps: [
    { x: 11.5, y: 10, r: 2 },
    { x: 20, y: 10, r: 1.6 },
    { x: 27.5, y: 9.5, r: 1.6 },
    { x: 39.5, y: 9.5, r: 1.6 },
    { x: 53.5, y: 9.5, r: 1.8 },
  ],
  signs: [
    { x: 6, y: 9.5, text: "Le terminal a besoin de courant" },
    { x: 11.5, y: 7.5, text: "Ruben sur la plaque" },
    { x: 20, y: 8, text: "Le pont s'éteint 3 s après" },
    { x: 36, y: 6, text: "Tous devant avant de frapper !" },
    { x: 53.5, y: 8.3, text: "Sortie", print: true },
  ],
};
