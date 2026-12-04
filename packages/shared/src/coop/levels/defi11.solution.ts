/**
 * Bot solution of Défi 11 « Terminaux fous » (defi11.ts), and the shortcuts it closes.
 */
import { cond, enter, seq, use, wait, walk, type CoopSolution, type Phase } from "../bots";
import { after, climberOf, line, run } from "./defiKit";

/** On the belt: Ruben at x, everyone behind him, all holding their spots against the belt. */
function onBelt(name: string, n: number, x: number, o: { press?: "R" | "climber"; until: Phase["until"] }): Phase {
  const spot = (i: number) => (i === n - 1 ? x : x - (n - 1 - i) * 1.0);
  const presser = o.press === "R" ? "R" : o.press === "climber" ? climberOf(n) : null;
  return {
    name,
    do: {
      "*": (i) => walk(spot(i), { tol: 0.15, jump: "never" }),
      ...(presser ? { [presser]: seq(use(), walk(presser === "R" ? x : x - 1, { tol: 0.15, jump: "never" })) } : {}),
    },
    until: o.until,
    timeout: 15,
  };
}

function duo(n: number): Phase[] {
  return [
    line("le duo: Ruben at « Ferme », his neighbour at « Ouvre »", 14.5, 1, { gap: 1.0, jump: "never", tol: 0.2 }),
    { name: "le duo: « 3, 2, 1, on tape ! »", do: { R: use(), [climberOf(n)]: use() }, until: cond.all(cond.gateOpen("g"), cond.gateOpen("h")), timeout: 2 },
  ];
}

export const solution: CoopSolution = (n) => [
  ...duo(n),
  {
    name: "le tapis: everyone jumps the slot onto the belt",
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.2), run(29.5 - (n - 1 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.3, cond.all(cond.near("R", 29.5, 0.4), cond.near(climberOf(n), 28.5, 0.4))),
    timeout: 15,
  },
  onBelt("le tapis: the neighbour asks « Ouvre la grille »", n, 29.5, { press: "climber", until: cond.gateOpen("k") }),
  {
    name: "le tapis: on to the last gate",
    do: { "*": (i) => walk(39.5 - (n - 1 - i) * 1.0, { tol: 0.2, jump: "never" }) },
    until: after(0.2, cond.near("R", 39.5, 0.3)),
    timeout: 15,
  },
  onBelt("le tapis: Ruben asks « Ferme la grille »", n, 39.5, { press: "R", until: cond.gateOpen("m") }),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** One terminal of the duo at a time: nothing happens. */
  "the duo one at a time": (n) => [
    line("le duo", 14.5, 1, { gap: 1.0, jump: "never", tol: 0.2 }),
    { name: "ATTEMPT: Ruben types, then his neighbour 2 s later", do: { R: use(), [climberOf(n)]: seq(wait(2), use()) }, until: cond.all(cond.gateOpen("g"), cond.gateOpen("h")), timeout: 4 },
  ],
  /** Ruben asks « Ouvre la grille » on the belt: it stays shut. */
  "Ruben at « Ouvre la grille »": (n) => [
    ...duo(n),
    {
      name: "le tapis: Ruben in front of « Ouvre la grille »",
      do: { "*": (i) => seq(wait((n - 1 - i) * 0.2), run(28.5 - (n - 1 - i) * 1.0, { tol: 0.3 })) },
      until: after(0.3, cond.near("R", 28.5, 0.4)),
      timeout: 15,
    },
    { name: "ATTEMPT: Ruben asks", do: { R: seq(use(), wait(1)) }, until: cond.gateOpen("k"), timeout: 3 },
  ],
};
