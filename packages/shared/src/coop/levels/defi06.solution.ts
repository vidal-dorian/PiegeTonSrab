/**
 * Bot solution of Défi 6 « Le Puits » (defi06.ts).
 */
import { cond, enter, seq, wait, walk, type CoopSolution } from "../bots";
import { after, byX, climbTo, decide } from "./defiKit";

/** One column per body up the grille shaft (x 19-28), clear of the saws on its walls. */
const COLUMNS = [20.6, 22.1, 23.6, 25.1, 26.6];

export const solution: CoopSolution = (n) => [
  {
    name: "la descente: everyone drops into the well",
    do: { "*": (i) => walk(14.5 + 0.2 * i, { drop: true, jump: "never", tol: 0.5 }) },
    until: (w) => w.bodies.every((b) => b.y + b.height > 30),
    timeout: 10,
  },
  {
    name: "la descente: off the crumbling floor, to the key",
    do: { "*": () => decide((w, i) => walk(31.5 - byX(w, 1).indexOf(i) * 1.0, { tol: 0.3 })) },
    until: after(0.3, (w) => cond.keyTaken(w) && w.bodies.every((b) => b.grounded && b.x > 17.2)),
    timeout: 15,
  },
  {
    name: "la remontée: up through the grilles, one column each",
    do: { "*": () => decide((w, i) => { const rank = byX(w, -1).indexOf(i); return seq(wait(rank * 0.15), walk(COLUMNS[rank]!, { tol: 0.15, jump: "never" }), climbTo(COLUMNS[rank]!, 12), walk(31.6 - rank * 0.75, { tol: 0.3 })); }) },
    until: after(0.3, cond.allAbove(12)),
    timeout: 40,
  },
  { name: "everyone through the door (the key opens it)", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
];
