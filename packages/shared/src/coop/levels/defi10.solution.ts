/**
 * Bot solution of Défi 10 « Sprint » (defi10.ts), and the shortcut it closes.
 */
import { cond, enter, seq, wait, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, climbWall, line, run } from "./defiKit";

/** Everyone runs to a line ending at x (Ruben in front), staggered, until all are past `past`. */
function dash(name: string, n: number, x: number, past: number, stagger = 0.12): Phase {
  return {
    name,
    do: { "*": (i) => seq(wait((n - 1 - i) * stagger), run(x - (n - 1 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > past)),
    timeout: 20,
  };
}

const flagged = (w: CoopWorld) => w.props.checkpoint >= 0;

export const solution: CoopSolution = (n) => [
  dash("le fossé: everyone runs and jumps the saws", n, 19, 13.5),
  dash("le sol qui s'effondre: across it bunched up", n, 37.3, 28.5),
  ...climbWall("le mur: « 3, 2, 1, saute ! »", n, 38.45, 41, 10, 45.5),
  { ...line("le drapeau: everyone on it", 45.4, 1, { gap: 0.9 }), until: flagged },
  dash("les deux sols, les fossés: down and across without stopping", n, 95.5, 87, 0.2),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];


export const shortcuts: Record<string, CoopSolution> = {
  /** Strolling: the wall catches the team at the first pit. */
  "stroll": (n) => [{ name: "ATTEMPT: everyone strolls (waits, then walks)", do: { "*": (i) => seq(wait(9), run(19 - (n - 1 - i))) }, until: (w) => w.bodies.every((b) => b.grounded && b.cx > 13.5), timeout: 15 }],
};
