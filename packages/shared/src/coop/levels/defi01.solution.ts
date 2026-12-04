/**
 * Bot solution of Défi 1 « Le Hall » (defi01.ts), and the shortcuts it closes.
 */
import { cond, enter, hold, idle, jumpTo, mount, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, byX, climberOf, decide, leap, line } from "./defiKit";

const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

/** The team stands in a line, Ruben in front at x, the hitter (Ruben's neighbour) under the block at hitX. */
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
  };
}

function hit(name: string, n: number, to: "A" | "B"): Phase {
  const climber = climberOf(n);
  return { name, do: { [climber]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) }, until: active(to), timeout: 4 };
}

function start(n: number): Phase[] {
  return [
    { ...line("la plaque: everyone on it, Ruben in front", 10.4, 1, { gap: 0.95 }), until: cond.plateActive("p") },
    underBlock("couloir A: line up, the hitter under the first block", n, 23.3, 21.5),
    hit("couloir A: « 3, 2, 1, frappe ! » A goes in", n, "B"),
  ];
}

function corridors(n: number): Phase[] {
  return [
    ...start(n),
    underBlock("couloir A: cross it, everyone on the landing", n, 38.3, 34.5),
    hit("couloir B: everyone on the landing, « frappe ! »", n, "A"),
  ];
}

export const solution: CoopSolution = (n) => [
  ...corridors(n),
  {
    name: "la caisse: Ruben pushes it against the wall",
    do: { R: hold(1), "*": (i) => walk(53.5 - (n - 2 - i) * 1.0, { jump: "never", tol: 0.3 }) },
    until: (w) => w.props.crates[0]!.x >= 54.9,
    timeout: 15,
  },
  {
    name: "la caisse: everyone up onto the wall",
    do: { R: walk(68.4, { tol: 0.2 }), "*": (i) => walk(66.8 - (n - 2 - i) * 1.3, { tol: 0.3 }) },
    until: after(0.3, (w) => cond.allAbove(10)(w) && cond.near("R", 68.4, 0.3)(w)),
    timeout: 20,
  },
  {
    name: "la clé: the climber gets on Ruben, the others close behind",
    do: { [climberOf(n)]: mount("R", { side: -1 }), R: idle(), "*": (i) => walk(66.4 - (n - 3 - i) * 1.0, { jump: "never", tol: 0.25 }) },
    until: after(0.2, cond.on(climberOf(n), "R")),
  },
  { name: "la clé: « 3, 2, 1, saute ! » onto the pillar", do: {
      [climberOf(n)]: leap(69.5, { rise: 0.15 }),
      R: idle(),
      "*": (i) => decide((w) => walk(67.4 - byX(w, 1).filter((j) => j < n - 2).indexOf(i) * 1.0, { jump: "never", tol: 0.25 })),
    },
    until: cond.keyTaken,
  },
  {
    name: "la clé: the others make way, the key opens the door",
    do: { [climberOf(n)]: walk(65.5, { tol: 0.4 }), "*": (i) => decide((w) => walk(w.bodies[i]!.cx > 65.5 ? 68 : 62, { jump: "never" })) },
    until: cond.doorOpen,
  },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Nobody hits the block: the first corridor's spikes are out. */
  "walk through the A spikes": (n) => [
    { ...line("la plaque", 10.4, 1, { gap: 0.95 }), until: cond.plateActive("p") },
    { name: "ATTEMPT: everyone walks through corridor A", do: { "*": () => walk(34, { jump: "never" }) }, until: cond.allBetween(31, 38), timeout: 10 },
  ],
  /** The second hit with a friend still in corridor A: the spikes come out under him. */
  "hit the second block too early": (n) => [
    ...start(n),
    {
      name: "the front ones cross, the last one dawdles in corridor A",
      do: {
        "*": (i) => decide((w) => (byX(w, 1).indexOf(i) === n - 1 ? walk(30.3, { jump: "never" }) : idle())),
        R: walk(38.3, { jump: "never" }),
        [climberOf(n)]: walk(34.5, { jump: "never" }),
      },
      until: after(0.3, cond.near(climberOf(n), 34.5, 0.3)),
      timeout: 12,
    },
    { name: "ATTEMPT: the hitter hits with a friend still in A", do: { [climberOf(n)]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) }, until: (w: CoopWorld) => w.props.active === "A" && false, timeout: 3 },
  ],
};
