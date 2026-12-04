/**
 * Bot solution of Défi 8 « La Cheminée » (defi08.ts), and the shortcut it closes.
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, byX, climbTo, climbWall, climberOf, decide, hopUp, run } from "./defiKit";

const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

/** The climber at hitX under a block, the others (Ruben first) at their spots `spots(rank)`. */
function underBlock(name: string, n: number, hitX: number, others: (rank: number) => number, feet: number): Phase {
  const climber = climberOf(n);
  return {
    name,
    do: {
      [climber]: walk(hitX, { tol: 0.15, jump: "never" }),
      "*": (i) => decide((w) => walk(others(byX(w, -1).filter((j) => j !== n - 2).indexOf(i)), { tol: 0.25, jump: "never" })),
    },
    until: after(0.3, (w) => cond.near(climber, hitX, 0.25)(w) && w.bodies.every((b) => b.grounded && b.y + b.height <= feet + 0.05)),
    timeout: 15,
  };
}

function firstSwap(n: number): Phase[] {
  return [
    ...climbWall("le premier mur", n, 19.45, 22, 26, 27.5),
    underBlock("les étagères: the hitter under the first block", n, 27.5, (r) => 26.6 - (n - 2 - r) * 0.9, 26),
    { name: "les étagères: « frappe ! » B comes out", do: { [climberOf(n)]: hopUp() }, until: active("B"), timeout: 4 },
  ];
}

/** One column each up the grilles (x 1-9), the first one over the bridge the leftmost. */
const column = (rank: number) => 1.8 + rank * 1.7;

export const solution: CoopSolution = (n) => [
  ...firstSwap(n),
  {
    name: "le pont: everyone runs across it to the rock ledge",
    do: { "*": (i) => decide((w) => { const rank = byX(w, -1).indexOf(i); return seq(wait(rank * 0.2), run(column(rank), { tol: 0.25 })); }) },
    until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.cx < 10 && b.y + b.height <= 25.05)),
    timeout: 20,
  },
  {
    name: "les grilles: up through them, one column each, Ruben and his neighbour to the plate",
    do: {
      "*": (i) =>
        decide((w) => {
          const rank = byX(w, -1).indexOf(i);
          const to = i === n - 1 ? 11.9 : i === n - 2 ? 10.7 : 16.2 - rank * 1.0;
          return seq(wait(rank * 0.15), climbTo(column(rank), 17), walk(to, { tol: 0.25, jump: "never" }));
        }),
    },
    until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 17.05) && cond.plateActive("p")(w)),
    timeout: 25,
  },
  {
    name: "la plaque: « 3, 2, 1, on file ! » everyone runs to the door",
    do: { "*": () => run(25.5, { tol: 0.6 }) },
    until: (w) => w.bodies.every((b, i) => w.inside[i] || b.cx > 22.5),
    timeout: 10,
  },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** The block hit a second time once everyone is over the bridge: the spikes are back out. */
  "hit the block twice": (n) => [
    ...firstSwap(n),
    { name: "the block again", do: { [climberOf(n)]: seq(wait(0.5), hopUp()) }, until: active("A"), timeout: 4 },
    {
      name: "ATTEMPT: up the grilles anyway",
      do: { "*": (i) => decide((w) => climbTo(column(byX(w, -1).indexOf(i)), 17)) },
      until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 17.05),
      timeout: 15,
    },
  ],
};
