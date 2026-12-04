/**
 * Bot solution of Défi 3 « Le Couloir noir » (defi03.ts).
 */
import { cond, enter, seq, wait, type CoopSolution } from "../bots";
import { after, climbWall, line, run } from "./defiKit";

export const solution: CoopSolution = (n) => [
  {
    name: "la plaque: over it, over the slot, up the belt and through the gate",
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.25), run(25.5 - (n - 1 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.x > 20.6)),
  },
  line("le noir: bunch up", 25.6, 1, { gap: 0.95 }),
  {
    name: "le noir: over the three ditches to the wall",
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.2), run(52.4 - (n - 1 - i) * 1.1, { tol: 0.3 })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.x > 43.2)),
  },
  ...climbWall("le mur au bout du tapis", n, 53.45, 56, 9, 61.5, 1, { keep: true }),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];
