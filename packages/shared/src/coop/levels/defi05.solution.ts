/**
 * Bot solution of Défi 5 « La Bascule » (defi05.ts).
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, climbWall, climberOf, hopUp, run } from "./defiKit";

const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

/** Run across a seesaw bridge (and anything before it) to a line ending at x, staggered. */
function across(name: string, n: number, x: number, past: number): Phase {
  return {
    name,
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.15), run(x - (n - 1 - i) * 1.0, { tol: 0.25 })) },
    until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.x > past)),
    timeout: 20,
  };
}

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
  return { name, do: { [climberOf(n)]: hopUp() }, until: active(to), timeout: 4 };
}

export const solution: CoopSolution = (n) => [
  across("la première bascule: across it", n, 27.3, 22.2),
  underBlock("couloir A: the hitter under the block", n, 27.3, 25.5),
  hit("couloir A: « frappe ! »", n, "B"),
  underBlock("couloir A: across, everyone on the landing", n, 41.3, 39.5),
  hit("couloir B: « frappe ! »", n, "A"),
  ...climbWall("le mur", n, 49.45, 52, 11, 61),
  across("la seconde bascule: down and across", n, 80.5, 75.2),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];
