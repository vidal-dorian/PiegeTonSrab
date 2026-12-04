/**
 * Défi 17, « Les Grilles » (→, wall): four gates, each opened by a timed plate left behind, saw
 * ditches between, and a wall chasing the team. Notes: docs/coop-levels/defis.md. Bot solution:
 * defi17.solution.ts.
 *
 * - La plaque 1 (x 8-9, 2: Ruben or two friends, 3.5 s) opens the gate at x 17, over a ditch.
 * - La plaque 2 (x 25-26, 3: Ruben and a friend, 3 s) opens the gate at x 39, up a belt pulling
 *   back towards a ditch. Then the flag (x 42-47).
 * - La plaque 3 (x 50-51, 2, 4 s) opens the gate at x 66, two ditches further.
 * - La plaque 4 (x 75-79, up on a step, the whole team, 3 s) opens the gate at x 88: everyone
 *   steps off at once, « 3, 2, 1, go ! ».
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi17: CoopLevelDef = {
  id: "defi17",
  name: "Les Grilles",
  quote: "La grille se referme derrière vous. Et devant aussi.",
  tags: "→ horizontal · plaques minutées · scies · mur",
  rows: [
    "####################################################################################################", // 0
    "####################################################################################################", // 1
    "####################################################################################################", // 2
    "####################################################################################################", // 3
    "#................#.....................#..........................#.....................#..........#", // 4
    "#................#.....................#..........................#.....................#..........#", // 5
    "#................#.....................#..........................#.....................#..........#", // 6
    "#................#.....................#..........................#.....................#..........#", // 7
    "#................g.....................h..........................k.....................m..........#", // 8
    "#................g.....................h..........................k.....................m..........#", // 9
    "#................g.....................h..FFFFFF..................k.......#uuuuu##......m........D.#", // 10
    "#.S..............g.....................h..FFFFFF..................k.......########......m........D.#", // 11
    "########pp##..###########qq#..<<<<<<<<############rr###..####..####################..###############", // 12
    "############**##############**#########################**####**####################**###############", // 13
    "####################################################################################################", // 14
  ],
  legend: {
    p: { kind: "plate", need: 2, timer: 3.5, link: "un" },
    g: { kind: "gate", link: "un" },
    q: { kind: "plate", need: 3, timer: 3, link: "deux" },
    h: { kind: "gate", link: "deux" },
    "<": { kind: "belt", dir: -1 },
    F: { kind: "flag", wall: 26 },
    r: { kind: "plate", need: 2, timer: 4, link: "trois" },
    k: { kind: "gate", link: "trois" },
    u: { kind: "plate", need: "W", timer: 3, link: "quatre" },
    m: { kind: "gate", link: "quatre" },
  },
  deadline: { x0: -3, delay: 4, speed: { "2": 3, "3+": 3 } },
  signs: [
    { x: 8.5, y: 8.5, text: "La plaque compte jusqu'à 3…" },
    { x: 25.5, y: 8.5, text: "Ruben + un ami" },
    { x: 34, y: 8.5, text: "Le tapis recule vers les scies" },
    { x: 52, y: 8.5, text: "Loin, la grille : courez !" },
    { x: 77.5, y: 7, text: "Tout le monde dessus. 3, 2, 1, go !" },
    { x: 97.5, y: 8.3, text: "Sortie", print: true },
  ],
};
