/**
 * Bot solution of Défi 13 « Panne de courant » (defi13.ts), and the shortcuts it closes.
 */
import { cond, enter, idle, jumpTo, seq, use, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, climberOf, decide, line, run } from "./defiKit";

const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

function power(n: number): Phase[] {
  return [
    { ...line("le courant: Ruben on the plate, his neighbour at the terminal", 12.4, 1, { gap: 1.0, jump: "never", tol: 0.2 }), until: after(0.3, cond.all(cond.plateActive("p"), cond.near(climberOf(n), 11.4, 0.3))) },
    // The friend nearest the terminal types (Ruben's neighbour, stepping back to it, at 2 players).
    { name: "le courant: « Ouvre la grille »", do: { [n === 2 ? climberOf(n) : `F${n - 3}`]: seq(walk(10.5, { tol: 0.15, jump: "never" }), use()) }, until: cond.gateOpen("g"), timeout: 4 },
  ];
}

function onPlate(n: number): Phase {
  return { ...line("le pont: Ruben and his neighbour on the timed plate", 21.4, 1, { gap: 1.0, jump: "never", tol: 0.2 }), until: after(0.3, cond.plateActive("q")) };
}

export const solution: CoopSolution = (n) => [
  ...power(n),
  onPlate(n),
  {
    name: "le pont: « 3, 2, 1, on traverse ! »",
    do: { "*": (i) => walk(40.4 - (n - 1 - i) * 1.0, { tol: 0.2, jump: "never" }) },
    until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.cx > 35.6)),
    timeout: 10,
  },
  {
    name: "le bloc: the hitter under it, everyone past the B spikes",
    do: { R: walk(40.4, { tol: 0.2, jump: "never" }), [climberOf(n)]: walk(39.5, { tol: 0.15, jump: "never" }), "*": (i) => walk(38.55 - (n - 3 - i) * 0.9, { tol: 0.2, jump: "never" }) },
    until: after(0.3, cond.near(climberOf(n), 39.5, 0.25)),
    timeout: 8,
  },
  { name: "le bloc: « frappe ! »", do: { [climberOf(n)]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) }, until: active("B"), timeout: 4 },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** The terminal without the power plate: nothing happens. */
  "the terminal without power": (n) => [
    line("everyone before the plate", 9.6, 1, { gap: 1.0, jump: "never", tol: 0.2 }),
    { name: "ATTEMPT: Ruben's neighbour types « Ouvre la grille »", do: { R: idle(), [climberOf(n)]: seq(use(), wait(1)) }, until: cond.gateOpen("g"), timeout: 3 },
  ],
  /** A stop on the bridge: it goes out under the team. */
  "stop on the bridge": (n) => [
    ...power(n),
    onPlate(n),
    { name: "ATTEMPT: everyone stops half way across", do: { "*": (i) => seq(walk(31.5 - (n - 1 - i) * 1.0, { jump: "never" }), wait(4), walk(40.4 - (n - 1 - i) * 1.0, { jump: "never" })) }, until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.cx > 35.6)), timeout: 12 },
  ],
};
