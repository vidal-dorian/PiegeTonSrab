/**
 * Défi 19, « L'Ascension » (↑ → ↑, fast acid, dark at the top): two columns of grilles, a
 * crumbling slab and a lift that wants the whole team, with acid rising fast. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi19.solution.ts.
 *
 * - La première colonne (x 1-8, grilles rows 38..26): one column each, up to the slab (top 26).
 *   The flag on it (x 10-15).
 * - Le sol qui s'effondre (x 18-23 of the slab): across bunched up, without stopping.
 * - Le monte-charge (x 32-38): it goes up to the middle floor (top 16) only with everyone on it,
 *   Ruben included. The second flag (x 20-25).
 * - La seconde colonne (x 1-10, grilles rows 14..6), in the dark, saws on its left: to the top
 *   floor (top 6) and the door.
 */
import type { CoopLevelDef } from "../levelFormat";

const grille = { kind: "mover", link: "grille" } as const;

export const defi19: CoopLevelDef = {
  id: "defi19",
  name: "L'Ascension",
  quote: "Ça monte. Vous aussi, vite.",
  tags: "↑ vertical · acide rapide · grilles · effondrement · monte-charge · drapeaux · noir",
  rows: [
    "########################################", // 0
    "########################################", // 1
    "########################################", // 2
    "#......................................#", // 3
    "#...................................D..#", // 4
    "#...................................D..#", // 5
    "#rrrrrrrrrr#############################", // 6
    "#......................................#", // 7
    "#qqqqqqqqqq............................#", // 8
    "#*.....................................#", // 9
    "#oooooooooo............................#", // 10
    "#......................................#", // 11
    "#nnnnnnnnnn............................#", // 12
    "#*.....................................#", // 13
    "#mmmmmmmmmm.........GGGGGG.............#", // 14
    "#...................GGGGGG.............#", // 15
    "################################.......#", // 16
    "################################.......#", // 17
    "#......................................#", // 18
    "#......................................#", // 19
    "#......................................#", // 20
    "#......................................#", // 21
    "#......................................#", // 22
    "#......................................#", // 23
    "#.........FFFFFF.......................#", // 24
    "#.........FFFFFF.......................#", // 25
    "#iiiiiiii#########cccccc########lllllll#", // 26
    "#........#########......########.......#", // 27
    "#hhhhhhhh..............................#", // 28
    "#......................................#", // 29
    "#ffffffff..............................#", // 30
    "#......................................#", // 31
    "#eeeeeeee..............................#", // 32
    "#......................................#", // 33
    "#dddddddd..............................#", // 34
    "#......................................#", // 35
    "#bbbbbbbb..............................#", // 36
    "#......................................#", // 37
    "#aaaaaaaa..............................#", // 38
    "#...........S..........................#", // 39
    "########################################", // 40
    "########################################", // 41
    "########################################", // 42
    "########################################", // 43
  ],
  legend: {
    ...Object.fromEntries([..."abdefhimnoqr"].map((c) => [c, grille])),
    F: { kind: "flag", acid: 38 },
    c: { kind: "crumble", delay: 1.6, back: 2.5 },
    l: { kind: "mover", dy: -10, need: "W", waits: true, speed: 2.5 },
    G: { kind: "flag", acid: 26 },
  },
  acid: { y0: 43, delay: 5, speed: { "2": 0.5, "3+": 0.5 }, top: 7 },
  dark: [{ x: 0, y: 3, w: 12, h: 13 }],
  lamps: [{ x: 6, y: 4.5, r: 1.6 }],
  signs: [
    { x: 20, y: 35, text: "L'acide monte vite : grimpez !" },
    { x: 12.5, y: 21.5, text: "Drapeau", print: true },
    { x: 21, y: 22, text: "Ça s'effondre : groupés !" },
    { x: 35, y: 21, text: "Tout le monde à bord, Ruben aussi" },
    { x: 22.5, y: 11.5, text: "Drapeau", print: true },
    { x: 16, y: 10, text: "Dans le noir, gare aux scies" },
    { x: 36.5, y: 3.4, text: "Sortie", print: true },
  ],
};
