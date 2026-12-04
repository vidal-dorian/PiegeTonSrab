/**
 * Bot solution of Défi 15 « Sol fragile » (defi15.ts), and the shortcut it closes.
 */
import { cond, enter, jumpTo, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import { after, climbWall, run } from "./defiKit";

/** Ruben jumps a fragile floor (from his spot to `to`), the friends walk right behind him. */
function jumpIt(name: string, n: number, to: number): Phase {
  return {
    name,
    do: { R: seq(jumpTo(to, { rise: 0.05 }), walk(to, { tol: 0.3, jump: "never" })), "*": (i) => walk(to - (n - 1 - i) * 1.0, { tol: 0.3, jump: "never" }) },
    until: after(0.2, (w) => w.bodies.every((b, i) => b.grounded && Math.abs(b.cx - (i === n - 1 ? to : to - (n - 1 - i))) < 0.5)),
    timeout: 8,
  };
}

/** Everyone to a line with Ruben at x (in front), no jumping. */
function lineUp(name: string, n: number, x: number): Phase {
  return {
    name,
    do: { "*": (i) => walk(x - (n - 1 - i) * 1.0, { tol: 0.2, jump: "never" }) },
    until: after(0.2, (w) => w.bodies.every((b, i) => b.grounded && Math.abs(b.cx - (x - (n - 1 - i))) < 0.3)),
    timeout: 10,
  };
}

export const solution: CoopSolution = (n) => [
  lineUp("le premier plancher: Ruben at its edge", n, 9.4),
  jumpIt("le premier plancher: « 3, 2, 1, saute ! »", n, 14.5),
  lineUp("le second plancher: Ruben at its edge", n, 18.4),
  jumpIt("le second plancher: « saute ! »", n, 24),
  {
    name: "le tapis: everyone along it, Ruben jumps off its end over the third floor",
    do: { R: seq(walk(35.6, { tol: 0.4, jump: "never" }), jumpTo(42, { rise: 0.05 }), walk(42, { tol: 0.3, jump: "never" })), "*": (i) => seq(wait(0.3), walk(42 - (n - 1 - i) * 1.0, { tol: 0.3, jump: "never" })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > 37.5)),
    timeout: 12,
  },
  {
    name: "la balançoire: across at a run, one after the other",
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.15), run(64.4 - (n - 1 - i) * 1.0, { tol: 0.25 })) },
    until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.cx > 57.3)),
    timeout: 15,
  },
  ...climbWall("le dernier mur: Ruben fait la base", n, 65.45, 68, 10, 77.6),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Ruben walks onto the first fragile floor. */
  "Ruben on the fragile floor": (n) => [
    lineUp("le premier plancher", n, 9.4),
    { name: "ATTEMPT: everyone walks across", do: { "*": (i) => walk(14.5 - (n - 1 - i) * 1.0, { jump: "never" }) }, until: (w) => w.bodies[n - 1]!.cx > 13.5 && w.bodies[n - 1]!.grounded, timeout: 6 },
  ],
};
