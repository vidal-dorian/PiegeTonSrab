/**
 * Bot solution of Défi 14 « La Tour » (defi14.ts), and the shortcut it closes.
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, byX, climbTo, climbWall, decide } from "./defiKit";

const COLUMN_1 = [24.6, 25.8, 27.0, 28.2, 29.4];
const SHAFT = [12.6, 13.8, 15.0, 16.2, 17.4];
const COLUMN_2 = [2.8, 4.4, 6.0, 7.6, 9.2];

/** At least k + 1 flags reached. */
const flagged = (k: number) => (w: CoopWorld) => w.props.flagsReached.toString(2).split("1").length - 1 > k;
const allUp = (feet: number) => (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.y + b.height <= feet + 0.05);
/** On the slab: to flag 2's line, left of whoever is already up there. */
function rightOfTheOthers(n: number) {
  return decide((w, i) => {
    const up = w.bodies.filter((b, j) => j !== i && b.grounded && b.y + b.height <= 22.05 && b.cx > w.bodies[i]!.cx).length;
    return walk(atFlag2(n, n - 1 - up), { tol: 0.25, jump: "never" });
  });
}

/** Flag 2's line, from the left (rank 0 leftmost). */
const atFlag2 = (n: number, r: number) => 25.5 - (n - 1 - r) * 1.0;

function toFlag(n: number): Phase[] {
  return [
    ...climbWall("le premier mur", n, 19.45, 22, 40, 28),
    {
      name: "la première colonne: one column each, then onto the flag",
      do: { "*": (i) => decide((w) => { const r = byX(w, -1).indexOf(i); return seq(wait(r * 0.2), climbTo(COLUMN_1[r]!, 26), walk(23.1 - (n - 1 - r) * 0.9, { tol: 0.2, jump: "never" })); }) },
      until: after(0.3, flagged(0)),
      timeout: 30,
    },
  ];
}

export const solution: CoopSolution = (n) => [
  ...toFlag(n),
  {
    name: "le puits: one column each up the shaft, onto the second flag",
    do: { "*": (i) => decide((w) => { const r = byX(w, -1).indexOf(i); return seq(wait(r * 0.3), walk(SHAFT[r]!, { tol: 0.2, jump: "never" }), climbTo(SHAFT[r]!, 22), rightOfTheOthers(n)); }) },
    until: after(0.3, flagged(1)),
    timeout: 25,
  },
  {
    name: "la seconde colonne: in the dark, one column each, the rightmost first",
    do: {
      "*": (i) =>
        decide((w) => {
          const r = byX(w, -1).indexOf(i);
          return seq(walk(COLUMN_2[r]!, { tol: 0.15, jump: "never" }), wait((n - 1 - r) * 0.5), climbTo(COLUMN_2[r]!, 12, { near: 1.5 }), walk(28.5 - (n - 1 - r) * 1.0, { tol: 0.3, jump: "never" }));
        }),
    },
    until: after(0.2, (w) => allUp(12)(w) && w.bodies.every((b) => b.cx > 23)),
    timeout: 30,
  },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];
