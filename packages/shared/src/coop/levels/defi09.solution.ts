/**
 * Bot solution of Défi 9 « La Balance » (defi09.ts), and the shortcuts it closes.
 */
import { cond, enter, jumpTo, seq, use, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, climberOf, decide, line } from "./defiKit";

const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;
const down = (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.y + b.height >= 14.9);

/** Ruben in front at x, his neighbour under the block at hitX, the others behind. */
function underBlock(name: string, n: number, x: number, hitX: number): Phase {
  const climber = climberOf(n);
  return {
    name,
    do: {
      R: walk(x, { tol: 0.2, jump: "never" }),
      [climber]: walk(hitX, { tol: 0.15, jump: "never" }),
      "*": (i) => walk(hitX - (n - 2 - i) * 1.0, { tol: 0.25, jump: "never" }),
    },
    until: after(0.3, cond.all(cond.near("R", x, 0.3), cond.near(climber, hitX, 0.25))),
    timeout: 15,
  };
}

function hit(name: string, n: number, to: "A" | "B"): Phase {
  return { name, do: { [climberOf(n)]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) }, until: active(to), timeout: 4 };
}

const lift: Phase = { ...line("la balance: everyone on the pan, Ruben too", 11.6, 1, { gap: 0.95 }), until: after(0.3, down) };

function corridors(n: number): Phase[] {
  return [
    lift,
    underBlock("couloir A: line up, the hitter under the first block", n, 18.3, 17.5),
    hit("couloir A: « 3, 2, 1, frappe ! » A goes in", n, "B"),
    underBlock("couloir A: cross it, everyone on the landing", n, 31.3, 30.5),
    hit("couloir B: « frappe ! »", n, "A"),
  ];
}

export const solution: CoopSolution = (n) => [
  ...corridors(n),
  { ...line("le terminal: Ruben in front of it", 43.5, 1, { gap: 1.0, jump: "never" }) },
  { name: "le terminal: Ruben asks « Ferme la grille »: it opens", do: { R: use() }, until: cond.gateOpen("g"), timeout: 2 },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Ruben stays on the start floor: the pan does not go down. */
  "the pan without Ruben": (n) => [
    { ...line("ATTEMPT: the friends on the pan", 11.6, 1, { gap: 0.95 }), do: { R: walk(3.0, { jump: "never" }), "*": (i) => walk(11.6 - (n - 2 - i) * 0.95, { jump: "never" }) }, until: after(1.5, down), timeout: 6 },
  ],
  /** A friend at the terminal: the gate stays shut. */
  "a friend asks the terminal": (n) => [
    ...corridors(n),
    { ...line("the friend in front at the terminal", 43.5, 1, { gap: 1.0, jump: "never" }), do: { [climberOf(n)]: walk(43.5, { jump: "never", tol: 0.2 }), R: walk(47.5, { jump: "never", tol: 0.3 }), "*": (i) => walk(42.5 - (n - 3 - i), { jump: "never", tol: 0.3 }) }, until: after(0.3, cond.near(climberOf(n), 43.5, 0.3)) },
    { name: "ATTEMPT: the friend asks « Ferme la grille »", do: { [climberOf(n)]: seq(use(), wait(1)) }, until: cond.gateOpen("g"), timeout: 3 },
  ],
};
