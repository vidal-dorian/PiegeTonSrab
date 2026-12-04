/**
 * Bot solution of Défi 19 « L'Ascension » (defi19.ts), and the shortcuts it closes.
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, allOn, byX, climbTo, decide, line, moverOf, ride } from "./defiKit";

const COLUMN_1 = [1.8, 3.0, 4.2, 5.4, 6.6];
const COLUMN_2 = [2.9, 4.4, 5.9, 7.4, 8.9];

/** At least k + 1 flags reached. */
const flagged = (k: number) => (w: CoopWorld) => w.props.flagsReached.toString(2).split("1").length - 1 > k;
const allUp = (feet: number) => (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.y + b.height <= feet + 0.05);
const liftAt = (y: number) => (w: CoopWorld) => Math.abs(moverOf(w, "l").y - y) < 0.1;
const spot = (n: number, i: number) => 0.55 + i * 1.15 - (n === 5 ? 0.1 * i : 0);

function columnOne(n: number): Phase {
  return {
    name: "la première colonne: one column each, then onto the flag",
    do: { "*": (i) => decide((w) => { const r = byX(w, -1).indexOf(i); return seq(wait((n - 1 - r) * 0.4), climbTo(COLUMN_1[r]!, 26), walk(15.4 - (n - 1 - r) * 0.9, { tol: 0.2, jump: "never" })); }) },
    until: after(0.3, flagged(0)),
    timeout: 30,
  };
}

export const solution: CoopSolution = (n) => [
  columnOne(n),
  { name: "le sol qui s'effondre: across bunched up, straight onto the lift", do: { "*": (i) => decide((w) => ride("l", spot(n, byX(w, -1).indexOf(i)))) }, until: after(0.3, allOn("l")), timeout: 10 },
  { name: "le monte-charge: « 3, 2, 1 », up, standing still", do: { "*": (i) => decide((w) => ride("l", spot(n, byX(w, -1).indexOf(i)))) }, until: liftAt(16), timeout: 10 },
  { ...line("le second drapeau: everyone on it", 20.6, -1, { gap: 0.95, jump: "never" }), until: flagged(1) },
  {
    name: "la seconde colonne: in the dark, one column each, the rightmost first",
    do: {
      "*": (i) =>
        decide((w) => {
          const r = byX(w, -1).indexOf(i);
          return seq(walk(COLUMN_2[r]!, { tol: 0.15, jump: "never" }), wait((n - 1 - r) * 0.5), climbTo(COLUMN_2[r]!, 6, { near: 30 }), walk(37.5 - (n - 1 - r) * 1.0, { tol: 0.3, jump: "never" }));
        }),
    },
    until: after(0.2, (w) => allUp(6)(w) && w.bodies.every((b) => b.cx > 30)),
    timeout: 30,
  },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** The lift without Ruben: it does not move. */
  "the lift without Ruben": (n) => [
    columnOne(n),
    { name: "ATTEMPT: the friends on the lift, Ruben stays on the slab", do: { "*": (i) => (i === n - 1 ? walk(29.5, { tol: 0.2, jump: "never" }) : ride("l", 0.6 + (n - 2 - i) * 1.15)) }, until: liftAt(20), timeout: 8 },
  ],
};
