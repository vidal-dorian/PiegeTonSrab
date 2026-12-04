/**
 * Bot solution of Défi 18 « Le Tunnel à pics » (defi18.ts), and the shortcuts it closes.
 */
import { cond, enter, jumpTo, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, line } from "./defiKit";

/** Everyone walks (never jumps) to a line ending at x (Ruben in front), until all are past `past`. */
function file(name: string, n: number, x: number, past: number, stagger = 0): Phase {
  return {
    name,
    do: { "*": (i) => seq(wait((n - 1 - i) * stagger), walk(x - (n - 1 - i) * 0.95, { tol: 0.3, jump: "never" })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > past)),
    timeout: 15,
  };
}

const flagged = (w: CoopWorld) => w.props.checkpoint >= 0;

export const solution: CoopSolution = (n) => [
  file("tunnel 1: against the belt, heads down", n, 33.0, 27.4),
  { ...line("la plaque: Ruben and his neighbour on it", 38.5, 1, { gap: 1.0, jump: "never", tol: 0.2 }), until: after(0.2, cond.plateActive("p")) },
  file("tunnel 2: « 3, 2, 1 », through the gate and over the crumbling floor at once", n, 60.5, 51.6),
  { ...line("le drapeau: everyone on it", 61.4, 1, { gap: 0.9, jump: "never" }), until: flagged },
  file("tunnel 3: in the dark, against the belt, over the last crumbling floor", n, 91.5, 82.6),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** A jump in tunnel 1: the spikes. */
  "a jump in the tunnel": () => [{ name: "ATTEMPT: everyone jumps in tunnel 1", do: { "*": (i) => seq(walk(18 + i * 0.95, { jump: "never", tol: 0.2 }), jumpTo(22 + i)) }, until: (w) => w.bodies.every((b) => b.cx > 21.5), timeout: 8 }],
  /** The team stops on the crumbling floor to wait for each other: it falls. */
  "a stop on the crumbling floor": (n) => [
    file("tunnel 1", n, 33.0, 27.4),
    { ...line("la plaque", 38.5, 1, { gap: 1.0, jump: "never", tol: 0.2 }), until: after(0.2, cond.plateActive("p")) },
    { ...line("ATTEMPT: everyone stops on the crumbling floor", 50.0, 1, { gap: 0.95, jump: "never", tol: 0.2 }), until: after(3, (w) => w.bodies.every((b) => b.grounded)), timeout: 8 },
  ],
};
