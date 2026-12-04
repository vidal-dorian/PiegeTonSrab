/**
 * Défi 5, « La Bascule » (→, the deadline wall): two seesaws laid over deadly pits, two corridors
 * of A/B spikes, a wall climbed with a tower. Notes: docs/coop-levels/defis.md. Bot solution:
 * defi05.solution.ts.
 *
 * - Les bascules (x 13-21, x 66-74): seesaws 9 wide over pits with a deadly bottom. The side with
 *   the team goes down 0.75, the other rises: hop onto it and on, nobody stops on them.
 * - Les couloirs (A x 28-33, B x 42-46): the block at x 25 sends A in and B out; everyone on the
 *   landing (x 34-41) before the block at x 39 swaps them back.
 * - Le mur (x 50, top 11): Ruben is the base.
 * The wall comes from the left 10 s after the start (0.9 cells/s).
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi05: CoopLevelDef = {
  id: "defi05",
  name: "La Bascule",
  quote: "Ça penche, ça penche…",
  tags: "→ horizontal · deadline · balançoires · pics A/B",
  rows: [
    "######################################################################################", // 0
    "######################################################################################", // 1
    "######################################################################################", // 2
    "######################################################################################", // 3
    "######################################################################################", // 4
    "######################################################################################", // 5
    "#....................................................................................#", // 6
    "#....................................................................................#", // 7
    "#....................................................................................#", // 8
    "#....................................................................................#", // 9
    "#........................s.............t.............................................#", // 10
    "#.................................................##############.....................#", // 11
    "#.................................................##############..................D..#", // 12
    "#..S........................aaaaaa........bbbbb...##############..................D..#", // 13
    "#############wwwwwwwww############################################vvvvvvvvv###########", // 14
    "#############.........############################################.........###########", // 15
    "#############~~~~~~~~~############################################~~~~~~~~~###########", // 16
    "######################################################################################", // 17

  ],
  legend: {
    w: { kind: "seesaw" },
    v: { kind: "seesaw" },
    s: { kind: "switch", perJump: true },
    t: { kind: "switch", perJump: true },
    a: { kind: "spikes", dir: "up", group: "A" },
    b: { kind: "spikes", dir: "up", group: "B" },
  },
  deadline: { x0: -3, delay: 10, speed: { "2": 0.9, "3+": 0.9 } },
  signs: [
    { x: 8, y: 10.5, text: "Le mur arrive…" },
    { x: 17, y: 10.5, text: "Ça bascule : sautez !" },
    { x: 30.5, y: 10, text: "Frappez !" },
    { x: 37.5, y: 9.5, text: "Tous ici avant de refrapper" },
    { x: 56, y: 9, text: "Ruben fait la base" },
    { x: 70, y: 10.5, text: "Encore une !" },
    { x: 82.5, y: 10.6, text: "Sortie", print: true },
  ],
};
