/**
 * Défi 1, « Le Hall » (→): a group plate, two corridors of A/B spikes, a crate and the key on a
 * pillar. Notes: docs/coop-levels/defis.md. Bot solution: defi01.solution.ts.
 *
 * - La plaque de groupe (x 6-10): timed (2.5 s), it needs the whole team's weight (Ruben included)
 *   to open the gate at x 16; then everyone runs through before the countdown ends.
 * - Les couloirs A/B (x 24-30 A, x 39-45 B): A spikes are out at the start. The block s at x 21
 *   swaps them: A goes in, B comes out. Everyone crosses A and waits on the landing (x 31-38)
 *   before the block at x 34 swaps them back (whoever is still in A then dies there).
 * - La caisse (x 50): Ruben pushes it alone (two friends also can) against the wall (top 10), the
 *   step onto it. The key is on a 3-high pillar at the far end: a 2-tower.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi01: CoopLevelDef = {
  id: "defi01",
  name: "Le Hall",
  quote: "On commence doucement… ou pas.",
  tags: "→ horizontal · pics A/B · caisse",
  rows: [
    "########################################################################", // 0
    "########################################################################", // 1
    "########################################################################", // 2
    "#...............#################################......................#", // 3
    "#...............#################################......................#", // 4
    "#...............#################################......................#", // 5
    "#...............#################################....................K.#", // 6
    "#...............#################################....................#.#", // 7
    "#...............#################################................D...#.#", // 8
    "#...............g....s............t..............................D...#.#", // 9
    "#...............g.......................................################", // 10
    "#...............g.......................................################", // 11
    "#S..............g.......aaaaaaa........bbbbbbb....C.....################", // 12
    "######ppppp#############################################################", // 13
    "########################################################################", // 14
    "########################################################################", // 15

  ],
  legend: {
    p: { kind: "plate", need: "W", timer: 2.5, link: "hall" },
    g: { kind: "gate", link: "hall" },
    s: { kind: "switch", perJump: true },
    t: { kind: "switch", perJump: true },
    a: { kind: "spikes", dir: "up", group: "A" },
    b: { kind: "spikes", dir: "up", group: "B" },
    C: { kind: "crate", need: 2 },
  },
  signs: [
    { x: 8, y: 6.5, text: "Tout le monde sur la plaque !" },
    { x: 8, y: 8.2, text: "Ruben aussi. Puis on court !" },
    { x: 27, y: 9.6, text: "Frappez le bloc par en dessous" },
    { x: 34.5, y: 9.6, text: "Tous ici avant de refrapper !" },
    { x: 52, y: 7.5, text: "Ruben pousse comme deux" },
    { x: 60, y: 4.5, text: "La clé : courte échelle" },
    { x: 65.5, y: 5.6, text: "Sortie", print: true },
  ],
};
