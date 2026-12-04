/**
 * Défi 2, « La Cage d'escalier » (↑): a shaft climbed floor by floor, through grilles (one-way
 * floors), up two walls with a tower, across two floors that crumble under the feet. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi02.solution.ts.
 *
 * - La grille (x 8-22, top 41): everyone jumps up through it.
 * - Le premier mur (x 15, top 38): Ruben is the base, his neighbour hauls everyone up.
 * - Le plancher pourri (x 4-12, top 36): it crumbles 1.8 s after a foot lands on it (back 3 s later):
 *   the team jumps on it and at once up through the grille over it (top 34). Under it, a saw.
 * - Le second mur (x 13, top 31), a tower again from the grille, under a saw.
 * - The second crumbling floor (x 4-11, top 29), the last grille (top 27) and the door (open).
 */
import type { CoopLevelDef } from "../levelFormat";

const grille = { kind: "mover", link: "grille" } as const;

export const defi02: CoopLevelDef = {
  id: "defi02",
  name: "La Cage d'escalier",
  quote: "L'ascenseur est en panne, évidemment.",
  tags: "↑ vertical · effondrement · scies",
  rows: [
    "########################", // 0
    "########################", // 1
    "########################", // 2
    "########################", // 3
    "########################", // 4
    "########################", // 5
    "########################", // 6
    "########################", // 7
    "########################", // 8
    "########################", // 9
    "########################", // 10
    "########################", // 11
    "########################", // 12
    "########################", // 13
    "########################", // 14
    "########################", // 15
    "########################", // 16
    "########################", // 17
    "########################", // 18
    "########################", // 19
    "#......................#", // 20
    "#......................#", // 21
    "#......................#", // 22
    "#......................#", // 23
    "#......................#", // 24
    "#..D...................#", // 25
    "#..D...................#", // 26
    "#qqqqqqqqqqq...........#", // 27
    "#................*.....#", // 28
    "#...bbbbbbbb...........#", // 29
    "#......................#", // 30
    "#............###########", // 31
    "#............###########", // 32
    "#............###########", // 33
    "#pppppppppppp..........#", // 34
    "#......................#", // 35
    "#...aaaaaaaaa..........#", // 36
    "#......................#", // 37
    "#..............#########", // 38
    "#......*.......#########", // 39
    "#..............#########", // 40
    "#.......ooooooooooooooo#", // 41
    "#.S....................#", // 42
    "########################", // 43
    "########################", // 44

  ],
  legend: {
    o: grille,
    p: grille,
    q: grille,
    a: { kind: "crumble", delay: 1.8 },
    b: { kind: "crumble", delay: 1.8 },
  },
  signs: [
    { x: 4.5, y: 39.5, text: "Sautez à travers la grille" },
    { x: 19, y: 36.5, text: "Ruben fait la base" },
    { x: 8, y: 32.8, text: "Ne restez pas sur le plancher pourri !" },
    { x: 18, y: 26.5, text: "Pas de saut sous la scie" },
    { x: 7, y: 23.5, text: "Sortie", print: true },
  ],
};
