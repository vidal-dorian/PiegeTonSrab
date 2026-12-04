/**
 * Bot solution of Défi 7 « Les Caisses » (defi07.ts), and the shortcut it closes.
 */
import { cond, enter, hold, idle, mount, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, climberOf, leap, run } from "./defiKit";

/** The first crate (on the start floor) and the second (on the upper floor), by height. */
const lowCrate = (w: CoopWorld) => w.props.crates.find((c) => c.y > 10.5)!;
const highCrate = (w: CoopWorld) => w.props.crates.find((c) => c.y < 10.5)!;

function firstCrate(n: number): Phase[] {
  return [
    {
      name: "la caisse: Ruben pushes it against the wall",
      do: { R: hold(1), "*": (i) => walk(14 - (n - 2 - i) * 1.0, { jump: "never", tol: 0.3 }) },
      until: (w) => lowCrate(w).x >= 15.9,
      timeout: 15,
    },
    {
      name: "la caisse: everyone up onto the wall, Ruben before the fragile floor",
      do: { R: walk(21.3, { tol: 0.2 }), "*": (i) => walk(20.3 - (n - 2 - i) * 0.9, { tol: 0.3 }) },
      until: after(0.3, (w) => cond.allAbove(10)(w) && cond.near("R", 21.3, 0.3)(w)),
      timeout: 20,
    },
  ];
}

export const solution: CoopSolution = (n) => [
  ...firstCrate(n),
  {
    name: "le plancher fragile: « 3, 2, 1, saute ! » Ruben over it",
    do: { R: leap(26.5, { rise: 0.05 }), "*": () => idle() },
    until: (w) => w.bodies[w.bodies.length - 1]!.grounded && cond.near("R", 26.5, 1.2)(w),
    timeout: 6,
  },
  {
    name: "le tapis: everyone runs across the gap and up the belt",
    do: { R: run(53.3, { tol: 0.25 }), "*": (i) => seq(wait((n - 2 - i) * 0.25), run(52.6 - (n - 2 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.2, cond.near("R", 53.3, 0.3)),
    timeout: 20,
  },
  {
    name: "la seconde caisse: Ruben pushes it against the tower",
    do: { R: hold(1), "*": (i) => walk(56.6 - (n - 2 - i) * 1.0, { jump: "never", tol: 0.25 }) },
    until: (w) => highCrate(w).x >= 57.9,
    timeout: 15,
  },
  {
    name: "la seconde caisse: Ruben on it",
    do: { R: walk(58.5, { tol: 0.15 }), "*": (i) => walk(57.4 - (n - 2 - i) * 1.0, { jump: "never", tol: 0.25 }) },
    until: after(0.3, (w) => cond.near("R", 58.5, 0.25)(w) && w.bodies[w.bodies.length - 1]!.y + w.bodies[w.bodies.length - 1]!.height <= 9.05),
    timeout: 10,
  },
  { name: "la tour: the climber gets on Ruben", do: { R: walk(58.5, { tol: 0.1, jump: "never" }), [climberOf(n)]: mount("R") }, until: cond.on(climberOf(n), "R"), timeout: 8 },
  { name: "la tour: « 3, 2, 1, saute ! » onto the top", do: { [climberOf(n)]: leap(61, { rise: 0.15 }) }, until: cond.standsAbove(climberOf(n), 6) },
  { name: "la tour: haul everyone up", do: { "*": () => walk(76, { jump: "never", tol: 0.3 }) }, until: after(0.4, cond.allAbove(6)), timeout: 30 },
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Ruben walks over the fragile floor with the others. */
  "Ruben on the fragile floor": (n) => [
    ...firstCrate(n),
    { name: "ATTEMPT: everyone walks across", do: { "*": () => walk(28, { jump: "never" }) }, until: (w) => w.bodies.every((b) => b.cx > 25.5), timeout: 8 },
  ],
};
