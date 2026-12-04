/**
 * Bot solution of Défi 20 « L'Examen final » (defi20.ts), and the shortcuts it closes.
 */
import { cond, enter, jumpTo, seq, use, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, byX, climbTo, climberOf, climbWall, decide, line, run } from "./defiKit";

const COLUMN = [38.2, 39.6, 41.0, 42.4, 43.8];

/** At least k + 1 flags reached. */
const flagged = (k: number) => (w: CoopWorld) => w.props.flagsReached.toString(2).split("1").length - 1 > k;

/** Everyone runs to a line ending at x (Ruben in front), staggered, until all are past `past`. */
function dash(name: string, n: number, x: number, past: number, stagger = 0.1): Phase {
  return {
    name,
    do: {
      "*": (i) => seq(wait((n - 1 - i) * stagger), run(x - (n - 1 - i) * 1.0, { tol: 0.3 })),
    },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > past)),
    timeout: 15,
  };
}

function toTheBlock(n: number): Phase[] {
  const climber = climberOf(n);
  return [
    {
      ...line("la plaque: Ruben on it", 8.0, 1, {
        gap: 1.0,
        jump: "never",
        tol: 0.2,
      }),
      until: after(0.2, cond.plateActive("p")),
    },
    {
      name: "la plaque: over the saws, through the gate, the hitter under the block",
      do: {
        R: run(21.3, { tol: 0.2 }),
        [climber]: run(20.4, { tol: 0.15 }),
        "*": (i) => run(20.4 - (n - 2 - i) * 1.0, { tol: 0.25 }),
      },
      until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.cx > 15.8) && cond.near(climber, 20.4, 0.25)(w)),
      timeout: 12,
    },
  ];
}

function toTheBelt(n: number): Phase[] {
  return [
    ...toTheBlock(n),
    {
      name: "le bloc: « 3, 2, 1, frappe ! »",
      do: { [climberOf(n)]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) },
      until: (w) => w.props.active === "B",
      timeout: 4,
    },
    dash("les pics rentrés: to the first flag", n, 34.4, 28.6),
    {
      ...line("le premier drapeau: everyone on it", 34.4, 1, {
        gap: 0.95,
        jump: "never",
      }),
      until: flagged(0),
    },
    ...climbWall("le mur: « 3, 2, 1, saute ! »", n, 36.45, 39, 24, 45.5),
    {
      name: "les grilles: one column each, the rightmost first, Ruben last, then onto the second flag",
      do: {
        "*": (i) =>
          decide((w) => {
            // Ruben: the leftmost column, the last one up, so that he is the last on the belt.
            const r =
              i === n - 1
                ? 0
                : 1 +
                  byX(w, -1)
                    .filter((j) => j !== n - 1)
                    .indexOf(i);
            return seq(walk(COLUMN[r]!, { tol: 0.2 }), wait((n - 1 - r) * 0.4), climbTo(COLUMN[r]!, 12, { near: 30 }), walk(54.4 - (n - 1 - r) * 0.95, { tol: 0.2, jump: "never" }));
          }),
      },
      until: after(0.3, flagged(1)),
      timeout: 35,
    },
    {
      name: "le noir: over the crumbling floor and the ditch, onto the belt, in the same order",
      do: {
        "*": (i) =>
          decide((w) => {
            const r = byX(w, -1).indexOf(i);
            return seq(wait((n - 1 - r) * 0.1), run(70.5 + r * 1.0, { tol: 0.3 }));
          }),
      },
      until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > 66.6)),
      timeout: 15,
    },
    {
      name: "le tapis: Ruben, the last, at the terminal, the others ahead of him",
      do: {
        "*": (i) =>
          decide((w) =>
            walk(70.5 + byX(w, -1).indexOf(i) * 1.0, {
              tol: 0.15,
              jump: "never",
            }),
          ),
      },
      until: after(0.3, cond.near("R", 70.5, 0.25)),
      timeout: 10,
    },
  ];
}

export const solution: CoopSolution = (n) => [
  ...toTheBelt(n),
  {
    name: "le terminal: Ruben asks « Ferme la grille », everyone holds on the belt",
    do: {
      "*": (i) =>
        decide((w) =>
          walk(70.5 + byX(w, -1).indexOf(i) * 1.0, {
            tol: 0.15,
            jump: "never",
          }),
        ),
      R: seq(use(), walk(70.5, { tol: 0.15, jump: "never" })),
    },
    until: cond.gateOpen("n"),
    timeout: 10,
  },
  dash("through the gate, to the door", n, 94.5, 79.4),
  {
    name: "everyone through the door",
    do: { "*": () => enter() },
    until: cond.won,
  },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** A friend at « Ferme la grille »: it does what it says, the gate stays shut. */
  "a friend at the terminal": (n) => [
    ...toTheBelt(n),
    {
      name: "ATTEMPT: Ruben steps back, the friend ahead of him asks « Ferme la grille »",
      do: {
        "*": (i) =>
          decide((w) =>
            walk(70.5 + byX(w, -1).indexOf(i) * 1.0 - 1.0, {
              tol: 0.15,
              jump: "never",
            }),
          ),
        [climberOf(n)]: seq(walk(70.6, { tol: 0.15, jump: "never" }), use(), walk(70.6, { tol: 0.15, jump: "never" })),
      },
      until: cond.gateOpen("n"),
      timeout: 5,
    },
  ],
  /** Past the A spikes without hitting the block. */
  "no block": (n) => [
    ...toTheBlock(n),
    {
      name: "ATTEMPT: everyone runs over the A spikes",
      do: { "*": (i) => run(34.4 - (n - 1 - i) * 1.0) },
      until: flagged(0),
      timeout: 8,
    },
  ],
};
