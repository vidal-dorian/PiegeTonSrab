/**
 * Défi 9, « La Balance » (↓ then →, dark): a balance that takes the whole team down, a dark
 * corridor of A/B spikes, and a terminal only Ruben gets anything out of. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi09.solution.ts.
 *
 * - La balance: pan l (x 7-12) goes down 5 to the corridor only under more than the counterweight
 *   on pan r (in its shaft at x 60-62): it weighs the team less one friend, so everyone, Ruben
 *   included, gets on. Pan r never goes under its row, so l never rises over the start floor.
 * - Les couloirs A/B, in the dark (x 19-24 A, x 32-37 B): the blocks over x 17 and x 30 swap them;
 *   everyone across A before the second hit.
 * - Le terminal (x 43) « Ferme la grille »: Ruben's prompts do the opposite, so he opens the gate
 *   (x 49); a friend's press keeps it shut.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi09: CoopLevelDef = {
  id: "defi09",
  name: "La Balance",
  quote: "Tout le monde sur le plateau, on descend !",
  tags: "↓→ · balance · pics A/B · terminal · noir",
  rows: [
    "#################################################################", // 0
    "#################################################################", // 1
    "#################################################################", // 2
    "#################################################################", // 3
    "#............###############################################...##", // 4
    "#............###############################################...##", // 5
    "#............###############################################...##", // 6
    "#............###############################################...##", // 7
    "#............###############################################...##", // 8
    "#S...........###############################################...##", // 9
    "#######llllll###############################################...##", // 10
    "#######..........s............t..................g.........#....#", // 11
    "#######..........................................g.........#....#", // 12
    "#######..........................................g......D..#....#", // 13
    "#######............aaaaaa.......bbbbbb.....1.....g......D..#.W..#", // 14
    "#######......###############################################rrr##", // 15
    "#################################################################", // 16
    "#################################################################", // 17
  ],
  legend: {
    l: { kind: "pan", balance: "lift", step: 5, travel: 5, beam: false },
    r: { kind: "pan", balance: "lift", step: 5, travel: 5, stop: 0, beam: false },
    W: { kind: "crate", need: 99, weight: "W-1", label: "Contrepoids" },
    s: { kind: "switch", perJump: true },
    t: { kind: "switch", perJump: true },
    a: { kind: "spikes", dir: "up", group: "A" },
    b: { kind: "spikes", dir: "up", group: "B" },
    "1": { kind: "terminal", prompt: "Ferme la grille", link: "sortie", set: "off" },
    g: { kind: "gate", link: "sortie" },
  },
  dark: [{ x: 13, y: 10, w: 47, h: 6 }],
  lamps: [
    { x: 17.5, y: 12, r: 1.6 },
    { x: 30.5, y: 12, r: 1.6 },
    { x: 43.5, y: 13, r: 1.6 },
  ],
  signs: [
    { x: 7, y: 6, text: "Tous sur le plateau, Ruben aussi" },
    { x: 21.5, y: 12, text: "Frappez le bloc" },
    { x: 34.5, y: 12, text: "Tous passés ? Refrappez" },
    { x: 44, y: 11.8, text: "Seul Ruben parle mal à Claude" },
    { x: 56.5, y: 11.8, text: "Sortie", print: true },
  ],
};
