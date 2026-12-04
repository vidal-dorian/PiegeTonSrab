/**
 * Défi 6, « Le Puits » (↓ then ↑, dark at the bottom): down a well onto a floor that crumbles over a
 * deadly pit, the key in the dark, then back up through a shaft of grilles past saws. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi06.solution.ts.
 *
 * - La descente (x 13-16): everyone drops in. The floor at the bottom (row 40) crumbles 1.8 s after
 *   the first one lands on it, over a pit with a deadly bottom: get off it at once, to the right.
 * - La clé, in the alcove at the end of the dark chamber (x 31).
 * - La remontée (x 19-28): grilles every 2 rows up to the exit floor (top 12); saws on the walls,
 *   unseen in the dark.
 */
import type { CoopLevelDef } from "../levelFormat";

const grille = { kind: "mover", link: "grille" } as const;

export const defi06: CoopLevelDef = {
  id: "defi06",
  name: "Le Puits",
  quote: "J'ai fait tomber la clé dans le puits…",
  tags: "↓↑ vertical · noir · effondrement · scies",
  rows: [
    "##################################", // 0
    "##################################", // 1
    "##################################", // 2
    "##################################", // 3
    "##################################", // 4
    "##################################", // 5
    "##################################", // 6
    "#................................#", // 7
    "#................................#", // 8
    "#................................#", // 9
    "#..............................D.#", // 10
    "#.S............................D.#", // 11
    "#############....##vvvvvvvvvv#####", // 12
    "#############....##..........#####", // 13
    "#############....##uuuuuuuuuu#####", // 14
    "#############....##..........#####", // 15
    "#############....##tttttttttt#####", // 16
    "#############....##*.........#####", // 17
    "#############....##rrrrrrrrrr#####", // 18
    "#############....##..........#####", // 19
    "#############....##qqqqqqqqqq#####", // 20
    "#############....##.........*#####", // 21
    "#############....##pppppppppp#####", // 22
    "#############....##..........#####", // 23
    "#############....##oooooooooo#####", // 24
    "#############....##*.........#####", // 25
    "#############....##nnnnnnnnnn#####", // 26
    "#############....##..........#####", // 27
    "#############....##mmmmmmmmmm#####", // 28
    "#############....##.........*#####", // 29
    "#############....##llllllllll#####", // 30
    "#############....##..........#####", // 31
    "#############....##jjjjjjjjjj#####", // 32
    "#############....##*.........#####", // 33
    "#############....##iiiiiiiiii#####", // 34
    "#############....##..........#####", // 35
    "#############......hhhhhhhhhh#####", // 36
    "#############....................#", // 37
    "#############......gggggggggg....#", // 38
    "#############..................K.#", // 39
    "#############cccc#################", // 40
    "#############....#################", // 41
    "#############....#################", // 42
    "#############~~~~#################", // 43
    "##################################", // 44
  ],
  legend: {
    ...Object.fromEntries([..."ghijlmnopqrtuv"].map((c) => [c, grille])),
    c: { kind: "crumble", delay: 1.8 },
  },
  dark: [{ x: 13, y: 22, w: 20, h: 22 }],
  lamps: [{ x: 31, y: 38, r: 1.5 }],
  signs: [
    { x: 7, y: 8.5, text: "La clé est en bas…" },
    { x: 15, y: 35, text: "Ça s'effondre : à droite !" },
    { x: 24, y: 9.5, text: "Remontez par les grilles" },
    { x: 23.5, y: 31, text: "Gare aux scies" },
    { x: 31, y: 8.3, text: "Sortie", print: true },
  ],
};
