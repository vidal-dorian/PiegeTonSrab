/**
 * Défi 15, « Sol fragile » (→, the deadline wall): three fragile floors over deadly pits that hold the
 * friends but never Ruben, a belt that carries him onto one, a seesaw over a pit and a last wall. Notes:
 * docs/coop-levels/defis.md. Bot solution: defi15.solution.ts.
 *
 * - Les planchers fragiles (x 10-12, 19-21, 37-39): only Ruben's own weight breaks them:
 *   he jumps each one, the friends walk on.
 * - Le tapis (x 27-36): it runs right, onto the third fragile floor: Ruben jumps off its end.
 * - La balançoire (x 48-56, over a deadly pit): crossed at a run, one after the other.
 * - Le dernier mur (x 66, top 10): a 2-tower, Ruben at the foot, and a haul, the wall coming.
 * - The wall comes from the left 4 s after the start (1.6 cells/s).
 */
import type { CoopLevelDef } from "../levelFormat";

const fragile = { kind: "fragile", heavy: true } as const;

export const defi15: CoopLevelDef = {
  id: "defi15",
  name: "Sol fragile",
  quote: "Ruben, tu marches où on te dit.",
  tags: "→ horizontal · deadline · sol fragile · tapis · balançoire · courte échelle",
  rows: [
    "################################################################################", // 0
    "################################################################################", // 1
    "################################################################################", // 2
    "################################################################################", // 3
    "#..............................................................................#", // 4
    "#..............................................................................#", // 5
    "#..............................................................................#", // 6
    "#..............................................................................#", // 7
    "#............................................................................D.#", // 8
    "#............................................................................D.#", // 9
    "#.................................................................##############", // 10
    "#.................................................................##############", // 11
    "#.S...............................................................##############", // 12
    "##########eee######fff#####>>>>>>>>>>hhh########wwwwwwwww#######################", // 13
    "##########...######...###############...########.........#######################", // 14
    "##########~~~######~~~###############~~~########~~~~~~~~~#######################", // 15
    "################################################################################", // 16
    "################################################################################", // 17
  ],
  legend: {
    e: fragile,
    f: fragile,
    h: fragile,
    k: fragile,
    ">": { kind: "belt", dir: 1 },
    w: { kind: "seesaw" },
  },
  deadline: { x0: -3, delay: 4, speed: { "2": 1.6, "3+": 1.6 } },
  signs: [
    { x: 7, y: 8, text: "Le mur arrive !" },
    { x: 11, y: 10.5, text: "Fragile : Ruben saute" },
    { x: 32, y: 9.5, text: "Le tapis t'emmène sur le fragile…" },
    { x: 52, y: 9.5, text: "La balançoire : l'un après l'autre" },
    { x: 62, y: 8.5, text: "Ruben fait la base" },
    { x: 77.5, y: 6.3, text: "Sortie", print: true },
  ],
};
