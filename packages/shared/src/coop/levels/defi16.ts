/**
 * Défi 16, « Les Balanciers » (→, dark): a platform swinging like a pendulum over a deadly pit, two
 * corridors of A/B spikes in the dark, a last wall. Notes: docs/coop-levels/defis.md. Bot solution:
 * defi16.solution.ts.
 *
 * - Le balancier (x 22-28 at rest, its pivot at (25, 4)): it swings 40° either side, 9 s a swing
 *   there and back; at either end it is flush with the ledges (top 11). The whole team boards it
 *   at the left end (at the start, then every 9 s) and gets off at the right end, 4.5 s later.
 * - Les couloirs A/B (x 43-48 A, x 56-61 B), in the dark: the blocks over x 41 and x 53 swap them.
 * - Le dernier mur (x 66, top 8): a 2-tower, Ruben at the foot, and a haul.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi16: CoopLevelDef = {
  id: "defi16",
  name: "Les Balanciers",
  quote: "Tout le monde à bord… maintenant !",
  tags: "→ horizontal · balancier · pics A/B · noir · courte échelle",
  rows: [
    "################################################################################", // 0
    "################################################################################", // 1
    "################################################################################", // 2
    "#..............................................................................#", // 3
    "#..............................................................................#", // 4
    "#..............................................................................#", // 5
    "#...........................................................................D..#", // 6
    "#........................................s...........t......................D..#", // 7
    "#.................................................................##############", // 8
    "#.................................................................##############", // 9
    "#.S........................................aaaaaa.......bbbbbb....##############", // 10
    "################...................#############################################", // 11
    "################...................#############################################", // 12
    "################......ooooooo......#############################################", // 13
    "################...................#############################################", // 14
    "################~~~~~~~~~~~~~~~~~~~#############################################", // 15
    "################################################################################", // 16
    "################################################################################", // 17
  ],
  legend: {
    o: { kind: "mover", arc: { px: 25, py: 4, degrees: 40.12, period: 9, phase: 0.75 } },
    s: { kind: "switch", perJump: true },
    t: { kind: "switch", perJump: true },
    a: { kind: "spikes", dir: "up", group: "A" },
    b: { kind: "spikes", dir: "up", group: "B" },
  },
  dark: [{ x: 39, y: 2, w: 27, h: 10 }],
  lamps: [
    { x: 41.5, y: 8.5, r: 1.6 },
    { x: 53.5, y: 8.5, r: 1.6 },
  ],
  signs: [
    { x: 8, y: 7, text: "Tous à bord, ensemble !" },
    { x: 26, y: 6.5, text: "On descend de l'autre côté" },
    { x: 46, y: 5.5, text: "Frappez le bloc" },
    { x: 58.5, y: 5.5, text: "Tous passés ? Refrappez" },
    { x: 72, y: 4.5, text: "Ruben fait la base" },
    { x: 76.5, y: 4.3, text: "Sortie", print: true },
  ],
};
