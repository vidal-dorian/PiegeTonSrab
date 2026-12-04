/**
 * Bot solution of Défi 4 « Le Monte-charge » (defi04.ts).
 */
import { cond, enter, type CoopSolution } from "../bots";
import type { CoopWorld } from "../world";
import { after, climbWall, go, line } from "./defiKit";

const lifted = (w: CoopWorld) => w.props.movers[0]!.collider.y <= 21.01;

export const solution: CoopSolution = (n) => [
  { ...line("le monte-charge: everyone on it", 14.6, 1, { gap: 1.0 }), until: after(0.3, lifted) },
  go("le drapeau: off the lift, everyone at the flag", 22.5, (w) => w.props.checkpoint === 0, { timeout: 10 }),
  ...climbWall("le mur", n, 29.45, 32, 18, 39),
  go("la plaque: over it and through the gate", 45, (w) => w.bodies.every((b) => b.grounded && b.x > 42), { timeout: 10 }),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];
