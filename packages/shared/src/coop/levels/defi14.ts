/**
 * Défi 14, « La Tour » (↑, long, rising acid, dark at the top): a wall, a column of grilles, a shaft,
 * a second column of grilles in the dark, two checkpoint flags.
 * Notes: docs/coop-levels/defis.md. Bot solution: defi14.solution.ts.
 *
 * - Le premier mur (x 20, top 40): a 2-tower, Ruben at the foot, and a haul.
 * - La première colonne (x 24-30): grilles every 2 rows up to row 26.
 * - Le premier drapeau (x 19-23, top 26), then the shaft (x 12-17): two grilles up to the slab (top 22).
 * - Le second drapeau (x 20-25, on the slab).
 * - La seconde colonne (x 1-11), in the dark: grilles up to the top floor (top 12), saws on its wall.
 * - L'acide rises from the bottom 6 s after the start (0.4 cells/s).
 */
import type { CoopLevelDef } from "../levelFormat";

const grille = { kind: "mover", link: "grille" } as const;

export const defi14: CoopLevelDef = {
  id: "defi14",
  name: "La Tour",
  quote: "On monte, on monte… et l'acide aussi.",
  tags: "↑ vertical long · acide · courte échelle · grilles · drapeaux · noir",
  rows: [
    "################################", // 0
    "################################", // 1
    "################################", // 2
    "################################", // 3
    "#..............................#", // 4
    "#..............................#", // 5
    "#..............................#", // 6
    "#..............................#", // 7
    "#..............................#", // 8
    "#..............................#", // 9
    "#..........................D...#", // 10
    "#..........................D...#", // 11
    "#qqqqqqqqqqq####################", // 12
    "#..............................#", // 13
    "#ooooooooooo...................#", // 14
    "#*.............................#", // 15
    "#nnnnnnnnnnn...................#", // 16
    "#..............................#", // 17
    "#mmmmmmmmmmm...................#", // 18
    "#*.............................#", // 19
    "#lllllllllll........GGGGGG.....#", // 20
    "#...................GGGGGG.....#", // 21
    "############wwwwww##############", // 22
    "############...................#", // 23
    "############xxxxxx.FFFFF.......#", // 24
    "############.......FFFFF.......#", // 25
    "########################kkkkkkk#", // 26
    "########################.......#", // 27
    "#.......................jjjjjjj#", // 28
    "#..............................#", // 29
    "#.......................eeeeeee#", // 30
    "#..............................#", // 31
    "#.......................ddddddd#", // 32
    "#..............................#", // 33
    "#.......................ccccccc#", // 34
    "#..............................#", // 35
    "#.......................bbbbbbb#", // 36
    "#..............................#", // 37
    "#.......................aaaaaaa#", // 38
    "#..............................#", // 39
    "#...................############", // 40
    "#...................############", // 41
    "#..S................############", // 42
    "################################", // 43
    "################################", // 44
    "################################", // 45
    "################################", // 46
  ],
  legend: {
    ...Object.fromEntries([..."abcdejklmnoqwx"].map((c) => [c, grille])),
    F: { kind: "flag", acid: 44 },
    G: { kind: "flag", acid: 30 },
  },
  acid: { y0: 46, delay: 6, speed: { "2": 0.4, "3+": 0.4 }, top: 13 },
  dark: [{ x: 0, y: 3, w: 13, h: 19 }],
  lamps: [{ x: 6, y: 11, r: 1.6 }],
  signs: [
    { x: 9, y: 36, text: "L'acide monte : la courte échelle !" },
    { x: 15, y: 33, text: "Par les grilles" },
    { x: 21, y: 21.5, text: "Drapeau", print: true },
    { x: 26.5, y: 24, text: "Tous sur le drapeau, puis le puits" },
    { x: 23, y: 18.5, text: "Drapeau", print: true },
    { x: 20, y: 15, text: "Dans le noir, gare aux scies" },
    { x: 27.5, y: 8.3, text: "Sortie", print: true },
  ],
};
