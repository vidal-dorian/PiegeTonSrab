/**
 * Défi 11, « Terminaux fous » (→): Claude's terminals, where Ruben's prompts do the opposite of
 * what he asks, two of them used together, and a belt running back into a saw. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi11.solution.ts.
 *
 * - Le duo (x 13-14): « Ouvre la grille » (gate x 15) and « Ferme la grille » (gate x 17) answer
 *   only when both are used within a second. Ruben in front takes the second: his prompt opens it.
 * - Le tapis (x 20-44): it runs left into the saw at x 19. On it, two more gates: « Ouvre la grille »
 *   (x 28, a friend's prompt: gate x 30) and « Ferme la grille » (x 39, Ruben's: gate x 40). The one
 *   who asks stands still, so the belt takes him back while he types: walk on at once.
 * - The wall comes from the left 4 s after the start (1.3 cells/s).
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi11: CoopLevelDef = {
  id: "defi11",
  name: "Terminaux fous",
  quote: "Claude, ouvre la grille. — Bien sûr, je la ferme !",
  tags: "→ horizontal · terminaux · tapis · deadline",
  rows: [
    "############################################################", // 0
    "############################################################", // 1
    "############################################################", // 2
    "############################################################", // 3
    "#..............#.#............#.........#..................#", // 4
    "#..............#.#............#.........#..................#", // 5
    "#..............#.#............#.........#..................#", // 6
    "#..............#.#............#.........#..................#", // 7
    "#..............g.h............k.........m..................#", // 8
    "#..............g.h............k.........m..................#", // 9
    "#..............g.h............k.........m..............D...#", // 10
    "#.S..........abg.h..........c.k........dm..............D...#", // 11
    "###################*<<<<<<<<<<<<<<<<<<<<<<<<<###############", // 12
    "############################################################", // 13
    "############################################################", // 14
  ],
  legend: {
    a: { kind: "terminal", prompt: "Ouvre la grille", link: "un", set: "on", together: "duo" },
    b: { kind: "terminal", prompt: "Ferme la grille", link: "deux", set: "off", together: "duo" },
    g: { kind: "gate", link: "un" },
    h: { kind: "gate", link: "deux" },
    "<": { kind: "belt", dir: -1 },
    c: { kind: "terminal", prompt: "Ouvre la grille", link: "trois", set: "on" },
    k: { kind: "gate", link: "trois" },
    d: { kind: "terminal", prompt: "Ferme la grille", link: "quatre", set: "off" },
    m: { kind: "gate", link: "quatre" },
  },
  deadline: { x0: -3, delay: 4, speed: { "2": 1.3, "3+": 1.3 } },
  signs: [
    { x: 7, y: 7, text: "Ruben dit l'inverse à Claude" },
    { x: 11, y: 8.5, text: "Les deux en même temps : 3, 2, 1…" },
    { x: 24, y: 7, text: "Le tapis recule vers la scie !" },
    { x: 35, y: 7, text: "Qui doit demander ?" },
    { x: 55.5, y: 8.3, text: "Sortie", print: true },
  ],
};
